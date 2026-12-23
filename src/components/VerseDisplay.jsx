import { useRef, useState, useLayoutEffect } from "react";
import Icon from "./Icon";
import Dialog from "./Dialog";
import { getCrossReferences } from "../constants";
import { useApp } from "../context/AppContext";

function Highlight({ text, term }) {
  if (!term) return text;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text
    .split(new RegExp(`(${escaped})`, "gi"))
    .map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export default function VerseDisplay({ verse, highlightTerm }) {
  const {
    isBookmarked,
    toggleBookmark,
    notes,
    openNoteModal,
    openReference,
    verse: target,
    activeView,
  } = useApp();
  const [open, setOpen] = useState(false);
  const line = useRef(null);
  const ref = `${verse.book_name} ${verse.chapter}:${verse.verse}`;
  const saved = isBookmarked(ref);
  const note = notes[ref];
  const related = getCrossReferences(ref.replace(/^Psalms /, "Psalm "));
  const current = activeView === "read" && verse.verse === target;
  useLayoutEffect(() => {
    if (current) {
      line.current?.scrollIntoView?.({ block: target === 1 ? "nearest" : "center" });
      line.current?.focus({ preventScroll: true });
    }
  }, [current]);
  const actions = (
    <div className="row wrap verse-actions">
      <button aria-pressed={saved} onClick={() => toggleBookmark(ref, verse.text)}>
        <Icon name={saved ? "bookmarkFilled" : "bookmark"} />
        {saved ? "Saved" : "Save verse"}
      </button>
      <button
        onClick={() => {
          setOpen(false);
          openNoteModal(ref, verse.text);
        }}
      >
        <Icon name="edit" />
        {note ? "Edit note" : "Add note"}
      </button>
    </div>
  );

  if (highlightTerm)
    return (
      <article className="entry">
        <button
          className="text-link"
          data-passage={ref}
          onClick={() => openReference(ref, "search results")}
        >
          {ref}
          <Icon name="chevronRight" />
        </button>
        <p className="scripture">
          <Highlight text={verse.text} term={highlightTerm} />
        </p>
        {actions}
      </article>
    );

  return (
    <>
      <button
        ref={line}
        className="verse-row"
        aria-haspopup="dialog"
        aria-current={current ? "location" : undefined}
        onClick={() => {
          if (
            !window.getSelection()?.toString() ||
            !line.current.contains(window.getSelection()?.anchorNode)
          )
            setOpen(true);
        }}
      >
        <span className="verse-num">{verse.verse}</span>
        <span className="verse-text">
          {verse.text}
          <span className="markers">
            {saved && (
              <span aria-label="Saved" role="img">
                <Icon name="bookmarkFilled" size={16} />
              </span>
            )}
            {note && (
              <span aria-label="Has note" role="img">
                <Icon name="edit" size={16} />
              </span>
            )}
            {related.length > 0 && (
              <span role="img" aria-label="Cross-references">
                <Icon name="link" size={16} />
              </span>
            )}
          </span>
        </span>
      </button>
      {open && (
        <Dialog title={ref} onClose={() => setOpen(false)}>
          <blockquote>{verse.text}</blockquote>
          {actions}
          {note && <p className="note-text">{note.text}</p>}
          {related.length > 0 && (
            <section>
              <h3>Cross-references</h3>
              <div className="row wrap">
                {related.map((r) => (
                  <button
                    key={r}
                    className="text-link"
                    onClick={() => {
                      setOpen(false);
                      openReference(r, ref, verse.verse);
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </section>
          )}
        </Dialog>
      )}
    </>
  );
}
