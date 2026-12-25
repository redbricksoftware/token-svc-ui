import { useMemo } from 'react';
import { useOrgEntitlements } from '../../../hooks/org/useOrgEntitlements';
import { useOrgMeterUsageBreakdown } from '../../../hooks/org/useOrgMeterUsage';
import { periodBoundsUtc } from '../../../period/periodBoundsUtc';
import { computeLinearProjection } from '../../../projection/computeProjection';
import { useOptionalTokenSvc, useWidgetStyling } from '../../../styling/useWidgetStyling';
import type {
  CapBehaviorMode,
  DisplayUnitMode,
  StylableWidgetProps,
  WidgetSlotName,
} from '../../../styling/types';
import { UtilizationBar } from '../shared/UtilizationBar';
import { formatCompactNumber, formatRatioDisplayValue, parseNumeric } from '../shared/formatDisplayValue';

export interface TeamRollupMeterItem {
  slug: string;
  label: string;
  used: number;
  limit: number | null;
  unit: string;
  usdUsed?: number | null;
  usdLimit?: number | null;
  reservedPercent?: number;
  projectedPercent?: number | null;
  insufficientProjectionData?: boolean;
  shortfallLabel?: string;
  overageLabel?: string;
  hitDateLabel?: string;
}

export interface TeamRollupSummary {
  activeUsers: number;
  allocatedCredits: number;
  consumedCredits: number;
  runOutEstimate?: string;
  meters: TeamRollupMeterItem[];
  dailyBurn?: number[];
}

export interface TeamUsageRollupCardProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  teamName?: string;
  dimensionKey?: string;
  dimensionValue?: string;
  meterSlug?: string;
  period?: 'month' | 'week' | 'day';
  showProjection?: boolean;
  capMode?: CapBehaviorMode;
  displayMode?: DisplayUnitMode;
  showBurnRate?: boolean;
  creditsPerUsd?: number;
  summary?: TeamRollupSummary;
}

