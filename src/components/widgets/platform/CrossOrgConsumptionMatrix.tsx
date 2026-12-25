import { useMemo } from 'react';
import {
  useCrossOrgCostSummary,
  useCrossOrgRatingSummary,
} from '../../../hooks/admin/useMeterAnalytics';
import { periodBoundsUtc } from '../../../period/periodBoundsUtc';
import { useOptionalTokenSvc, useWidgetStyling } from '../../../styling/useWidgetStyling';
import type {
  CapBehaviorMode,
  StylableWidgetProps,
  WidgetSlotName,
} from '../../../styling/types';
import { UtilizationBar } from '../shared/UtilizationBar';
import { formatUsd, parseNumeric } from '../shared/formatDisplayValue';

export interface CrossOrgMatrixRow {
  orgId: string;
  orgName: string;
  planName?: string;
  utilizationPercent?: number;
  projectedPercent?: number | null;
  totalUsd: number;
  marginPercent?: number;
  status?: 'healthy' | 'warning' | 'blocked';
}

export interface CrossOrgConsumptionMatrixProps extends StylableWidgetProps<WidgetSlotName> {
  from?: string;
  to?: string;
  onlyActive?: boolean;
  sortBy?: 'totalUsd' | 'orgName' | 'utilization';
  showProjection?: boolean;
  capMode?: CapBehaviorMode;
  showMargin?: boolean;
  showCapAlerts?: boolean;
  onSelectOrg?: (orgId: string) => void;
  /** Controlled override — skips network fetch when provided. */
  rows?: CrossOrgMatrixRow[];
}

