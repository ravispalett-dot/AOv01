import React from 'react';
import { RefreshCw, RotateCcw } from 'lucide-react';
import {
  isDynamicImportError,
  isStaleReactRuntimeError,
  triggerGuardedChunkReload,
} from '../utils/lazyWithRetry';

interface ChunkErrorBoundaryProps {
  children: React.ReactNode;
  resetKey?: string;
  silent?: boolean;
}

interface ChunkErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  retryNonce: number;
}

export class ChunkErrorBoundary extends React.Component<
  ChunkErrorBoundaryProps,
  ChunkErrorBoundaryState
> {
  constructor(props: ChunkErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, retryNonce: 0 };
  }

  static getDerivedStateFromError(error: Error): Partial<ChunkErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidUpdate(prevProps: ChunkErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  componentDidCatch(error: Error): void {
    if (isDynamicImportError(error) || isStaleReactRuntimeError(error)) {
      if (triggerGuardedChunkReload()) {
        return;
      }
    }
    console.error('View module load error caught by boundary:', error);
  }

  private handleRetry = () => {
    this.setState((prev) => ({
      hasError: false,
      error: null,
      retryNonce: prev.retryNonce + 1,
    }));
  };

  private handleReload = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      if (this.props.silent) {
        return null;
      }

      const isChunkFailure =
        isDynamicImportError(this.state.error) || isStaleReactRuntimeError(this.state.error);

      return (
        <div className="min-h-[60vh] flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700 border border-amber-200/80">
              <RefreshCw className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              {isChunkFailure ? 'Refreshing this view' : 'Something went wrong loading this view'}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {isChunkFailure
                ? 'A newer version of this section is available or the connection was briefly interrupted.'
                : 'We ran into a temporary issue while rendering this page. You can retry or reload.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={this.handleRetry}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-stone-50 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Try Again</span>
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1E38] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132E52] transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reload Page</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return <React.Fragment key={this.state.retryNonce}>{this.props.children}</React.Fragment>;
  }
}
