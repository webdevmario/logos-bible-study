import { TRANSLATIONS } from "../constants";
import { Icon } from "../components";
import { useApp } from "../context/AppContext";

export default function TranslationsPage() {
  const { translation, setTranslation } = useApp();
  return (
    <>
      <h1>Bible translations</h1>
      <p>
        Choose a translation for the reader. Some books are unavailable in the Open English Bible.
      </p>
      <div className="menu-list translations">
        {TRANSLATIONS.map((t) => (
          <button key={t.id} aria-pressed={translation === t} onClick={() => setTranslation(t)}>
            <span className="row spread">
              <span className="entry-title">
                {t.name} ({t.abbr})
              </span>
              {translation === t && <Icon name="check" size={24} />}
            </span>
            <span className="secondary">{t.philosophy}</span>
            <span>{t.desc}</span>
          </button>
        ))}
      </div>
    </>
  );
}
