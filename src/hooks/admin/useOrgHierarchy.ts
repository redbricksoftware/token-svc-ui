import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type {
  OrgDescendantRowDTO,
  OrgRowDTO,
  OrgTreeNodeDTO,
  ReparentOrgDTO,
} from '../../types';

export interface OrgDescendantsListResponse {
  items: OrgDescendantRowDTO[];
  nextCursor: string | null;
}

export function useOrgTree(orgId: string | undefined) {
  const { http, routes } = useTokenSvc();
  return useQuery<OrgTreeNodeDTO>({
    enabled: Boolean(orgId),
    queryKey: cacheKeys.admin.orgTree(orgId ?? ''),
    queryFn: async () => {
      const res = await http.get<OrgTreeNodeDTO>(routes.adminOrgTree(orgId ?? ''));
      return res.data;
    },
  });
}

export function useOrgDescendants(orgId: string | undefined) {
  const { http, routes } = useTokenSvc();
  return useQuery<OrgDescendantsListResponse>({
    enabled: Boolean(orgId),
    queryKey: cacheKeys.admin.orgDescendants(orgId ?? ''),
    queryFn: async () => {
      const res = await http.get<OrgDescendantsListResponse>(routes.adminOrgDescendants(orgId ?? ''));
      return res.data;
    },
  });
}

export function useReparentOrg(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<OrgRowDTO, unknown, ReparentOrgDTO>({
    mutationFn: async (input) => {
      if (!orgId) throw new Error('useReparentOrg: orgId cannot be empty');
      const res = await http.post<OrgRowDTO>(routes.adminOrgReparent(orgId), input);
      return res.data;
    },
    onSuccess: (data) => {
      qc.setQueryData(cacheKeys.admin.org(orgId), data);
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.orgs });
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.org(orgId) });
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.orgTree(orgId) });
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.orgDescendants(orgId) });
    },
  });
}
