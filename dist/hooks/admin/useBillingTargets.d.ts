import { BillingSubmissionDTO, BillingTargetDTO, CreateBillingTargetDTO, PreviewBillingTargetDTO, PreviewBillingTargetResponseDTO, TriggerBillingSubmissionDTO, UpdateBillingTargetDTO } from '../../types';
export declare function useBillingTargets(orgId?: string): import('@tanstack/react-query').UseQueryResult<{
    items: BillingTargetDTO[];
    nextCursor: string | null;
}, Error>;
export declare function useCreateBillingTarget(): import('@tanstack/react-query').UseMutationResult<BillingTargetDTO, unknown, CreateBillingTargetDTO, unknown>;
export declare function useUpdateBillingTarget(): import('@tanstack/react-query').UseMutationResult<BillingTargetDTO, unknown, {
    id: string;
    body: UpdateBillingTargetDTO;
}, unknown>;
export declare function useDeleteBillingTarget(): import('@tanstack/react-query').UseMutationResult<void, unknown, string, unknown>;
export declare function usePreviewBillingTarget(): import('@tanstack/react-query').UseMutationResult<PreviewBillingTargetResponseDTO, unknown, {
    id: string;
    body: PreviewBillingTargetDTO;
}, unknown>;
export declare function useSubmitBillingTarget(): import('@tanstack/react-query').UseMutationResult<BillingSubmissionDTO, unknown, {
    id: string;
    body: TriggerBillingSubmissionDTO;
}, unknown>;
export declare function useBillingSubmissions(orgId?: string): import('@tanstack/react-query').UseQueryResult<{
    items: BillingSubmissionDTO[];
    nextCursor: string | null;
}, Error>;
export declare function useBillingSubmissionsInfinite(orgId?: string, limit?: number): import('@tanstack/react-query').UseInfiniteQueryResult<{
    pages: Array<{
        items: BillingSubmissionDTO[];
        nextCursor: string | null;
    }>;
    pageParams: Array<string | undefined>;
}, unknown>;
export declare function useReplayBillingSubmission(): import('@tanstack/react-query').UseMutationResult<BillingSubmissionDTO, unknown, string, unknown>;
export declare function useDownloadSubmissionCsv(): import('@tanstack/react-query').UseMutationResult<void, unknown, {
    submissionId: string;
    filename?: string;
}, unknown>;
//# sourceMappingURL=useBillingTargets.d.ts.map