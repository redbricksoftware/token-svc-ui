import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { OrgEntitlementsSnapshotDTO } from '../../types';

export function useOrgEntitlements(orgId: string) {
  const { http, routes } = useTokenSvc();
  return useQuery<OrgEntitlementsSnapshotDTO>({
    queryKey: cacheKeys.org.entitlements(orgId),
    queryFn: async () => (await http.get(routes.orgEntitlements(orgId))).data,
    enabled: Boolean(orgId),
  });
}
