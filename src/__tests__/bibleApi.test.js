import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fetchChapter, searchBible, clearMemoryCache } from "../api/bibleApi";

function jsonResponse(body, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    statusText: String(status),
    json: () => Promise.resolve(body),
  });
}

describe("bibleApi", () => {
  beforeEach(() => {
    clearMemoryCache();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses bible-api.com when it answers", async () => {
    const fetchMock = vi.fn(() =>
      jsonResponse({ verses: [{ verse: 1, text: "In the beginning" }] }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const data = await fetchChapter("John", 1, "web");
    expect(data.verses[0].text).toBe("In the beginning");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain("bible-api.com");
  });

  it("asks for the whole chapter in one-chapter books", async () => {
    const fetchMock = vi.fn(() => jsonResponse({ verses: [] }));
    vi.stubGlobal("fetch", fetchMock);
    await fetchChapter("Philemon", 1, "web");
    expect(fetchMock.mock.calls[0][0]).toContain("single_chapter_book_matching=indifferent");
  });

  it("falls back to bolls.life for WEB/KJV and strips Strong's markup", async () => {
    const fetchMock = vi.fn((url) =>
      url.includes("bible-api.com")
        ? jsonResponse({ error: "rate limited" }, 429)
        : jsonResponse([
            {
              pk: 1,
              verse: 16,
              text: "For God<S>2316</S> so loved<S>25</S> the world<S>2889</S>,",
            },
          ]),
    );
    vi.stubGlobal("fetch", fetchMock);
    const data = await fetchChapter("John", 3, "kjv");
    expect(fetchMock.mock.calls[1][0]).toBe("https://bolls.life/get-text/KJV/43/3/");
    expect(data.verses[0]).toEqual({
      book_name: "John",
      chapter: 3,
      verse: 16,
      text: "For God so loved the world,",
    });
  });

  it("rethrows when there is no fallback for the translation", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => jsonResponse({}, 503)),
    );
    await expect(fetchChapter("John", 3, "bbe")).rejects.toThrow("503");
  });

  it("maps search results to book names and plain text", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        jsonResponse({
          results: [
            { book: 60, chapter: 1, verse: 23, text: "having been <mark>born again</mark>" },
          ],
          total: 1,
        }),
      ),
    );
    const res = await searchBible("born again", "oeb-us");
    expect(res.searchedIn).toBe("WEB");
    expect(res.verses).toEqual([
      { book_name: "1 Peter", chapter: 1, verse: 23, text: "having been born again" },
    ]);
  });
});
