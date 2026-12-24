import { useInfiniteQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { UsageEventRowDTO } from '../../types';

export interface UseOrgUsageArgs {
  orgId: string;
  from: string;
  to: string;
  pageSize?: number;
}

interface Page { items: UsageEventRowDTO[]; nextCursor: string | null }

export function useOrgUsage({ orgId, from, to, pageSize = 50 }: UseOrgUsageArgs) {
  const { http, routes } = useTokenSvc();
  return useInfiniteQuery<Page>({
    enabled: Boolean(orgId),
    queryKey: cacheKeys.org.usage(orgId, { from, to }),
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = { from, to, limit: pageSize };
      if (pageParam) params.cursor = String(pageParam);
      return (await http.get<Page>(routes.orgUsage(orgId), { params })).data;
    },
    // RQ v5 treats both null and undefined as "no next page", but we normalise to
    // undefined here to match useAdminUsage and avoid accidentally passing null as pageParam.
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}
