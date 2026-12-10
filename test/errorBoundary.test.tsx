import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ErrorBoundary } from '../src/components/ErrorBoundary';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function Boom({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error('Horizon returned malformed JSON');
  return <p>Healthy page content</p>;
}

describe('ErrorBoundary', () => {
  it('renders a friendly fallback with reload button and links, and clears when navigating to another page', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { rerender } = render(
      <div>
        <header>Kinbond Header</header>
        <ErrorBoundary resetKey="register">
          <Boom shouldThrow={true} />
        </ErrorBoundary>
      </div>,
    );

    expect(screen.getByText('Kinbond Header')).toBeTruthy();
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByText(/Horizon returned malformed JSON/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Overview' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Transfer' })).toBeTruthy();

    rerender(
      <div>
        <header>Kinbond Header</header>
        <ErrorBoundary resetKey="overview">
          <Boom shouldThrow={false} />
        </ErrorBoundary>
      </div>,
    );

    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText('Healthy page content')).toBeTruthy();
  });
});
