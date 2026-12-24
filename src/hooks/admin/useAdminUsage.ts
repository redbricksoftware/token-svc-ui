import { useInfiniteQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { UsageEventRowDTO } from '../../types';

export interface UseAdminUsageArgs {
  orgId: string;
  from: string;
  to: string;
  pageSize?: number;
}

interface Page { items: UsageEventRowDTO[]; nextCursor: string | null }

export function useAdminUsage({ orgId, from, to, pageSize = 50 }: UseAdminUsageArgs) {
  const { http, routes } = useTokenSvc();
  return useInfiniteQuery<Page>({
    enabled: Boolean(orgId),
    queryKey: cacheKeys.admin.usage(orgId, { from, to }),
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = { from, to, limit: pageSize };
      if (pageParam) params.cursor = String(pageParam);
      return (await http.get<Page>(routes.adminOrgUsage(orgId), { params })).data;
    },
    // RQ v5 treats both null and undefined as "no next page", but we normalise to
    // undefined here to avoid accidentally passing null as pageParam to queryFn.
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}
