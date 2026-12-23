import { useState } from "react";
import { GREEK_WORD_STUDIES } from "../constants";

export default function GreekStudyPage() {
  const [word, setWord] = useState("love");
  return (
    <>
      <h1>Greek word studies</h1>
      <div className="row wrap words">
        {Object.keys(GREEK_WORD_STUDIES).map((w) => (
          <button key={w} aria-pressed={word === w} onClick={() => setWord(w)}>
            {w}
          </button>
        ))}
      </div>
      {GREEK_WORD_STUDIES[word].map((entry) => (
        <article className="entry" key={entry.greek}>
          <div className="row wrap">
            <h2 lang="grc">{entry.greek}</h2>
            <strong>{entry.transliteration}</strong>
            {entry.strongs !== "N/A" && <span className="secondary">{entry.strongs}</span>}
          </div>
          <p>{entry.meaning}</p>
          <p className="secondary">{entry.usage}</p>
        </article>
      ))}
    </>
  );
}
