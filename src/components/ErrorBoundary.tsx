import * as React from "react";

interface Props { children: React.ReactNode }
interface State { hasError: boolean; error: any }

class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, info: any) {
    // Log to console — can be extended to Sentry etc.
    console.error('ErrorBoundary caught error', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 bg-red-50 rounded text-sm text-red-700">
          <div className="font-semibold mb-2">Something went wrong loading this part of the app.</div>
          <div className="mb-3">Error: {String(this.state.error?.message ?? this.state.error)}</div>
          <div className="flex gap-2">
            <button
              className="px-3 py-1 rounded bg-white border text-sm"
              onClick={() => window.location.reload()}
            >Reload</button>
            <button
              className="px-3 py-1 rounded bg-white border text-sm"
              onClick={() => this.setState({ hasError: false, error: null })}
            >Dismiss</button>
          </div>
        </div>
      );
    }

    return this.props.children as React.ReactElement;
  }
}

export default ErrorBoundary;
