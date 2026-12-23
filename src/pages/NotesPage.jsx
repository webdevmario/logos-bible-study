import { Icon } from "../components";
import { useApp } from "../context/AppContext";

export default function NotesPage() {
  const { notes, deleteNote, openNoteModal, openReference, setActiveView } = useApp();
  const entries = Object.entries(notes).sort((a, b) => b[1].updatedAt - a[1].updatedAt);
  return (
    <>
      <h1>Notes</h1>
      {!entries.length && (
        <div className="empty">
          <p>Select a verse and choose “Add note” to keep your thoughts here.</p>
          <button className="primary" onClick={() => setActiveView("read")}>
            <Icon name="read" />
            Open reader
          </button>
        </div>
      )}
      {entries.map(([ref, data]) => (
        <article className="entry" key={ref}>
          <div className="row spread wrap">
            <button
              className="text-link"
              data-passage={ref}
              onClick={() => openReference(ref, "notes")}
            >
              {ref}
              <Icon name="chevronRight" />
            </button>
            <span className="secondary">{new Date(data.updatedAt).toLocaleDateString()}</span>
          </div>
          <p className="note-text">{data.text}</p>
          <div className="row">
            <button onClick={() => openNoteModal(ref)}>
              <Icon name="edit" />
              Edit note
            </button>
            <button
              className="neutral"
              onClick={() => {
                if (window.confirm("Delete the note for " + ref + "? This can’t be undone."))
                  deleteNote(ref);
              }}
            >
              <Icon name="trash" />
              Delete note
            </button>
          </div>
        </article>
      ))}
    </>
  );
}
