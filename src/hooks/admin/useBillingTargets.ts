import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CSV_TIMEOUT_MS } from '../../download/csvTimeout';
import { downloadBlob } from '../../download/downloadBlob';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type {
  BillingSubmissionDTO,
  BillingTargetDTO,
  CreateBillingTargetDTO,
  PreviewBillingTargetDTO,
  PreviewBillingTargetResponseDTO,
  TriggerBillingSubmissionDTO,
  UpdateBillingTargetDTO,
} from '../../types';

export function useBillingTargets(orgId?: string) {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: BillingTargetDTO[]; nextCursor: string | null }>({
    queryKey: orgId ? [...cacheKeys.admin.billingTargets, orgId] : cacheKeys.admin.billingTargets,
    queryFn: async () =>
      (
        await http.get<{ items: BillingTargetDTO[]; nextCursor: string | null }>(routes.adminBillingTargets(), {
          params: orgId ? { orgId } : undefined,
        })
      ).data,
  });
}

export function useCreateBillingTarget() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<BillingTargetDTO, unknown, CreateBillingTargetDTO>({
    mutationFn: async (input) => (await http.post<BillingTargetDTO>(routes.adminBillingTargets(), input)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.billingTargets });
    },
  });
}

export function useUpdateBillingTarget() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<BillingTargetDTO, unknown, { id: string; body: UpdateBillingTargetDTO }>({
    mutationFn: async ({ id, body }) =>
      (await http.patch<BillingTargetDTO>(routes.adminBillingTarget(id), body)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.billingTargets });
    },
  });
}

export function useDeleteBillingTarget() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<void, unknown, string>({
    mutationFn: async (id) => {
      await http.delete(routes.adminBillingTarget(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.billingTargets });
    },
  });
}

export function usePreviewBillingTarget() {
  const { http, routes } = useTokenSvc();
  return useMutation<PreviewBillingTargetResponseDTO, unknown, { id: string; body: PreviewBillingTargetDTO }>({
    mutationFn: async ({ id, body }) =>
      (await http.post<PreviewBillingTargetResponseDTO>(routes.adminBillingTargetPreview(id), body)).data,
  });
}

export function useSubmitBillingTarget() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<BillingSubmissionDTO, unknown, { id: string; body: TriggerBillingSubmissionDTO }>({
    mutationFn: async ({ id, body }) =>
      (await http.post<BillingSubmissionDTO>(routes.adminBillingTargetSubmit(id), body)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.billingSubmissions });
    },
  });
}

export function useBillingSubmissions(orgId?: string) {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: BillingSubmissionDTO[]; nextCursor: string | null }>({
    queryKey: orgId ? [...cacheKeys.admin.billingSubmissions, orgId] : cacheKeys.admin.billingSubmissions,
    queryFn: async () =>
      (
        await http.get<{ items: BillingSubmissionDTO[]; nextCursor: string | null }>(routes.adminBillingSubmissions(), {
          params: orgId ? { orgId } : undefined,
        })
      ).data,
  });
}

export function useBillingSubmissionsInfinite(orgId?: string, limit = 20) {
  const { http, routes } = useTokenSvc();
  return useInfiniteQuery<{ items: BillingSubmissionDTO[]; nextCursor: string | null }, unknown, { pages: Array<{ items: BillingSubmissionDTO[]; nextCursor: string | null }>; pageParams: Array<string | undefined> }, readonly unknown[], string | undefined>({
    queryKey: orgId
      ? [...cacheKeys.admin.billingSubmissions, 'infinite', orgId, limit]
      : [...cacheKeys.admin.billingSubmissions, 'infinite', limit],
    initialPageParam: undefined,
    queryFn: async ({ pageParam }) =>
      (
        await http.get<{ items: BillingSubmissionDTO[]; nextCursor: string | null }>(routes.adminBillingSubmissions(), {
          params: {
            ...(orgId ? { orgId } : {}),
            limit,
            ...(pageParam ? { cursor: pageParam } : {}),
          },
        })
      ).data,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}

export function useReplayBillingSubmission() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<BillingSubmissionDTO, unknown, string>({
    mutationFn: async (submissionId) =>
      (await http.post<BillingSubmissionDTO>(routes.adminBillingSubmissionReplay(submissionId), {})).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.billingSubmissions });
    },
  });
}

export function useDownloadSubmissionCsv() {
  const { http, routes } = useTokenSvc();
  return useMutation<void, unknown, { submissionId: string; filename?: string }>({
    mutationFn: async ({ submissionId, filename }) => {
      const resp = await http.get<string>(routes.adminBillingSubmissionCsv(submissionId), {
        responseType: 'text',
        timeout: CSV_TIMEOUT_MS,
      });
      const blob = new Blob([resp.data], { type: 'text/csv;charset=utf-8' });
      downloadBlob(blob, filename ?? `billing-submission-${submissionId}.csv`);
    },
  });
}
