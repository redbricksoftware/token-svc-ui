import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreateCreditRateCardDTO, CreditRateCardDTO } from '../../types';

export function useCreateCreditRateCard() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<CreditRateCardDTO, unknown, CreateCreditRateCardDTO>({
    mutationFn: async (input) => (await http.post<CreditRateCardDTO>(routes.adminCreditRateCards(), input)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.creditRateCardsPrefix });
    },
  });
}
