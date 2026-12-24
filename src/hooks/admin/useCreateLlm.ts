import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreateLlmDTO, LlmRowDTO } from '../../types';

export function useCreateLlm() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<LlmRowDTO, unknown, CreateLlmDTO>({
    mutationFn: async (input) => (await http.post<LlmRowDTO>(routes.adminCatalogLlms(), input)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.catalog.llms });
      qc.invalidateQueries({ queryKey: cacheKeys.catalog.publicLlms });
    },
  });
}
