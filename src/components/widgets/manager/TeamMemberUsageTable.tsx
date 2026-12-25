import { useMemo, useState } from 'react';
import { useOrgMeterUsageBreakdown } from '../../../hooks/org/useOrgMeterUsage';
import { periodBoundsUtc } from '../../../period/periodBoundsUtc';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type {
  CapBehaviorMode,
  StylableWidgetProps,
  WidgetSlotName,
} from '../../../styling/types';
import { UtilizationBar } from '../shared/UtilizationBar';
import { formatCompactNumber, parseNumeric } from '../shared/formatDisplayValue';

export interface TeamMemberUsageRow {
  subjectId: string;
  name: string;
  utilizationPercent: number;
  projectedPercent?: number | null;
  creditsUsed?: number;
  meterUsed?: string;
  sharePercent?: number;
  status: 'healthy' | 'warning' | 'blocked';
  hitDateLabel?: string;
  shortfallLabel?: string;
}

export interface TeamMemberUsageTableProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  dimensionKey?: string;
  dimensionValue?: string;
  meterSlug?: string;
  groupBy?: string;
  showProjection?: boolean;
  capMode?: CapBehaviorMode;
  members?: TeamMemberUsageRow[];
  onEditUserCap?: (subjectId: string) => void;
  onClickUser?: (subjectId: string) => void;
}

function TeamMemberUsageTableView(
  props: TeamMemberUsageTableProps & { rows: TeamMemberUsageRow[] },
) {
  const { showProjection = false, capMode = 'overage', rows, onEditUserCap, onClickUser } = props;
  const { rootProps, slotProps } = useWidgetStyling('team-member-usage-table', props);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) => r.name.toLowerCase().includes(q) || r.subjectId.toLowerCase().includes(q),
    );
  }, [rows, search]);

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-center justify-between gap-2')}>
        <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
          Team Members
        </h3>
        <input
          type="search"
          value={search}
          placeholder="Search member…"
          aria-label="Search team member"
          onChange={(e) => setSearch(e.target.value)}
          {...slotProps(
            'input',
            'w-44 rounded-md border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2.5 py-1 text-xs',
          )}
        />
      </div>

      <div {...slotProps('body', 'mt-3 overflow-x-auto')}>
        {filtered.length === 0 ? (
          <p {...slotProps('empty', 'text-sm text-[var(--tsui-text-soft,#71717a)]')}>
            No matching members.
          </p>
        ) : (
          <table {...slotProps('table', 'w-full border-collapse text-xs')}>
            <thead>
              <tr className="text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]">
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Member</th>
                <th className="w-40 border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Utilization</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right">Usage</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right">Share</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Status</th>
                {onEditUserCap && (
                  <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right" />
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => {
                const badgeTone =
                  m.status === 'blocked'
                    ? 'bg-red-100 text-red-800'
                    : m.status === 'warning'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-emerald-100 text-emerald-800';
                return (
                  <tr key={m.subjectId} {...slotProps('row', 'border-b border-zinc-100 last:border-b-0')}>
                    <td className="py-2 pr-2 font-medium">
                      {onClickUser ? (
                        <button
                          type="button"
                          onClick={() => onClickUser(m.subjectId)}
                          className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-[var(--tsui-text,#18181b)] hover:underline"
                        >
                          {m.name}
                        </button>
                      ) : (
                        <strong>{m.name}</strong>
                      )}
                    </td>
                    <td className="py-2 pr-2">
                      <UtilizationBar
                        actualPercent={m.utilizationPercent}
                        projectedPercent={m.projectedPercent}
                        showProjection={showProjection}
                        capMode={capMode}
                        size="sm"
                        compact
                        shortfallLabel={m.shortfallLabel}
                        hitDateLabel={m.hitDateLabel}
                        label={`${m.name} utilization`}
                        unstyled={props.unstyled}
                      />
                    </td>
                    <td className="py-2 pr-2 text-right font-mono">
                      {m.creditsUsed !== undefined
                        ? `${formatCompactNumber(m.creditsUsed)} cr`
                        : m.meterUsed ?? '—'}
                    </td>
                    <td className="py-2 pr-2 text-right font-mono">
                      {m.sharePercent !== undefined ? `${m.sharePercent}%` : '—'}
                    </td>
                    <td className="py-2 pr-2">
                      <span {...slotProps('badge', `rounded-full px-2 py-0.5 text-[10.5px] font-semibold capitalize ${badgeTone}`)}>
                        {m.status}
                      </span>
                    </td>
                    {onEditUserCap && (
                      <td className="py-2 text-right">
                        <button
                          type="button"
                          onClick={() => onEditUserCap(m.subjectId)}
                          {...slotProps(
                            'button',
                            'cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2 py-1 text-[11px] font-medium hover:bg-zinc-100',
                          )}
                        >
                          Adjust Cap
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

function TeamMemberUsageTableConnected(props: TeamMemberUsageTableProps) {
  const bounds = useMemo(() => periodBoundsUtc('month', new Date()), []);
  const query = useOrgMeterUsageBreakdown(
    props.orgId,
    {
      meterSlug: props.meterSlug ?? 'outcomes',
      from: bounds.start.toISOString(),
      to: bounds.end.toISOString(),
      granularity: 'day',
      groupBy: props.groupBy ?? 'subjectId',
    },
    Boolean(props.meterSlug),
  );

  const groups = query.data?.groups ?? [];
  const total = groups.reduce((acc, g) => acc + parseNumeric(g.quantityDecimal), 0);
  const maxVal = groups.length > 0 ? Math.max(1, ...groups.map((g) => parseNumeric(g.quantityDecimal))) : 1;

  const rows: TeamMemberUsageRow[] = groups.map((g) => {
    const qty = parseNumeric(g.quantityDecimal);
    const pct = Math.round((qty / maxVal) * 100);
    return {
      subjectId: g.key,
      name: g.key,
      utilizationPercent: pct,
      meterUsed: `${g.quantityDecimal} ${query.data?.unit ?? ''}`.trim(),
      sharePercent: total > 0 ? Math.round((qty / total) * 100) : 0,
      status: pct >= 100 ? 'blocked' : pct >= 80 ? 'warning' : 'healthy',
    };
  });

  return <TeamMemberUsageTableView {...props} rows={rows} />;
}

export function TeamMemberUsageTable(props: TeamMemberUsageTableProps) {
  if (props.members) return <TeamMemberUsageTableView {...props} rows={props.members} />;
  return <TeamMemberUsageTableConnected {...props} />;
}
