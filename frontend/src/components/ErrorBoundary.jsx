import React from 'react';

/** Shows a readable message instead of a blank page if any screen throws while rendering. */
export default class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('UI error:', error, info?.componentStack); }
  render() {
    if (!this.state.error) return this.props.children;
    if (this.props.inline) {
      return (
        <div className="empty-state" style={{ padding: 24, fontSize: '0.86rem' }}>
          {this.props.label || 'This section'} could not be displayed: {String(this.state.error?.message || this.state.error)}
        </div>
      );
    }
    return (
      <div className="container" style={{ padding: '60px 24px', maxWidth: 640 }}>
        <div className="card" style={{ padding: 28 }}>
          <h3>Something went wrong on this page</h3>
          <p style={{ color: 'var(--color-text-muted)' }}>{String(this.state.error?.message || this.state.error)}</p>
          <button className="btn btn-primary" onClick={() => { this.setState({ error: null }); window.location.assign('/'); }}>Back to home</button>
        </div>
      </div>
    );
  }
}
