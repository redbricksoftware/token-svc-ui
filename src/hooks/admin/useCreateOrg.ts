import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreateOrgDTO, OrgRowDTO } from '../../types';

export function useCreateOrg() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<OrgRowDTO, unknown, CreateOrgDTO>({
    mutationFn: async (input) => {
      const res = await http.post<OrgRowDTO>(routes.adminOrgs(), input);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.orgs });
    },
  });
}
