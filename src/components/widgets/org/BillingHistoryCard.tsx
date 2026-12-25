import { useBillingExportRuns } from '../../../hooks/admin/useBillingExportRuns';
import { useDownloadExportCsv } from '../../../hooks/admin/useDownloadExportCsv';
import { formatMoney } from '../../../money/formatMoney';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';

export interface BillingHistoryRow {
  id: string;
  periodLabel: string;
  baseAndMetersUsd: string;
  overagesUsd: string;
  totalUsd: string;
  status: string;
  exportId?: string;
}

export interface BillingHistoryCardProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  periods?: number;
  allowCsvExport?: boolean;
  onOpenInvoice?: (periodId: string) => void;
  onDownloadCsv?: (periodId: string) => void;
  /** Controlled override — skips network fetch when provided. */
  items?: BillingHistoryRow[];
}

function BillingHistoryCardView(
  props: BillingHistoryCardProps & {
    rows: BillingHistoryRow[];
    onCsv?: (row: BillingHistoryRow) => void;
  },
) {
  const { allowCsvExport = true, onOpenInvoice, rows, onCsv } = props;
  const { rootProps, slotProps } = useWidgetStyling('billing-history-card', props);

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'mb-3')}>
        <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
          Past Billing Periods
        </h3>
      </div>

      <div {...slotProps('body', 'overflow-x-auto')}>
        {rows.length === 0 ? (
          <p {...slotProps('empty', 'text-sm text-[var(--tsui-text-soft,#71717a)]')}>
            No past billing periods yet.
          </p>
        ) : (
          <table {...slotProps('table', 'w-full border-collapse text-xs')}>
            <thead>
              <tr className="text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]">
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Period</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right">Base + Meters</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right">Overages</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right">Total</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Status</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} {...slotProps('row', 'border-b border-zinc-100 last:border-b-0')}>
                  <td className="py-2 pr-2 font-semibold">{row.periodLabel}</td>
                  <td className="py-2 pr-2 text-right font-mono">{row.baseAndMetersUsd}</td>
                  <td className="py-2 pr-2 text-right font-mono">{row.overagesUsd}</td>
                  <td className="py-2 pr-2 text-right font-mono font-bold">{row.totalUsd}</td>
                  <td className="py-2 pr-2">
                    <span {...slotProps('badge', 'rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-800')}>
                      {row.status}
                    </span>
                  </td>
                  <td className="py-2 text-right whitespace-nowrap">
                    {allowCsvExport && onCsv && (
                      <button
                        type="button"
                        onClick={() => onCsv(row)}
                        {...slotProps('cta', 'mr-2 cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-[var(--tsui-accent,#2563eb)] hover:underline')}
                      >
                        CSV
                      </button>
                    )}
                    {onOpenInvoice && (
                      <button
                        type="button"
                        onClick={() => onOpenInvoice(row.id)}
                        {...slotProps('cta', 'cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-[var(--tsui-accent,#2563eb)] hover:underline')}
                      >
                        PDF
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function BillingHistoryCardConnected(props: BillingHistoryCardProps) {
  const runs = useBillingExportRuns({ orgId: props.orgId });
  const download = useDownloadExportCsv(props.orgId);

  const raw = runs.data?.pages.flatMap((p) => p.items) ?? [];
  const rows: BillingHistoryRow[] = raw.slice(0, props.periods ?? 6).map((r) => {
    const formatted = formatMoney({ cents: BigInt(r.totalCostCents), currency: r.currency });
    return {
      id: r.id,
      periodLabel: `${r.periodStart.slice(0, 7)}`,
      baseAndMetersUsd: formatted,
      overagesUsd: '$0.00',
      totalUsd: formatted,
      status: r.status,
      exportId: r.id,
    };
  });

  return (
    <BillingHistoryCardView
      {...props}
      rows={rows}
      onCsv={(row) => {
        if (props.onDownloadCsv) {
          props.onDownloadCsv(row.id);
        } else if (row.exportId) {
          void download.mutateAsync({
            exportId: row.exportId,
            fallbackFilename: `billing-${row.periodLabel}.csv`,
          });
        }
      }}
    />
  );
}

export function BillingHistoryCard(props: BillingHistoryCardProps) {
  if (props.items) {
    return (
      <BillingHistoryCardView
        {...props}
        rows={props.items}
        onCsv={props.onDownloadCsv ? (row) => props.onDownloadCsv?.(row.id) : undefined}
      />
    );
  }
  return <BillingHistoryCardConnected {...props} />;
}
