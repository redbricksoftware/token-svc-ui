import { AiProposalConfirmResultDTO, AiSettingsDTO, AiStatusDTO, UpdateAiSettingsDTO } from '../../types/ai';
export declare function useAiStatus(): import('@tanstack/react-query').UseQueryResult<AiStatusDTO, Error>;
export declare function useAdminAiSettings(): import('@tanstack/react-query').UseQueryResult<AiSettingsDTO, Error>;
export declare function useUpdateAdminAiSettings(): import('@tanstack/react-query').UseMutationResult<AiSettingsDTO, Error, UpdateAiSettingsDTO, unknown>;
export declare function useConfirmAiProposal(): import('@tanstack/react-query').UseMutationResult<AiProposalConfirmResultDTO, Error, string, unknown>;
export declare function useCancelAiProposal(): import('@tanstack/react-query').UseMutationResult<{
    proposalId: string;
    status: "cancelled";
}, Error, string, unknown>;
//# sourceMappingURL=useAi.d.ts.map