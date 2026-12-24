import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreateCreditGrantDTO, CreditGrantRowDTO } from '../../types';

export function useCreateOrgCreditGrant(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<CreditGrantRowDTO, unknown, CreateCreditGrantDTO>({
    mutationFn: async (input) => {
      if (!orgId) throw new Error('useCreateOrgCreditGrant: orgId cannot be empty');
      return (await http.post<CreditGrantRowDTO>(routes.adminOrgCreditGrants(orgId), input)).data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.creditGrants(orgId) });
      qc.invalidateQueries({ queryKey: cacheKeys.org.creditBalance(orgId) });
    },
  });
}
