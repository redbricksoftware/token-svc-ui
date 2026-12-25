import { useOrgEntitlements } from '../../../hooks/org/useOrgEntitlements';
import { periodBoundsUtc } from '../../../period/periodBoundsUtc';
import { computeLinearProjection } from '../../../projection/computeProjection';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type {
  CapBehaviorMode,
  StylableWidgetProps,
  WidgetSlotName,
} from '../../../styling/types';
import type { OrgMeterCapEntitlementDTO } from '../../../types';
import { UtilizationBar } from '../shared/UtilizationBar';
import { parseNumeric } from '../shared/formatDisplayValue';

export interface ResourceQuotaBarProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  meterSlug: string;
  subjectId?: string;
  dimensionKey?: string;
  dimensionValue?: string;
  showProjection?: boolean;
  capMode?: CapBehaviorMode;
  showResetDate?: boolean;
  resetDateLabel?: string;
  reservedPercent?: number;
  projectedPercent?: number;
  softCapPercent?: number;
  shortfallLabel?: string;
  overageLabel?: string;
  hitDateLabel?: string;
  insufficientProjectionData?: boolean;
  onPurchase?: (meterSlug: string) => void;
  onRequestMore?: (meterSlug: string) => void;
  /** Controlled override — skips network fetch when provided. */
  cap?: OrgMeterCapEntitlementDTO;
}

