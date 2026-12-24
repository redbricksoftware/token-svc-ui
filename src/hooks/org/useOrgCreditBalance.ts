import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreditVerdictDTO } from '../../types';

/**
 * The org's live credit verdict for the current billing
 * period. Replaces `useOrgBalances`, which read the retired cents
 * `GET .../token-svc/balances` (per-period remaining in USD).
 *
 * Unlike its predecessor this is NOT parameterised by a planned call: the
 * verdict is a property of the org, not of the call being priced. Pricing lives
 * in `useOrgCreditEstimate`.
 */
export function useOrgCreditBalance(orgId: string | undefined) {
  const { http, routes } = useTokenSvc();
  return useQuery<CreditVerdictDTO>({
    enabled: Boolean(orgId),
    queryKey: cacheKeys.org.creditBalance(orgId ?? ''),
    queryFn: async () => (await http.get<CreditVerdictDTO>(routes.orgCreditBalance(orgId ?? ''))).data,
  });
}
