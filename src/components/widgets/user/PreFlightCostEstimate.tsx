import { useEffect, useRef } from 'react';
import { useOrgCreditBalance } from '../../../hooks/org/useOrgCreditBalance';
import { useOrgCreditEstimate } from '../../../hooks/org/useOrgCreditEstimate';
import { formatCredits } from '../../../money/formatCredits';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type {
  DisplayUnitMode,
  StylableWidgetProps,
  WidgetSlotName,
} from '../../../styling/types';
import type { CreditVerdictDTO } from '../../../types';
import { formatDisplayValue, parseNumeric } from '../shared/formatDisplayValue';

export interface PreFlightCostEstimateProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  llm: string;
  model: string;
  estimate: {
    inputTokens: bigint;
    outputTokens: bigint;
    cacheWriteTokens?: bigint;
    cacheReadTokens?: bigint;
  };
  displayMode?: DisplayUnitMode;
  creditsPerUsd?: number;
  onVerdict?: (verdict: CreditVerdictDTO) => void;
  onTopUp?: () => void;
  /** Controlled overrides — skip network calls when both provided. */
  estimatedCreditsMicro?: string | bigint | null;
  balance?: CreditVerdictDTO;
}

function PreFlightCostEstimateView(
  props: PreFlightCostEstimateProps & {
    creditsMicro: string | bigint | null;
    verdict: CreditVerdictDTO | undefined;
    modelKnown?: boolean;
  },
) {
  const { llm, model, creditsPerUsd, onVerdict, onTopUp, creditsMicro, verdict, modelKnown = true } = props;
  const { displayMode, rootProps, slotProps } = useWidgetStyling('preflight-cost-estimate', props, {
    displayMode: props.displayMode,
  });

  const onVerdictRef = useRef(onVerdict);
  useEffect(() => {
    onVerdictRef.current = onVerdict;
  });
  useEffect(() => {
    if (verdict) onVerdictRef.current?.(verdict);
  }, [verdict]);

  const estimatedCreditsNum = creditsMicro !== null ? Number(BigInt(creditsMicro)) / 1_000_000 : null;
  const remainingNum = verdict ? parseNumeric(verdict.remainingCredits) : null;
  const postRun =
    remainingNum !== null && estimatedCreditsNum !== null
      ? Math.max(0, remainingNum - estimatedCreditsNum)
      : remainingNum;
  const canProceed = verdict ? verdict.canProceed : true;

  return (
    <div
      {...rootProps(
        'flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-3 py-2 text-xs',
        { 'data-tsui-state': canProceed ? 'allowed' : 'blocked' },
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          {...slotProps(
            'badge',
            'rounded-full border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] px-2 py-0.5 font-mono text-[11px] font-medium',
          )}
        >
          {llm} / {model}
        </span>
        {creditsMicro !== null && estimatedCreditsNum !== null ? (
          <span {...slotProps('title', 'font-medium text-[var(--tsui-text,#18181b)]')}>
            Est.{' '}
            <strong className="font-mono">
              {displayMode === 'credits'
                ? formatCredits(creditsMicro)
                : formatDisplayValue({
                    credits: estimatedCreditsNum,
                    usd: creditsPerUsd ? estimatedCreditsNum / creditsPerUsd : null,
                    displayMode,
                    unitSuffix: 'cr',
                  })}
            </strong>
          </span>
        ) : (
          <span {...slotProps('subtitle', 'text-[var(--tsui-text-soft,#71717a)]')}>
            {modelKnown === false ? 'Unknown model' : 'Estimate unavailable'}
          </span>
        )}
        {postRun !== null && (
          <span {...slotProps('subtitle', 'text-[var(--tsui-text-soft,#71717a)]')}>
            · Post-run: <span className="font-mono">{Math.round(postRun).toLocaleString()} cr</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <span
          {...slotProps(
            'badge',
            `rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              canProceed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
            }`,
          )}
        >
          {canProceed ? 'Can proceed' : 'Blocked'}
        </span>
        {!canProceed && onTopUp && (
          <button
            type="button"
            onClick={onTopUp}
            {...slotProps(
              'cta',
              'cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-[var(--tsui-accent,#2563eb)] underline',
            )}
          >
            Add credits
          </button>
        )}
      </div>
    </div>
  );
}

function PreFlightCostEstimateConnected(props: PreFlightCostEstimateProps) {
  const priced = useOrgCreditEstimate(props.orgId, {
    llm: props.llm,
    model: props.model,
    estimate: props.estimate,
  });
  const balance = useOrgCreditBalance(props.orgId);

  return (
    <PreFlightCostEstimateView
      {...props}
      creditsMicro={priced.data?.estimatedCreditsMicro ?? null}
      verdict={balance.data}
      modelKnown={priced.data?.modelKnown}
    />
  );
}

export function PreFlightCostEstimate(props: PreFlightCostEstimateProps) {
  if (props.estimatedCreditsMicro !== undefined && props.balance !== undefined) {
    return (
      <PreFlightCostEstimateView
        {...props}
        creditsMicro={props.estimatedCreditsMicro}
        verdict={props.balance}
      />
    );
  }
  return <PreFlightCostEstimateConnected {...props} />;
}
