import React from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    // Log structured error info without exposing raw stack traces in UI
    console.error('BrightMind ErrorBoundary caught error:', error.message, info.componentStack);
  }

  handleReload = (): void => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FDFBF7] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-5 shadow-lg">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center">
              <ShieldCheck className="w-7 h-7 text-emerald-800 dark:text-emerald-400" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                Let&apos;s Refresh Your Sanctuary
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                BrightMind ran into an unexpected hiccup. Your saved progress and journal entries remain safe on your device and in your private account.
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload BrightMind</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
