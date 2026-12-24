import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreditRateCardDTO, PublishCreditRateCardDTO } from '../../types';

export interface PublishCreditRateCardVars {
  id: string;
  body: PublishCreditRateCardDTO;
}

export function usePublishCreditRateCard() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<CreditRateCardDTO, unknown, PublishCreditRateCardVars>({
    mutationFn: async ({ id, body }) =>
      (await http.post<CreditRateCardDTO>(routes.adminCreditRateCardPublish(id), body)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.creditRateCardsPrefix });
    },
  });
}
