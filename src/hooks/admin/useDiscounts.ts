import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type {
  CreateDiscountTemplateDTO,
  CreateOrgDiscountDTO,
  DiscountTemplateDTO,
  OrgDiscountApplicationDTO,
  OrgDiscountDTO,
  OrgDiscountStatusENUM,
  OrgPeriodRatingSummaryDTO,
  PreviewOrgDiscountsRequestDTO,
  RevokeOrgDiscountDTO,
  UpdateDiscountTemplateDTO,
  UpdateOrgDiscountDTO,
} from '../../types';

export function useDiscounts(params?: { isActive?: boolean }) {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: DiscountTemplateDTO[]; nextCursor: string | null }>({
    queryKey: params?.isActive === undefined ? cacheKeys.admin.discounts : [...cacheKeys.admin.discounts, String(params.isActive)],
    queryFn: async () =>
      (
        await http.get(routes.adminDiscounts(), {
          params: params?.isActive !== undefined ? { isActive: String(params.isActive) } : undefined,
        })
      ).data,
  });
}

export function useCreateDiscount() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<DiscountTemplateDTO, unknown, CreateDiscountTemplateDTO>({
    mutationFn: async (body) => (await http.post(routes.adminDiscounts(), body)).data,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.discounts });
    },
  });
}

export function useUpdateDiscount() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<DiscountTemplateDTO, unknown, { id: string; body: UpdateDiscountTemplateDTO }>({
    mutationFn: async ({ id, body }) => (await http.patch(routes.adminDiscount(id), body)).data,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.discounts });
    },
  });
}

export function useDeleteDiscount() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<void, unknown, string>({
    mutationFn: async (id) => {
      await http.delete(routes.adminDiscount(id));
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.discounts });
    },
  });
}

export function useOrgDiscounts(orgId: string, params?: { status?: OrgDiscountStatusENUM }) {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: OrgDiscountDTO[]; nextCursor: string | null }>({
    queryKey: params?.status ? [...cacheKeys.admin.orgDiscounts(orgId), params.status] : cacheKeys.admin.orgDiscounts(orgId),
    enabled: Boolean(orgId),
    queryFn: async () =>
      (
        await http.get(routes.adminOrgDiscounts(orgId), {
          params: params?.status ? { status: params.status } : undefined,
        })
      ).data,
  });
}

export function useAssignOrgDiscount(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<OrgDiscountDTO, unknown, CreateOrgDiscountDTO>({
    mutationFn: async (body) => (await http.post(routes.adminOrgDiscounts(orgId), body)).data,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.orgDiscounts(orgId) });
    },
  });
}

export function useUpdateOrgDiscount(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<OrgDiscountDTO, unknown, { discountId: string; body: UpdateOrgDiscountDTO }>({
    mutationFn: async ({ discountId, body }) => (await http.patch(routes.adminOrgDiscount(orgId, discountId), body)).data,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.orgDiscounts(orgId) });
    },
  });
}

export function useRevokeOrgDiscount(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<OrgDiscountDTO, unknown, { discountId: string; body?: RevokeOrgDiscountDTO }>({
    mutationFn: async ({ discountId, body }) =>
      (await http.post(routes.adminOrgDiscountRevoke(orgId, discountId), body ?? {})).data,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.orgDiscounts(orgId) });
    },
  });
}

export function useOrgDiscountApplications(orgId: string) {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: OrgDiscountApplicationDTO[]; nextCursor: string | null }>({
    queryKey: cacheKeys.admin.orgDiscountApplications(orgId),
    enabled: Boolean(orgId),
    queryFn: async () => (await http.get(routes.adminOrgDiscountApplications(orgId))).data,
  });
}

export function usePreviewOrgDiscounts(orgId: string) {
  const { http, routes } = useTokenSvc();
  return useMutation<OrgPeriodRatingSummaryDTO, unknown, PreviewOrgDiscountsRequestDTO>({
    mutationFn: async (body) => (await http.post(routes.adminOrgDiscountPreview(orgId), body)).data,
  });
}
