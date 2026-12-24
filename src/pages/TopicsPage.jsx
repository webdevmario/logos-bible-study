import { useState, useEffect } from "react";
import { fetchVerse } from "../api";
import { Icon } from "../components";
import { TOPIC_CATEGORIES } from "../constants";
import { useApp } from "../context/AppContext";

function Passages({ topic, translation }) {
  const { openReference } = useApp();
  const [texts, setTexts] = useState({});
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      for (const ref of topic.verses) {
        if (controller.signal.aborted) return;
        let text;
        try {
          const data = await fetchVerse(ref, translation.id, { signal: controller.signal });
          text = data.text;
        } catch {
          text = null;
        }
        if (!controller.signal.aborted) setTexts((prev) => ({ ...prev, [ref]: text || null }));
      }
    }
    void load(); // each passage handles its own failure
    return () => controller.abort();
  }, [topic, translation]);
  return topic.verses.map((ref) => (
    <article className="entry" key={ref}>
      <div className="row spread wrap">
        <h2>{ref}</h2>
        <button className="text-link" data-passage={ref} onClick={() => openReference(ref, topic.label)}>
          Read in context
          <Icon name="chevronRight" />
        </button>
      </div>
      {texts[ref] === null ? (
        <div className="error-msg">
          <Icon name="alert" />
          Preview unavailable. Open the chapter to try again.
        </div>
      ) : (
        <p className="scripture">{texts[ref] || "Loading…"}</p>
      )}
    </article>
  ));
}

export default function TopicsPage() {
  const { topic, setTopic, translation } = useApp();
  useEffect(() => {
    document.querySelector(".content-area").scrollTop = 0;
  }, [topic]);
  if (topic)
    return (
      <>
        <button className="back-link" onClick={() => setTopic(null)}>
          <Icon name="chevronLeft" />
          All topics
        </button>
        <h1>{topic.label}</h1>
        <Passages key={translation.id} topic={topic} translation={translation} />
      </>
    );
  return (
    <>
      <h1>What does the Bible say?</h1>
      {TOPIC_CATEGORIES.map((cat) => (
        <section key={cat.name}>
          <h2>{cat.name}</h2>
          <div className="topic-grid">
            {cat.topics.map((item) => (
              <button className="spread" key={item.label} onClick={() => setTopic(item)}>
                {item.label}
                <Icon name="chevronRight" />
              </button>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
