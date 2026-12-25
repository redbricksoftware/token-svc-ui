import { MeterUsageBreakdownParams, MeterUsageBreakdownResponseDTO, OrgPeriodRatingSummaryDTO } from '../../types';
export declare function useOrgMeterUsageSummary(orgId: string, range: {
    from: string;
    to: string;
}): import('@tanstack/react-query').UseQueryResult<OrgPeriodRatingSummaryDTO, Error>;
export declare function useOrgMeterUsageBreakdown(orgId: string, params: MeterUsageBreakdownParams, enabled?: boolean): import('@tanstack/react-query').UseQueryResult<MeterUsageBreakdownResponseDTO, Error>;
//# sourceMappingURL=useOrgMeterUsage.d.ts.map