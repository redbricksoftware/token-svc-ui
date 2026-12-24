import { default as React } from 'react';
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
export declare class TokenSvcErrorBoundary extends React.Component<TokenSvcErrorBoundaryProps, State> {
    state: State;
    static getDerivedStateFromError(error: Error): State;
    componentDidCatch(error: Error, info: React.ErrorInfo): void;
    componentDidUpdate(prev: TokenSvcErrorBoundaryProps): void;
    reset: () => void;
    render(): string | number | bigint | boolean | Iterable<React.ReactNode> | Promise<string | number | bigint | boolean | React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | null | undefined> | React.JSX.Element | null | undefined;
}
export {};
//# sourceMappingURL=TokenSvcErrorBoundary.d.ts.map