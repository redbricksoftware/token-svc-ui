import { UsageEventRowDTO } from '../../types';
export interface UseOrgUsageArgs {
    orgId: string;
    from: string;
    to: string;
    pageSize?: number;
}
interface Page {
    items: UsageEventRowDTO[];
    nextCursor: string | null;
}
export declare function useOrgUsage({ orgId, from, to, pageSize }: UseOrgUsageArgs): import('@tanstack/react-query').UseInfiniteQueryResult<import('@tanstack/query-core').InfiniteData<Page, unknown>, Error>;
export {};
//# sourceMappingURL=useOrgUsage.d.ts.map