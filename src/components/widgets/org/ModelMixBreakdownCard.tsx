import { useMemo } from 'react';
import { useAdminUsageBreakdown } from '../../../hooks/admin/useAdminUsageBreakdown';
import { periodBoundsUtc } from '../../../period/periodBoundsUtc';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type {
  DisplayUnitMode,
  StylableWidgetProps,
  WidgetSlotName,
} from '../../../styling/types';
import { formatCompactNumber, formatDisplayValue, parseNumeric } from '../shared/formatDisplayValue';

export interface ModelMixRow {
  model: string;
  calls: number;
  credits: number;
  usd: number;
  color?: string;
}

export interface ModelMixBreakdownCardProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  from?: string;
  to?: string;
  displayMode?: DisplayUnitMode;
  showOptimizationHint?: boolean;
  optimizationHintText?: string;
  /** Controlled override — skips network fetch when provided. */
  items?: ModelMixRow[];
}

const PALETTE = ['#2563eb', '#059669', '#7c3aed', '#f59e0b', '#0d9488'];

function ModelMixBreakdownCardView(
  props: ModelMixBreakdownCardProps & { rows: ModelMixRow[] },
) {
  const {
    showOptimizationHint = true,
    optimizationHintText,
    rows,
  } = props;

  const { displayMode, rootProps, slotProps } = useWidgetStyling('model-mix-breakdown-card', props, {
    displayMode: props.displayMode,
  });

  const totalCredits = rows.reduce((acc, r) => acc + r.credits, 0);
  const totalUsd = rows.reduce((acc, r) => acc + r.usd, 0);
  const baseTotal = totalCredits > 0 ? totalCredits : totalUsd;

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-center justify-between gap-2')}>
        <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
          LLM Model Mix
        </h3>
        <span className="font-mono text-xs text-[var(--tsui-text-muted,#52525b)]">
          {formatDisplayValue({
            credits: totalCredits,
            usd: totalUsd,
            displayMode,
            unitSuffix: 'cr',
          })}
        </span>
      </div>

      <div {...slotProps('body', 'mt-3 space-y-3')}>
        {rows.length === 0 ? (
          <p {...slotProps('empty', 'text-sm text-[var(--tsui-text-soft,#71717a)]')}>
            No model usage recorded.
          </p>
        ) : (
          <>
            <div
              {...slotProps('trackInner', 'flex h-3.5 w-full gap-0.5 overflow-hidden rounded-full bg-zinc-200')}
              role="img"
              aria-label="Proportional model mix bar"
            >
              {rows.map((r, i) => {
                const metricVal = totalCredits > 0 ? r.credits : r.usd;
                const share = baseTotal > 0 ? (metricVal / baseTotal) * 100 : 0;
                return (
                  <div
                    key={r.model}
                    style={{
                      width: `${share.toFixed(2)}%`,
                      backgroundColor: r.color ?? PALETTE[i % PALETTE.length],
                    }}
                    title={`${r.model} (${Math.round(share)}%)`}
                  />
                );
              })}
            </div>

            <div className="overflow-x-auto">
              <table {...slotProps('table', 'w-full border-collapse text-xs')}>
                <thead>
                  <tr className="text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]">
                    <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Model</th>
                    <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right">Calls</th>
                    <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right">Avg / call</th>
                    <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right">Total</th>
                    <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => {
                    const metricVal = totalCredits > 0 ? r.credits : r.usd;
                    const share = baseTotal > 0 ? Math.round((metricVal / baseTotal) * 100) : 0;
                    const avgCr = r.calls > 0 ? r.credits / r.calls : 0;
                    return (
                      <tr key={r.model} {...slotProps('row', 'border-b border-zinc-100 last:border-b-0')}>
                        <td className="py-1.5 pr-2">
                          <span
                            className="mr-1.5 inline-block h-2 w-2 rounded-xs"
                            style={{ backgroundColor: r.color ?? PALETTE[i % PALETTE.length] }}
                          />
                          <span className="font-mono font-medium">{r.model}</span>
                        </td>
                        <td className="py-1.5 pr-2 text-right font-mono">
                          {formatCompactNumber(r.calls)}
                        </td>
                        <td className="py-1.5 pr-2 text-right font-mono">
                          {avgCr.toFixed(1)} cr
                        </td>
                        <td className="py-1.5 pr-2 text-right font-mono font-semibold">
                          {formatDisplayValue({
                            credits: r.credits,
                            usd: r.usd,
                            displayMode,
                            unitSuffix: 'cr',
                          })}
                        </td>
                        <td className="py-1.5 text-right font-mono">{share}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {showOptimizationHint && optimizationHintText && (
              <div
                {...slotProps(
                  'banner',
                  'rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900',
                )}
              >
                <strong>Optimization hint:</strong> {optimizationHintText}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ModelMixBreakdownCardConnected(props: ModelMixBreakdownCardProps) {
  const defaultRange = useMemo(() => {
    const { start, end } = periodBoundsUtc('month', new Date());
    return { from: start.toISOString(), to: end.toISOString() };
  }, []);
  const query = useAdminUsageBreakdown({
    orgId: props.orgId,
    from: props.from ?? defaultRange.from,
    to: props.to ?? defaultRange.to,
    by: 'MODEL',
  });

  const rows: ModelMixRow[] = (query.data?.items ?? []).map((item) => ({
    model: item.key,
    calls: parseNumeric(item.eventCount),
    credits: Number(BigInt(item.totalCreditsMicro) / 1_000_000n),
    usd: parseNumeric(item.totalCostCents) / 100,
  }));

  return <ModelMixBreakdownCardView {...props} rows={rows} />;
}

export function ModelMixBreakdownCard(props: ModelMixBreakdownCardProps) {
  if (props.items) return <ModelMixBreakdownCardView {...props} rows={props.items} />;
  return <ModelMixBreakdownCardConnected {...props} />;
}
