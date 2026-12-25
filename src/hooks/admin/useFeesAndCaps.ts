import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type {
  CreateOrgFeeScheduleDTO,
  CreateOrgMeterCapDTO,
  OrgFeeScheduleDTO,
  OrgMeterCapDTO,
  UpdateOrgMeterCapDTO,
} from '../../types';

export function useOrgFeeSchedules(orgId: string | undefined) {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: OrgFeeScheduleDTO[]; nextCursor: string | null }>({
    enabled: Boolean(orgId),
    queryKey: cacheKeys.admin.orgFeeSchedules(orgId ?? ''),
    queryFn: async () =>
      (await http.get<{ items: OrgFeeScheduleDTO[]; nextCursor: string | null }>(routes.adminOrgFeeSchedules(orgId ?? ''))).data,
  });
}

export function useCreateOrgFeeSchedule(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<OrgFeeScheduleDTO, unknown, CreateOrgFeeScheduleDTO>({
    mutationFn: async (input) => (await http.post<OrgFeeScheduleDTO>(routes.adminOrgFeeSchedules(orgId), input)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.orgFeeSchedules(orgId) });
    },
  });
}

export function useDeleteOrgFeeSchedule(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<void, unknown, string>({
    mutationFn: async (feeId) => {
      await http.delete(routes.adminOrgFeeSchedule(orgId, feeId));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.orgFeeSchedules(orgId) });
    },
  });
}

export function useOrgMeterCaps(orgId: string | undefined) {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: OrgMeterCapDTO[]; nextCursor: string | null }>({
    enabled: Boolean(orgId),
    queryKey: cacheKeys.admin.orgMeterCaps(orgId ?? ''),
    queryFn: async () =>
      (await http.get<{ items: OrgMeterCapDTO[]; nextCursor: string | null }>(routes.adminOrgMeterCaps(orgId ?? ''))).data,
  });
}

export function useCreateOrgMeterCap(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<OrgMeterCapDTO, unknown, CreateOrgMeterCapDTO>({
    mutationFn: async (input) => (await http.post<OrgMeterCapDTO>(routes.adminOrgMeterCaps(orgId), input)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.orgMeterCaps(orgId) });
      qc.invalidateQueries({ queryKey: cacheKeys.org.entitlements(orgId) });
      qc.invalidateQueries({ queryKey: cacheKeys.admin.orgEntitlements(orgId) });
    },
  });
}

export function useUpdateOrgMeterCap(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<OrgMeterCapDTO, unknown, { capId: string; body: UpdateOrgMeterCapDTO }>({
    mutationFn: async ({ capId, body }) =>
      (await http.patch<OrgMeterCapDTO>(routes.adminOrgMeterCap(orgId, capId), body)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.orgMeterCaps(orgId) });
      qc.invalidateQueries({ queryKey: cacheKeys.org.entitlements(orgId) });
      qc.invalidateQueries({ queryKey: cacheKeys.admin.orgEntitlements(orgId) });
    },
  });
}

export function useDeleteOrgMeterCap(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<void, unknown, string>({
    mutationFn: async (capId) => {
      await http.delete(routes.adminOrgMeterCap(orgId, capId));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.orgMeterCaps(orgId) });
      qc.invalidateQueries({ queryKey: cacheKeys.org.entitlements(orgId) });
      qc.invalidateQueries({ queryKey: cacheKeys.admin.orgEntitlements(orgId) });
    },
  });
}
