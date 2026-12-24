import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreditPolicyDTO } from '../../types';

export function useOrgCreditPolicy(orgId: string | undefined) {
  const { http, routes } = useTokenSvc();
  return useQuery<CreditPolicyDTO>({
    enabled: Boolean(orgId),
    queryKey: cacheKeys.admin.creditPolicy(orgId ?? ''),
    queryFn: async () => (await http.get<CreditPolicyDTO>(routes.adminOrgCreditPolicy(orgId ?? ''))).data,
  });
}
