import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type {
  CreateMeterDTO,
  CreateMeterRateCardDTO,
  MeterDTO,
  MeterRateCardDTO,
  SimulateMeterRateRequestDTO,
  SimulateMeterRateResponseDTO,
  UpdateMeterDTO,
} from '../../types';

export function useMeters() {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: MeterDTO[]; nextCursor: string | null }>({
    queryKey: cacheKeys.admin.meters,
    queryFn: async () => (await http.get<{ items: MeterDTO[]; nextCursor: string | null }>(routes.adminMeters())).data,
  });
}

export function useCreateMeter() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<MeterDTO, unknown, CreateMeterDTO>({
    mutationFn: async (input) => (await http.post<MeterDTO>(routes.adminMeters(), input)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.meters });
    },
  });
}

export function useUpdateMeter() {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<MeterDTO, unknown, { id: string; body: UpdateMeterDTO }>({
    mutationFn: async ({ id, body }) => (await http.patch<MeterDTO>(routes.adminMeter(id), body)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.meters });
    },
  });
}

export function useMeterRateCards(meterId: string | undefined) {
  const { http, routes } = useTokenSvc();
  return useQuery<{ items: MeterRateCardDTO[]; nextCursor: string | null }>({
    enabled: Boolean(meterId),
    queryKey: cacheKeys.admin.meterRateCards(meterId ?? ''),
    queryFn: async () =>
      (await http.get<{ items: MeterRateCardDTO[]; nextCursor: string | null }>(routes.adminMeterRateCards(meterId ?? ''))).data,
  });
}

export function useCreateMeterRateCard(meterId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<MeterRateCardDTO, unknown, CreateMeterRateCardDTO>({
    mutationFn: async (input) => (await http.post<MeterRateCardDTO>(routes.adminMeterRateCards(meterId), input)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.meterRateCards(meterId) });
    },
  });
}

export function usePublishMeterRateCard(meterId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<MeterRateCardDTO, unknown, string>({
    mutationFn: async (id) => (await http.post<MeterRateCardDTO>(routes.adminMeterRateCardPublish(id), {})).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.meterRateCards(meterId) });
    },
  });
}

export function useRetireMeterRateCard(meterId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<MeterRateCardDTO, unknown, string>({
    mutationFn: async (id) => (await http.post<MeterRateCardDTO>(routes.adminMeterRateCardRetire(id), {})).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cacheKeys.admin.meterRateCards(meterId) });
    },
  });
}

export function useSimulateMeterRateCard() {
  const { http, routes } = useTokenSvc();
  return useMutation<SimulateMeterRateResponseDTO, unknown, { id: string; body: SimulateMeterRateRequestDTO }>({
    mutationFn: async ({ id, body }) =>
      (await http.post<SimulateMeterRateResponseDTO>(routes.adminMeterRateCardSimulate(id), body)).data,
  });
}
