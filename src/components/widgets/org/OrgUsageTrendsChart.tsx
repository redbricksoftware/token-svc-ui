import { useMemo, useState } from 'react';
import { useAdminUsageRollups } from '../../../hooks/admin/useAdminUsageRollups';
import { periodBoundsUtc } from '../../../period/periodBoundsUtc';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { parseNumeric } from '../shared/formatDisplayValue';

export interface UsageTrendPoint {
  label: string;
  credits: number;
  usd: number;
  events: number;
}

export interface OrgUsageTrendsChartProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  metric?: 'credits' | 'usd' | 'events';
  presets?: Array<'7d' | '30d' | 'month'>;
  /** Controlled override — skips network fetch when provided. */
  series?: UsageTrendPoint[];
}

function rangeForPreset(preset: '7d' | '30d' | 'month'): { from: string; to: string } {
  const now = new Date();
  if (preset === 'month') {
    const { start, end } = periodBoundsUtc('month', now);
    return { from: start.toISOString(), to: end.toISOString() };
  }
  const days = preset === '7d' ? 7 : 30;
  const start = new Date(now.getTime() - days * 86_400_000);
  return { from: start.toISOString(), to: now.toISOString() };
}

function OrgUsageTrendsChartView(
  props: OrgUsageTrendsChartProps & {
    points: UsageTrendPoint[];
    preset: '7d' | '30d' | 'month';
    onPresetChange: (p: '7d' | '30d' | 'month') => void;
  },
) {
  const { presets = ['7d', '30d', 'month'], points, preset, onPresetChange } = props;
  const { rootProps, slotProps } = useWidgetStyling('org-usage-trends-chart', props);
  const [metric, setMetric] = useState<'credits' | 'usd' | 'events'>(props.metric ?? 'credits');

  const maxVal = points.length > 0 ? Math.max(1, ...points.map((p) => p[metric])) : 1;
  const w = 460;
  const h = 150;
  const padT = 10;
  const padB = 24;
  const plotH = h - padT - padB;
  const step = points.length > 0 ? w / points.length : w;
  const barW = Math.min(42, step * 0.56);

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-center justify-between gap-2')}>
        <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
          Usage Trends
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          <div
            {...slotProps('tabs', 'inline-flex rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-zinc-100 p-0.5')}
            role="tablist"
          >
            {presets.map((p) => (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={preset === p}
                onClick={() => onPresetChange(p)}
                {...slotProps(
                  'tab',
                  `cursor-pointer rounded px-2 py-0.5 text-xs font-medium ${
                    preset === p ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'
                  }`,
                )}
              >
                {p === 'month' ? 'This Month' : p}
              </button>
            ))}
          </div>
          <select
            aria-label="Trend metric"
            value={metric}
            onChange={(e) => setMetric(e.target.value as 'credits' | 'usd' | 'events')}
            {...slotProps('input', 'rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 text-xs')}
          >
            <option value="credits">Credits</option>
            <option value="usd">USD Cost</option>
            <option value="events">Events</option>
          </select>
        </div>
      </div>

      <div {...slotProps('chart', 'mt-3')}>
        {points.length === 0 ? (
          <p {...slotProps('empty', 'text-sm text-[var(--tsui-text-soft,#71717a)]')}>
            No trend data for this period.
          </p>
        ) : (
          <svg
            viewBox={`0 0 ${w} ${h}`}
            width="100%"
            height={h}
            role="img"
            aria-label={`Usage trend chart (${metric}, ${preset})`}
          >
            {[0.25, 0.5, 0.75, 1].map((f) => {
              const y = padT + plotH * (1 - f);
              return (
                <line
                  key={f}
                  x1={0}
                  y1={y}
                  x2={w}
                  y2={y}
                  stroke="#e4e4e7"
                  strokeDasharray="3 3"
                />
              );
            })}
            {points.map((pt, idx) => {
              const val = pt[metric];
              const bh = Math.max(2, (val / maxVal) * plotH);
              const x = idx * step + (step - barW) / 2;
              const y = padT + plotH - bh;
              return (
                <g key={pt.label}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={bh}
                    rx={2}
                    fill="var(--tsui-accent, #2563eb)"
                  >
                    <title>
                      {pt.label}: {val.toLocaleString()} {metric}
                    </title>
                  </rect>
                  <text
                    x={x + barW / 2}
                    y={h - 6}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#71717a"
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </div>
  );
}

function OrgUsageTrendsChartConnected(props: OrgUsageTrendsChartProps) {
  const [preset, setPreset] = useState<'7d' | '30d' | 'month'>(props.presets?.[0] ?? '7d');
  const range = useMemo(() => rangeForPreset(preset), [preset]);
  const query = useAdminUsageRollups({ orgId: props.orgId, from: range.from, to: range.to });

  const points: UsageTrendPoint[] = (query.data?.items ?? []).map((item) => ({
    label: item.day.slice(5),
    credits: Number(BigInt(item.totalCreditsMicro) / 1_000_000n),
    usd: parseNumeric(item.totalCostCents) / 100,
    events: parseNumeric(item.eventCount),
  }));

  return (
    <OrgUsageTrendsChartView
      {...props}
      points={points}
      preset={preset}
      onPresetChange={setPreset}
    />
  );
}

export function OrgUsageTrendsChart(props: OrgUsageTrendsChartProps) {
  const [preset, setPreset] = useState<'7d' | '30d' | 'month'>(props.presets?.[0] ?? '7d');
  if (props.series) {
    return (
      <OrgUsageTrendsChartView
        {...props}
        points={props.series}
        preset={preset}
        onPresetChange={setPreset}
      />
    );
  }
  return <OrgUsageTrendsChartConnected {...props} />;
}
