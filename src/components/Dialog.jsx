import { useId, useLayoutEffect, useRef } from "react";
import Icon from "./Icon";

export default function Dialog({ title, onClose, children, actions, className = "" }) {
  const ref = useRef(null);
  const id = useId();
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    dialog.querySelector("[data-initial]")?.focus();
    return () => dialog.close();
  }, []);
  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- a click outside closes it; the keyboard has Escape and the Close button
    <dialog
      ref={ref}
      className={className}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="sheet">
        <header className="row spread">
          <h2 id={id}>{title}</h2>
          <button aria-label="Close" onClick={onClose}>
            <Icon name="x" size={24} />
          </button>
        </header>
        <div className="sheet-body">{children}</div>
        {actions && <footer className="row wrap">{actions}</footer>}
      </div>
    </dialog>
  );
}
