import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreditMeteringResponseDTO, SetCreditMeteringDTO } from '../../types';

export function useSetOrgCreditMetering(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<CreditMeteringResponseDTO, unknown, SetCreditMeteringDTO>({
    mutationFn: async (input) => {
      if (!orgId) throw new Error('useSetOrgCreditMetering: orgId cannot be empty');
      return (await http.put<CreditMeteringResponseDTO>(routes.adminOrgCreditMetering(orgId), input)).data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.creditPolicy(orgId) });
      qc.invalidateQueries({ queryKey: cacheKeys.org.creditBalance(orgId) });
    },
  });
}
