import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreateOrgApiKeyDTO, OrgApiKeyIssuedDTO } from '../../types';

export function useCreateOrgApiKey(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<OrgApiKeyIssuedDTO, unknown, CreateOrgApiKeyDTO>({
    mutationFn: async (input) => {
      if (!orgId) throw new Error('useCreateOrgApiKey: orgId cannot be empty');
      return (await http.post<OrgApiKeyIssuedDTO>(routes.adminOrgApiKeys(orgId), input)).data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: cacheKeys.admin.apiKeys(orgId) }),
  });
}
