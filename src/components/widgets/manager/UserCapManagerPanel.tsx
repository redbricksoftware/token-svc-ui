import { useState } from 'react';
import {
  useCreateOrgMeterCap,
  useOrgMeterCaps,
  useUpdateOrgMeterCap,
} from '../../../hooks/admin/useFeesAndCaps';
import { MeterCapWindowENUM } from '../../../types';
import { useOptionalTokenSvc, useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';

export interface EditableUserCapRow {
  capId?: string;
  meterSlug: string;
  window: MeterCapWindowENUM;
  softCap: string;
  hardCap: string;
  thresholds: string;
  enforceHardCap: boolean;
}

export interface UserCapManagerPanelProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  subjectId: string;
  userName?: string;
  poolAvailableSummary?: string;
  meters?: string[];
  initialCaps?: EditableUserCapRow[];
  onSaved?: (caps: EditableUserCapRow[]) => void;
}

function UserCapManagerPanelView(
  props: UserCapManagerPanelProps & {
    seedCaps: EditableUserCapRow[];
    onPersist?: (caps: EditableUserCapRow[]) => Promise<void>;
  },
) {
  const { subjectId, userName, poolAvailableSummary, seedCaps, onSaved, onPersist } = props;
  const { rootProps, slotProps } = useWidgetStyling('user-cap-manager-panel', props);

  const [caps, setCaps] = useState<EditableUserCapRow[]>(seedCaps);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  function updateRow(idx: number, patch: Partial<EditableUserCapRow>) {
    setCaps((prev) => prev.map((row, i) => (i === idx ? { ...row, ...patch } : row)));
    setSavedMsg(null);
  }

  async function handleSave() {
    if (onPersist) await onPersist(caps);
    onSaved?.(caps);
    setSavedMsg(`Saved ${caps.length} subject-scoped caps.`);
  }

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-center justify-between gap-2')}>
        <div>
          <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
            Edit Caps — {userName ?? subjectId}
          </h3>
          {poolAvailableSummary && (
            <p {...slotProps('subtitle', 'm-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]')}>
              Pool available: <strong className="font-mono">{poolAvailableSummary}</strong>
            </p>
          )}
        </div>
        <span {...slotProps('badge', 'rounded-full border border-[var(--tsui-border,#e4e4e7)] px-2 py-0.5 font-mono text-[11px]')}>
          subjectId={subjectId}
        </span>
      </div>

      <div {...slotProps('body', 'mt-3 overflow-x-auto')}>
        <table {...slotProps('table', 'w-full border-collapse text-xs')}>
          <thead>
            <tr className="text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]">
              <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Meter</th>
              <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Window</th>
              <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Soft cap</th>
              <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Hard cap</th>
              <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Thresholds %</th>
              <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5">429</th>
            </tr>
          </thead>
          <tbody>
            {caps.map((cap, idx) => (
              <tr key={cap.meterSlug} {...slotProps('row', 'border-b border-zinc-100 last:border-b-0')}>
                <td className="py-2 pr-2 font-mono font-semibold">{cap.meterSlug}</td>
                <td className="py-2 pr-2">
                  <select
                    aria-label={`${cap.meterSlug} window`}
                    value={cap.window}
                    onChange={(e) => updateRow(idx, { window: e.target.value as MeterCapWindowENUM })}
                    {...slotProps('input', 'rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-1.5 py-1 text-xs')}
                  >
                    <option value={MeterCapWindowENUM.DAY}>DAY</option>
                    <option value={MeterCapWindowENUM.WEEK}>WEEK</option>
                    <option value={MeterCapWindowENUM.MONTH}>MONTH</option>
                  </select>
                </td>
                <td className="py-2 pr-2">
                  <input
                    aria-label={`${cap.meterSlug} soft cap`}
                    value={cap.softCap}
                    onChange={(e) => updateRow(idx, { softCap: e.target.value })}
                    {...slotProps('input', 'w-16 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-1.5 py-1 font-mono text-xs')}
                  />
                </td>
                <td className="py-2 pr-2">
                  <input
                    aria-label={`${cap.meterSlug} hard cap`}
                    value={cap.hardCap}
                    onChange={(e) => updateRow(idx, { hardCap: e.target.value })}
                    {...slotProps('input', 'w-16 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-1.5 py-1 font-mono text-xs')}
                  />
                </td>
                <td className="py-2 pr-2">
                  <input
                    aria-label={`${cap.meterSlug} thresholds`}
                    value={cap.thresholds}
                    onChange={(e) => updateRow(idx, { thresholds: e.target.value })}
                    {...slotProps('input', 'w-20 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-1.5 py-1 font-mono text-xs')}
                  />
                </td>
                <td className="py-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={cap.enforceHardCap}
                    aria-label={`Enforce hard cap for ${cap.meterSlug}`}
                    onClick={() => updateRow(idx, { enforceHardCap: !cap.enforceHardCap })}
                    {...slotProps(
                      'button',
                      `relative h-5 w-9 cursor-pointer rounded-full border-0 p-0 transition-colors ${
                        cap.enforceHardCap ? 'bg-[var(--tsui-accent,#2563eb)]' : 'bg-zinc-300'
                      }`,
                    )}
                  >
                    <span
                      className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                        cap.enforceHardCap ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div {...slotProps('footer', 'mt-3 flex flex-wrap items-center justify-between gap-2')}>
        <span className="text-xs text-emerald-700" role="status">
          {savedMsg ?? ''}
        </span>
        <button
          type="button"
          onClick={() => void handleSave()}
          {...slotProps(
            'cta',
            'cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-3.5 py-1.5 text-xs font-semibold text-white',
          )}
        >
          Save User Caps
        </button>
      </div>
    </div>
  );
}

function UserCapManagerPanelConnected(props: UserCapManagerPanelProps) {
  const query = useOrgMeterCaps(props.orgId);
  const createCap = useCreateOrgMeterCap(props.orgId);
  const updateCap = useUpdateOrgMeterCap(props.orgId);
  const { rootProps, slotProps } = useWidgetStyling('user-cap-manager-panel', props);

  if (query.isPending) {
    return (
      <div {...rootProps('rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500')}>
        <span {...slotProps('loading')}>Loading…</span>
      </div>
    );
  }

  const existing = (query.data?.items ?? []).filter(
    (c) => c.dimensionKey === 'subjectId' && c.dimensionValue === props.subjectId,
  );
  const meterSlugs = props.meters ?? existing.map((c) => c.meterSlug);
  const seedCaps: EditableUserCapRow[] = meterSlugs.map((slug) => {
    const match = existing.find((c) => c.meterSlug === slug);
    return {
      capId: match?.id,
      meterSlug: slug,
      window: match?.window ?? MeterCapWindowENUM.MONTH,
      softCap: match?.softCapMicro ? String(Number(BigInt(match.softCapMicro)) / 1_000_000) : '',
      hardCap: match?.hardCapMicro ? String(Number(BigInt(match.hardCapMicro)) / 1_000_000) : '',
      thresholds: match?.thresholdPercents?.join(', ') ?? '75, 90',
      enforceHardCap: match?.enforceHardCap ?? true,
    };
  });

  return (
    <UserCapManagerPanelView
      {...props}
      seedCaps={seedCaps}
      onPersist={async (rows) => {
        for (const row of rows) {
          const thresholdPercents = row.thresholds
            .split(',')
            .map((s) => Number(s.trim()))
            .filter((n) => Number.isFinite(n) && n > 0 && n <= 100);
          if (row.capId) {
            await updateCap.mutateAsync({
              capId: row.capId,
              body: {
                softCap: row.softCap.trim() || null,
                hardCap: row.hardCap.trim() || null,
                thresholdPercents,
                enforceHardCap: row.enforceHardCap,
              },
            });
          } else {
            await createCap.mutateAsync({
              meterSlug: row.meterSlug,
              window: row.window,
              dimensionKey: 'subjectId',
              dimensionValue: props.subjectId,
              softCap: row.softCap.trim() || null,
              hardCap: row.hardCap.trim() || null,
              thresholdPercents,
              enforceHardCap: row.enforceHardCap,
            });
          }
        }
      }}
    />
  );
}

export function UserCapManagerPanel(props: UserCapManagerPanelProps) {
  const ctx = useOptionalTokenSvc();
  if (props.initialCaps) {
    return <UserCapManagerPanelView {...props} seedCaps={props.initialCaps} />;
  }
  if (ctx) return <UserCapManagerPanelConnected {...props} />;
  return <UserCapManagerPanelView {...props} seedCaps={[]} />;
}
