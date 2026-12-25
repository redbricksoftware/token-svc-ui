import { CreateOrgFeeScheduleDTO, CreateOrgMeterCapDTO, OrgFeeScheduleDTO, OrgMeterCapDTO, UpdateOrgMeterCapDTO } from '../../types';
export declare function useOrgFeeSchedules(orgId: string | undefined): import('@tanstack/react-query').UseQueryResult<{
    items: OrgFeeScheduleDTO[];
    nextCursor: string | null;
}, Error>;
export declare function useCreateOrgFeeSchedule(orgId: string): import('@tanstack/react-query').UseMutationResult<OrgFeeScheduleDTO, unknown, CreateOrgFeeScheduleDTO, unknown>;
export declare function useDeleteOrgFeeSchedule(orgId: string): import('@tanstack/react-query').UseMutationResult<void, unknown, string, unknown>;
export declare function useOrgMeterCaps(orgId: string | undefined): import('@tanstack/react-query').UseQueryResult<{
    items: OrgMeterCapDTO[];
    nextCursor: string | null;
}, Error>;
export declare function useCreateOrgMeterCap(orgId: string): import('@tanstack/react-query').UseMutationResult<OrgMeterCapDTO, unknown, CreateOrgMeterCapDTO, unknown>;
export declare function useUpdateOrgMeterCap(orgId: string): import('@tanstack/react-query').UseMutationResult<OrgMeterCapDTO, unknown, {
    capId: string;
    body: UpdateOrgMeterCapDTO;
}, unknown>;
export declare function useDeleteOrgMeterCap(orgId: string): import('@tanstack/react-query').UseMutationResult<void, unknown, string, unknown>;
//# sourceMappingURL=useFeesAndCaps.d.ts.map