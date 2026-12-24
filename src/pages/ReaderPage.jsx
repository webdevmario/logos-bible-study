import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { fetchChapter } from "../api";
import { Icon, LoadingSpinner, Sidebar, VerseDisplay } from "../components";
import Dialog from "../components/Dialog";
import { ALL_BOOKS, TRANSLATIONS } from "../constants";
import { useApp } from "../context/AppContext";
import { useLocalStorage } from "../hooks";

function BookInfo({ book }) {
  const rows = [
    ["Testament", book.testament === "OT" ? "Old Testament" : "New Testament"],
    ["Author", book.author],
    ["Date written", book.date],
    ["Genre", book.genre],
    ["Chapters", book.chapters],
  ];
  return (
    <dl>
      {rows.map(([key, value]) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function PlanDayNav({ reading }) {
  const { book, chapter, navigate, returnTo, returnToPrevious } = useApp();
  const { passages } = reading;
  const index = passages.findIndex((p) => p.book === book.name && p.chapter === chapter);
  if (index < 0) return null;
  const next = passages[index + 1];
  return (
    <div className="plan-day-nav row spread wrap">
      <span>
        Day {reading.day}, chapter {index + 1} of {passages.length}
      </span>
      {next ? (
        <button
          className="primary"
          onClick={() =>
            navigate(
              ALL_BOOKS.find((b) => b.name === next.book),
              next.chapter,
              { returnTo },
            )
          }
        >
          Next: {next.book} {next.chapter}
          <Icon name="chevronRight" />
        </button>
      ) : (
        <button className="primary" onClick={returnToPrevious}>
          <Icon name="chevronLeft" />
          Back to plan
        </button>
      )}
    </div>
  );
}

function Passage({ size }) {
  const { book, chapter, translation, addToHistory, returnTo, navigate } = useApp();
  const [attempt, retry] = useState(0);
  const [verses, setVerses] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetchChapter(book.name, chapter, translation.id, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        if (!data.verses?.length) throw Error();
        setVerses(data.verses);
        addToHistory(book.id, chapter);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [book, chapter, translation, attempt, addToHistory]);

  if (error)
    return (
      <div className="error-msg" role="alert">
        <Icon name="alert" size={24} />
        <p>Couldn’t load this chapter. Check your connection or choose another translation.</p>
        <button
          onClick={() => {
            setError(false);
            retry((n) => n + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  if (!verses) return <LoadingSpinner message="Loading chapter…" />;
  return (
    <>
      <div className="scripture" data-size={size}>
        {verses.map((v) => (
          <VerseDisplay key={v.verse} verse={{ ...v, book_name: book.name, chapter }} />
        ))}
      </div>
      {returnTo?.reading && <PlanDayNav reading={returnTo.reading} />}
      <footer className="chapter-end row spread wrap">
        {chapter > 1 && (
          <button onClick={() => navigate(book, chapter - 1, { returnTo })}>
            <Icon name="chevronLeft" />
            {book.name} {chapter - 1}
          </button>
        )}
        {chapter < book.chapters && (
          <button onClick={() => navigate(book, chapter + 1, { returnTo })}>
            {book.name} {chapter + 1}
            <Icon name="chevronRight" />
          </button>
        )}
      </footer>
    </>
  );
}

export default function ReaderPage({ focus, setFocus }) {
  const { book, chapter, translation, setTranslation, returnTo, returnToPrevious, navigate } = useApp();
  const [modal, setModal] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [size, setSize] = useLocalStorage("logos_type_size", "Regular", { followTabs: false });
  const scroll = useRef(null);
  const name = book.name + " " + chapter;
  const close = () => setModal(null);
  const changeChapter = (ch) => {
    close();
    navigate(book, ch, { returnTo });
  };
  useLayoutEffect(() => {
    scroll.current.scrollTop = 0;
  }, [book, chapter, translation]);

  return (
    <div className="reader">
      {!collapsed && !focus && (
        <aside className="desktop-index">
          <Sidebar key={book.id} onClose={() => setCollapsed(true)} />
        </aside>
      )}
      <div className="reader-panel">
        <div className="toolbar">
          <div className="row">
            {!focus && (
              <button className="compact" aria-label="Open books" onClick={() => setModal("books")}>
                <Icon name="panel" size={22} />
              </button>
            )}
            {collapsed && !focus && (
              <button className="wide" onClick={() => setCollapsed(false)}>
                <Icon name="panel" size={20} />
                Books
              </button>
            )}
            <button
              onClick={() => changeChapter(chapter - 1)}
              aria-label="Previous chapter"
              disabled={chapter === 1}
            >
              <Icon name="chevronLeft" size={22} />
            </button>
            <button
              className={name.length > 10 ? "picker long-name" : "picker"}
              aria-label={"Select chapter, " + name}
              onClick={() => setModal("chapters")}
            >
              <span className="full-name">{name}</span>
              <span className="short-name">Ch. {chapter}</span>
              <Icon name="down" size={16} />
            </button>
            <button
              onClick={() => changeChapter(chapter + 1)}
              aria-label="Next chapter"
              disabled={chapter === book.chapters}
            >
              <Icon name="chevronRight" size={22} />
            </button>
            <span className="separator" />
            <button
              className="picker version"
              aria-label={"Translation, " + translation.abbr}
              onClick={() => setModal("versions")}
            >
              {translation.abbr}
              <Icon name="down" size={16} />
            </button>
          </div>
          <div className="row display-tools">
            <button aria-label={"About " + book.name} onClick={() => setModal("info")}>
              <Icon name="info" size={21} />
            </button>
            <button className="type-btn" aria-label="Text size" onClick={() => setModal("size")}>
              Aa
            </button>
            <span className="separator" />
            <button
              aria-label={focus ? "Exit focus mode" : "Focus mode"}
              aria-pressed={focus}
              onClick={() => setFocus(!focus)}
            >
              <Icon name={focus ? "shrink" : "expand"} size={20} />
            </button>
          </div>
        </div>
        <div className="reading-scroll" ref={scroll}>
          <article className="chapter">
            {returnTo && (
              <button className="back-link" onClick={returnToPrevious}>
                <Icon name="chevronLeft" />
                Back to {returnTo.reading ? "plan · " : ""}
                {returnTo.label}
              </button>
            )}
            <div className="engraving" aria-hidden="true" />
            <h1>{name}</h1>
            <div className="ornament" aria-hidden="true">
              <span />
            </div>
            <Passage key={name + translation.id} size={size} />
          </article>
        </div>
      </div>
      {modal === "books" && (
        <Dialog className="index-dialog" title="Books" onClose={close}>
          <Sidebar mobile onClose={close} />
        </Dialog>
      )}
      {modal === "info" && (
        <Dialog title={"About " + book.name} onClose={close}>
          <BookInfo book={book} />
          <p>Select a verse to save it, write a note or see related passages.</p>
        </Dialog>
      )}
      {modal === "chapters" && (
        <Dialog title={book.name} onClose={close}>
          <h3>Choose a chapter</h3>
          <div className="chapter-grid">
            {Array.from({ length: book.chapters }, (_, i) => (
              <button
                key={i}
                aria-current={chapter === i + 1 ? "page" : undefined}
                data-initial={chapter === i + 1 ? "" : undefined}
                onClick={() => changeChapter(i + 1)}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </Dialog>
      )}
      {modal === "versions" && (
        <Dialog title="Translation" onClose={close}>
          <div className="menu-list">
            {TRANSLATIONS.map((t) => (
              <button
                key={t.id}
                aria-pressed={t === translation}
                onClick={() => {
                  setTranslation(t);
                  close();
                }}
              >
                {t.name} ({t.abbr}) {t === translation && <Icon name="check" />}
              </button>
            ))}
          </div>
        </Dialog>
      )}
      {modal === "size" && (
        <Dialog title="Text size" onClose={close}>
          <div className="menu-list">
            {["Small", "Regular", "Large", "Extra large"].map((s) => (
              <button
                key={s}
                className="scripture"
                data-size={s}
                aria-pressed={size === s}
                onClick={() => {
                  setSize(s);
                  close();
                }}
              >
                {s} {s === size && <Icon name="check" />}
              </button>
            ))}
          </div>
        </Dialog>
      )}
    </div>
  );
}
