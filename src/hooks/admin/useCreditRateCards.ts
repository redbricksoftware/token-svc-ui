import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreditRateCardDTO, ListCreditRateCardsParams } from '../../types';

export interface CreditRateCardsListResponse {
  items: CreditRateCardDTO[];
  nextCursor: string | null;
}

export function useCreditRateCards(params: ListCreditRateCardsParams = {}) {
  const { http, routes } = useTokenSvc();
  return useQuery<CreditRateCardsListResponse>({
    queryKey: cacheKeys.admin.creditRateCards(params.status),
    queryFn: async () => {
      const query: Record<string, string> = {};
      if (params.status) query.status = params.status;
      if (params.llmSlug) query.llmSlug = params.llmSlug;
      if (params.modelSlug) query.modelSlug = params.modelSlug;
      return (await http.get<CreditRateCardsListResponse>(routes.adminCreditRateCards(), { params: query })).data;
    },
  });
}
