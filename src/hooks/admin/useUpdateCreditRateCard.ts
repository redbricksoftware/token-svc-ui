import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreditRateCardDTO, UpdateCreditRateCardDTO } from '../../types';

export interface UpdateCreditRateCardVars {
  id: string;
  body: UpdateCreditRateCardDTO;
}

export function useUpdateCreditRateCard() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<CreditRateCardDTO, unknown, UpdateCreditRateCardVars>({
    mutationFn: async ({ id, body }) =>
      (await http.patch<CreditRateCardDTO>(routes.adminCreditRateCard(id), body)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.creditRateCardsPrefix });
    },
  });
}
