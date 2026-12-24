import { useSyncExternalStore } from "react";

let saved = true;
const listeners = new Set();

/** Reads a saved value. Missing or damaged data gives the fallback. */
export function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch (e) {
    console.warn(`Couldn't read "${key}"`, e);
    return fallback;
  }
}

/** Saves a value in this browser. When the browser refuses (full, or storage is off), SaveNotice says so. */
export function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    saved = true;
  } catch (e) {
    console.warn(`Couldn't save "${key}"`, e);
    saved = false;
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Whether the last change was saved. */
export const useIsSaved = () => useSyncExternalStore(subscribe, () => saved);
