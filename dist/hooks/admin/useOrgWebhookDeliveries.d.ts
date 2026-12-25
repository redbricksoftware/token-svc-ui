import { TestWebhookRequestDTO, TestWebhookResponseDTO, WebhookDeliveryRowDTO, WebhookDeliveryStatusENUM, WebhookEventTypeENUM } from '../../types';
export interface WebhookDeliveryFilters {
    eventType?: WebhookEventTypeENUM;
    status?: WebhookDeliveryStatusENUM;
    limit?: number;
}
export declare function useOrgWebhookDeliveriesInfinite(orgId: string | undefined, filters?: WebhookDeliveryFilters): import('@tanstack/react-query').UseInfiniteQueryResult<{
    pages: Array<{
        items: WebhookDeliveryRowDTO[];
        nextCursor: string | null;
    }>;
    pageParams: Array<string | undefined>;
}, unknown>;
export declare function useReplayOrgWebhookDelivery(orgId: string): import('@tanstack/react-query').UseMutationResult<WebhookDeliveryRowDTO, unknown, string, unknown>;
export declare function useTestOrgWebhook(orgId: string): import('@tanstack/react-query').UseMutationResult<TestWebhookResponseDTO, unknown, TestWebhookRequestDTO | undefined, unknown>;
//# sourceMappingURL=useOrgWebhookDeliveries.d.ts.map