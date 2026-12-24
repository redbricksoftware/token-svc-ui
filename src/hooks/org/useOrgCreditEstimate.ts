import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { CreditEstimateDTO, CreditEstimateRequestDTO } from '../../types';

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
export function useOrgCreditEstimate(orgId: string, args: UseOrgCreditEstimateArgs) {
  const { http, routes } = useTokenSvc();
  const body: CreditEstimateRequestDTO = {
    llm: args.llm,
    model: args.model,
    estimate: {
      inputTokens: args.estimate.inputTokens.toString(),
      outputTokens: args.estimate.outputTokens.toString(),
      ...(args.estimate.cacheWriteTokens !== undefined ? { cacheWriteTokens: args.estimate.cacheWriteTokens.toString() } : {}),
      ...(args.estimate.cacheReadTokens !== undefined ? { cacheReadTokens: args.estimate.cacheReadTokens.toString() } : {}),
    },
  };

  return useQuery<CreditEstimateDTO>({
    enabled: args.enabled !== false && Boolean(orgId && args.llm && args.model),
    queryKey: cacheKeys.org.creditEstimate(orgId, {
      llm: args.llm,
      model: args.model,
      estimateHash: hashEstimate(args.estimate),
    }),
    // Catalog prices and the peg are both slow-moving pricing data, so a longer
    // staleTime than the retired budget check's (which mixed in a live balance
    // and had to stay fresh) is correct here.
    staleTime: 5 * 60_000,
    queryFn: async () => (await http.post<CreditEstimateDTO>(routes.orgCreditEstimate(orgId), body)).data,
  });
}

/** Token counts are the whole cache identity — a different shape is a different price. */
function hashEstimate(e: UseOrgCreditEstimateArgs['estimate']): string {
  return `${e.inputTokens}/${e.outputTokens}/${e.cacheWriteTokens ?? 0n}/${e.cacheReadTokens ?? 0n}`;
}
