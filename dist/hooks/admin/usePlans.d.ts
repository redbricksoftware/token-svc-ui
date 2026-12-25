import { AssignOrgPlanDTO, CreatePlanDTO, OrgEntitlementsSnapshotDTO, OrgPlanAssignmentDTO, PlanDTO, UpdatePlanDTO } from '../../types';
export declare function usePlans(): import('@tanstack/react-query').UseQueryResult<{
    items: PlanDTO[];
    nextCursor: string | null;
}, Error>;
export declare function useCreatePlan(): import('@tanstack/react-query').UseMutationResult<PlanDTO, unknown, CreatePlanDTO, unknown>;
export declare function useUpdatePlan(): import('@tanstack/react-query').UseMutationResult<PlanDTO, unknown, {
    id: string;
    body: UpdatePlanDTO;
}, unknown>;
export declare function useDeletePlan(): import('@tanstack/react-query').UseMutationResult<void, unknown, string, unknown>;
export declare function useOrgPlan(orgId: string): import('@tanstack/react-query').UseQueryResult<OrgPlanAssignmentDTO | null, Error>;
export declare function useAssignOrgPlan(orgId: string): import('@tanstack/react-query').UseMutationResult<OrgPlanAssignmentDTO, unknown, AssignOrgPlanDTO, unknown>;
export declare function useUnassignOrgPlan(orgId: string): import('@tanstack/react-query').UseMutationResult<void, unknown, void, unknown>;
export declare function useAdminOrgEntitlements(orgId: string): import('@tanstack/react-query').UseQueryResult<OrgEntitlementsSnapshotDTO, Error>;
//# sourceMappingURL=usePlans.d.ts.map