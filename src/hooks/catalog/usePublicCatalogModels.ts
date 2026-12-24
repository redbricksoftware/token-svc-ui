import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { PublicModelDTO } from '../../types';

export function usePublicCatalogModels(args: { llm?: string } = {}) {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: PublicModelDTO[] }>({
    queryKey: cacheKeys.catalog.publicModels(args.llm),
    staleTime: 5 * 60_000,
    queryFn: async () =>
      (await http.get<{ items: PublicModelDTO[] }>(routes.publicCatalogModels(), { params: args.llm ? { llm: args.llm } : undefined })).data,
  });
}
