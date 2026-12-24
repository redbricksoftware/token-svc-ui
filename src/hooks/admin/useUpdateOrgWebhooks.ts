import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { UpdateOrgWebhooksDTO, OrgWebhooksDTO } from '../../types';

/** A URL that is null is removed; one that is absent stays. svc takes both, only the shared type does not say so. */
export type UpdateOrgWebhooksInput = Omit<UpdateOrgWebhooksDTO, 'alertWebhookUrl' | 'billingWebhookUrl'> & {
  alertWebhookUrl?: string | null;
  billingWebhookUrl?: string | null;
};

export function useUpdateOrgWebhooks(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<OrgWebhooksDTO, unknown, UpdateOrgWebhooksInput>({
    mutationFn: async (input) => {
      if (!orgId) throw new Error('useUpdateOrgWebhooks: orgId cannot be empty');
      return (await http.put<OrgWebhooksDTO>(routes.adminOrgWebhooks(orgId), input)).data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: cacheKeys.admin.webhooks(orgId) }),
  });
}
