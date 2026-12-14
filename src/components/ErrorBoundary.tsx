import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  isPermissionError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, isPermissionError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let isPermissionError = false;
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (
        typeof parsed?.error === 'string' &&
        parsed.error.toLowerCase().includes('permission')
      ) {
        isPermissionError = true;
      }
    } catch {
      if (error.message.toLowerCase().includes('permission')) {
        isPermissionError = true;
      }
    }
    return { hasError: true, isPermissionError };
  }

  componentDidCatch(error: Error) {
    console.error('Application error boundary caught:', error.message);
  }

  private handleReset = () => {
    this.setState({ hasError: false, isPermissionError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] bg-primary-background text-primary-text flex items-center justify-center p-unit-6">
          <div className="w-full max-w-md rounded-md bg-secondary-background border border-white/[0.12] p-unit-6 space-y-unit-4">
            <span className="font-mono text-label-sm uppercase text-error block">
              {this.state.isPermissionError ? 'ACCESS RESTRICTED' : 'UNEXPECTED ERROR'}
            </span>
            <h1 className="font-headline text-title-lg text-primary-text">
              {this.state.isPermissionError
                ? 'Unable to access this data'
                : 'Something interrupted the view'}
            </h1>
            <p className="font-body text-body-md text-secondary-text">
              {this.state.isPermissionError
                ? 'Your account does not currently have permission for that request. Sign in with a verified Google account or return to the main view.'
                : 'Please retry to restore the interface.'}
            </p>
            <div className="pt-unit-2 flex items-center gap-unit-3">
              <button
                type="button"
                onClick={this.handleReset}
                className="px-unit-4 h-10 rounded-sm bg-primary text-on-primary font-body text-label-lg font-medium hover:brightness-110 transition-all"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-unit-4 h-10 rounded-sm bg-elevated-surface border border-white/[0.12] text-primary-text font-body text-label-lg font-medium hover:bg-surface-container-high transition-all"
              >
                Reload page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
