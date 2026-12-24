import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreditRateCardDTO } from '../../types';

export function useRetireCreditRateCard() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<CreditRateCardDTO, unknown, string>({
    mutationFn: async (id) =>
      (await http.post<CreditRateCardDTO>(routes.adminCreditRateCardRetire(id), {})).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.creditRateCardsPrefix });
    },
  });
}
