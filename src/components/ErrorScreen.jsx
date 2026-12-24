import { Component } from "react";

function reopen() {
  // Start from the last chapter, not the view that broke.
  window.history.replaceState(null, "");
  window.location.reload();
}

/** Shown instead of a blank page when something breaks. */
export default class ErrorScreen extends Component {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main className="page error-screen">
        <h1>That page didn’t open</h1>
        <p role="alert">Something went wrong. Your saved notes and verses are still in this browser.</p>
        <button className="primary" onClick={reopen}>
          Open Logos again
        </button>
      </main>
    );
  }
}
