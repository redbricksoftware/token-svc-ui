import { useMemo, useState } from 'react';
import { useOrgUsage } from '../../../hooks/org/useOrgUsage';
import { periodBoundsUtc } from '../../../period/periodBoundsUtc';
import { formatCost } from '../../../money/formatCost';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';

export interface UserActivityItem {
  id: string;
  occurredAt: string;
  resourceKind: string;
  label: string;
  quantityLabel: string;
  consumedLabel: string;
}

export interface UserActivityLedgerProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  subjectId?: string;
  period?: 'month' | 'week' | 'day';
  from?: string;
  to?: string;
  pageSize?: number;
  resourceFilters?: string[];
  /** Controlled override — skips network fetch when provided. */
  items?: UserActivityItem[];
}

function UserActivityLedgerView(props: UserActivityLedgerProps & { rows: UserActivityItem[] }) {
  const { resourceFilters, rows } = props;
  const { rootProps, slotProps } = useWidgetStyling('user-activity-ledger', props);
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const filters = useMemo(() => {
    if (resourceFilters && resourceFilters.length > 0) return resourceFilters;
    const kinds = Array.from(new Set(rows.map((r) => r.resourceKind)));
    return kinds;
  }, [resourceFilters, rows]);

  const visible = useMemo(
    () => (activeFilter === 'all' ? rows : rows.filter((r) => r.resourceKind === activeFilter)),
    [activeFilter, rows],
  );

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-center justify-between gap-2')}>
        <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
          My Activity
        </h3>
        {filters.length > 0 && (
          <div {...slotProps('tabs', 'flex flex-wrap gap-1.5')} role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === 'all'}
              onClick={() => setActiveFilter('all')}
              {...slotProps(
                'tab',
                `cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                  activeFilter === 'all'
                    ? 'border-blue-300 bg-blue-50 text-blue-800'
                    : 'border-[var(--tsui-border,#e4e4e7)] bg-transparent text-[var(--tsui-text-muted,#52525b)]'
                }`,
              )}
            >
              All
            </button>
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={activeFilter === f}
                onClick={() => setActiveFilter(f)}
                {...slotProps(
                  'tab',
                  `cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                    activeFilter === f
                      ? 'border-blue-300 bg-blue-50 text-blue-800'
                      : 'border-[var(--tsui-border,#e4e4e7)] bg-transparent text-[var(--tsui-text-muted,#52525b)]'
                  }`,
                )}
              >
                {f}
              </button>
            ))}
          </div>
        )}
      </div>

      <div {...slotProps('body', 'mt-3 overflow-x-auto')}>
        {visible.length === 0 ? (
          <p {...slotProps('empty', 'text-sm text-[var(--tsui-text-soft,#71717a)]')}>
            No activity recorded for this filter.
          </p>
        ) : (
          <table {...slotProps('table', 'w-full border-collapse text-xs')}>
            <thead>
              <tr className="text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]">
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">When</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Resource</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Action / Model</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right">Quantity</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right">Consumed</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr
                  key={item.id}
                  {...slotProps('row', 'border-b border-zinc-100 last:border-b-0')}
                >
                  <td className="py-2 pr-2 text-[var(--tsui-text-soft,#71717a)] whitespace-nowrap">
                    <time dateTime={item.occurredAt}>{new Date(item.occurredAt).toLocaleString()}</time>
                  </td>
                  <td className="py-2 pr-2">
                    <span {...slotProps('badge', 'rounded-full border border-[var(--tsui-border,#e4e4e7)] px-2 py-0.5 text-[10.5px] font-medium')}>
                      {item.resourceKind}
                    </span>
                  </td>
                  <td className="py-2 pr-2 font-medium text-[var(--tsui-text,#18181b)]">{item.label}</td>
                  <td className="py-2 pr-2 text-right font-mono">{item.quantityLabel}</td>
                  <td className="py-2 text-right font-mono font-semibold">{item.consumedLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function UserActivityLedgerConnected(props: UserActivityLedgerProps) {
  const bounds = useMemo(() => periodBoundsUtc(props.period ?? 'month', new Date()), [props.period]);
  const from = props.from ?? bounds.start.toISOString();
  const to = props.to ?? bounds.end.toISOString();
  const usage = useOrgUsage({ orgId: props.orgId, from, to, pageSize: props.pageSize ?? 20 });
  const { rootProps, slotProps } = useWidgetStyling('user-activity-ledger', props);

  if (usage.isPending) {
    return (
      <div
        {...rootProps('rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 text-sm text-zinc-500')}
      >
        <span {...slotProps('loading')}>Loading…</span>
      </div>
    );
  }

  if (usage.isError || !usage.data) {
    return (
      <div
        {...rootProps('rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700')}
        role="alert"
      >
        <span {...slotProps('error')}>Couldn&apos;t load activity.</span>
      </div>
    );
  }

  const rows: UserActivityItem[] = usage.data.pages.flatMap((p) =>
    p.items.map((r) => {
      const totalTokens = BigInt(r.inputTokens) + BigInt(r.outputTokens);
      return {
        id: r.id,
        occurredAt: r.occurredAt,
        resourceKind: 'LLM Tokens',
        label: `${r.llm} / ${r.model} · ${r.name}`,
        quantityLabel: `${totalTokens.toLocaleString()} tok`,
        consumedLabel: formatCost({ cents: r.costCents, currency: r.currency }),
      };
    }),
  );

  return <UserActivityLedgerView {...props} rows={rows} />;
}

export function UserActivityLedger(props: UserActivityLedgerProps) {
  if (props.items) return <UserActivityLedgerView {...props} rows={props.items} />;
  return <UserActivityLedgerConnected {...props} />;
}
