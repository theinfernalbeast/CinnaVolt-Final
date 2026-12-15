import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  React.PropsWithChildren,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#06060A] text-[#F8FAFC] flex items-center justify-center px-6 text-center">
          <div className="max-w-md rounded-2xl bg-[#0F0E17] p-8">
            <p className="text-xs font-semibold tracking-wide text-[#FFD000]">
              Cinnavolt
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight">
              Something went wrong.
            </h1>
            <p className="mt-3 text-sm text-[#A1A1AA]">
              Please reload the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-lg bg-gradient-to-r from-[#FFD000] to-[#FF8A00] px-5 py-2.5 text-sm font-bold text-[#06060A] cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
