import { useCallback, useEffect, useRef, useState } from "react";
import { readJson, writeJson } from "../storage";

/**
 * State that's kept in localStorage.
 * Lists such as notes also pick up changes from other tabs, so saving in one tab never undoes the other.
 * Settings pass `followTabs: false`: each tab keeps its own until it's reopened.
 */
export function useLocalStorage(key, initialValue, { followTabs = true } = {}) {
  const [initial] = useState(initialValue);
  const [value, setState] = useState(() => readJson(key, initial));
  const latest = useRef(value);

  const setValue = useCallback(
    (change) => {
      latest.current = typeof change === "function" ? change(latest.current) : change;
      setState(latest.current);
      writeJson(key, latest.current);
    },
    [key],
  );

  useEffect(() => {
    if (!followTabs) return undefined;
    function onStorage(e) {
      // The key is null when another tab clears everything.
      if (e.key !== key && e.key !== null) return;
      latest.current = readJson(key, initial);
      setState(latest.current);
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key, initial, followTabs]);

  return [value, setValue];
}
