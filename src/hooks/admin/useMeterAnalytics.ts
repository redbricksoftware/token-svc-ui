import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type {
  CrossOrgCostSummaryDTO,
  CrossOrgRatingSummaryDTO,
  MeterUsageBreakdownParams,
  MeterUsageBreakdownResponseDTO,
} from '../../types';

export function useOrgMeterBreakdown(orgId: string, params: MeterUsageBreakdownParams, enabled = true) {
  const { http, routes } = useTokenSvc();
  const granularity = params.granularity ?? 'day';
  return useQuery<MeterUsageBreakdownResponseDTO>({
    queryKey: cacheKeys.admin.orgMeterBreakdown(orgId, {
      meterSlug: params.meterSlug,
      from: params.from,
      to: params.to,
      granularity,
      groupBy: params.groupBy,
    }),
    queryFn: async () =>
      (
        await http.get(routes.adminOrgMeterBreakdown(orgId), {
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

export function useCrossOrgRatingSummary(params: { from: string; to: string; onlyActive?: boolean }) {
  const { http, routes } = useTokenSvc();
  return useQuery<CrossOrgRatingSummaryDTO>({
    queryKey: cacheKeys.admin.crossOrgRatingSummary(params),
    queryFn: async () =>
      (
        await http.get(routes.adminCrossOrgRatingSummary(), {
          params: {
            from: params.from,
            to: params.to,
            ...(params.onlyActive !== undefined ? { onlyActive: String(params.onlyActive) } : {}),
          },
        })
      ).data,
    enabled: Boolean(params.from && params.to),
  });
}

export function useCrossOrgCostSummary(params?: { asOf?: string; limit?: number; enabled?: boolean }) {
  const { http, routes } = useTokenSvc();
  return useQuery<CrossOrgCostSummaryDTO>({
    queryKey: cacheKeys.admin.crossOrgCostSummary({ asOf: params?.asOf }),
    queryFn: async () =>
      (
        await http.get<CrossOrgCostSummaryDTO>(routes.adminCrossOrgCostSummary(), {
          params: {
            ...(params?.asOf ? { asOf: params.asOf } : {}),
            ...(params?.limit !== undefined ? { limit: params.limit } : {}),
          },
        })
      ).data,
    enabled: params?.enabled ?? true,
  });
}
