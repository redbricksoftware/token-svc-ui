import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { ModelPriceRowDTO } from '../../types';

export function useModelPriceHistory(modelId: string) {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: ModelPriceRowDTO[] }>({
    queryKey: cacheKeys.admin.catalog.modelPrices(modelId),
    queryFn: async () =>
      (await http.get<{ items: ModelPriceRowDTO[] }>(routes.adminModelPrices(modelId))).data,
    enabled: !!modelId,
  });
}
