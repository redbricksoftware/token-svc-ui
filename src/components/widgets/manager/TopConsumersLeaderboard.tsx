import { useMemo, useState } from 'react';
import { useAdminUsageBreakdown } from '../../../hooks/admin/useAdminUsageBreakdown';
import { useOrgMeterUsageBreakdown } from '../../../hooks/org/useOrgMeterUsage';
import { periodBoundsUtc } from '../../../period/periodBoundsUtc';
import { useOptionalTokenSvc, useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { formatCompactNumber, parseNumeric } from '../shared/formatDisplayValue';

export interface LeaderboardItem {
  label: string;
  valueLabel: string;
  percent: number;
  tone?: 'healthy' | 'warning' | 'blocked';
}

export interface TopConsumersLeaderboardProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  meterSlug?: string;
  from?: string;
  to?: string;
  groupBy?: string;
  switchableDimensions?: Array<{ key: string; label: string }>;
  limit?: number;
  dataByDimension?: Record<string, LeaderboardItem[]>;
}

const DEFAULT_DIMENSIONS = [
  { key: 'subjectId', label: 'Users' },
  { key: 'teamId', label: 'Teams' },
  { key: 'model', label: 'Models' },
  { key: 'vendor', label: 'Vendors' },
];

function TopConsumersLeaderboardView(
  props: TopConsumersLeaderboardProps & {
    activeDim: string;
    onDimChange: (dim: string) => void;
    dimensions: Array<{ key: string; label: string }>;
    items: LeaderboardItem[];
  },
) {
  const { limit = 5, activeDim, onDimChange, dimensions, items } = props;
  const { rootProps, slotProps } = useWidgetStyling('top-consumers-leaderboard', props);
  const visible = items.slice(0, limit);

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-center justify-between gap-2')}>
        <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
          Top Consumers
        </h3>
        {dimensions.length > 1 && (
          <div
            {...slotProps('tabs', 'inline-flex rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-zinc-100 p-0.5')}
            role="tablist"
          >
            {dimensions.map((dim) => (
              <button
                key={dim.key}
                type="button"
                role="tab"
                aria-selected={activeDim === dim.key}
                onClick={() => onDimChange(dim.key)}
                {...slotProps(
                  'tab',
                  `cursor-pointer rounded px-2.5 py-1 text-xs font-medium capitalize ${
                    activeDim === dim.key ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'
                  }`,
                )}
              >
                {dim.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div {...slotProps('body', 'mt-3 space-y-2')}>
        {visible.length === 0 ? (
          <p {...slotProps('empty', 'text-xs text-[var(--tsui-text-soft,#71717a)]')}>
            No consumption data for this dimension.
          </p>
        ) : (
          visible.map((item, idx) => {
            const barTone =
              item.tone === 'blocked'
                ? 'bg-red-600'
                : item.tone === 'warning'
                  ? 'bg-amber-500'
                  : 'bg-[var(--tsui-accent,#2563eb)]';
            return (
              <div
                key={`${activeDim}-${item.label}`}
                {...slotProps('row', 'grid grid-cols-[24px_130px_1fr_84px] items-center gap-2.5 text-xs')}
              >
                <span className="grid h-5 w-5 place-items-center rounded-full bg-zinc-100 text-[11px] font-bold text-zinc-600">
                  {idx + 1}
                </span>
                <strong className="truncate">{item.label}</strong>
                <div {...slotProps('trackInner', 'h-1.5 w-full overflow-hidden rounded-full bg-zinc-200')}>
                  <div
                    {...slotProps('actual', `h-full rounded-full ${barTone}`)}
                    style={{ width: `${Math.max(0, Math.min(100, item.percent))}%` }}
                  />
                </div>
                <span className="text-right font-mono">{item.valueLabel}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function TopConsumersLeaderboardConnected(props: TopConsumersLeaderboardProps) {
  const dimensions = props.switchableDimensions ?? DEFAULT_DIMENSIONS;
  const [activeDim, setActiveDim] = useState(props.groupBy ?? dimensions[0]?.key ?? 'subjectId');
  const bounds = useMemo(() => periodBoundsUtc('month', new Date()), []);
  const from = props.from ?? bounds.start.toISOString();
  const to = props.to ?? bounds.end.toISOString();
  const isLlmDim = activeDim === 'model' || activeDim === 'vendor';

  const meterQuery = useOrgMeterUsageBreakdown(
    props.orgId,
    {
      meterSlug: props.meterSlug ?? 'outcomes',
      from,
      to,
      granularity: 'day',
      groupBy: activeDim,
    },
    !isLlmDim,
  );

  const llmQuery = useAdminUsageBreakdown({
    orgId: props.orgId,
    from,
    to,
    by: activeDim === 'vendor' ? 'VENDOR' : 'MODEL',
    enabled: isLlmDim,
  });

  let items: LeaderboardItem[];
  if (isLlmDim) {
    const raw = llmQuery.data?.items ?? [];
    const maxCr = raw.length > 0 ? Math.max(1, ...raw.map((i) => Number(BigInt(i.totalCreditsMicro) / 1_000_000n))) : 1;
    items = raw.map((i) => {
      const cr = Number(BigInt(i.totalCreditsMicro) / 1_000_000n);
      const pct = Math.round((cr / maxCr) * 100);
      return {
        label: i.key,
        valueLabel: `${formatCompactNumber(cr)} cr`,
        percent: pct,
        tone: pct >= 90 ? 'warning' : 'healthy',
      };
    });
  } else {
    const raw = meterQuery.data?.groups ?? [];
    const maxQty = raw.length > 0 ? Math.max(1, ...raw.map((g) => parseNumeric(g.quantityDecimal))) : 1;
    const unit = meterQuery.data?.unit ?? '';
    items = raw.map((g) => {
      const qty = parseNumeric(g.quantityDecimal);
      const pct = Math.round((qty / maxQty) * 100);
      return {
        label: g.key,
        valueLabel: `${g.quantityDecimal} ${unit}`.trim(),
        percent: pct,
        tone: pct >= 90 ? 'warning' : 'healthy',
      };
    });
  }

  return (
    <TopConsumersLeaderboardView
      {...props}
      activeDim={activeDim}
      onDimChange={setActiveDim}
      dimensions={dimensions}
      items={items}
    />
  );
}

export function TopConsumersLeaderboard(props: TopConsumersLeaderboardProps) {
  const ctx = useOptionalTokenSvc();
  const dimensions =
    props.switchableDimensions ??
    (props.dataByDimension
      ? Object.keys(props.dataByDimension).map((k) => ({ key: k, label: k }))
      : DEFAULT_DIMENSIONS);
  const [activeDim, setActiveDim] = useState(props.groupBy ?? dimensions[0]?.key ?? '');

  if (props.dataByDimension) {
    return (
      <TopConsumersLeaderboardView
        {...props}
        activeDim={activeDim}
        onDimChange={setActiveDim}
        dimensions={dimensions}
        items={props.dataByDimension[activeDim] ?? []}
      />
    );
  }
  if (ctx) return <TopConsumersLeaderboardConnected {...props} />;
  return (
    <TopConsumersLeaderboardView
      {...props}
      activeDim={activeDim}
      onDimChange={setActiveDim}
      dimensions={dimensions}
      items={[]}
    />
  );
}
