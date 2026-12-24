import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { SetModelPriceDTO, ModelPriceRowDTO } from '../../types';

export function useSetModelPrice(modelId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<ModelPriceRowDTO, unknown, SetModelPriceDTO>({
    mutationFn: async (input) => {
      if (!modelId) throw new Error('useSetModelPrice: modelId cannot be empty');
      return (await http.post<ModelPriceRowDTO>(routes.adminModelPrices(modelId), input)).data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.catalog.modelPrices(modelId) });
      qc.invalidateQueries({ queryKey: cacheKeys.admin.catalog.modelsPrefix });
      qc.invalidateQueries({ queryKey: cacheKeys.catalog.publicModelsPrefix });
    },
  });
}
