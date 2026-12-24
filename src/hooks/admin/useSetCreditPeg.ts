import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreditPegDTO, SetCreditPegDTO } from '../../types';

export function useSetCreditPeg() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<CreditPegDTO, unknown, SetCreditPegDTO>({
    mutationFn: async (input) => (await http.post<CreditPegDTO>(routes.adminCreditPeg(), input)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.creditPeg });
      qc.invalidateQueries({ queryKey: cacheKeys.admin.creditRateCardMarginsPrefix });
    },
  });
}
