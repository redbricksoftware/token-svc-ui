import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { OrgWebhooksDTO } from '../../types';

export function useOrgWebhooks(orgId: string | undefined) {
  const { http, routes } = useTokenSvc();
  return useQuery<OrgWebhooksDTO>({
    enabled: Boolean(orgId),
    queryKey: cacheKeys.admin.webhooks(orgId ?? ''),
    queryFn: async () => (await http.get<OrgWebhooksDTO>(routes.adminOrgWebhooks(orgId ?? ''))).data,
  });
}
