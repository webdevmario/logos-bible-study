import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import App from "../App";
import { AppProvider } from "../context/AppContext";
import { clearMemoryCache } from "../api/bibleApi";
import { ALL_BOOKS, GENRES, READING_PLANS, formatPassages } from "../constants";

describe("reading plan data", () => {
  it("only points at chapters that exist", () => {
    for (const plan of READING_PLANS) {
      for (const { passages } of plan.readings) {
        expect(passages.length).toBeGreaterThan(0);
        for (const { book, chapter } of passages) {
          const data = ALL_BOOKS.find((b) => b.name === book);
          expect(data, `${plan.id}: ${book}`).toBeTruthy();
          expect(chapter, `${plan.id}: ${book} ${chapter}`).toBeLessThanOrEqual(data.chapters);
        }
      }
    }
  });

  it("gives every highlights day an intro", () => {
    const plan = READING_PLANS.find((p) => p.id === "bible-highlights");
    expect(plan.readings).toHaveLength(30);
    expect(plan.readings.every((r) => r.note && r.label)).toBe(true);
  });

  it("formats passages as short references", () => {
    const at = (book, chapter) => ({ book, chapter });
    expect(formatPassages([at("Job", 1), at("Job", 2), at("Job", 38)])).toBe("Job 1–2, 38");
    expect(formatPassages([at("Luke", 2), at("John", 1)])).toBe("Luke 2; John 1");
  });
});

describe("genres", () => {
  it("puts every book in exactly one group, with a description", () => {
    const grouped = GENRES.flatMap((g) => g.books);
    expect(grouped).toHaveLength(ALL_BOOKS.length);
    expect(new Set(grouped.map((g) => g.book.id)).size).toBe(66);
    expect(grouped.every((g) => g.about)).toBe(true);
  });
});

describe("reading a plan day", () => {
  beforeEach(() => {
    clearMemoryCache();
    vi.stubGlobal(
      "fetch",
      vi.fn((url) =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              verses: [{ book_name: "x", chapter: 1, verse: 1, text: decodeURIComponent(url) }],
            }),
        }),
      ),
    );
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("steps through every chapter of the day, then returns to the plan", async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Plans" }));
    fireEvent.click(screen.getByRole("button", { name: /Bible highlights in 30 days/ }));
    fireEvent.click(screen.getByRole("button", { name: /Read day 23/ }));

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Luke 2");
    fireEvent.click(await screen.findByRole("button", { name: /Next: John 1/ }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("John 1");
    expect(await screen.findByText("Day 23, chapter 2 of 2")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Back to plan" }));
    expect(screen.getByRole("heading", { name: "Bible highlights in 30 days" })).toBeTruthy();
    expect(document.activeElement.getAttribute("aria-label")).toMatch(/^Read day 23/);
  });
});
