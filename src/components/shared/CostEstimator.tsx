import React from 'react';
import { useOrgCreditEstimate } from '../../hooks/org/useOrgCreditEstimate';
import { useOrgCreditBalance } from '../../hooks/org/useOrgCreditBalance';
import { formatCredits } from '../../money/formatCredits';
import { STRINGS } from '../../strings';
import { Card, CardTitle } from './ui/Card';
import type { CreditVerdictDTO } from '../../types';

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
export function CostEstimator({ llm, model, estimate, orgId, onVerdict, className }: CostEstimatorProps) {
  const priced = useOrgCreditEstimate(orgId, { llm, model, estimate });
  const verdict = useOrgCreditBalance(orgId);

  // Keep the latest onVerdict in a ref so the effect can key on [verdict.data]
  // alone. Depending on onVerdict's identity would re-fire the callback on every
  // parent render when a caller passes an inline arrow (finding 01-F7).
  const onVerdictRef = React.useRef(onVerdict);
  React.useEffect(() => {
    onVerdictRef.current = onVerdict;
  });
  React.useEffect(() => {
    if (verdict.data) onVerdictRef.current?.(verdict.data);
  }, [verdict.data]);

  const credits = priced.data?.estimatedCreditsMicro ?? null;

  return (
    <Card className={className}>
      <CardTitle>{STRINGS.catalog.costEstimateTitle}</CardTitle>
      {/* A null estimate is not an error state — svc returns it when the model is
          uncatalogued or the peg is unreadable, and saying so beats rendering a
          confident "0 credits". */}
      {credits === null && !priced.isPending && (
        <p className="text-sm text-zinc-500">
          {priced.data?.modelKnown === false ? STRINGS.errors.unknownModel : STRINGS.credits.estimateUnavailable}
        </p>
      )}
      {credits !== null && <p className="text-2xl font-semibold">{formatCredits(credits)}</p>}
      {verdict.data?.configured && (
        <p className={verdict.data.canProceed ? 'mt-2 text-sm text-emerald-700' : 'mt-2 text-sm text-red-700'}>
          {verdict.data.canProceed ? STRINGS.credits.canProceed : STRINGS.credits.blocked(verdict.data.boundWindow ?? null)}
        </p>
      )}
    </Card>
  );
}
