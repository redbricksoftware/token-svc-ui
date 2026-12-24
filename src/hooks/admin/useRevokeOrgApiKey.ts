import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';

export function useRevokeOrgApiKey(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  // `name` is for the message if it fails.
  return useMutation<void, unknown, { keyId: string; name?: string }>({
    mutationFn: async ({ keyId }) => {
      if (!orgId) throw new Error('useRevokeOrgApiKey: orgId cannot be empty');
      await http.delete(routes.adminOrgApiKey(orgId, keyId));
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: cacheKeys.admin.apiKeys(orgId) }),
  });
}
