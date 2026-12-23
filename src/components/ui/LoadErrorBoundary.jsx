import { Component } from "react";

// Without a boundary, a page chunk that fails to load unmounts the whole app
// and leaves a blank screen. index.html has already tried one reload by the
// time this stays on screen.
export class LoadErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const { B } = this.props;
    return (
      <div role="alert" style={{ padding: 40, textAlign: "center", fontFamily: B.font }}>
        <h2 style={{ margin: "0 0 8px", fontSize: 16, color: B.text }}>This page did not load</h2>
        <p style={{ margin: "0 0 12px", fontSize: 12, color: B.textDim }}>Check your connection, then reload.</p>
        <button onClick={() => window.location.reload()} style={{ padding: "6px 12px", fontSize: 12, fontFamily: B.font, background: B.pri, color: "#fff", border: "none", borderRadius: 3, cursor: "pointer" }}>Reload</button>
      </div>
    );
  }
}
