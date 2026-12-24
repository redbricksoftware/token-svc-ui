import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { DailyUsageRollupResponseDTO } from '../../types';

export interface UseAdminUsageRollupsArgs {
  orgId: string;
  from: string;
  to: string;
  enabled?: boolean;
}

export function useAdminUsageRollups({ orgId, from, to, enabled = true }: UseAdminUsageRollupsArgs) {
  const { http, routes } = useTokenSvc();
  return useQuery<DailyUsageRollupResponseDTO>({
    enabled: Boolean(orgId && from && to) && enabled,
    queryKey: cacheKeys.admin.usageRollups(orgId, { from, to }),
    queryFn: async () =>
      (await http.get<DailyUsageRollupResponseDTO>(routes.adminOrgUsageRollups(orgId), {
        params: { from, to },
      })).data,
  });
}
