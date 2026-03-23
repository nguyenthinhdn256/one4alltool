import React from "react";

interface RendererErrorBoundaryProps {
  children: React.ReactNode;
}

interface RendererErrorBoundaryState {
  error?: Error;
  componentStack?: string;
}

export class RendererErrorBoundary extends React.Component<
  RendererErrorBoundaryProps,
  RendererErrorBoundaryState
> {
  state: RendererErrorBoundaryState = {};

  static getDerivedStateFromError(error: Error): RendererErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error("[renderer][ErrorBoundary] caught React error", {
      error,
      componentStack: info.componentStack
    });

    this.setState({
      error,
      componentStack: info.componentStack
    });
  }

  render(): React.ReactNode {
    if (this.state.error) {
      return (
        <div className="flex h-screen w-screen items-start justify-center bg-slate-950 p-6 text-slate-100">
          <div className="w-full max-w-4xl rounded-2xl border border-rose-800 bg-slate-900 p-6 shadow-2xl">
            <h1 className="text-xl font-semibold text-rose-400">Renderer crashed</h1>
            <p className="mt-2 text-sm text-slate-300">
              React đã bắt được lỗi ở renderer. Mở DevTools hoặc log main để xem chi tiết.
            </p>
            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs text-slate-200">
              <div className="font-medium text-rose-300">{this.state.error.name}</div>
              <div className="mt-2 whitespace-pre-wrap break-words">{this.state.error.message}</div>
              {this.state.error.stack ? (
                <pre className="mt-4 overflow-auto whitespace-pre-wrap text-[11px] text-slate-400">
                  {this.state.error.stack}
                </pre>
              ) : null}
              {this.state.componentStack ? (
                <pre className="mt-4 overflow-auto whitespace-pre-wrap text-[11px] text-slate-500">
                  {this.state.componentStack}
                </pre>
              ) : null}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
