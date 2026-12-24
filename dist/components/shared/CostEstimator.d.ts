import { default as React } from 'react';
import { CreditVerdictDTO } from '../../types';
export interface CostEstimatorProps {
    llm: string;
    model: string;
    estimate: {
        inputTokens: bigint;
        outputTokens: bigint;
        cacheWriteTokens?: bigint;
        cacheReadTokens?: bigint;
    };
    /**
     * Required. Pricing runs server-side onto an org-scoped
     * route, so there is no longer an org-less mode that could price a call from
     * catalog data held in the browser.
     */
    orgId: string;
    onVerdict?: (v: CreditVerdictDTO) => void;
    className?: string;
}
/**
 * Credit-denominated cost estimator.
 *
 * Same shape as the cents version it replaces: a titled card with the estimate,
 * and under it a coloured line saying whether the org may proceed. What changed
 * is where the numbers come from. The old component priced the call ITSELF from
 * public-catalog micro-cents and read a cents budget verdict; both are gone. It
 * now asks svc for a credit-denominated estimate and reads the org's credit
 * verdict — separate concerns and separate calls, which the retired
 * `budget/check` route merely happened to answer together.
 *
 * No fiat hint is rendered. Converting credits back to currency needs the peg,
 * which is token-svc pricing data the browser deliberately no longer receives.
 */
export declare function CostEstimator({ llm, model, estimate, orgId, onVerdict, className }: CostEstimatorProps): React.JSX.Element;
//# sourceMappingURL=CostEstimator.d.ts.map