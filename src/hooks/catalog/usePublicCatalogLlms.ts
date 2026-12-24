import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { PublicLlmDTO } from '../../types';

export function usePublicCatalogLlms() {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: PublicLlmDTO[] }>({
    queryKey: cacheKeys.catalog.publicLlms,
    staleTime: 5 * 60_000,
    queryFn: async () => (await http.get<{ items: PublicLlmDTO[] }>(routes.publicCatalogLlms())).data,
  });
}
