import { useMemo } from 'react';
import { useOrgMeterUsageSummary } from '../../../hooks/org/useOrgMeterUsage';
import { periodBoundsUtc } from '../../../period/periodBoundsUtc';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import type { OrgPeriodRatingSummaryDTO } from '../../../types';

export interface OrgChargesBreakdownCardProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  from?: string;
  to?: string;
  allowExport?: boolean;
  onExportCsv?: () => void;
  /** Controlled override — skips network fetch when provided. */
  summary?: OrgPeriodRatingSummaryDTO;
}

function OrgChargesBreakdownCardView(
  props: OrgChargesBreakdownCardProps & { data: OrgPeriodRatingSummaryDTO },
) {
  const { allowExport = false, onExportCsv, data } = props;
  const { rootProps, slotProps } = useWidgetStyling('org-charges-breakdown-card', props);

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-center justify-between gap-2')}>
        <div>
          <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
            Projected Period Charges
          </h3>
          <p {...slotProps('subtitle', 'm-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]')}>
            {data.from && data.to ? `${data.from.slice(0, 10)} – ${data.to.slice(0, 10)}` : 'Current period'}
          </p>
        </div>
        {allowExport && onExportCsv && (
          <button
            type="button"
            onClick={onExportCsv}
            {...slotProps(
              'button',
              'cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1 text-xs font-medium',
            )}
          >
            Download CSV
          </button>
        )}
      </div>

      <div {...slotProps('body', 'mt-3 overflow-x-auto')}>
        {data.lines.length === 0 ? (
          <p {...slotProps('empty', 'text-sm text-[var(--tsui-text-soft,#71717a)]')}>
            No charges accrued yet.
          </p>
        ) : (
          <table {...slotProps('table', 'w-full border-collapse text-xs')}>
            <thead>
              <tr className="text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]">
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Line Item</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Kind</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right">Qty</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.lines.map((line) => (
                <tr key={`${line.kind}:${line.sku}`} {...slotProps('row', 'border-b border-zinc-100')}>
                  <td className="py-2 pr-2 font-medium">{line.name}</td>
                  <td className="py-2 pr-2">
                    <span {...slotProps('badge', 'rounded-full bg-zinc-100 px-2 py-0.5 text-[10.5px] font-medium')}>
                      {line.kind}
                    </span>
                  </td>
                  <td className="py-2 pr-2 text-right font-mono">
                    {line.quantityDecimal} {line.unit}
                  </td>
                  <td className="py-2 text-right font-mono font-semibold">{line.totalUsd}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[var(--tsui-border,#e4e4e7)]">
                <td colSpan={3} className="py-2 font-semibold">
                  Projected Period Total
                </td>
                <td className="py-2 text-right font-mono text-sm font-bold">{data.totalUsd}</td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  );
}

function OrgChargesBreakdownCardConnected(props: OrgChargesBreakdownCardProps) {
  const defaultRange = useMemo(() => {
    const { start, end } = periodBoundsUtc('month', new Date());
    return { from: start.toISOString(), to: end.toISOString() };
  }, []);
  const query = useOrgMeterUsageSummary(props.orgId, {
    from: props.from ?? defaultRange.from,
    to: props.to ?? defaultRange.to,
  });
  const { rootProps, slotProps } = useWidgetStyling('org-charges-breakdown-card', props);

  if (query.isPending) {
    return (
      <div {...rootProps('rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500')}>
        <span {...slotProps('loading')}>Loading…</span>
      </div>
    );
  }
  if (query.isError || !query.data) {
    return (
      <div {...rootProps('rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700')} role="alert">
        <span {...slotProps('error')}>Couldn&apos;t load period charges.</span>
      </div>
    );
  }

  return <OrgChargesBreakdownCardView {...props} data={query.data} />;
}

export function OrgChargesBreakdownCard(props: OrgChargesBreakdownCardProps) {
  if (props.summary) return <OrgChargesBreakdownCardView {...props} data={props.summary} />;
  return <OrgChargesBreakdownCardConnected {...props} />;
}
