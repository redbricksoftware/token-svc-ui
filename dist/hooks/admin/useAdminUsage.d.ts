import { UsageEventRowDTO } from '../../types';
export interface UseAdminUsageArgs {
    orgId: string;
    from: string;
    to: string;
    pageSize?: number;
}
interface Page {
    items: UsageEventRowDTO[];
    nextCursor: string | null;
}
export declare function useAdminUsage({ orgId, from, to, pageSize }: UseAdminUsageArgs): import('@tanstack/react-query').UseInfiniteQueryResult<import('@tanstack/query-core').InfiniteData<Page, unknown>, Error>;
export {};
//# sourceMappingURL=useAdminUsage.d.ts.map