import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import App from "../App";
import ErrorScreen from "../components/ErrorScreen";
import { AppProvider } from "../context/AppContext";
import { useLocalStorage } from "../hooks";
import { readJson, writeJson } from "../storage";

const warning = /isn’t letting Logos save/;

function start() {
  render(
    <AppProvider>
      <App />
    </AppProvider>,
  );
}

function refuseToSave() {
  return vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("full", "QuotaExceededError");
  });
}

/** What the browser does in this tab when another tab saves. */
function saveInAnotherTab(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  act(() => window.dispatchEvent(new StorageEvent("storage", { key })));
}

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  localStorage.clear();
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  writeJson("test", true); // saving works again
});

describe("when the browser refuses to save", () => {
  it("says so, and stops once a save works", async () => {
    start();
    await screen.findByText(/^In the beginning,/);
    expect(screen.queryByText(warning)).toBeNull();
    const refused = refuseToSave();
    fireEvent.click(screen.getByText(/^In the beginning,/));
    fireEvent.click(screen.getByText("Save verse"));
    expect(screen.getByText(warning)).toBeVisible();
    refused.mockRestore();
    fireEvent.click(screen.getByRole("button", { name: "Saved", pressed: true }));
    expect(screen.queryByText(warning)).toBeNull();
  });

  it("keeps the reading plan open when a day is ticked", () => {
    start();
    fireEvent.click(screen.getByRole("button", { name: "Plans" }));
    fireEvent.click(document.querySelector(".plan-card"));
    refuseToSave();
    fireEvent.click(screen.getAllByRole("button", { name: "Mark complete" })[0]);
    expect(screen.getAllByRole("button", { name: "Mark incomplete" })).toHaveLength(1);
    expect(screen.getByText(warning)).toBeVisible();
  });
});

describe("saved data", () => {
  it("falls back when it's missing, empty or damaged", () => {
    localStorage.setItem("damaged", "{oops");
    localStorage.setItem("empty", "null");
    expect(["missing", "damaged", "empty"].map((key) => readJson(key, "fallback"))).toEqual(
      Array(3).fill("fallback"),
    );
  });

  it("adds to what another tab saved instead of replacing it", () => {
    const { result } = renderHook(() => useLocalStorage("list", []));
    saveInAnotherTab("list", ["theirs"]);
    act(() => result.current[1]((prev) => [...prev, "mine"]));
    expect(result.current[0]).toEqual(["theirs", "mine"]);
    expect(readJson("list")).toEqual(["theirs", "mine"]);
  });

  it("ignores other keys, and leaves this tab's settings alone", () => {
    const list = renderHook(() => useLocalStorage("list", []));
    const setting = renderHook(() => useLocalStorage("setting", "web", { followTabs: false }));
    localStorage.setItem("list", '["unannounced"]');
    saveInAnotherTab("setting", "kjv");
    expect(list.result.current[0]).toEqual([]);
    expect(setting.result.current[0]).toBe("web");
  });
});

describe("two tabs", () => {
  it("keeps each tab's own translation and text size", async () => {
    start();
    await screen.findByText(/^In the beginning,/);
    saveInAnotherTab("logos_translation", "kjv");
    saveInAnotherTab("logos_type_size", "Large");
    expect(screen.getByRole("button", { name: "Translation, WEB" })).toBeVisible();
    expect(document.querySelector(".scripture").dataset.size).toBe("Regular");
  });
});

describe("ErrorScreen", () => {
  it("replaces a broken page with a way back", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const Broken = () => {
      throw new Error("broken");
    };
    render(
      <ErrorScreen>
        <Broken />
      </ErrorScreen>,
    );
    expect(screen.getByRole("heading", { name: "That page didn’t open" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Open Logos again" })).toBeVisible();
  });
});
