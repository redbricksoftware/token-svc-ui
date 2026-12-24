import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { OrgRowDTO } from '../../types';

export function useTokenSvcOrg(id: string | undefined) {
  const { http, routes } = useTokenSvc();
  return useQuery<OrgRowDTO>({
    enabled: Boolean(id),
    queryKey: cacheKeys.admin.org(id ?? ''),
    queryFn: async () => {
      const res = await http.get<OrgRowDTO>(routes.adminOrg(id ?? ''));
      return res.data;
    },
  });
}
