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
        className="fixed inset-x-4 bottom-4 z-50 min-h-[48px] px-4 rounded-xl bg-[#141824] ring-1 ring-[#D4AF37]/50 text-[14px] text-[#F4EFE6] cursor-pointer"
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
