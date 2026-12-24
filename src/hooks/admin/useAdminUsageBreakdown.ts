import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { UsageBreakdownResponseDTO } from '../../types';

export interface UseAdminUsageBreakdownArgs {
  orgId: string;
  from: string;
  to: string;
  by: 'VENDOR' | 'MODEL';
  enabled?: boolean;
}

export function useAdminUsageBreakdown({ orgId, from, to, by, enabled = true }: UseAdminUsageBreakdownArgs) {
  const { http, routes } = useTokenSvc();
  return useQuery<UsageBreakdownResponseDTO>({
    enabled: Boolean(orgId && from && to) && enabled,
    queryKey: cacheKeys.admin.usageBreakdown(orgId, { from, to, by }),
    queryFn: async () =>
      (await http.get<UsageBreakdownResponseDTO>(routes.adminOrgUsageBreakdown(orgId), {
        params: { from, to, by },
      })).data,
  });
}
