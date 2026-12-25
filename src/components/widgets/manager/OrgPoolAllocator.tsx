import { useState } from 'react';
import { useOrgCreditBalance } from '../../../hooks/org/useOrgCreditBalance';
import {
  useCreateOrgMeterCap,
  useOrgMeterCaps,
  useUpdateOrgMeterCap,
} from '../../../hooks/admin/useFeesAndCaps';
import { MeterCapWindowENUM } from '../../../types';
import { useOptionalTokenSvc, useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { formatCompactNumber, parseNumeric } from '../shared/formatDisplayValue';

export interface PoolTargetAllocation {
  id: string;
  label: string;
  allocated: number;
  capId?: string;
}

export interface OrgPoolAllocatorProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  meterSlug?: string;
  unitLabel?: string;
  totalPool?: number;
  step?: number;
  targetDimension?: string;
  targets?: PoolTargetAllocation[];
  defaultSharedCeiling?: boolean;
  onSaveAllocations?: (payload: {
    allocations: Record<string, number>;
    sharedCeiling: boolean;
    unallocated: number;
  }) => void;
}

function OrgPoolAllocatorView(
  props: OrgPoolAllocatorProps & {
    resolvedTotalPool: number;
    resolvedTargets: PoolTargetAllocation[];
    onPersist?: (payload: {
      allocations: Record<string, number>;
      sharedCeiling: boolean;
      unallocated: number;
    }) => Promise<void>;
  },
) {
  const {
    unitLabel = 'cr',
    step = 1000,
    defaultSharedCeiling = true,
    onSaveAllocations,
    resolvedTotalPool,
    resolvedTargets,
    onPersist,
  } = props;

  const { rootProps, slotProps } = useWidgetStyling('org-pool-allocator', props);

  const [allocations, setAllocations] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const t of resolvedTargets) init[t.id] = t.allocated;
    return init;
  });
  const [sharedCeiling, setSharedCeiling] = useState(defaultSharedCeiling);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const sum = resolvedTargets.reduce((acc, t) => acc + (allocations[t.id] ?? t.allocated), 0);
  const unallocated = resolvedTotalPool - sum;
  const overAllocated = unallocated < 0;
  const pct = resolvedTotalPool > 0 ? Math.min(100, Math.round((sum / resolvedTotalPool) * 100)) : 0;

  function splitEvenly() {
    if (resolvedTargets.length === 0) return;
    const share = Math.floor(resolvedTotalPool / resolvedTargets.length / step) * step;
    const next: Record<string, number> = {};
    for (const t of resolvedTargets) next[t.id] = share;
    setAllocations(next);
    setSavedMsg(null);
  }

  async function handleSave() {
    const payload = { allocations, sharedCeiling, unallocated };
    if (onPersist) {
      await onPersist(payload);
      setSavedMsg('Allocations saved.');
    }
    onSaveAllocations?.(payload);
  }

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
        { 'data-tsui-state': overAllocated ? 'over-allocated' : 'balanced' },
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-start justify-between gap-2')}>
        <div>
          <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
            Allocate Org Pool — {formatCompactNumber(resolvedTotalPool)} {unitLabel}
          </h3>
          <p {...slotProps('subtitle', 'm-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]')}>
            Distribute capacity across teams while maintaining a reserve buffer
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={splitEvenly}
            {...slotProps(
              'button',
              'cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1 text-xs font-medium',
            )}
          >
            Split Evenly
          </button>
          <label className="flex cursor-pointer items-center gap-1.5 text-xs">
            <button
              type="button"
              role="switch"
              aria-checked={sharedCeiling}
              aria-label="Shared pool with team ceiling"
              onClick={() => setSharedCeiling((prev) => !prev)}
              {...slotProps(
                'button',
                `relative h-5 w-9 cursor-pointer rounded-full border-0 p-0 transition-colors ${
                  sharedCeiling ? 'bg-[var(--tsui-accent,#2563eb)]' : 'bg-zinc-300'
                }`,
              )}
            >
              <span
                className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                  sharedCeiling ? 'translate-x-4.5' : 'translate-x-0.5'
                }`}
              />
            </button>
            <span>Shared pool ceiling</span>
          </label>
        </div>
      </div>

      <div {...slotProps('body', 'mt-3 space-y-3')}>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <strong className={overAllocated ? 'text-red-700' : ''}>
              {overAllocated
                ? `Over-allocated by ${formatCompactNumber(Math.abs(unallocated))} ${unitLabel}!`
                : `Unallocated buffer: ${formatCompactNumber(unallocated)} ${unitLabel} (${resolvedTotalPool > 0 ? Math.round((unallocated / resolvedTotalPool) * 100) : 0}%)`}
            </strong>
            <span className="font-mono text-[var(--tsui-text-muted,#52525b)]">
              Allocated: {formatCompactNumber(sum)} / {formatCompactNumber(resolvedTotalPool)} {unitLabel}
            </span>
          </div>
          <div
            {...slotProps('trackInner', 'h-2.5 w-full overflow-hidden rounded-full bg-zinc-200')}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
          >
            <div
              {...slotProps(
                'actual',
                `h-full rounded-full transition-all ${
                  overAllocated ? 'bg-red-600' : unallocated === 0 ? 'bg-amber-500' : 'bg-emerald-600'
                }`,
              )}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="space-y-2.5">
          {resolvedTargets.length === 0 ? (
            <p {...slotProps('empty', 'text-xs text-[var(--tsui-text-soft,#71717a)]')}>
              No dimension-scoped caps configured yet.
            </p>
          ) : (
            resolvedTargets.map((target) => {
              const val = allocations[target.id] ?? target.allocated;
              return (
                <div
                  key={target.id}
                  {...slotProps('row', 'grid grid-cols-1 items-center gap-2 text-xs sm:grid-cols-[150px_1fr_95px]')}
                >
                  <strong>{target.label}</strong>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(step, resolvedTotalPool)}
                    step={step}
                    value={val}
                    aria-label={`${target.label} allocation`}
                    onChange={(e) => {
                      setAllocations((prev) => ({ ...prev, [target.id]: Number(e.target.value) }));
                      setSavedMsg(null);
                    }}
                    {...slotProps('input', 'w-full cursor-pointer accent-blue-600')}
                  />
                  <span className="text-right font-mono">
                    {formatCompactNumber(val)} {unitLabel}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div {...slotProps('footer', 'mt-3 flex items-center justify-between gap-2')}>
        <span className="text-xs text-emerald-700" role="status">
          {savedMsg ?? ''}
        </span>
        <button
          type="button"
          disabled={overAllocated}
          onClick={() => void handleSave()}
          {...slotProps(
            'cta',
            'cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-3.5 py-1.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          Save Allocations
        </button>
      </div>
    </div>
  );
}

function OrgPoolAllocatorConnected(props: OrgPoolAllocatorProps) {
  const meterSlug = props.meterSlug ?? 'outcomes';
  const dimKey = props.targetDimension ?? 'teamId';
  const caps = useOrgMeterCaps(props.orgId);
  const balance = useOrgCreditBalance(meterSlug === 'credits' ? props.orgId : undefined);
  const createCap = useCreateOrgMeterCap(props.orgId);
  const updateCap = useUpdateOrgMeterCap(props.orgId);

  const allCaps = caps.data?.items ?? [];
  const orgCap = allCaps.find((c) => c.meterSlug === meterSlug && !c.dimensionKey);
  const resolvedTargets: PoolTargetAllocation[] =
    props.targets ??
    allCaps
      .filter((c) => c.meterSlug === meterSlug && c.dimensionKey === dimKey && c.dimensionValue)
      .map((c) => ({
        id: c.dimensionValue!,
        label: c.dimensionValue!,
        allocated: c.hardCapMicro ? Number(BigInt(c.hardCapMicro)) / 1_000_000 : 0,
        capId: c.id,
      }));

  const resolvedTotalPool =
    props.totalPool ??
    (meterSlug === 'credits'
      ? parseNumeric(balance.data?.effectiveLimitCredits)
      : orgCap?.hardCapMicro
        ? Number(BigInt(orgCap.hardCapMicro)) / 1_000_000
        : resolvedTargets.reduce((sum, t) => sum + t.allocated, 0));

  return (
    <OrgPoolAllocatorView
      {...props}
      resolvedTotalPool={resolvedTotalPool}
      resolvedTargets={resolvedTargets}
      onPersist={async ({ allocations, sharedCeiling }) => {
        for (const t of resolvedTargets) {
          const val = allocations[t.id] ?? t.allocated;
          if (t.capId) {
            await updateCap.mutateAsync({
              capId: t.capId,
              body: { hardCap: String(val), enforceHardCap: sharedCeiling },
            });
          } else {
            await createCap.mutateAsync({
              meterSlug,
              window: MeterCapWindowENUM.MONTH,
              dimensionKey: dimKey,
              dimensionValue: t.id,
              hardCap: String(val),
              enforceHardCap: sharedCeiling,
            });
          }
        }
      }}
    />
  );
}

export function OrgPoolAllocator(props: OrgPoolAllocatorProps) {
  const ctx = useOptionalTokenSvc();
  if (props.targets && props.totalPool !== undefined && props.onSaveAllocations && !ctx) {
    return (
      <OrgPoolAllocatorView
        {...props}
        resolvedTotalPool={props.totalPool}
        resolvedTargets={props.targets}
      />
    );
  }
  if (ctx) return <OrgPoolAllocatorConnected {...props} />;
  return (
    <OrgPoolAllocatorView
      {...props}
      resolvedTotalPool={props.totalPool ?? 0}
      resolvedTargets={props.targets ?? []}
    />
  );
}
