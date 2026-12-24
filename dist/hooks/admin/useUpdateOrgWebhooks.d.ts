import { UpdateOrgWebhooksDTO, OrgWebhooksDTO } from '../../types';
/** A URL that is null is removed; one that is absent stays. svc takes both, only the shared type does not say so. */
export type UpdateOrgWebhooksInput = Omit<UpdateOrgWebhooksDTO, 'alertWebhookUrl' | 'billingWebhookUrl'> & {
    alertWebhookUrl?: string | null;
    billingWebhookUrl?: string | null;
};
export declare function useUpdateOrgWebhooks(orgId: string): import('@tanstack/react-query').UseMutationResult<OrgWebhooksDTO, unknown, UpdateOrgWebhooksInput, unknown>;
//# sourceMappingURL=useUpdateOrgWebhooks.d.ts.map