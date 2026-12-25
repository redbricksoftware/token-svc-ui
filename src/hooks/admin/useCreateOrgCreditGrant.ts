import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreateCreditGrantDTO, CreditGrantRowDTO } from '../../types';

export type CreateCreditGrantInput = Omit<CreateCreditGrantDTO, 'actorUserId'> & {
  actorUserId?: string;
};

export function useCreateOrgCreditGrant(orgId: string) {
  const { config, http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<CreditGrantRowDTO, unknown, CreateCreditGrantInput>({
    mutationFn: async (input) => {
      if (!orgId) throw new Error('useCreateOrgCreditGrant: orgId cannot be empty');
      const payload =
        config.apiStyle === 'bff'
          ? (() => {
              const { actorUserId: _omit, ...bffBody } = input;
              void _omit;
              return bffBody;
            })()
          : input;
      return (await http.post<CreditGrantRowDTO>(routes.adminOrgCreditGrants(orgId), payload)).data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.creditGrants(orgId) });
      qc.invalidateQueries({ queryKey: cacheKeys.org.creditBalance(orgId) });
    },
  });
}
