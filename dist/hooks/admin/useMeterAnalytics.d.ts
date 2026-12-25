import { CrossOrgCostSummaryDTO, CrossOrgRatingSummaryDTO, MeterUsageBreakdownParams, MeterUsageBreakdownResponseDTO } from '../../types';
export declare function useOrgMeterBreakdown(orgId: string, params: MeterUsageBreakdownParams, enabled?: boolean): import('@tanstack/react-query').UseQueryResult<MeterUsageBreakdownResponseDTO, Error>;
export declare function useCrossOrgRatingSummary(params: {
    from: string;
    to: string;
    onlyActive?: boolean;
}): import('@tanstack/react-query').UseQueryResult<CrossOrgRatingSummaryDTO, Error>;
export declare function useCrossOrgCostSummary(params?: {
    asOf?: string;
    limit?: number;
    enabled?: boolean;
}): import('@tanstack/react-query').UseQueryResult<CrossOrgCostSummaryDTO, Error>;
//# sourceMappingURL=useMeterAnalytics.d.ts.map