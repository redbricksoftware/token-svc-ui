import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreateModelDTO, ModelRowDTO } from '../../types';

export function useCreateModel() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<ModelRowDTO, unknown, CreateModelDTO>({
    mutationFn: async (input) => (await http.post<ModelRowDTO>(routes.adminCatalogModels(), input)).data,
    onSuccess: () => {
      // Invalidate both admin and public catalog model lists (prefix → all llm-filtered variants).
      qc.invalidateQueries({ queryKey: cacheKeys.admin.catalog.modelsPrefix });
      qc.invalidateQueries({ queryKey: cacheKeys.catalog.publicModelsPrefix });
    },
  });
}
