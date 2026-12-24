import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { UpdateOrgDTO, OrgRowDTO } from '../../types';

export function useUpdateOrg(id: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<OrgRowDTO, unknown, UpdateOrgDTO>({
    mutationFn: async (input) => {
      if (!id) throw new Error('useUpdateOrg: id cannot be empty');
      const res = await http.patch<OrgRowDTO>(routes.adminOrg(id), input);
      return res.data;
    },
    onSuccess: (data) => {
      qc.setQueryData(cacheKeys.admin.org(id), data);
      qc.invalidateQueries({ queryKey: cacheKeys.admin.orgs });
    },
  });
}
