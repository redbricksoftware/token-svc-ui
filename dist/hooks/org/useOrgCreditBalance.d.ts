import { CreditVerdictDTO } from '../../types';
/**
 * The org's live credit verdict for the current billing
 * period. Replaces `useOrgBalances`, which read the retired cents
 * `GET .../token-svc/balances` (per-period remaining in USD).
 *
 * Unlike its predecessor this is NOT parameterised by a planned call: the
 * verdict is a property of the org, not of the call being priced. Pricing lives
 * in `useOrgCreditEstimate`.
 */
export declare function useOrgCreditBalance(orgId: string | undefined): import('@tanstack/react-query').UseQueryResult<CreditVerdictDTO, Error>;
//# sourceMappingURL=useOrgCreditBalance.d.ts.map