import { MeterEventResponseDTO, MeterEventRowDTO, OrgPeriodRatingSummaryDTO, PostAdminMeterEventDTO, VoidMeterEventDTO } from '../../types';
export declare function useOrgMeterEvents(orgId: string | undefined): import('@tanstack/react-query').UseQueryResult<{
    items: MeterEventRowDTO[];
    nextCursor: string | null;
}, Error>;
export declare function useSubmitMeterEvent(orgId: string): import('@tanstack/react-query').UseMutationResult<MeterEventResponseDTO, unknown, Omit<PostAdminMeterEventDTO, "orgId">, unknown>;
export declare function useOrgRatingSummary(orgId: string | undefined, from: string, to: string, enabled?: boolean): import('@tanstack/react-query').UseQueryResult<OrgPeriodRatingSummaryDTO, Error>;
export declare function useVoidMeterEvent(orgId: string): import('@tanstack/react-query').UseMutationResult<MeterEventRowDTO, unknown, {
    eventId: string;
    body: VoidMeterEventDTO;
}, unknown>;
//# sourceMappingURL=useMeterEventsAndSummary.d.ts.map