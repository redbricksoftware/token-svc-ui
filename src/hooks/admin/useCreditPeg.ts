import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { parseTokenSvcError } from '../../errors/parseTokenSvcError';
import { cacheKeys } from '../cacheKeys';
import type { CreditPegDTO } from '../../types';

export function useCreditPeg() {
  const { http, routes } = useTokenSvc();
  return useQuery<CreditPegDTO | null>({
    queryKey: cacheKeys.admin.creditPeg,
    queryFn: async () => {
      try {
        return (await http.get<CreditPegDTO>(routes.adminCreditPeg())).data;
      } catch (err) {
        if (parseTokenSvcError(err).status === 404) return null;
        throw err;
      }
    },
  });
}