function TeamUsageRollupCardView(
  props: TeamUsageRollupCardProps & { resolvedSummary?: TeamRollupSummary },
) {
  const {
    teamName = 'Team Usage Rollup',
    dimensionKey,
    dimensionValue,
    showProjection = false,
    capMode = 'overage',
    showBurnRate = true,
    creditsPerUsd,
    resolvedSummary,
  } = props;

  const { displayMode, rootProps, slotProps } = useWidgetStyling('team-usage-rollup-card', props, {
    displayMode: props.displayMode,
  });

  if (!resolvedSummary) {
    return (
      <div
        {...rootProps(
          'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 text-sm text-zinc-500 shadow-sm',
          { 'data-tsui-state': 'empty' },
        )}
      >
        <span {...slotProps('empty')}>No team rollup data available.</span>
      </div>
    );
  }

  const remaining = Math.max(0, resolvedSummary.allocatedCredits - resolvedSummary.consumedCredits);
  const pct =
    resolvedSummary.allocatedCredits > 0
      ? Math.round((resolvedSummary.consumedCredits / resolvedSummary.allocatedCredits) * 100)
      : 0;
  const maxBurn =
    resolvedSummary.dailyBurn && resolvedSummary.dailyBurn.length > 0
      ? Math.max(1, ...resolvedSummary.dailyBurn)
      : 1;
  const stateAttr = pct >= 100 ? 'blocked' : pct >= 80 ? 'warning' : 'healthy';

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
        { 'data-tsui-state': stateAttr },
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-start justify-between gap-2')}>
        <div>
          <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
            {teamName}
          </h3>
          <p {...slotProps('subtitle', 'm-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]')}>
            {resolvedSummary.activeUsers} active users
            {dimensionKey && dimensionValue ? ` · ${dimensionKey}=${dimensionValue}` : ''}
          </p>
        </div>
        <span
          {...slotProps(
            'badge',
            `rounded-full px-2 py-0.5 text-xs font-semibold ${
              pct >= 100
                ? 'bg-red-100 text-red-800'
                : pct >= 80
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-emerald-100 text-emerald-800'
            }`,
          )}
        >
          {pct >= 100 ? 'Blocked' : pct >= 80 ? 'Warning' : 'On track'}
        </span>
      </div>

      <div {...slotProps('kpiGrid', 'mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4')}>
        <div {...slotProps('kpiTile', 'rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2')}>
          <div className="text-[11px] text-[var(--tsui-text-soft,#71717a)]">Allocated</div>
          <div className="font-mono text-sm font-bold">{formatCompactNumber(resolvedSummary.allocatedCredits)}</div>
        </div>
        <div {...slotProps('kpiTile', 'rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2')}>
          <div className="text-[11px] text-[var(--tsui-text-soft,#71717a)]">Consumed</div>
          <div className="font-mono text-sm font-bold">{formatCompactNumber(resolvedSummary.consumedCredits)}</div>
        </div>
        <div {...slotProps('kpiTile', 'rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2')}>
          <div className="text-[11px] text-[var(--tsui-text-soft,#71717a)]">Remaining</div>
          <div className="font-mono text-sm font-bold">{formatCompactNumber(remaining)}</div>
        </div>
        <div {...slotProps('kpiTile', 'rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2')}>
          <div className="text-[11px] text-[var(--tsui-text-soft,#71717a)]">Run-Out Est.</div>
          <div className="text-sm font-bold">{resolvedSummary.runOutEstimate ?? '—'}</div>
        </div>
      </div>

      <div {...slotProps('body', 'mt-3 space-y-2.5')}>
        {resolvedSummary.meters.map((m) => {
          const unlimited = m.limit === null || m.limit <= 0;
          const actualPct = unlimited ? 0 : (m.used / m.limit!) * 100;
          const readout =
            m.slug === 'credits'
              ? formatRatioDisplayValue({
                  used: m.used,
                  limit: unlimited ? null : m.limit,
                  usdUsed: m.usdUsed ?? (creditsPerUsd ? m.used / creditsPerUsd : null),
                  usdLimit: m.usdLimit ?? (creditsPerUsd && !unlimited ? m.limit! / creditsPerUsd : null),
                  displayMode,
                  unitSuffix: m.unit,
                })
              : unlimited
                ? `${formatCompactNumber(m.used)} ${m.unit} / ∞`
                : `${formatCompactNumber(m.used)} / ${formatCompactNumber(m.limit!)} ${m.unit} (${Math.round(actualPct)}%)`;
          return (
            <div key={m.slug} {...slotProps('row', 'space-y-1')}>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium">{m.label}</span>
                <span className="font-mono text-[var(--tsui-text-muted,#52525b)]">{readout}</span>
              </div>
              <UtilizationBar
                actualPercent={actualPct}
                reservedPercent={m.reservedPercent}
                projectedPercent={m.projectedPercent}
                insufficientProjectionData={m.insufficientProjectionData}
                showProjection={showProjection}
                capMode={capMode}
                unlimited={unlimited}
                size="sm"
                shortfallLabel={m.shortfallLabel}
                overageLabel={m.overageLabel}
                hitDateLabel={m.hitDateLabel}
                label={m.label}
                unstyled={props.unstyled}
              />
            </div>
          );
        })}

        {showBurnRate && resolvedSummary.dailyBurn && resolvedSummary.dailyBurn.length > 0 && (
          <div {...slotProps('chart', 'pt-1')}>
            <div className="mb-1 text-[11px] text-[var(--tsui-text-soft,#71717a)]">
              {resolvedSummary.dailyBurn.length}-day burn rate
            </div>
            <div className="flex h-11 items-end gap-1" aria-label="Daily burn sparkline">
              {resolvedSummary.dailyBurn.map((val, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-t-xs bg-[var(--tsui-accent,#2563eb)] opacity-80"
                  style={{ height: `${Math.max(8, Math.round((val / maxBurn) * 100))}%` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TeamUsageRollupCardConnected(props: TeamUsageRollupCardProps) {
  const bounds = useMemo(() => periodBoundsUtc(props.period ?? 'month', new Date()), [props.period]);
  const entitlements = useOrgEntitlements(props.orgId);
  const breakdown = useOrgMeterUsageBreakdown(
    props.orgId,
    {
      meterSlug: props.meterSlug ?? 'outcomes',
      from: bounds.start.toISOString(),
      to: bounds.end.toISOString(),
      granularity: 'day',
      groupBy: props.dimensionKey,
    },
    Boolean(props.meterSlug ?? 'outcomes'),
  );
  const { rootProps, slotProps } = useWidgetStyling('team-usage-rollup-card', props);

  if (entitlements.isPending && breakdown.isPending) {
    return (
      <div {...rootProps('rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500')}>
        <span {...slotProps('loading')}>Loading…</span>
      </div>
    );
  }

  const credits = entitlements.data?.credits;
  const allocatedCredits = parseNumeric(credits?.effectiveLimitCredits);
  const consumedCredits = parseNumeric(credits?.spentCredits);
  const creditProj = computeLinearProjection({
    used: consumedCredits,
    limit: allocatedCredits > 0 ? allocatedCredits : null,
    periodStart: bounds.start,
    periodEnd: bounds.end,
  });

  const meters: TeamRollupMeterItem[] = [];
  if (credits) {
    meters.push({
      slug: 'credits',
      label: 'Credits',
      used: consumedCredits,
      limit: allocatedCredits > 0 ? allocatedCredits : null,
      unit: 'cr',
      projectedPercent: creditProj.projectedPercent,
      insufficientProjectionData: creditProj.insufficientData,
      shortfallLabel: creditProj.shortfall > 0 ? `${Math.round(creditProj.shortfall)} cr` : undefined,
      hitDateLabel: creditProj.hitDate ? creditProj.hitDate.toLocaleDateString() : undefined,
    });
  }

  for (const cap of entitlements.data?.meterCaps ?? []) {
    if (
      props.dimensionKey &&
      props.dimensionValue &&
      cap.dimensionKey === props.dimensionKey &&
      cap.dimensionValue !== props.dimensionValue
    ) {
      continue;
    }
    const rawLimit = cap.hardCapDecimal ?? cap.softCapDecimal;
    const limNum = rawLimit !== null ? parseNumeric(rawLimit) : null;
    const usedNum = parseNumeric(cap.usedDecimal);
    const mp = computeLinearProjection({
      used: usedNum,
      limit: limNum,
      periodStart: bounds.start,
      periodEnd: bounds.end,
    });
    meters.push({
      slug: cap.meterSlug,
      label: cap.meterDisplayName,
      used: usedNum,
      limit: limNum,
      unit: cap.unit,
      projectedPercent: mp.projectedPercent,
      insufficientProjectionData: mp.insufficientData,
      shortfallLabel: mp.shortfall > 0 ? `${Math.round(mp.shortfall)} ${cap.unit}` : undefined,
      hitDateLabel: mp.hitDate ? mp.hitDate.toLocaleDateString() : undefined,
    });
  }

  const dailyBurn = (breakdown.data?.buckets ?? []).map((b) => parseNumeric(b.quantityDecimal));
  const activeUsers = breakdown.data?.groups?.length ?? 0;

  return (
    <TeamUsageRollupCardView
      {...props}
      resolvedSummary={{
        activeUsers,
        allocatedCredits,
        consumedCredits,
        runOutEstimate: creditProj.hitDate ? creditProj.hitDate.toLocaleDateString() : undefined,
        meters,
        dailyBurn,
      }}
    />
  );
}

export function TeamUsageRollupCard(props: TeamUsageRollupCardProps) {
  const ctx = useOptionalTokenSvc();
  if (props.summary) return <TeamUsageRollupCardView {...props} resolvedSummary={props.summary} />;
  if (ctx) return <TeamUsageRollupCardConnected {...props} />;
  return <TeamUsageRollupCardView {...props} resolvedSummary={undefined} />;
}
