import { useInfiniteQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreditGrantRowDTO } from '../../types';

export interface CreditGrantsListResponse {
  items: CreditGrantRowDTO[];
  nextCursor: string | null;
}

export function useOrgCreditGrants(orgId: string | undefined, pageSize = 50) {
  const { http, routes } = useTokenSvc();
  return useInfiniteQuery<CreditGrantsListResponse>({
    enabled: Boolean(orgId),
    queryKey: [...cacheKeys.admin.creditGrants(orgId ?? ''), pageSize] as const,
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string | number> = { limit: pageSize };
      if (typeof pageParam === 'string') params.cursor = pageParam;
      return (await http.get<CreditGrantsListResponse>(routes.adminOrgCreditGrants(orgId ?? ''), { params })).data;
    },
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}
