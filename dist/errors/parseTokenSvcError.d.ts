export interface TokenSvcError {
    status: number | null;
    code: string;
    field: string | null;
    message: string;
}
export declare function parseTokenSvcError(err: unknown): TokenSvcError;
//# sourceMappingURL=parseTokenSvcError.d.ts.map