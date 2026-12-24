import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type {
  MeterEventResponseDTO,
  MeterEventRowDTO,
  OrgPeriodRatingSummaryDTO,
  PostAdminMeterEventDTO,
  VoidMeterEventDTO,
} from '../../types';

export function useOrgMeterEvents(orgId: string | undefined) {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: MeterEventRowDTO[]; nextCursor: string | null }>({
    enabled: Boolean(orgId),
    queryKey: cacheKeys.admin.orgMeterEvents(orgId ?? ''),
    queryFn: async () =>
      (await http.get<{ items: MeterEventRowDTO[]; nextCursor: string | null }>(routes.adminOrgMeterEvents(orgId ?? ''))).data,
  });
}

export function useSubmitMeterEvent(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<MeterEventResponseDTO, unknown, Omit<PostAdminMeterEventDTO, 'orgId'>>({
    mutationFn: async (input) =>
      (await http.post<MeterEventResponseDTO>(routes.adminMeterEvents(), { ...input, orgId })).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.orgMeterEvents(orgId) });
      qc.invalidateQueries({ queryKey: ['tokenSvc', 'admin', 'orgs', orgId, 'rating-summary'] });
    },
  });
}

export function useOrgRatingSummary(orgId: string | undefined, from: string, to: string, enabled = true) {
  const { http, routes } = useTokenSvc();
  return useQuery<OrgPeriodRatingSummaryDTO>({
    enabled: Boolean(orgId && from && to) && enabled,
    queryKey: cacheKeys.admin.orgRatingSummary(orgId ?? '', { from, to }),
    queryFn: async () =>
      (await http.get<OrgPeriodRatingSummaryDTO>(routes.adminOrgRatingSummary(orgId ?? ''), { params: { from, to } })).data,
  });
}

export function useVoidMeterEvent(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<MeterEventRowDTO, unknown, { eventId: string; body: VoidMeterEventDTO }>({
    mutationFn: async ({ eventId, body }) =>
      (await http.post<MeterEventRowDTO>(routes.adminOrgVoidMeterEvent(orgId, eventId), body)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.orgMeterEvents(orgId) });
      qc.invalidateQueries({ queryKey: ['tokenSvc', 'admin', 'orgs', orgId, 'rating-summary'] });
    },
  });
}
