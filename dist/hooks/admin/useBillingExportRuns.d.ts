import { BillingExportRunRowDTO } from '../../types';
export interface BillingExportRunsResponse {
    items: BillingExportRunRowDTO[];
    nextCursor: string | null;
}
export declare function useBillingExportRuns(args?: {
    orgId?: string;
}): import('@tanstack/react-query').UseInfiniteQueryResult<import('@tanstack/query-core').InfiniteData<BillingExportRunsResponse, unknown>, Error>;
//# sourceMappingURL=useBillingExportRuns.d.ts.map