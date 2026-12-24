import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { ApiKeyRowDTO } from '../../types';

export function useOrgApiKeys(orgId: string | undefined) {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: ApiKeyRowDTO[] }>({
    enabled: Boolean(orgId),
    queryKey: cacheKeys.admin.apiKeys(orgId ?? ''),
    queryFn: async () => (await http.get<{ items: ApiKeyRowDTO[] }>(routes.adminOrgApiKeys(orgId ?? ''))).data,
  });
}
