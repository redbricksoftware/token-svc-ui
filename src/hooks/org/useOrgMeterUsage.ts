import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type {
  MeterUsageBreakdownParams,
  MeterUsageBreakdownResponseDTO,
  OrgPeriodRatingSummaryDTO,
} from '../../types';

export function useOrgMeterUsageSummary(orgId: string, range: { from: string; to: string }) {
  const { http, routes } = useTokenSvc();
  return useQuery<OrgPeriodRatingSummaryDTO>({
    queryKey: cacheKeys.org.meterUsageSummary(orgId, range),
    queryFn: async () =>
      (await http.get(routes.orgMeterUsageSummary(orgId), { params: { from: range.from, to: range.to } })).data,
    enabled: Boolean(orgId && range.from && range.to),
  });
}

export function useOrgMeterUsageBreakdown(orgId: string, params: MeterUsageBreakdownParams, enabled = true) {
  const { http, routes } = useTokenSvc();
  const granularity = params.granularity ?? 'day';
  return useQuery<MeterUsageBreakdownResponseDTO>({
    queryKey: cacheKeys.org.meterUsageBreakdown(orgId, {
      meterSlug: params.meterSlug,
      from: params.from,
      to: params.to,
      granularity,
      groupBy: params.groupBy,
    }),
    queryFn: async () =>
      (
        await http.get(routes.orgMeterUsageBreakdown(orgId), {
          params: {
            meterSlug: params.meterSlug,
            from: params.from,
            to: params.to,
            granularity,
            ...(params.groupBy ? { groupBy: params.groupBy } : {}),
          },
        })
      ).data,
    enabled: enabled && Boolean(orgId && params.meterSlug && params.from && params.to),
  });
}
