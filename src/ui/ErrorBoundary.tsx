import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="screen empty">
        <p className="h-section">Что-то сломалось</p>
        <p className="muted">Шкаф на месте, он хранится отдельно. Перезапусти приложение.</p>
        <p className="small muted">{this.state.error.message}</p>
        <button className="btn btn-primary" onClick={() => location.reload()}>Перезапустить</button>
      </main>
    );
  }
}
