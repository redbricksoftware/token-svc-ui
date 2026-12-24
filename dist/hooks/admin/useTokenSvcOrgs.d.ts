import { OrgRowDTO } from '../../types';
export interface OrgsListResponse {
    items: OrgRowDTO[];
    nextCursor: string | null;
}
export interface UseTokenSvcOrgsArgs {
    /** Reserved for future server-side filtering (e.g. org-name search). Unused today. */
    search?: string;
}
export declare function useTokenSvcOrgs(_args?: UseTokenSvcOrgsArgs): import('@tanstack/react-query').UseInfiniteQueryResult<import('@tanstack/query-core').InfiniteData<OrgsListResponse, unknown>, Error>;
//# sourceMappingURL=useTokenSvcOrgs.d.ts.map