function ResourceQuotaBarView(props: ResourceQuotaBarProps & { resolvedCap: OrgMeterCapEntitlementDTO }) {
  const {
    meterSlug,
    subjectId,
    showProjection = false,
    capMode,
    showResetDate = false,
    resetDateLabel,
    reservedPercent = 0,
    projectedPercent,
    softCapPercent,
    shortfallLabel,
    overageLabel,
    hitDateLabel,
    insufficientProjectionData = false,
    onPurchase,
    onRequestMore,
    resolvedCap,
  } = props;

  const { rootProps, slotProps } = useWidgetStyling('resource-quota-bar', props);

  const effectiveCapMode: CapBehaviorMode =
    capMode ?? (resolvedCap.enforceHardCap ? 'hard_stop' : 'overage');
  const limitNum = resolvedCap.hardCapDecimal
    ? parseNumeric(resolvedCap.hardCapDecimal)
    : resolvedCap.softCapDecimal
      ? parseNumeric(resolvedCap.softCapDecimal)
      : null;
  const usedNum = parseNumeric(resolvedCap.usedDecimal);
  const unlimited = limitNum === null || limitNum <= 0;
  const actualPercent =
    resolvedCap.utilizationPercent ?? (unlimited ? 0 : (usedNum / limitNum) * 100);
  const bounds = periodBoundsUtc('month', new Date());
  const autoProj =
    showProjection && projectedPercent === undefined && !unlimited
      ? computeLinearProjection({ used: usedNum, limit: limitNum, periodStart: bounds.start, periodEnd: bounds.end })
      : null;
  const effectiveProjectedPercent = projectedPercent ?? autoProj?.projectedPercent ?? undefined;
  const effectiveInsufficient = insufficientProjectionData || (autoProj?.insufficientData ?? false);
  const effectiveShortfall = shortfallLabel ?? (autoProj && autoProj.shortfall > 0 ? `${Math.round(autoProj.shortfall)} ${resolvedCap.unit}` : undefined);
  const effectiveHitDate = hitDateLabel ?? (autoProj?.hitDate ? autoProj.hitDate.toLocaleDateString() : undefined);
  const softPct =
    softCapPercent ??
    (resolvedCap.softCapDecimal && resolvedCap.hardCapDecimal && parseNumeric(resolvedCap.hardCapDecimal) > 0
      ? Math.round((parseNumeric(resolvedCap.softCapDecimal) / parseNumeric(resolvedCap.hardCapDecimal)) * 100)
      : undefined);

  const statusTone = resolvedCap.hardCapExceeded
    ? 'bg-red-100 text-red-800'
    : resolvedCap.softCapExceeded || actualPercent >= 80
      ? 'bg-amber-100 text-amber-900'
      : 'bg-emerald-100 text-emerald-800';
  const statusText = resolvedCap.hardCapExceeded
    ? 'Blocked'
    : resolvedCap.softCapExceeded || actualPercent >= 80
      ? 'Warning'
      : 'Healthy';

  const limitDisplay = resolvedCap.hardCapDecimal ?? resolvedCap.softCapDecimal ?? '∞';

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
        { 'data-tsui-state': statusText.toLowerCase() },
      )}
    >
      <div {...slotProps('header', 'flex items-start justify-between gap-2')}>
        <div>
          <h4 {...slotProps('title', 'm-0 text-sm font-semibold text-[var(--tsui-text,#18181b)]')}>
            {resolvedCap.meterDisplayName}
          </h4>
          <p {...slotProps('subtitle', 'm-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]')}>
            {subjectId ? `${subjectId} · ` : ''}
            <span className="font-mono">{meterSlug}</span>
            {showResetDate && resetDateLabel ? ` · ${resetDateLabel}` : ''}
          </p>
        </div>
        <span {...slotProps('badge', `rounded-full px-2 py-0.5 text-xs font-semibold ${statusTone}`)}>
          {statusText}
        </span>
      </div>

      <div {...slotProps('body', 'mt-3 space-y-2')}>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-mono font-semibold text-[var(--tsui-text,#18181b)]">
            {resolvedCap.usedDecimal} / {limitDisplay} {resolvedCap.unit}
          </span>
          <span className="text-[var(--tsui-text-soft,#71717a)]">
            {unlimited ? 'No cap' : `${Math.round(actualPercent)}% used`}
          </span>
        </div>

        <UtilizationBar
          actualPercent={actualPercent}
          reservedPercent={reservedPercent}
          projectedPercent={effectiveProjectedPercent}
          showProjection={showProjection}
          capMode={effectiveCapMode}
          unlimited={unlimited}
          insufficientProjectionData={effectiveInsufficient}
          softCapPercent={softPct}
          size="lg"
          shortfallLabel={effectiveShortfall}
          overageLabel={overageLabel}
          hitDateLabel={effectiveHitDate}
          ctaLabel={onRequestMore ? 'Request more' : onPurchase ? 'Buy more' : undefined}
          onCtaClick={() => {
            if (onRequestMore) onRequestMore(meterSlug);
            else if (onPurchase) onPurchase(meterSlug);
          }}
          label={resolvedCap.meterDisplayName}
          unstyled={props.unstyled}
        />
      </div>

      {(onPurchase || onRequestMore) && (
        <div {...slotProps('footer', 'mt-3 flex items-center justify-end gap-2')}>
          {onRequestMore && (
            <button
              type="button"
              onClick={() => onRequestMore(meterSlug)}
              {...slotProps(
                'button',
                'cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-transparent px-2.5 py-1 text-xs font-medium text-[var(--tsui-text,#18181b)] hover:bg-zinc-100',
              )}
            >
              Request increase
            </button>
          )}
          {onPurchase && (
            <button
              type="button"
              onClick={() => onPurchase(meterSlug)}
              {...slotProps(
                'cta',
                'cursor-pointer rounded-md border-0 bg-transparent px-2 py-1 text-xs font-semibold text-[var(--tsui-accent,#2563eb)] hover:underline',
              )}
            >
              Buy more {resolvedCap.unit} →
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function ResourceQuotaBarConnected(props: ResourceQuotaBarProps) {
  const query = useOrgEntitlements(props.orgId);
  const { rootProps, slotProps } = useWidgetStyling('resource-quota-bar', props);

  if (query.isPending) {
    return (
      <div
        {...rootProps(
          'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 text-sm text-zinc-500',
          { 'data-tsui-state': 'loading' },
        )}
      >
        <span {...slotProps('loading')}>Loading…</span>
      </div>
    );
  }

  if (query.isError) {
    return (
      <div
        {...rootProps(
          'rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700',
          { 'data-tsui-state': 'error' },
        )}
        role="alert"
      >
        <span {...slotProps('error')}>Couldn&apos;t load meter quota.</span>
      </div>
    );
  }

  const caps = query.data?.meterCaps ?? [];
  const targetDimKey = props.dimensionKey ?? (props.subjectId ? 'subjectId' : undefined);
  const targetDimVal = props.dimensionValue ?? props.subjectId;
  const matched =
    caps.find(
      (c) =>
        c.meterSlug === props.meterSlug &&
        (!targetDimKey || c.dimensionKey === targetDimKey) &&
        (!targetDimVal || c.dimensionValue === targetDimVal),
    ) ?? caps.find((c) => c.meterSlug === props.meterSlug);

  if (!matched) {
    return (
      <div
        {...rootProps(
          'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 text-sm text-zinc-500',
          { 'data-tsui-state': 'empty' },
        )}
      >
        <span {...slotProps('empty')}>No cap configured for {props.meterSlug}.</span>
      </div>
    );
  }

  return <ResourceQuotaBarView {...props} resolvedCap={matched} />;
}

export function ResourceQuotaBar(props: ResourceQuotaBarProps) {
  if (props.cap) return <ResourceQuotaBarView {...props} resolvedCap={props.cap} />;
  return <ResourceQuotaBarConnected {...props} />;
}
