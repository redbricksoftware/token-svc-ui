import { useOrgCreditBalance } from '../../../hooks/org/useOrgCreditBalance';
import { periodBoundsUtc } from '../../../period/periodBoundsUtc';
import { computeLinearProjection } from '../../../projection/computeProjection';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type {
  CapBehaviorMode,
  DisplayUnitMode,
  StylableWidgetProps,
  WidgetSlotName,
} from '../../../styling/types';
import type { CreditVerdictDTO } from '../../../types';
import { UtilizationBar } from '../shared/UtilizationBar';
import { formatRatioDisplayValue, parseNumeric } from '../shared/formatDisplayValue';

export interface QuotaPillProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  subjectId?: string;
  metric?: 'credits' | string;
  showProjection?: boolean;
  capMode?: CapBehaviorMode;
  displayMode?: DisplayUnitMode;
  reservedPercent?: number;
  projectedPercent?: number;
  variant?: 'light' | 'dark';
  creditsPerUsd?: number;
  onTopUp?: (ctx: { orgId: string; subjectId?: string; metric: string }) => void;
  /** Controlled override — skips network fetch when provided. */
  balance?: CreditVerdictDTO;
}

function QuotaPillView(props: QuotaPillProps & { data: CreditVerdictDTO }) {
  const {
    orgId,
    subjectId,
    metric = 'credits',
    showProjection = false,
    capMode = 'overage',
    reservedPercent = 0,
    projectedPercent,
    variant = 'light',
    creditsPerUsd,
    onTopUp,
    data,
  } = props;

  const { displayMode, rootProps, slotProps } = useWidgetStyling('quota-pill', props, {
    displayMode: props.displayMode,
  });

  const used = parseNumeric(data.spentCredits);
  const limitRaw = parseNumeric(data.effectiveLimitCredits);
  const unlimited = limitRaw <= 0;
  const actualPercent = unlimited ? 0 : (used / limitRaw) * 100;
  const bounds = periodBoundsUtc('month', new Date());
  const autoProj =
    showProjection && projectedPercent === undefined && !unlimited
      ? computeLinearProjection({ used, limit: limitRaw, periodStart: bounds.start, periodEnd: bounds.end })
      : null;
  const effectiveProjectedPercent = projectedPercent ?? autoProj?.projectedPercent ?? undefined;
  const isBlocked = !data.canProceed || (capMode === 'hard_stop' && actualPercent >= 100);
  const isWarning = !isBlocked && (data.softCapExceeded || actualPercent >= 80 || (showProjection && (effectiveProjectedPercent ?? 0) > 100));

  const stateAttr = isBlocked ? 'blocked' : isWarning ? 'warning' : 'healthy';
  const dotTone = isBlocked ? 'bg-red-600' : isWarning ? 'bg-amber-500' : 'bg-emerald-600';
  const surfaceTone =
    variant === 'dark'
      ? 'border-zinc-700 bg-zinc-800 text-zinc-100'
      : 'border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] text-[var(--tsui-text,#18181b)]';

  const label = formatRatioDisplayValue({
    used,
    limit: unlimited ? null : limitRaw,
    usdUsed: creditsPerUsd ? used / creditsPerUsd : null,
    usdLimit: creditsPerUsd && !unlimited ? limitRaw / creditsPerUsd : null,
    displayMode,
    unitSuffix: metric === 'credits' ? 'cr' : metric,
  });

  return (
    <div
      {...rootProps(
        `inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-semibold ${surfaceTone}`,
        {
          'data-tsui-state': stateAttr,
          'data-tsui-variant': variant,
        },
      )}
    >
      <span
        {...slotProps('badge', `h-2 w-2 shrink-0 rounded-full ${dotTone}`)}
        aria-hidden="true"
      />
      <span {...slotProps('title', 'font-mono whitespace-nowrap')}>{label}</span>
      <UtilizationBar
        actualPercent={actualPercent}
        reservedPercent={reservedPercent}
        projectedPercent={effectiveProjectedPercent}
        showProjection={showProjection}
        capMode={capMode}
        unlimited={unlimited}
        insufficientProjectionData={autoProj?.insufficientData ?? false}
        size="pill"
        compact
        hideCaption
        label={label}
        unstyled={props.unstyled}
      />
      {showProjection && effectiveProjectedPercent !== undefined && effectiveProjectedPercent > 100 && (
        <span
          {...slotProps(
            'badge',
            `rounded-full px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
              capMode === 'hard_stop'
                ? 'bg-red-100 text-red-800'
                : 'bg-amber-100 text-amber-900'
            }`,
          )}
        >
          {capMode === 'hard_stop' ? 'Hard stop' : `Proj. ${Math.round(effectiveProjectedPercent)}%`}
        </span>
      )}
      {onTopUp && (
        <button
          type="button"
          onClick={() => onTopUp({ orgId, subjectId, metric })}
          aria-label="Top up credits"
          {...slotProps(
            'cta',
            'grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[var(--tsui-accent,#2563eb)] text-xs font-bold leading-none text-white hover:opacity-90',
          )}
        >
          +
        </button>
      )}
    </div>
  );
}

function QuotaPillConnected(props: QuotaPillProps) {
  const query = useOrgCreditBalance(props.orgId);
  const { rootProps, slotProps } = useWidgetStyling('quota-pill', props);

  if (query.isPending) {
    return (
      <div
        {...rootProps(
          'inline-flex items-center gap-2 rounded-full border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1 text-xs text-zinc-500',
          { 'data-tsui-state': 'loading' },
        )}
      >
        <span {...slotProps('loading')}>Loading…</span>
      </div>
    );
  }

  if (query.isError || !query.data) {
    return (
      <div
        {...rootProps(
          'inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs text-red-700',
          { 'data-tsui-state': 'error' },
        )}
        role="alert"
      >
        <span {...slotProps('error')}>Balance unavailable</span>
      </div>
    );
  }

  return <QuotaPillView {...props} data={query.data} />;
}

export function QuotaPill(props: QuotaPillProps) {
  if (props.balance) return <QuotaPillView {...props} data={props.balance} />;
  return <QuotaPillConnected {...props} />;
}
