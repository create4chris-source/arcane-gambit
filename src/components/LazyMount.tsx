import React, { Suspense, useRef } from 'react';

interface BoundaryState {
  failed: boolean;
}

export class LoadErrorBoundary extends React.Component<{ children: React.ReactNode }, BoundaryState> {
  declare props: { children: React.ReactNode };
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="fixed inset-x-4 top-[calc(env(safe-area-inset-top)+1rem)] z-50 min-h-[52px] px-4 slab text-[15px] text-ivory cursor-pointer"
      >
        This screen did not load. Tap to reload the app.
      </button>
    );
  }
}

/** Loads a sheet's code the first time it opens, then keeps it mounted so it can animate closed. */
export const LazyMount: React.FC<{ when: boolean; children: React.ReactNode }> = ({ when, children }) => {
  const opened = useRef(false);
  if (when) opened.current = true;
  if (!opened.current) return null;
  return (
    <LoadErrorBoundary>
      <Suspense fallback={null}>{children}</Suspense>
    </LoadErrorBoundary>
  );
};
