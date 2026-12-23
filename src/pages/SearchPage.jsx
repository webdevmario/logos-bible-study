import { useEffect, useState, useRef } from "react";
import { searchBible } from "../api";
import { Icon, LoadingSpinner, VerseDisplay } from "../components";
import { parsePassage } from "../constants/passage";
import { useApp } from "../context/AppContext";

export default function SearchPage() {
  const { translation, search, setSearch, openReference } = useApp();
  const { query, results, term } = search;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const request = useRef(null);
  const code = translation.id === "kjv" ? "KJV" : "WEB";
  useEffect(() => () => request.current?.abort(), []);
  function edit(value) {
    request.current?.abort();
    setLoading(false);
    setError(false);
    setSearch({ query: value });
  }
  async function submit(e) {
    e.preventDefault();
    const term = query.trim();
    if (parsePassage(term)) return openReference(term, "search");
    if (!term || loading) return;
    const controller = new AbortController();
    request.current = controller;
    setSearch({ query });
    setLoading(true);
    setError(false);
    try {
      const results = await searchBible(term, translation.id, { signal: controller.signal });
      if (!controller.signal.aborted) setSearch({ query, term, results });
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }
  return (
    <>
      <h1>Search the Bible</h1>
      <form onSubmit={submit} className="row search-bar">
        <div className="filter">
          <Icon name="search" size={20} />
          <input
            type="search"
            className="search-input"
            value={query}
            onChange={(e) => edit(e.target.value)}
            required
            aria-label="Keyword or passage"
            placeholder="Word or passage"
            autoFocus
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                edit("");
                document.querySelector(".search-input").focus();
              }}
            >
              <Icon name="x" />
            </button>
          )}
        </div>
        <button className="primary">Search</button>
      </form>
      <p className="secondary">Search for a word in {code} or open a passage like John 3:16.</p>
      {loading && <LoadingSpinner message="Searching…" />}
      {error && (
        <div className="error-msg" role="alert">
          <Icon name="alert" />
          Search failed. Check your connection and try again.
        </div>
      )}
      {results && (
        <>
          <h2 role="status">
            {results.total > results.verses.length
              ? `First ${results.verses.length} of ${results.total}`
              : results.verses.length || "No"}{" "}
            {results.total === 1 ? "result" : "results"} for “{term}” in {results.searchedIn}
          </h2>
          {results.verses.map((v) => (
            <VerseDisplay
              key={v.book_name + v.chapter + ":" + v.verse}
              verse={v}
              highlightTerm={term}
            />
          ))}
        </>
      )}
    </>
  );
}
