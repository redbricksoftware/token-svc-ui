import { CrossOrgRatingSummaryDTO, MeterUsageBreakdownParams, MeterUsageBreakdownResponseDTO } from '../../types';
export declare function useOrgMeterBreakdown(orgId: string, params: MeterUsageBreakdownParams, enabled?: boolean): import('@tanstack/react-query').UseQueryResult<MeterUsageBreakdownResponseDTO, Error>;
export declare function useCrossOrgRatingSummary(params: {
    from: string;
    to: string;
    onlyActive?: boolean;
}): import('@tanstack/react-query').UseQueryResult<CrossOrgRatingSummaryDTO, Error>;
//# sourceMappingURL=useMeterAnalytics.d.ts.map