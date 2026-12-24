import { useEffect, useState, useRef, useLayoutEffect } from "react";
import { Icon, NoteModal } from "./components";
import Dialog from "./components/Dialog";
import SaveNotice from "./components/SaveNotice";
import { useApp } from "./context/AppContext";
import {
  ReaderPage,
  SearchPage,
  TopicsPage,
  GreekStudyPage,
  TranslationsPage,
  NotesPage,
  BookmarksPage,
  ResourcesPage,
  ReadingPlansPage,
} from "./pages";

const pages = {
  read: ["Read", "read", ReaderPage],
  plans: ["Plans", "calendar", ReadingPlansPage],
  topics: ["Topics", "compass", TopicsPage],
  greek: ["Greek word studies", "globe", GreekStudyPage],
  translations: ["Translations", "layers", TranslationsPage],
  resources: ["Resources", "link", ResourcesPage],
  notes: ["Notes", "edit", NotesPage],
  bookmarks: ["Saved", "bookmark", BookmarksPage],
  search: ["Search", "search", SearchPage],
};
const study = ["greek", "translations", "resources"];
const more = ["topics", "notes", ...study];

export default function App() {
  const { activeView, setActiveView, noteModal, lastPassage } = useApp();
  const [menu, setMenu] = useState(null);
  const [focus, setFocus] = useState(false);
  const main = useRef(null);
  const [title, , Page] = pages[activeView] || pages.read;
  const quiet = activeView === "read" && focus;

  useLayoutEffect(() => {
    document.title = title + " | Logos Bible Study";
    main.current.scrollTop = 0;
    setMenu(null);
    setFocus(false);
  }, [activeView, title]);

  useEffect(() => {
    const id = lastPassage.current[activeView];
    if (!id) return;
    delete lastPassage.current[activeView];
    const link = Array.from(main.current.querySelectorAll("[data-passage]")).find(
      (el) => el.dataset.passage === id,
    );
    if (!link) return;
    const details = link.closest("details");
    if (details) details.open = true;
    link.scrollIntoView?.({ block: "center" });
    link.focus({ preventScroll: true });
  }, [activeView, lastPassage]);

  useEffect(() => {
    function onKey(e) {
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "Escape") setFocus(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (activeView === "search") document.querySelector(".search-input")?.focus();
        else setActiveView("search");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeView, setActiveView]);

  function link(id, cls = "") {
    const [label, icon] = pages[id];
    return (
      <button
        key={id}
        className={cls}
        aria-current={activeView === id ? "page" : undefined}
        onClick={() => {
          setMenu(null);
          if (activeView !== id) setActiveView(id);
        }}
      >
        <Icon name={icon} size={20} />
        {label}
        {id === "search" && <kbd aria-hidden="true">⌘ K</kbd>}
      </button>
    );
  }
  return (
    <div className={quiet ? "app-root quiet" : "app-root"}>
      {!quiet && (
        <header className="masthead">
          <div className="wordmark">
            <img src="/favicon.svg" width="40" height="40" alt="" />
            Logos
          </div>
          <nav aria-label="Main">
            {link("read")}
            {link("plans")}
            {link("topics", "wide")}
            <button
              className="wide"
              aria-haspopup="dialog"
              aria-expanded={menu === "Study"}
              aria-current={study.includes(activeView) ? "page" : undefined}
              onClick={() => setMenu("Study")}
            >
              <Icon name="study" size={20} />
              Study
              <Icon name="down" size={16} />
            </button>
            {link("notes", "wide notes-link")}
            {link("bookmarks")}
            {link("search", "search-link")}
            <button
              className="compact"
              aria-haspopup="dialog"
              aria-expanded={menu === "More"}
              aria-current={more.includes(activeView) ? "page" : undefined}
              onClick={() => setMenu("More")}
            >
              <Icon name="more" size={20} />
              More
            </button>
          </nav>
        </header>
      )}
      <SaveNotice />
      <main ref={main} className="content-area">
        {activeView === "read" ? (
          <ReaderPage focus={focus} setFocus={setFocus} />
        ) : (
          <div className="page">
            <Page />
          </div>
        )}
      </main>
      {menu && (
        <Dialog title={menu} onClose={() => setMenu(null)}>
          <div className="menu-list">{(menu === "More" ? more : study).map((id) => link(id))}</div>
        </Dialog>
      )}
      {noteModal && <NoteModal />}
    </div>
  );
}
