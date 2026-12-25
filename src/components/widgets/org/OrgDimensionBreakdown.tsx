import { useMemo, useState } from 'react';
import { useOrgEntitlements } from '../../../hooks/org/useOrgEntitlements';
import { useOrgMeterUsageBreakdown } from '../../../hooks/org/useOrgMeterUsage';
import { periodBoundsUtc } from '../../../period/periodBoundsUtc';
import { computeLinearProjection } from '../../../projection/computeProjection';
import { useOptionalTokenSvc, useWidgetStyling } from '../../../styling/useWidgetStyling';
import type {
  CapBehaviorMode,
  StylableWidgetProps,
  WidgetSlotName,
} from '../../../styling/types';
import { UtilizationBar } from '../shared/UtilizationBar';
import { formatCompactNumber, formatUsd, parseNumeric } from '../shared/formatDisplayValue';

export interface DimensionHierarchyChild {
  id: string;
  label: string;
  utilizationPercent: number;
  projectedPercent?: number | null;
  creditsUsed: number;
  outcomesUsed?: number;
  usd: number;
  status: 'healthy' | 'warning' | 'blocked';
}

export interface DimensionHierarchyGroup {
  id: string;
  label: string;
  memberCount?: number;
  utilizationPercent: number;
  projectedPercent?: number | null;
  creditsUsed: number;
  outcomesUsed?: number;
  usd: number;
  status: 'healthy' | 'warning' | 'blocked';
  children: DimensionHierarchyChild[];
}

export interface OrgDimensionBreakdownProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  meterSlug?: string;
  from?: string;
  to?: string;
  groupBy?: string;
  drilldownBy?: string;
  period?: 'month' | 'week';
  showProjection?: boolean;
  capMode?: CapBehaviorMode;
  defaultExpandedIds?: string[];
  groups?: DimensionHierarchyGroup[];
}

