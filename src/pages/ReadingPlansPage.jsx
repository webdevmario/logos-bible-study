import { useState, useCallback, useEffect, useRef } from "react";
import { Icon } from "../components";
import {
  READING_PLANS,
  ALL_BOOKS,
  GENRES,
  formatPassages,
  getReadingPlanProgress,
  saveReadingPlanProgress,
} from "../constants";
import { useApp } from "../context/AppContext";

function PlanCard({ plan, onSelect, progress }) {
  const completed = progress ? progress.completedDays.size : 0;
  const pct = Math.round((completed / plan.duration) * 100);

  return (
    <button className="plan-card" onClick={() => onSelect(plan)}>
      <div className="plan-card-top">
        <span className="plan-category">{plan.category}</span>
        <span className="plan-duration">{plan.duration} days</span>
      </div>
      <h3 className="plan-title">{plan.title}</h3>
      <p className="plan-desc">{plan.description}</p>
      {progress && (
        <div className="plan-progress">
          <div className="plan-progress-bar">
            <div className="plan-progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="plan-progress-label">
            {completed}/{plan.duration} days ({pct}%)
          </span>
        </div>
      )}
    </button>
  );
}

function scrollToTop() {
  const scroller = document.querySelector(".content-area");
  if (scroller) scroller.scrollTop = 0;
}

function PlanDetail({ plan, onBack }) {
  const { navigateInPlan, openPlan } = useApp();
  const lastReadRef = useRef(null);
  const [progress, setProgress] = useState(
    () => getReadingPlanProgress(plan.id) || { planId: plan.id, startDate: Date.now(), completedDays: new Set() },
  );

  // Coming back from the reader: return to the day that was open. Otherwise start at the top.
  useEffect(() => {
    const lastRead = lastReadRef.current;
    if (lastRead) {
      lastRead.scrollIntoView?.({ block: "center" });
      lastRead.focus({ preventScroll: true });
    } else {
      scrollToTop();
    }
  }, []);

  const toggleDay = useCallback(
    (dayNum) => {
      setProgress((prev) => {
        const next = { ...prev, completedDays: new Set(prev.completedDays) };
        if (next.completedDays.has(dayNum)) {
          next.completedDays.delete(dayNum);
        } else {
          next.completedDays.add(dayNum);
        }
        saveReadingPlanProgress(plan.id, next);
        return next;
      });
    },
    [plan.id],
  );

  const handleReadDay = useCallback(
    (reading) => {
      const first = reading.passages[0];
      if (!first) return;
      const bookData = ALL_BOOKS.find((b) => b.name === first.book);
      if (bookData) navigateInPlan(plan, reading, bookData, first.chapter);
    },
    [navigateInPlan, plan],
  );

  const completed = progress.completedDays.size;
  const pct = Math.round((completed / plan.duration) * 100);

  return (
    <div className="plan-detail">
      <button onClick={onBack} className="back-link">
        <Icon name="chevronLeft" size={16} /> All plans
      </button>
      <h2 className="topic-title">{plan.title}</h2>
      <p style={{ color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.5, margin: "0 0 16px" }}>
        {plan.description}
      </p>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <div className="plan-progress" style={{ flex: 1, minWidth: 200 }}>
          <div className="plan-progress-bar">
            <div className="plan-progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="plan-progress-label">
            {completed}/{plan.duration} days ({pct}%)
          </span>
        </div>
      </div>

      <div className="plan-readings">
        {plan.readings.map((reading) => {
          const isDone = progress.completedDays.has(reading.day);
          return (
            <div key={reading.day} className={`plan-reading-row ${reading.note ? "has-note" : ""} ${isDone ? "completed" : ""}`}>
              <button
                className={`plan-check ${isDone ? "checked" : ""}`}
                onClick={() => toggleDay(reading.day)}
                aria-label={isDone ? "Mark incomplete" : "Mark complete"}
              >
                {isDone && <Icon name="check" size={14} />}
              </button>
              <div className="plan-reading-info">
                <span className="plan-day-num">Day {reading.day}</span>
                <span className="plan-day-label">{reading.label}</span>
                {reading.note && (
                  <>
                    <span className="plan-day-passages">{formatPassages(reading.passages)}</span>
                    <p className="plan-day-note">{reading.note}</p>
                  </>
                )}
              </div>
              <button
                ref={reading.day === openPlan?.day ? lastReadRef : null}
                className="read-context-btn plan-read-btn"
                onClick={() => handleReadDay(reading)}
                aria-label={`Read day ${reading.day}: ${reading.label}`}
              >
                Read <Icon name="chevronRight" size={13} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function GenreGuide() {
  const { navigate } = useApp();
  return (
    <section className="genre-guide">
      <h2 className="genre-guide-title">Books by type of writing</h2>
      <p className="genre-guide-intro">
        The Bible is a library, not one long story. Knowing what kind of book you&apos;re opening
        helps.
      </p>
      {GENRES.map(({ name, description, books }) => (
        <details key={name} className="genre-group">
          <summary className="genre-summary">
            <span className="genre-heading">
              <span className="genre-name">{name}</span>
              <span className="genre-desc">{description}</span>
            </span>
            <span className="genre-count">
              {books.length} {books.length === 1 ? "book" : "books"}
            </span>
            <Icon name="chevronRight" size={18} className="genre-chevron" />
          </summary>
          <div className="genre-books">
            {books.map(({ book, about }) => (
              <button key={book.id} className="genre-book" onClick={() => navigate(book, 1)}>
                <span className="genre-book-name">{book.name}</span>
                <span className="genre-desc">{about}</span>
              </button>
            ))}
          </div>
        </details>
      ))}
    </section>
  );
}

export default function ReadingPlansPage() {
  const { openPlan, setOpenPlan } = useApp();
  const selectedPlan = READING_PLANS.find((plan) => plan.id === openPlan?.id);

  if (selectedPlan) {
    const closePlan = () => {
      setOpenPlan(null);
      scrollToTop();
    };
    return <PlanDetail plan={selectedPlan} onBack={closePlan} />;
  }

  return (
    <div className="plans-panel">
      <h2 style={{ margin: "0 0 4px", fontSize: 20, fontWeight: 500 }}>Reading plans</h2>
      <p style={{ margin: "0 0 24px", color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.5 }}>
        Structured daily reading to guide you through the Bible. Track your progress and read at your
        pace.
      </p>
      <div className="plans-grid">
        {READING_PLANS.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            onSelect={(selected) => setOpenPlan({ id: selected.id })}
            progress={getReadingPlanProgress(plan.id)}
          />
        ))}
      </div>
      <GenreGuide />
    </div>
  );
}
