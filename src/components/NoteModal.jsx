import { useState } from "react";
import { useApp } from "../context/AppContext";
import Dialog from "./Dialog";

export default function NoteModal() {
  const {
    noteModal: { ref, existing, verseText },
    saveNote,
    closeNoteModal,
  } = useApp();
  const [text, setText] = useState(existing);
  function close() {
    if (text === existing || window.confirm("Discard changes to this note?")) closeNoteModal();
  }
  function save(e) {
    e.preventDefault();
    saveNote(ref, text.trim());
    closeNoteModal();
  }
  return (
    <Dialog
      title={ref}
      onClose={close}
      actions={
        <>
          <button className="primary" type="submit" form="note-form">
            Save note
          </button>
          <button onClick={close}>Cancel</button>
        </>
      }
    >
      {verseText && <blockquote>{verseText}</blockquote>}
      <form id="note-form" onSubmit={save}>
        <label>
          Note (required)
          <textarea
            data-initial
            value={text}
            rows={6}
            required
            onChange={(e) => {
              setText(e.target.value);
              e.target.setCustomValidity(e.target.value.trim() ? "" : "Write a note first.");
            }}
          />
        </label>
      </form>
    </Dialog>
  );
}