function CrossOrgConsumptionMatrixView(
  props: CrossOrgConsumptionMatrixProps & { dataRows: CrossOrgMatrixRow[] },
) {
  const {
    sortBy = 'totalUsd',
    showProjection = false,
    capMode = 'overage',
    showMargin = true,
    showCapAlerts = true,
    onSelectOrg,
    dataRows,
  } = props;

  const { rootProps, slotProps } = useWidgetStyling('cross-org-consumption-matrix', props);

  const sorted = useMemo(() => {
    const copy = [...dataRows];
    copy.sort((a, b) => {
      if (sortBy === 'orgName') return a.orgName.localeCompare(b.orgName);
      if (sortBy === 'utilization') return (b.utilizationPercent ?? 0) - (a.utilizationPercent ?? 0);
      return b.totalUsd - a.totalUsd;
    });
    return copy;
  }, [dataRows, sortBy]);

  const totalUsd = sorted.reduce((acc, r) => acc + r.totalUsd, 0);
  const alertsCount = sorted.filter((r) => r.status === 'warning' || r.status === 'blocked').length;

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('kpiGrid', 'mb-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3')}>
        <div {...slotProps('kpiTile', 'rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2.5')}>
          <div className="text-[11px] text-[var(--tsui-text-soft,#71717a)]">Total Billed USD</div>
          <div className="font-mono text-base font-bold">{formatUsd(totalUsd)}</div>
        </div>
        <div {...slotProps('kpiTile', 'rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2.5')}>
          <div className="text-[11px] text-[var(--tsui-text-soft,#71717a)]">Active Orgs</div>
          <div className="font-mono text-base font-bold">{sorted.length}</div>
        </div>
        {showCapAlerts && (
          <div {...slotProps('kpiTile', 'rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2.5')}>
            <div className="text-[11px] text-[var(--tsui-text-soft,#71717a)]">Cap Alerts</div>
            <div className={`font-mono text-base font-bold ${alertsCount > 0 ? 'text-amber-700' : ''}`}>
              {alertsCount} orgs
            </div>
          </div>
        )}
      </div>

      <div {...slotProps('body', 'overflow-x-auto')}>
        {sorted.length === 0 ? (
          <p {...slotProps('empty', 'text-sm text-[var(--tsui-text-soft,#71717a)]')}>
            No organizations to display.
          </p>
        ) : (
          <table {...slotProps('table', 'w-full border-collapse text-xs')}>
            <thead>
              <tr className="text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]">
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Organization</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Plan</th>
                <th className="w-44 border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Utilization</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right">Billed USD</th>
                {showMargin && (
                  <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right">Margin</th>
                )}
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Status</th>
                {onSelectOrg && (
                  <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right" />
                )}
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => {
                const status = row.status ?? 'healthy';
                const tone =
                  status === 'blocked'
                    ? 'bg-red-100 text-red-800'
                    : status === 'warning'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-emerald-100 text-emerald-800';
                return (
                  <tr key={row.orgId} {...slotProps('row', 'border-b border-zinc-100 last:border-b-0')}>
                    <td className="py-2 pr-2 font-semibold">{row.orgName}</td>
                    <td className="py-2 pr-2">
                      <span {...slotProps('badge', 'rounded-full bg-zinc-100 px-2 py-0.5 text-[10.5px] font-medium')}>
                        {row.planName ?? '—'}
                      </span>
                    </td>
                    <td className="py-2 pr-2">
                      <UtilizationBar
                        actualPercent={row.utilizationPercent ?? 0}
                        projectedPercent={row.projectedPercent}
                        showProjection={showProjection}
                        capMode={capMode}
                        size="sm"
                        compact
                        label={`${row.orgName} utilization`}
                        unstyled={props.unstyled}
                      />
                    </td>
                    <td className="py-2 pr-2 text-right font-mono font-semibold">
                      {formatUsd(row.totalUsd)}
                    </td>
                    {showMargin && (
                      <td className="py-2 pr-2 text-right font-mono">
                        {row.marginPercent !== undefined ? `${row.marginPercent.toFixed(1)}%` : '—'}
                      </td>
                    )}
                    <td className="py-2 pr-2">
                      <span {...slotProps('badge', `rounded-full px-2 py-0.5 text-[10.5px] font-semibold capitalize ${tone}`)}>
                        {status}
                      </span>
                    </td>
                    {onSelectOrg && (
                      <td className="py-2 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectOrg(row.orgId)}
                          {...slotProps('cta', 'cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-[var(--tsui-accent,#2563eb)] hover:underline')}
                        >
                          Inspect →
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function CrossOrgConsumptionMatrixConnected(props: CrossOrgConsumptionMatrixProps) {
  const defaultRange = useMemo(() => {
    const { start, end } = periodBoundsUtc('month', new Date());
    return { from: start.toISOString(), to: end.toISOString() };
  }, []);
  const query = useCrossOrgRatingSummary({
    from: props.from ?? defaultRange.from,
    to: props.to ?? defaultRange.to,
    onlyActive: props.onlyActive ?? true,
  });
  const costQuery = useCrossOrgCostSummary();
  const costByOrg = new Map((costQuery.data?.items ?? []).map((c) => [c.orgId, c]));

  const rows: CrossOrgMatrixRow[] = (query.data?.orgs ?? []).map((item) => {
    const totalUsd = parseNumeric(item.totalCents) / 100;
    const costRow = costByOrg.get(item.orgId);
    const cost7dUsd = costRow ? parseNumeric(costRow.cost7dCents) / 100 : null;
    const marginPercent =
      cost7dUsd !== null && totalUsd > 0
        ? Math.max(-100, Math.min(100, ((totalUsd - cost7dUsd) / totalUsd) * 100))
        : undefined;
    return {
      orgId: item.orgId,
      orgName: item.orgName,
      totalUsd,
      marginPercent,
      status: item.isActive ? 'healthy' : 'warning',
    };
  });

  return <CrossOrgConsumptionMatrixView {...props} dataRows={rows} />;
}

export function CrossOrgConsumptionMatrix(props: CrossOrgConsumptionMatrixProps) {
  const ctx = useOptionalTokenSvc();
  if (props.rows) return <CrossOrgConsumptionMatrixView {...props} dataRows={props.rows} />;
  if (ctx) return <CrossOrgConsumptionMatrixConnected {...props} />;
  return <CrossOrgConsumptionMatrixView {...props} dataRows={[]} />;
}
