import { CreateMeterDTO, CreateMeterRateCardDTO, MeterDTO, MeterRateCardDTO, SimulateMeterRateRequestDTO, SimulateMeterRateResponseDTO, UpdateMeterDTO } from '../../types';
export declare function useMeters(): import('@tanstack/react-query').UseQueryResult<{
    items: MeterDTO[];
    nextCursor: string | null;
}, Error>;
export declare function useCreateMeter(): import('@tanstack/react-query').UseMutationResult<MeterDTO, unknown, CreateMeterDTO, unknown>;
export declare function useUpdateMeter(): import('@tanstack/react-query').UseMutationResult<MeterDTO, unknown, {
    id: string;
    body: UpdateMeterDTO;
}, unknown>;
export declare function useMeterRateCards(meterId: string | undefined): import('@tanstack/react-query').UseQueryResult<{
    items: MeterRateCardDTO[];
    nextCursor: string | null;
}, Error>;
export declare function useCreateMeterRateCard(meterId: string): import('@tanstack/react-query').UseMutationResult<MeterRateCardDTO, unknown, CreateMeterRateCardDTO, unknown>;
export declare function usePublishMeterRateCard(meterId: string): import('@tanstack/react-query').UseMutationResult<MeterRateCardDTO, unknown, string, unknown>;
export declare function useRetireMeterRateCard(meterId: string): import('@tanstack/react-query').UseMutationResult<MeterRateCardDTO, unknown, string, unknown>;
export declare function useSimulateMeterRateCard(): import('@tanstack/react-query').UseMutationResult<SimulateMeterRateResponseDTO, unknown, {
    id: string;
    body: SimulateMeterRateRequestDTO;
}, unknown>;
//# sourceMappingURL=useMeters.d.ts.map