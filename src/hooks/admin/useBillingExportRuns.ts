import { useInfiniteQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { BillingExportRunRowDTO } from '../../types';

export interface BillingExportRunsResponse {
  items: BillingExportRunRowDTO[];
  nextCursor: string | null;
}

export function useBillingExportRuns(args: { orgId?: string } = {}) {
  const { http, routes } = useTokenSvc();
  return useInfiniteQuery<BillingExportRunsResponse>({
    queryKey: [...cacheKeys.admin.billingExports, args.orgId ?? null],
    staleTime: 30_000,
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params: Record<string, string> = {};
      if (pageParam) params.cursor = String(pageParam);
      const data = (await http.get<BillingExportRunsResponse>(routes.adminBillingExports(), { params })).data;
      if (!args.orgId) return data;
      // svc's listBillingExports never reads/forwards an orgId query param
      // (TOKUI-ARCH-005) — it always returns every org's runs. Filter client-side
      // so the per-org subtab doesn't display foreign-org rows. Note this filters
      // within each fetched page only; because svc can't narrow the underlying
      // result set, a page may come back with fewer (or zero) matching rows even
      // though more exist on a later page — callers should keep calling
      // fetchNextPage() while hasNextPage is true rather than assuming one page
      // is enough.
      return { ...data, items: data.items.filter((row) => row.orgId === args.orgId) };
    },
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}
