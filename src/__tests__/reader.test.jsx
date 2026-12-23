import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import App from "../App";
import { AppProvider } from "../context/AppContext";
import { clearMemoryCache } from "../api/bibleApi";
import { CROSS_REFERENCES, TOPIC_CATEGORIES, READING_PLANS } from "../constants";
import { parsePassage } from "../constants/passage";

function start() {
  render(
    <AppProvider>
      <App />
    </AppProvider>,
  );
}

describe("reader", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    localStorage.clear();
    clearMemoryCache();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ verses: [{ verse: 1, text: "A passage" }] }),
      })),
    );
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("opens the bundled chapter without an API request", async () => {
    start();
    expect(await screen.findByText(/^In the beginning,/)).toBeVisible();
    expect(document.querySelectorAll(".verse-row")).toHaveLength(31);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("restores a previously read chapter and translation", async () => {
    localStorage.setItem("logos_history", JSON.stringify([{ book: "JHN", chapter: 3 }]));
    localStorage.setItem("logos_translation", JSON.stringify("kjv"));
    start();
    expect(await screen.findByText("A passage")).toBeVisible();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("John 3");
    expect(fetch.mock.calls[0][0]).toContain("John%203?translation=kjv");
  });

  it("opens old bookmarks at the right verse and returns focus", async () => {
    localStorage.setItem("logos_bookmarks", JSON.stringify(["Genesis 1:27"]));
    start();
    fireEvent.click(screen.getByRole("button", { name: "Saved" }));
    fireEvent.click(screen.getByRole("button", { name: "Genesis 1:27" }));
    const line = await screen.findByRole("button", { current: "location" });
    expect(line.querySelector(".verse-num")).toHaveTextContent("27");
    expect(line).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Back to saved verses" }));
    expect(screen.getByRole("button", { name: "Genesis 1:27" })).toHaveFocus();
  });

  it("lets search open a passage directly and keeps the query on return", async () => {
    start();
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    const input = screen.getByRole("searchbox");
    fireEvent.change(input, { target: { value: "genesis 1:3" } });
    fireEvent.submit(input.form);
    expect(await screen.findByRole("button", { current: "location" })).toHaveTextContent(
      "Let there be light",
    );
    fireEvent.click(screen.getByRole("button", { name: "Back to search" }));
    expect(screen.getByRole("searchbox")).toHaveValue("genesis 1:3");
    expect(fetch).not.toHaveBeenCalled();
  });
});

it("resolves every topic and cross-reference, including Psalm and numbered books", () => {
  const refs = TOPIC_CATEGORIES.flatMap((cat) => cat.topics.flatMap((t) => t.verses));
  for (const ref of [...refs, ...Object.values(CROSS_REFERENCES).flat()]) {
    expect(parsePassage(ref), ref).toBeTruthy();
  }
  expect(parsePassage("Psalm 23:4").book.name).toBe("Psalms");
  expect(parsePassage("Genesis 51")).toBeNull();
});

it("offers a reading for each day counted by plan progress", () => {
  for (const plan of READING_PLANS) expect(plan.readings, plan.id).toHaveLength(plan.duration);
});
