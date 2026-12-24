import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreditPolicyDTO, UpdateCreditPolicyDTO } from '../../types';

export function useUpdateOrgCreditPolicy(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<CreditPolicyDTO, unknown, UpdateCreditPolicyDTO>({
    mutationFn: async (input) => {
      if (!orgId) throw new Error('useUpdateOrgCreditPolicy: orgId cannot be empty');
      return (await http.patch<CreditPolicyDTO>(routes.adminOrgCreditPolicy(orgId), input)).data;
    },
    onSuccess: (updated) => {
      qc.setQueryData(cacheKeys.admin.creditPolicy(orgId), updated);
      qc.invalidateQueries({ queryKey: cacheKeys.org.creditBalance(orgId) });
    },
  });
}
