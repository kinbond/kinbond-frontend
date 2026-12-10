import { Component, type ErrorInfo, type ReactNode } from 'react';
import { href, type Page } from '../router';

const PAGES: [Page, string][] = [
  ['overview', 'Overview'],
  ['register', 'Register'],
  ['portfolio', 'Portfolio'],
  ['transfer', 'Transfer'],
];

interface Props {
  resetKey: string;
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Page render error:', error, info.componentStack);
  }

  override componentDidUpdate(prevProps: Props) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error !== null) {
      this.setState({ error: null });
    }
  }

  override render() {
    if (!this.state.error) return this.props.children;
    const message = this.state.error.message || 'An unexpected error occurred while rendering this page.';
    return (
      <section className="card" role="alert" aria-label="Page error">
        <h1>Something went wrong</h1>
        <p className="lede">This page ran into an unexpected problem: {message}</p>
        <div className="row" style={{ gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <button type="button" className="primary" onClick={() => window.location.reload()}>
            Reload
          </button>
          <button type="button" className="ghost" onClick={() => this.setState({ error: null })}>
            Try again
          </button>
        </div>
        <p className="small muted">Or jump to another page:</p>
        <nav className="row" aria-label="Recovery navigation" style={{ gap: '0.75rem', flexWrap: 'wrap' }}>
          {PAGES.filter(([p]) => p !== this.props.resetKey).map(([p, label]) => (
            <a key={p} href={href(p)}>
              {label}
            </a>
          ))}
        </nav>
      </section>
    );
  }
}
