/**
 * Convenience invalidation hook for host apps that want to refresh token-svc
 * widgets immediately after an AI call settles, a top-up succeeds, or a plan
 * changes (complementing `refetchInterval`).
 */
export declare function useInvalidateTokenSvc(): {
    invalidateAll: () => Promise<void>;
    invalidateOrg: (orgId: string) => Promise<[void, void]>;
    invalidateAdmin: () => Promise<void>;
    invalidateCatalog: () => Promise<[void, void]>;
};
//# sourceMappingURL=useInvalidateTokenSvc.d.ts.map