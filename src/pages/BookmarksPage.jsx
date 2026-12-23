import { Icon } from "../components";
import { useApp } from "../context/AppContext";

export default function BookmarksPage() {
  const { bookmarks, previews, toggleBookmark, openReference, setActiveView } = useApp();
  return (
    <>
      <h1>Saved verses</h1>
      {!bookmarks.length && (
        <div className="empty">
          <p>Select a verse and choose “Save verse” to find it here later.</p>
          <button className="primary" onClick={() => setActiveView("read")}>
            <Icon name="read" />
            Open reader
          </button>
        </div>
      )}
      {bookmarks.map((ref) => (
        <article className="entry" key={ref}>
          <div className="row spread wrap">
            <button
              className="text-link"
              data-passage={ref}
              onClick={() => openReference(ref, "saved verses")}
            >
              <Icon name="bookmarkFilled" />
              {ref}
              <Icon name="chevronRight" />
            </button>
            <button
              className="neutral"
              onClick={() => {
                if (window.confirm("Remove " + ref + " from saved verses?")) toggleBookmark(ref);
              }}
            >
              <Icon name="x" />
              Remove
            </button>
          </div>
          {previews[ref] && (
            <p className="scripture">
              {previews[ref].text} <span className="secondary">{previews[ref].version}</span>
            </p>
          )}
        </article>
      ))}
    </>
  );
}
