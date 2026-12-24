import { CreditEstimateDTO } from '../../types';
export interface UseOrgCreditEstimateArgs {
    llm: string;
    model: string;
    estimate: {
        inputTokens: bigint;
        outputTokens: bigint;
        cacheWriteTokens?: bigint;
        cacheReadTokens?: bigint;
    };
    enabled?: boolean;
}
/**
 * Prices a planned LLM call in CREDITS.
 *
 * Replaces `useOrgBudgetCheck`, which POSTed the retired cents `budget/check`.
 * The arithmetic used to run here in the browser, off the public catalog's
 * micro-cents-per-token figures; it now runs in svc, because credits are
 * token-svc's unit and the peg is its pricing data. That also means this hook
 * no longer needs the catalog at all.
 *
 * Balance/verdict is a SEPARATE concern now — see `useOrgCreditBalance`. The
 * cents route answered both at once; nothing needs them coupled.
 */
export declare function useOrgCreditEstimate(orgId: string, args: UseOrgCreditEstimateArgs): import('@tanstack/react-query').UseQueryResult<CreditEstimateDTO, Error>;
//# sourceMappingURL=useOrgCreditEstimate.d.ts.map