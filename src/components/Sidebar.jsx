import { useState, useLayoutEffect, useRef } from "react";
import Icon from "./Icon";
import { BOOKS } from "../constants";
import { useApp } from "../context/AppContext";

export default function Sidebar({ onClose, mobile = false }) {
  const { book, navigate } = useApp();
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(book.testament);
  const selected = useRef(null);
  const filter = query.trim().toLowerCase();
  const groups = [
    ["OT", "Old Testament", BOOKS.old],
    ["NT", "New Testament", BOOKS.new],
  ].map(([key, name, books]) => ({
    key,
    name,
    books: books.filter((b) => b.name.toLowerCase().includes(filter)),
  }));
  useLayoutEffect(() => {
    if (!filter) selected.current?.scrollIntoView?.({ block: "nearest" });
  }, [expanded, filter]);
  return (
    <div className="book-index">
      {!mobile && (
        <header className="row spread">
          <h2>Books</h2>
          <button aria-label="Hide books" onClick={onClose}>
            <Icon name="panel" size={20} />
          </button>
        </header>
      )}
      <div className="filter">
        <Icon name="search" size={20} />
        <input
          type="search"
          autoComplete="off"
          aria-label="Find a book"
          placeholder="Find a book"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button aria-label="Clear book search" onClick={() => setQuery("")}>
            <Icon name="x" />
          </button>
        )}
      </div>
      {groups.every((g) => !g.books.length) && <p role="status">No books found</p>}
      <div className="testaments">
        {groups.map(({ key, name, books }) => {
          if (!books.length) return null;
          const open = !!filter || expanded === key;
          return (
            <section className={open ? "expanded" : ""} key={key}>
              {filter ? (
                <h3 className="eyebrow">{name}</h3>
              ) : (
                <button
                  className="testament eyebrow spread"
                  aria-expanded={open}
                  onClick={() => setExpanded(open ? null : key)}
                >
                  {name}
                  <Icon name={open ? "down" : "chevronRight"} />
                </button>
              )}
              {open && (
                <div className="book-list">
                  {books.map((b) => {
                    const active = b.id === book.id;
                    return (
                      <button
                        className="book-item spread"
                        key={b.id}
                        aria-current={active ? "page" : undefined}
                        ref={active ? selected : null}
                        onClick={() => {
                          navigate(b, 1);
                          setQuery("");
                          setExpanded(b.testament);
                          if (mobile) onClose();
                        }}
                      >
                        {b.name}
                        <span className="count">{b.chapters}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
