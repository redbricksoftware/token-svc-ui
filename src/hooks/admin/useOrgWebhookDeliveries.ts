import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type {
  TestWebhookRequestDTO,
  TestWebhookResponseDTO,
  WebhookDeliveryRowDTO,
  WebhookDeliveryStatusENUM,
  WebhookEventTypeENUM,
} from '../../types';

export interface WebhookDeliveryFilters {
  eventType?: WebhookEventTypeENUM;
  status?: WebhookDeliveryStatusENUM;
  limit?: number;
}

export function useOrgWebhookDeliveriesInfinite(orgId: string | undefined, filters?: WebhookDeliveryFilters) {
  const { http, routes } = useTokenSvc();
  const limit = filters?.limit ?? 20;
  return useInfiniteQuery<
    { items: WebhookDeliveryRowDTO[]; nextCursor: string | null },
    unknown,
    { pages: Array<{ items: WebhookDeliveryRowDTO[]; nextCursor: string | null }>; pageParams: Array<string | undefined> },
    readonly unknown[],
    string | undefined
  >({
    enabled: Boolean(orgId),
    queryKey: [...cacheKeys.admin.webhookDeliveries(orgId ?? ''), filters?.eventType ?? 'all', filters?.status ?? 'all', limit],
    initialPageParam: undefined,
    queryFn: async ({ pageParam }) =>
      (
        await http.get<{ items: WebhookDeliveryRowDTO[]; nextCursor: string | null }>(
          routes.adminOrgWebhookDeliveries(orgId ?? ''),
          {
            params: {
              limit,
              ...(pageParam ? { cursor: pageParam } : {}),
              ...(filters?.eventType ? { eventType: filters.eventType } : {}),
              ...(filters?.status ? { status: filters.status } : {}),
            },
          },
        )
      ).data,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}

export function useReplayOrgWebhookDelivery(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<WebhookDeliveryRowDTO, unknown, string>({
    mutationFn: async (deliveryId) =>
      (await http.post<WebhookDeliveryRowDTO>(routes.adminOrgWebhookDeliveryReplay(orgId, deliveryId), {})).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.webhookDeliveries(orgId) });
    },
  });
}

export function useTestOrgWebhook(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<TestWebhookResponseDTO, unknown, TestWebhookRequestDTO | undefined>({
    mutationFn: async (body) =>
      (await http.post<TestWebhookResponseDTO>(routes.adminOrgWebhookTest(orgId), body ?? {})).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.webhookDeliveries(orgId) });
    },
  });
}
