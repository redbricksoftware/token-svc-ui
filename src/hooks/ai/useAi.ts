import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import type {
  AiProposalConfirmResultDTO,
  AiSettingsDTO,
  AiStatusDTO,
  UpdateAiSettingsDTO,
} from '../../types/ai';
import { cacheKeys } from '../cacheKeys';

export function useAiStatus() {
  const { http, routes } = useTokenSvc();
  return useQuery<AiStatusDTO>({
    queryKey: cacheKeys.ai.status,
    staleTime: 30_000,
    queryFn: async () => {
      const res = await http.get<AiStatusDTO>(routes.aiStatus());
      return res.data;
    },
  });
}

export function useAdminAiSettings() {
  const { http, routes } = useTokenSvc();
  return useQuery<AiSettingsDTO>({
    queryKey: cacheKeys.admin.aiSettings,
    staleTime: 15_000,
    queryFn: async () => {
      const res = await http.get<AiSettingsDTO>(routes.adminAiSettings());
      return res.data;
    },
  });
}

export function useUpdateAdminAiSettings() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<AiSettingsDTO, Error, UpdateAiSettingsDTO>({
    mutationFn: async (patch) => {
      const res = await http.put<AiSettingsDTO>(routes.adminAiSettings(), patch);
      return res.data;
    },
    onSuccess: (data) => {
      qc.setQueryData(cacheKeys.admin.aiSettings, data);
      void qc.invalidateQueries({ queryKey: cacheKeys.ai.status });
    },
  });
}

export function useConfirmAiProposal() {
  const { http, routes } = useTokenSvc();
  return useMutation<AiProposalConfirmResultDTO, Error, string>({
    mutationFn: async (proposalId) => {
      const res = await http.post<AiProposalConfirmResultDTO>(routes.adminAiProposalConfirm(proposalId));
      return res.data;
    },
  });
}

export function useCancelAiProposal() {
  const { http, routes } = useTokenSvc();
  return useMutation<{ proposalId: string; status: 'cancelled' }, Error, string>({
    mutationFn: async (proposalId) => {
      const res = await http.delete<{ proposalId: string; status: 'cancelled' }>(routes.adminAiProposalCancel(proposalId));
      return res.data;
    },
  });
}
