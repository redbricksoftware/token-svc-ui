import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { OrgEncryptionKeyStatusDTO } from '../../types';

export function useOrgEncryptionKey(orgId: string | undefined) {
  const { http, routes } = useTokenSvc();
  return useQuery<OrgEncryptionKeyStatusDTO>({
    enabled: Boolean(orgId),
    queryKey: cacheKeys.admin.orgEncryptionKey(orgId ?? ''),
    queryFn: async () => {
      const res = await http.get<OrgEncryptionKeyStatusDTO>(routes.adminOrgEncryptionKey(orgId ?? ''));
      return res.data;
    },
  });
}

export function useRotateOrgEncryptionKey(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<OrgEncryptionKeyStatusDTO, unknown, void>({
    mutationFn: async () => {
      if (!orgId) throw new Error('useRotateOrgEncryptionKey: orgId cannot be empty');
      const res = await http.post<OrgEncryptionKeyStatusDTO>(routes.adminOrgEncryptionKeyRotate(orgId));
      return res.data;
    },
    onSuccess: (data) => {
      qc.setQueryData(cacheKeys.admin.orgEncryptionKey(orgId), data);
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.orgEncryptionKey(orgId) });
    },
  });
}
