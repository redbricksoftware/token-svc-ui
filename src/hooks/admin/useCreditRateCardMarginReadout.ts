import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreditRateCardMarginReadoutDTO } from '../../types';

export function useCreditRateCardMarginReadout(id: string | undefined) {
  const { http, routes } = useTokenSvc();
  return useQuery<CreditRateCardMarginReadoutDTO>({
    enabled: Boolean(id),
    queryKey: cacheKeys.admin.creditRateCardMargin(id ?? ''),
    queryFn: async () =>
      (await http.get<CreditRateCardMarginReadoutDTO>(routes.adminCreditRateCardMarginReadout(id ?? ''))).data,
  });
}
