import { OrgDescendantRowDTO, OrgRowDTO, OrgTreeNodeDTO, ReparentOrgDTO } from '../../types';
export interface OrgDescendantsListResponse {
    items: OrgDescendantRowDTO[];
    nextCursor: string | null;
}
export declare function useOrgTree(orgId: string | undefined): import('@tanstack/react-query').UseQueryResult<OrgTreeNodeDTO, Error>;
export declare function useOrgDescendants(orgId: string | undefined): import('@tanstack/react-query').UseQueryResult<OrgDescendantsListResponse, Error>;
export declare function useReparentOrg(orgId: string): import('@tanstack/react-query').UseMutationResult<OrgRowDTO, unknown, ReparentOrgDTO, unknown>;
//# sourceMappingURL=useOrgHierarchy.d.ts.map