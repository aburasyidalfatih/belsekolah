import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#020817] flex items-center justify-center p-4">
          <div className="bg-destructive/10 border border-destructive rounded-xl p-6 max-w-xl w-full text-foreground">
            <h2 className="text-xl font-bold text-destructive mb-2">Terjadi Kesalahan Aplikasi</h2>
            <p className="text-sm text-muted-foreground mb-4">Mohon maaf, aplikasi SchoolPro TV mengalami kendala.</p>
            <pre className="bg-black/50 p-4 rounded text-xs text-red-400 overflow-auto max-h-60 mb-4 font-mono">
              {this.state.error?.toString()}
            </pre>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              Muat Ulang Aplikasi
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
