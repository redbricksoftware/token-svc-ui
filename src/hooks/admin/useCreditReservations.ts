import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type {
  ConsumeCreditRequestDTO,
  ConsumeCreditResponseDTO,
  ExtendCreditRequestDTO,
  ExtendCreditResponseDTO,
  ReleaseCreditRequestDTO,
  ReleaseCreditResponseDTO,
  ReserveCreditRequestDTO,
  ReserveCreditResponseDTO,
} from '../../types';

export function useReserveCredit(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<ReserveCreditResponseDTO, unknown, ReserveCreditRequestDTO>({
    mutationFn: async (body) =>
      (await http.post<ReserveCreditResponseDTO>(routes.adminOrgCreditReserve(orgId), body)).data,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.org.creditBalance(orgId) });
    },
  });
}

export function useExtendCreditReservation(orgId: string) {
  const { http, routes } = useTokenSvc();
  return useMutation<ExtendCreditResponseDTO, unknown, ExtendCreditRequestDTO>({
    mutationFn: async (body) =>
      (await http.post<ExtendCreditResponseDTO>(routes.adminOrgCreditExtend(orgId), body)).data,
  });
}

export function useConsumeCreditReservation(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<ConsumeCreditResponseDTO, unknown, ConsumeCreditRequestDTO>({
    mutationFn: async (body) =>
      (await http.post<ConsumeCreditResponseDTO>(routes.adminOrgCreditConsume(orgId), body)).data,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.org.creditBalance(orgId) });
    },
  });
}

export function useReleaseCreditReservation(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<ReleaseCreditResponseDTO, unknown, ReleaseCreditRequestDTO>({
    mutationFn: async (body) =>
      (await http.post<ReleaseCreditResponseDTO>(routes.adminOrgCreditRelease(orgId), body)).data,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cacheKeys.org.creditBalance(orgId) });
    },
  });
}
