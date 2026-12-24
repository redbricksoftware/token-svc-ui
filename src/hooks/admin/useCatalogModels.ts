import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { PublicModelDTO } from '../../types';

export function useCatalogModels(args: { llm?: string; enabled?: boolean } = {}) {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: PublicModelDTO[] }>({
    queryKey: cacheKeys.admin.catalog.models(args.llm),
    staleTime: 5 * 60_000,
    // Gate on the `llm` filter by default (roulette 1-6b): a consumer that
    // renders the model picker BEFORE a provider is chosen — web's TierRateForm
    // passes `{}` while its model Select is still disabled — must NOT pull the
    // ENTIRE catalog (every provider's models) on mount. Consumers that
    // intentionally want the unfiltered list (the admin Catalog "All" view)
    // opt in explicitly with `enabled: true`. Matches this lib's gate-on-key
    // idiom (useModelPriceHistory: `enabled: !!modelId`) plus the
    // caller-provided-`enabled` idiom (useOrgCreditEstimate).
    enabled: args.enabled ?? Boolean(args.llm),
    queryFn: async () =>
      (await http.get<{ items: PublicModelDTO[] }>(routes.adminCatalogListModels(), { params: args.llm ? { llm: args.llm } : undefined })).data,
  });
}
