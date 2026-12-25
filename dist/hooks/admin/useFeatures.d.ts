import { CreateFeatureDefinitionDTO, FeatureDefinitionDTO, UpdateFeatureDefinitionDTO } from '../../types';
export declare function useFeatures(): import('@tanstack/react-query').UseQueryResult<{
    items: FeatureDefinitionDTO[];
    nextCursor: string | null;
}, Error>;
export declare function useCreateFeature(): import('@tanstack/react-query').UseMutationResult<FeatureDefinitionDTO, unknown, CreateFeatureDefinitionDTO, unknown>;
export declare function useUpdateFeature(): import('@tanstack/react-query').UseMutationResult<FeatureDefinitionDTO, unknown, {
    id: string;
    body: UpdateFeatureDefinitionDTO;
}, unknown>;
export declare function useDeleteFeature(): import('@tanstack/react-query').UseMutationResult<void, unknown, string, unknown>;
//# sourceMappingURL=useFeatures.d.ts.map