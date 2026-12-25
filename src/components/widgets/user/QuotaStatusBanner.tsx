import { useState } from 'react';
import { useOrgCreditBalance } from '../../../hooks/org/useOrgCreditBalance';
import { periodBoundsUtc } from '../../../period/periodBoundsUtc';
import { computeLinearProjection } from '../../../projection/computeProjection';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type {
  CapBehaviorMode,
  StylableWidgetProps,
  WidgetSlotName,
} from '../../../styling/types';
import type { CreditVerdictDTO } from '../../../types';
import { parseNumeric } from '../shared/formatDisplayValue';

export interface QuotaStatusBannerProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  subjectId?: string;
  showProjection?: boolean;
  capMode?: CapBehaviorMode;
  projectedPercent?: number;
  shortfallLabel?: string;
  overageEstimateLabel?: string;
  hitDateLabel?: string;
  showWhenHealthy?: boolean;
  dismissible?: boolean;
  onDismiss?: () => void;
  onPurchase?: () => void;
  onRequestIncrease?: () => void;
  /** Controlled override — skips network fetch when provided. */
  balance?: CreditVerdictDTO;
}

function QuotaStatusBannerView(props: QuotaStatusBannerProps & { data: CreditVerdictDTO }) {
  const {
    showProjection = false,
    capMode = 'overage',
    projectedPercent,
    shortfallLabel,
    overageEstimateLabel,
    hitDateLabel,
    showWhenHealthy = false,
    dismissible = false,
    onDismiss,
    onPurchase,
    onRequestIncrease,
    data,
  } = props;

  const [dismissed, setDismissed] = useState(false);
  const { rootProps, slotProps } = useWidgetStyling('quota-status-banner', props);

  const used = parseNumeric(data.spentCredits);
  const limit = parseNumeric(data.effectiveLimitCredits);
  const actualPct = limit > 0 ? Math.round((used / limit) * 100) : 0;
  const bounds = periodBoundsUtc('month', new Date());
  const autoProj =
    showProjection && projectedPercent === undefined && limit > 0
      ? computeLinearProjection({ used, limit, periodStart: bounds.start, periodEnd: bounds.end })
      : null;
  const effectiveProjectedPercent = projectedPercent ?? autoProj?.projectedPercent ?? undefined;
  const effectiveShortfall =
    shortfallLabel ?? (autoProj && autoProj.shortfall > 0 ? `${Math.round(autoProj.shortfall)} cr` : undefined);
  const effectiveHitDate =
    hitDateLabel ?? (autoProj?.hitDate ? autoProj.hitDate.toLocaleDateString() : undefined);
  const isBlocked = !data.canProceed;
  const isProjectedOver = showProjection && (effectiveProjectedPercent ?? 0) > 100;
  const isWarn = !isBlocked && (data.softCapExceeded || actualPct >= 80 || isProjectedOver);

  if (dismissed) return null;
  if (!isBlocked && !isWarn && !showWhenHealthy) return null;

  let tone = 'border-emerald-300 bg-emerald-50 text-emerald-900';
  let stateAttr = 'healthy';
  let title = `Healthy capacity — ${actualPct}% of allocation used`;
  let subtitle = 'You are within your allocated budget for this period.';
  let ctaText = 'Buy credits';

  if (isBlocked) {
    tone = 'border-red-300 bg-red-50 text-red-900';
    stateAttr = 'blocked';
    title =
      capMode === 'hard_stop'
        ? 'Hard cap reached — requests are blocked (HTTP 429)'
        : `Over limit (${actualPct}% actual) — accruing overages`;
    subtitle =
      capMode === 'hard_stop'
        ? 'Request more capacity or add credits to resume workflows immediately.'
        : 'You have exceeded 100% of your base allotment.';
    ctaText = capMode === 'hard_stop' ? 'Add credits' : 'Top up / Upgrade';
  } else if (isProjectedOver) {
    tone = 'border-amber-300 bg-amber-50 text-amber-900';
    stateAttr = 'warning';
    if (capMode === 'hard_stop') {
      title = `Projected to hit 100% hard stop${effectiveHitDate ? ` ~${effectiveHitDate}` : ''}${effectiveShortfall ? ` (${effectiveShortfall} shortfall)` : ''}`;
      subtitle = `Actual usage is ${actualPct}%. Request more capacity or top up before workflows pause.`;
      ctaText = 'Request / Top up';
    } else {
      title = `Projected to reach ${Math.round(effectiveProjectedPercent!)}% (+${Math.round(effectiveProjectedPercent! - 100)}% overage)`;
      subtitle = `Actual usage is ${actualPct}%.${overageEstimateLabel ? ` Est. overage: ${overageEstimateLabel}.` : ''}`;
      ctaText = 'Top up now';
    }
  } else if (isWarn) {
    tone = 'border-amber-300 bg-amber-50 text-amber-900';
    stateAttr = 'warning';
    title = `Soft-cap warning — ${actualPct}% of allocation consumed`;
    subtitle = 'Consider adding credits or raising your cap to prevent interruptions.';
    ctaText = 'Top up now';
  }

  return (
    <div
      {...rootProps(
        `flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-xs ${tone}`,
        { 'data-tsui-state': stateAttr },
      )}
      role={isBlocked ? 'alert' : 'status'}
    >
      <div {...slotProps('body')}>
        <strong {...slotProps('title', 'block text-xs font-semibold')}>{title}</strong>
        <span {...slotProps('subtitle', 'block text-[11.5px] opacity-90')}>{subtitle}</span>
      </div>
      <div {...slotProps('footer', 'flex flex-wrap items-center gap-2')}>
        {onRequestIncrease && (
          <button
            type="button"
            onClick={onRequestIncrease}
            {...slotProps(
              'button',
              'cursor-pointer rounded-md border border-current/20 bg-white/70 px-2.5 py-1 text-xs font-medium',
            )}
          >
            Request increase
          </button>
        )}
        {onPurchase && (
          <button
            type="button"
            onClick={onPurchase}
            {...slotProps(
              'cta',
              'cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-2.5 py-1 text-xs font-semibold text-white',
            )}
          >
            {ctaText}
          </button>
        )}
        {dismissible && (
          <button
            type="button"
            onClick={() => {
              setDismissed(true);
              onDismiss?.();
            }}
            aria-label="Dismiss banner"
            {...slotProps('button', 'cursor-pointer border-0 bg-transparent px-1.5 py-1 text-xs font-medium opacity-75 hover:opacity-100')}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

function QuotaStatusBannerConnected(props: QuotaStatusBannerProps) {
  const query = useOrgCreditBalance(props.orgId);
  if (query.isPending || query.isError || !query.data) return null;
  return <QuotaStatusBannerView {...props} data={query.data} />;
}

export function QuotaStatusBanner(props: QuotaStatusBannerProps) {
  if (props.balance) return <QuotaStatusBannerView {...props} data={props.balance} />;
  return <QuotaStatusBannerConnected {...props} />;
}
