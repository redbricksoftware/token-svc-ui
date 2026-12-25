import { useMemo, useState } from 'react';
import { useOrgUsage } from '../../../hooks/org/useOrgUsage';
import { useDownloadUsageCsv } from '../../../hooks/org/useDownloadUsageCsv';
import { periodBoundsUtc } from '../../../period/periodBoundsUtc';
import { formatCost } from '../../../money/formatCost';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import type { UsageEventRowDTO } from '../../../types';

export interface OrgUsageExplorerProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  from?: string;
  to?: string;
  pageSize?: number;
  allowExport?: boolean;
  /** Controlled override — skips network fetch when provided. */
  rows?: UsageEventRowDTO[];
}

function OrgUsageExplorerView(
  props: OrgUsageExplorerProps & {
    items: UsageEventRowDTO[];
    onExport?: () => void;
    onLoadMore?: () => void;
    hasMore?: boolean;
  },
) {
  const { allowExport = false, items, onExport, onLoadMore, hasMore } = props;
  const { rootProps, slotProps } = useWidgetStyling('org-usage-explorer', props);
  const [filterModel, setFilterModel] = useState<string>('all');
  const [search, setSearch] = useState('');

  const models = useMemo(() => Array.from(new Set(items.map((i) => i.model))), [items]);
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filterModel !== 'all' && item.model !== filterModel) return false;
      if (q && !`${item.name} ${item.model} ${item.llm}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, filterModel, search]);

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-center justify-between gap-2')}>
        <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
          Usage Explorer
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={search}
            placeholder="Search event or model…"
            aria-label="Search usage events"
            onChange={(e) => setSearch(e.target.value)}
            {...slotProps('input', 'w-44 rounded-md border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2.5 py-1 text-xs')}
          />
          {allowExport && onExport && (
            <button
              type="button"
              onClick={onExport}
              {...slotProps('button', 'cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1 text-xs font-medium')}
            >
              Export CSV
            </button>
          )}
        </div>
      </div>

      {models.length > 0 && (
        <div {...slotProps('tabs', 'mt-2.5 flex flex-wrap gap-1.5')} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={filterModel === 'all'}
            onClick={() => setFilterModel('all')}
            {...slotProps(
              'tab',
              `cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                filterModel === 'all'
                  ? 'border-blue-300 bg-blue-50 text-blue-800'
                  : 'border-[var(--tsui-border,#e4e4e7)] bg-transparent text-[var(--tsui-text-muted,#52525b)]'
              }`,
            )}
          >
            All
          </button>
          {models.map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={filterModel === m}
              onClick={() => setFilterModel(m)}
              {...slotProps(
                'tab',
                `cursor-pointer rounded-full border px-2.5 py-0.5 font-mono text-xs ${
                  filterModel === m
                    ? 'border-blue-300 bg-blue-50 text-blue-800'
                    : 'border-[var(--tsui-border,#e4e4e7)] bg-transparent text-[var(--tsui-text-muted,#52525b)]'
                }`,
              )}
            >
              {m}
            </button>
          ))}
        </div>
      )}

      <div {...slotProps('body', 'mt-3 overflow-x-auto')}>
        {visible.length === 0 ? (
          <p {...slotProps('empty', 'text-sm text-[var(--tsui-text-soft,#71717a)]')}>
            No usage events match this filter.
          </p>
        ) : (
          <table {...slotProps('table', 'w-full border-collapse text-xs')}>
            <thead>
              <tr className="text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]">
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Event</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Model</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right">Tokens</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right">Cost</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => {
                const toks = BigInt(r.inputTokens) + BigInt(r.outputTokens);
                return (
                  <tr key={r.id} {...slotProps('row', 'border-b border-zinc-100 last:border-b-0')}>
                    <td className="py-2 pr-2 font-medium">{r.name}</td>
                    <td className="py-2 pr-2 font-mono text-[var(--tsui-text-muted,#52525b)]">
                      {r.llm} / {r.model}
                    </td>
                    <td className="py-2 pr-2 text-right font-mono">{toks.toLocaleString()}</td>
                    <td className="py-2 text-right font-mono font-semibold">
                      {formatCost({ cents: r.costCents, currency: r.currency })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div {...slotProps('footer', 'mt-3 flex items-center justify-between text-xs text-[var(--tsui-text-soft,#71717a)]')}>
        <span>Showing {visible.length} events</span>
        {hasMore && onLoadMore && (
          <button
            type="button"
            onClick={onLoadMore}
            {...slotProps('button', 'cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-transparent px-2.5 py-1 text-xs font-medium')}
          >
            Load more
          </button>
        )}
      </div>
    </div>
  );
}

function OrgUsageExplorerConnected(props: OrgUsageExplorerProps) {
  const defaultBounds = useMemo(() => periodBoundsUtc('month', new Date()), []);
  const from = props.from ?? defaultBounds.start.toISOString();
  const to = props.to ?? defaultBounds.end.toISOString();
  const usage = useOrgUsage({ orgId: props.orgId, from, to, pageSize: props.pageSize ?? 50 });
  const download = useDownloadUsageCsv(props.orgId);

  const items = usage.data?.pages.flatMap((p) => p.items) ?? [];
  return (
    <OrgUsageExplorerView
      {...props}
      items={items}
      hasMore={usage.hasNextPage}
      onLoadMore={() => void usage.fetchNextPage()}
      onExport={() => void download.mutateAsync({ from, to })}
    />
  );
}

export function OrgUsageExplorer(props: OrgUsageExplorerProps) {
  if (props.rows) return <OrgUsageExplorerView {...props} items={props.rows} />;
  return <OrgUsageExplorerConnected {...props} />;
}
