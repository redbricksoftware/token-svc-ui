import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type {
  CreateFeatureDefinitionDTO,
  FeatureDefinitionDTO,
  UpdateFeatureDefinitionDTO,
} from '../../types';

export function useFeatures() {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: FeatureDefinitionDTO[]; nextCursor: string | null }>({
    queryKey: cacheKeys.admin.features,
    queryFn: async () => (await http.get(routes.adminFeatures())).data,
  });
}

export function useCreateFeature() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<FeatureDefinitionDTO, unknown, CreateFeatureDefinitionDTO>({
    mutationFn: async (body) => (await http.post(routes.adminFeatures(), body)).data,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.features });
    },
  });
}

export function useUpdateFeature() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<FeatureDefinitionDTO, unknown, { id: string; body: UpdateFeatureDefinitionDTO }>({
    mutationFn: async ({ id, body }) => (await http.patch(routes.adminFeature(id), body)).data,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.features });
    },
  });
}

export function useDeleteFeature() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<void, unknown, string>({
    mutationFn: async (id) => {
      await http.delete(routes.adminFeature(id));
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.admin.features });
    },
  });
}
