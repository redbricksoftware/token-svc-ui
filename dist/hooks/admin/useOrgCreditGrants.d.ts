import { CreditGrantRowDTO } from '../../types';
export interface CreditGrantsListResponse {
    items: CreditGrantRowDTO[];
    nextCursor: string | null;
}
export declare function useOrgCreditGrants(orgId: string | undefined, pageSize?: number): import('@tanstack/react-query').UseInfiniteQueryResult<import('@tanstack/query-core').InfiniteData<CreditGrantsListResponse, unknown>, Error>;
//# sourceMappingURL=useOrgCreditGrants.d.ts.map