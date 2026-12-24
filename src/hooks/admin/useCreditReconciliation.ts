import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreditReconciliationParams, CreditReconciliationResponseDTO } from '../../types';

export function useCreditReconciliation(params: CreditReconciliationParams, enabled = true) {
  const { http, routes } = useTokenSvc();
  const groupBy = params.groupBy ?? 'org';
  return useQuery<CreditReconciliationResponseDTO>({
    enabled: Boolean(params.from && params.to) && enabled,
    queryKey: cacheKeys.admin.creditReconciliation({
      orgId: params.orgId,
      from: params.from,
      to: params.to,
      groupBy,
    }),
    queryFn: async () => {
      const query: Record<string, string> = {
        from: params.from,
        to: params.to,
        groupBy,
      };
      if (params.orgId) query.orgId = params.orgId;
      return (
        await http.get<CreditReconciliationResponseDTO>(routes.adminCreditReconciliation(), {
          params: query,
        })
      ).data;
    },
  });
}
