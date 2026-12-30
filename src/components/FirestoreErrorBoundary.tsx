import React from 'react';
import {
  isDynamicImportError,
  isStaleReactRuntimeError,
  triggerGuardedChunkReload,
} from '../utils/lazyWithRetry';

interface State {
  hasError: boolean;
  message: string;
}

export class FirestoreErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred while syncing data.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    if (isDynamicImportError(error) || isStaleReactRuntimeError(error)) {
      if (triggerGuardedChunkReload()) {
        return;
      }
    }
    console.error('Application ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8F6F1] p-6">
          <div className="max-w-md w-full rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4 text-center">
            <h2 className="text-lg font-bold text-[#0B1E38]">Something went wrong</h2>
            <p className="text-sm text-slate-600">
              We ran into a sync or rendering issue. Please refresh the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0B1E38] text-white text-sm font-semibold hover:bg-[#0B556A] transition-colors cursor-pointer"
            >
              Reload ArtistOcean
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
