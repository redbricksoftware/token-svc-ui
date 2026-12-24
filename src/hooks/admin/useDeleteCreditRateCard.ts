import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';

export function useDeleteCreditRateCard() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<void, unknown, string>({
    mutationFn: async (id) => {
      await http.delete(routes.adminCreditRateCard(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.creditRateCardsPrefix });
    },
  });
}
