import { useIsSaved } from "../storage";
import Icon from "./Icon";

/** Says when the browser refuses to save, so nobody loses notes without knowing. */
export default function SaveNotice() {
  const saved = useIsSaved();
  return (
    <div role="alert">
      {!saved && (
        <p className="error-msg save-notice">
          <Icon name="alert" />
          This browser isn’t letting Logos save. New notes, saved verses and reading progress will be lost
          when you close it.
        </p>
      )}
    </div>
  );
}
