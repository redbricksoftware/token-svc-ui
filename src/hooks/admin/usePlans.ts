import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type {
  AssignOrgPlanDTO,
  CreatePlanDTO,
  OrgEntitlementsSnapshotDTO,
  OrgPlanAssignmentDTO,
  PlanDTO,
  UpdatePlanDTO,
} from '../../types';

export function usePlans() {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: PlanDTO[]; nextCursor: string | null }>({
    queryKey: cacheKeys.admin.plans,
    queryFn: async () => (await http.get(routes.adminPlans())).data,
  });
}

export function useCreatePlan() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<PlanDTO, unknown, CreatePlanDTO>({
    mutationFn: async (body) => (await http.post(routes.adminPlans(), body)).data,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.plans });
    },
  });
}

export function useUpdatePlan() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<PlanDTO, unknown, { id: string; body: UpdatePlanDTO }>({
    mutationFn: async ({ id, body }) => (await http.patch(routes.adminPlan(id), body)).data,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.plans });
    },
  });
}

export function useDeletePlan() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<void, unknown, string>({
    mutationFn: async (id) => {
      await http.delete(routes.adminPlan(id));
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.plans });
    },
  });
}

export function useOrgPlan(orgId: string) {
  const { http, routes } = useTokenSvc();
  return useQuery<OrgPlanAssignmentDTO | null>({
    queryKey: cacheKeys.admin.orgPlan(orgId),
    queryFn: async () => {
      const data = (await http.get(routes.adminOrgPlan(orgId))).data;
      return data && typeof data === 'object' && 'plan' in data && data.plan ? (data as OrgPlanAssignmentDTO) : null;
    },
    enabled: Boolean(orgId),
  });
}

export function useAssignOrgPlan(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<OrgPlanAssignmentDTO, unknown, AssignOrgPlanDTO>({
    mutationFn: async (body) => (await http.put(routes.adminOrgPlan(orgId), body)).data,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.orgPlan(orgId) });
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.orgEntitlements(orgId) });
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.creditPolicy(orgId) });
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.orgFeeSchedules(orgId) });
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.orgMeterCaps(orgId) });
    },
  });
}

export function useUnassignOrgPlan(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<void, unknown, void>({
    mutationFn: async () => {
      await http.delete(routes.adminOrgPlan(orgId));
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.orgPlan(orgId) });
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.orgEntitlements(orgId) });
    },
  });
}

export function useAdminOrgEntitlements(orgId: string) {
  const { http, routes } = useTokenSvc();
  return useQuery<OrgEntitlementsSnapshotDTO>({
    queryKey: cacheKeys.admin.orgEntitlements(orgId),
    queryFn: async () => (await http.get(routes.adminOrgEntitlements(orgId))).data,
    enabled: Boolean(orgId),
  });
}
