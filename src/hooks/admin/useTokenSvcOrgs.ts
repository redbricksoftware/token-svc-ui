import { useInfiniteQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { OrgRowDTO } from '../../types';

export interface OrgsListResponse {
  items: OrgRowDTO[];
  nextCursor: string | null;
}

// cursor is now managed internally by useInfiniteQuery; no longer an arg
export interface UseTokenSvcOrgsArgs {
  /** Reserved for future server-side filtering (e.g. org-name search). Unused today. */
  search?: string;
}

export function useTokenSvcOrgs(_args: UseTokenSvcOrgsArgs = {}) {
  const { http, routes } = useTokenSvc();
  return useInfiniteQuery<OrgsListResponse>({
    queryKey: cacheKeys.admin.orgs,
    staleTime: 30_000,
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const res = await http.get<OrgsListResponse>(routes.adminOrgs(), {
        params: pageParam ? { cursor: pageParam } : undefined,
      });
      return res.data;
    },
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}
