import React from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { STRINGS } from '../../strings';

interface State {
  error: Error | null;
}

export interface TokenSvcErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: (err: Error, reset: () => void) => React.ReactNode;
  /** Called when a child throws, so the host can route the failure to its error sink. */
  onError?: (error: Error, info: React.ErrorInfo) => void;
  /** When any element of this array changes after an error, the boundary auto-resets. */
  resetKeys?: unknown[];
}

export class TokenSvcErrorBoundary extends React.Component<TokenSvcErrorBoundaryProps, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    // No console write from a distributed library — the host routes failures
    // via onError, and React already logs caught render errors in development.
    this.props.onError?.(error, info);
  }

  override componentDidUpdate(prev: TokenSvcErrorBoundaryProps) {
    if (
      this.state.error && this.props.resetKeys &&
      (prev.resetKeys?.length !== this.props.resetKeys.length ||
        this.props.resetKeys.some((k, i) => !Object.is(k, prev.resetKeys?.[i])))
    ) { this.reset(); }
  }

  reset = () => this.setState({ error: null });

  override render() {
    if (this.state.error) {
      if (this.props.fallback) return this.props.fallback(this.state.error, this.reset);
      return (
        <Card>
          <p className="text-sm text-red-700">{STRINGS.errors.unknown}</p>
          <div className="mt-3">
            <Button variant="secondary" size="sm" onClick={this.reset}>
              {STRINGS.cta.retry}
            </Button>
          </div>
        </Card>
      );
    }
    return this.props.children;
  }
}
