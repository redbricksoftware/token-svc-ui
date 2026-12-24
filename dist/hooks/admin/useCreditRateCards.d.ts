import { CreditRateCardDTO, ListCreditRateCardsParams } from '../../types';
export interface CreditRateCardsListResponse {
    items: CreditRateCardDTO[];
    nextCursor: string | null;
}
export declare function useCreditRateCards(params?: ListCreditRateCardsParams): import('@tanstack/react-query').UseQueryResult<CreditRateCardsListResponse, Error>;
//# sourceMappingURL=useCreditRateCards.d.ts.map