function OrgDimensionBreakdownView(
  props: OrgDimensionBreakdownProps & { resolvedGroups: DimensionHierarchyGroup[] },
) {
  const {
    showProjection = false,
    capMode = 'overage',
    defaultExpandedIds,
    resolvedGroups,
  } = props;

  const { rootProps, slotProps } = useWidgetStyling('org-dimension-breakdown', props);
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(defaultExpandedIds ?? (resolvedGroups[0] ? [resolvedGroups[0].id] : [])),
  );

  function toggleGroup(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const totalCredits = resolvedGroups.reduce((acc, g) => acc + g.creditsUsed, 0);
  const totalUsd = resolvedGroups.reduce((acc, g) => acc + g.usd, 0);

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-center justify-between gap-2')}>
        <div>
          <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
            Org Breakdown
          </h3>
          <p {...slotProps('subtitle', 'm-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]')}>
            Click any group row to expand individual consumers
          </p>
        </div>
        <span {...slotProps('badge', 'rounded-full border border-[var(--tsui-border,#e4e4e7)] px-2.5 py-0.5 font-mono text-xs')}>
          Total: {formatCompactNumber(totalCredits)} cr · {formatUsd(totalUsd)}
        </span>
      </div>

      <div {...slotProps('body', 'mt-3 overflow-x-auto')}>
        {resolvedGroups.length === 0 ? (
          <p {...slotProps('empty', 'text-sm text-[var(--tsui-text-soft,#71717a)]')}>
            No breakdown data available.
          </p>
        ) : (
          <table {...slotProps('table', 'w-full border-collapse text-xs')}>
            <thead>
              <tr className="text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]">
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Group / Member</th>
                <th className="w-44 border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Utilization</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right">Usage</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right">Est. USD</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {resolvedGroups.map((g) => {
                const isOpen = expanded.has(g.id);
                const gBadge =
                  g.status === 'blocked'
                    ? 'bg-red-100 text-red-800'
                    : g.status === 'warning'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-emerald-100 text-emerald-800';
                return (
                  <GroupRows
                    key={g.id}
                    group={g}
                    isOpen={isOpen}
                    badgeClass={gBadge}
                    showProjection={showProjection}
                    capMode={capMode}
                    unstyled={props.unstyled}
                    slotProps={slotProps}
                    onToggle={() => toggleGroup(g.id)}
                  />
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function GroupRows({
  group,
  isOpen,
  badgeClass,
  showProjection,
  capMode,
  unstyled,
  slotProps,
  onToggle,
}: {
  group: DimensionHierarchyGroup;
  isOpen: boolean;
  badgeClass: string;
  showProjection: boolean;
  capMode: CapBehaviorMode;
  unstyled?: boolean;
  slotProps: ReturnType<typeof useWidgetStyling<WidgetSlotName>>['slotProps'];
  onToggle: () => void;
}) {
  return (
    <>
      <tr {...slotProps('row', 'cursor-pointer border-b border-zinc-200 hover:bg-zinc-50')} onClick={onToggle}>
        <td className="py-2 pr-2">
          <button
            type="button"
            aria-expanded={isOpen}
            className="cursor-pointer border-0 bg-transparent p-0 text-left text-xs font-semibold text-[var(--tsui-text,#18181b)]"
          >
            <span className={`mr-1.5 inline-block transition-transform ${isOpen ? 'rotate-90' : ''}`}>▸</span>
            {group.label}
            {group.memberCount !== undefined && (
              <span className="ml-1 font-normal text-[var(--tsui-text-soft,#71717a)]">
                ({group.memberCount})
              </span>
            )}
          </button>
        </td>
        <td className="py-2 pr-2">
          <UtilizationBar
            actualPercent={group.utilizationPercent}
            projectedPercent={group.projectedPercent}
            showProjection={showProjection}
            capMode={capMode}
            size="sm"
            compact
            label={group.label}
            unstyled={unstyled}
          />
        </td>
        <td className="py-2 pr-2 text-right font-mono font-semibold">{formatCompactNumber(group.creditsUsed)}</td>
        <td className="py-2 pr-2 text-right font-mono font-semibold">{formatUsd(group.usd)}</td>
        <td className="py-2">
          <span {...slotProps('badge', `rounded-full px-2 py-0.5 text-[10.5px] font-semibold capitalize ${badgeClass}`)}>
            {group.status}
          </span>
        </td>
      </tr>
      {isOpen &&
        group.children.map((child) => {
          const cBadge =
            child.status === 'blocked'
              ? 'bg-red-100 text-red-800'
              : child.status === 'warning'
                ? 'bg-amber-100 text-amber-900'
                : 'bg-emerald-100 text-emerald-800';
          return (
            <tr
              key={child.id}
              {...slotProps('row', 'border-b border-zinc-100 bg-[var(--tsui-surface-subtle,#fafafa)] text-[var(--tsui-text-muted,#52525b)]')}
            >
              <td className="py-1.5 pr-2 pl-6">{child.label}</td>
              <td className="py-1.5 pr-2">
                <UtilizationBar
                  actualPercent={child.utilizationPercent}
                  projectedPercent={child.projectedPercent}
                  showProjection={showProjection}
                  capMode={capMode}
                  size="sm"
                  compact
                  label={child.label}
                  unstyled={unstyled}
                />
              </td>
              <td className="py-1.5 pr-2 text-right font-mono">{formatCompactNumber(child.creditsUsed)}</td>
              <td className="py-1.5 pr-2 text-right font-mono">{formatUsd(child.usd)}</td>
              <td className="py-1.5">
                <span {...slotProps('badge', `rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${cBadge}`)}>
                  {child.status}
                </span>
              </td>
            </tr>
          );
        })}
    </>
  );
}

function OrgDimensionBreakdownConnected(props: OrgDimensionBreakdownProps) {
  const bounds = useMemo(() => periodBoundsUtc(props.period ?? 'month', new Date()), [props.period]);
  const from = props.from ?? bounds.start.toISOString();
  const to = props.to ?? bounds.end.toISOString();
  const meterSlug = props.meterSlug ?? 'outcomes';

  const parentQuery = useOrgMeterUsageBreakdown(props.orgId, {
    meterSlug,
    from,
    to,
    granularity: 'day',
    groupBy: props.groupBy ?? 'teamId',
  });
  const childQuery = useOrgMeterUsageBreakdown(props.orgId, {
    meterSlug,
    from,
    to,
    granularity: 'day',
    groupBy: props.drilldownBy ?? 'subjectId',
  });
  const entitlements = useOrgEntitlements(props.orgId);

  const parentGroups = parentQuery.data?.groups ?? [];
  const childGroups = childQuery.data?.groups ?? [];
  const caps = entitlements.data?.meterCaps ?? [];
  const orgCap = caps.find((c) => c.meterSlug === meterSlug && !c.dimensionKey);
  const orgLimit = orgCap?.hardCapDecimal ? parseNumeric(orgCap.hardCapDecimal) : null;
  const maxQty = parentGroups.length > 0 ? Math.max(1, ...parentGroups.map((g) => parseNumeric(g.quantityDecimal))) : 1;

  const childItems: DimensionHierarchyChild[] = childGroups.map((c) => {
    const qty = parseNumeric(c.quantityDecimal);
    const pct = orgLimit && orgLimit > 0 ? Math.round((qty / orgLimit) * 100) : Math.round((qty / maxQty) * 100);
    const proj = computeLinearProjection({ used: qty, limit: orgLimit ?? maxQty, periodStart: bounds.start, periodEnd: bounds.end });
    return {
      id: c.key,
      label: c.key,
      utilizationPercent: pct,
      projectedPercent: proj.projectedPercent,
      creditsUsed: qty,
      usd: 0,
      status: pct >= 100 ? 'blocked' : pct >= 80 ? 'warning' : 'healthy',
    };
  });

  const resolvedGroups: DimensionHierarchyGroup[] = parentGroups.map((g, idx) => {
    const qty = parseNumeric(g.quantityDecimal);
    const dimCap = caps.find(
      (c) => c.meterSlug === meterSlug && c.dimensionKey === (props.groupBy ?? 'teamId') && c.dimensionValue === g.key,
    );
    const lim = dimCap?.hardCapDecimal ? parseNumeric(dimCap.hardCapDecimal) : orgLimit ?? maxQty;
    const pct = lim > 0 ? Math.round((qty / lim) * 100) : 0;
    const proj = computeLinearProjection({ used: qty, limit: lim, periodStart: bounds.start, periodEnd: bounds.end });
    return {
      id: g.key,
      label: g.key,
      memberCount: idx === 0 ? childItems.length : undefined,
      utilizationPercent: pct,
      projectedPercent: proj.projectedPercent,
      creditsUsed: qty,
      usd: 0,
      status: pct >= 100 ? 'blocked' : pct >= 80 ? 'warning' : 'healthy',
      children: idx === 0 ? childItems : [],
    };
  });

  return <OrgDimensionBreakdownView {...props} resolvedGroups={resolvedGroups} />;
}

export function OrgDimensionBreakdown(props: OrgDimensionBreakdownProps) {
  const ctx = useOptionalTokenSvc();
  if (props.groups) return <OrgDimensionBreakdownView {...props} resolvedGroups={props.groups} />;
  if (ctx) return <OrgDimensionBreakdownConnected {...props} />;
  return <OrgDimensionBreakdownView {...props} resolvedGroups={[]} />;
}
