import { createContext, useContext, useState, useCallback, useRef } from "react";
import { BrowserRouter, useLocation, useNavigate } from "react-router-dom";
import { ALL_BOOKS, TRANSLATIONS } from "../constants";
import { parsePassage } from "../constants/passage";
import { useNotes, useBookmarks, useReadingHistory, useLocalStorage } from "../hooks";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  return (
    <BrowserRouter useTransitions={false}>
      <AppState>{children}</AppState>
    </BrowserRouter>
  );
}

function AppState({ children }) {
  const { notes, saveNote, deleteNote } = useNotes();
  const { bookmarks, toggleBookmark: toggle, isBookmarked } = useBookmarks();
  const { history, addToHistory } = useReadingHistory();
  const [version, setVersion] = useLocalStorage("logos_translation", "web");
  const translation = TRANSLATIONS.find((t) => t.id === version) || TRANSLATIONS[0];
  const [previews, setPreviews] = useLocalStorage("logos_previews", {});
  function toggleBookmark(ref, text) {
    const version = activeView === "search" ? search.results?.searchedIn : translation.abbr;
    setPreviews((prev) => {
      const next = { ...prev };
      if (isBookmarked(ref)) delete next[ref];
      else if (text) next[ref] = { text, version };
      return next;
    });
    toggle(ref);
  }
  const [noteModal, setNoteModal] = useState(null);
  const [search, setSearch] = useState({ query: "" });
  const [initial] = useState(() => history?.[0]);
  // The view that opened a passage can restore focus after either Back action.
  const lastPassage = useRef({});
  const { state } = useLocation();
  const go = useNavigate();
  const location = state || initial || {};
  const book = ALL_BOOKS.find((b) => b.id === location.book) || ALL_BOOKS[0];
  const chapter =
    Number.isInteger(location.chapter) && location.chapter >= 1 && location.chapter <= book.chapters
      ? location.chapter
      : 1;
  const { activeView = "read", openPlan, topic, verse, returnTo } = location;
  const position = { book: book.id, chapter, verse, openPlan, topic, returnTo };
  const show = (next, replace = false) =>
    go("/", { state: { ...position, activeView, ...next }, replace });
  const setActiveView = (view) => show({ activeView: view });
  const navigate = (target, ch, options = {}) =>
    show({
      activeView: "read",
      book: target.id,
      chapter: ch,
      verse: null,
      returnTo: null,
      ...options,
    });
  const openReference = (ref, label, originVerse) => {
    const target = parsePassage(ref);
    if (!target) return;
    if (activeView !== "read") lastPassage.current[activeView] = ref;
    const origin =
      activeView === "read"
        ? { book: book.id, chapter, verse: originVerse ?? verse, returnTo }
        : {};
    navigate(target.book, target.chapter, {
      verse: target.verse,
      returnTo: { view: activeView, label, ...origin },
    });
  };
  const navigateInPlan = (plan, reading, target, ch) => {
    lastPassage.current.plans = "day-" + reading.day;
    navigate(target, ch, {
      openPlan: { id: plan.id, day: reading.day },
      returnTo: { view: "plans", label: plan.title, reading },
    });
  };
  const returnToPrevious = () => {
    if (!returnTo) return;
    const { view, book: previous, chapter: ch, verse: line, returnTo: parent } = returnTo;
    show(
      {
        activeView: view,
        returnTo: parent,
        ...(previous ? { book: previous, chapter: ch, verse: line } : {}),
      },
      true,
    );
  };
  const openNoteModal = useCallback(
    (ref, verseText) => {
      setNoteModal({ ref, verseText, existing: notes[ref]?.text || "" });
    },
    [notes],
  );

  const value = {
    book,
    chapter,
    verse,
    translation,
    setTranslation: (t) => setVersion(t.id),
    activeView,
    setActiveView,
    returnTo,
    navigate,
    lastPassage,
    openReference,
    navigateInPlan,
    returnToPrevious,
    openPlan,
    setOpenPlan: (plan) => show({ openPlan: plan }),
    topic,
    setTopic: (selected) => show({ topic: selected }),
    search,
    setSearch,
    notes,
    saveNote,
    deleteNote,
    noteModal,
    openNoteModal,
    closeNoteModal: () => setNoteModal(null),
    bookmarks,
    previews,
    toggleBookmark,
    isBookmarked,
    history,
    addToHistory,
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
