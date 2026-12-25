import { useOrgCreditBalance } from '../../../hooks/org/useOrgCreditBalance';
import { useOrgEntitlements } from '../../../hooks/org/useOrgEntitlements';
import { periodBoundsUtc } from '../../../period/periodBoundsUtc';
import { computeLinearProjection } from '../../../projection/computeProjection';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type {
  CapBehaviorMode,
  DisplayUnitMode,
  StylableWidgetProps,
  WidgetSlotName,
} from '../../../styling/types';
import { UtilizationBar } from '../shared/UtilizationBar';
import { formatRatioDisplayValue, parseNumeric } from '../shared/formatDisplayValue';

export interface UserAllocationItem {
  slug: string;
  label: string;
  used: number;
  limit: number | null;
  unit: string;
  usdUsed?: number | null;
  usdLimit?: number | null;
  reservedPercent?: number;
  projectedPercent?: number | null;
  capMode?: CapBehaviorMode;
  shortfallLabel?: string;
  overageLabel?: string;
  hitDateLabel?: string;
}

export interface UserAllocationCardProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  subjectId?: string;
  userName?: string;
  subtitle?: string;
  meters?: string[];
  showProjection?: boolean;
  capMode?: CapBehaviorMode;
  displayMode?: DisplayUnitMode;
  velocitySummary?: { today: string; avg7d: string };
  onRequestMore?: (ctx: { orgId: string; subjectId?: string }) => void;
  onPurchase?: (meterSlug: string) => void;
  /** Controlled override — skips network fetches when provided. */
  allocations?: UserAllocationItem[];
}

function UserAllocationCardView(props: UserAllocationCardProps & { items: UserAllocationItem[] }) {
  const {
    orgId,
    subjectId,
    userName = 'My Allocations',
    subtitle,
    showProjection = false,
    capMode = 'overage',
    velocitySummary,
    onRequestMore,
    onPurchase,
    items,
  } = props;

  const { displayMode, rootProps, slotProps } = useWidgetStyling('user-allocation-card', props, {
    displayMode: props.displayMode,
  });

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'flex items-start justify-between gap-2')}>
        <div>
          <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
            {userName}
          </h3>
          {subtitle && (
            <p {...slotProps('subtitle', 'm-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]')}>
              {subtitle}
            </p>
          )}
        </div>
        {onRequestMore && (
          <button
            type="button"
            onClick={() => onRequestMore({ orgId, subjectId })}
            {...slotProps(
              'cta',
              'cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1 text-xs font-medium text-[var(--tsui-text,#18181b)] hover:bg-zinc-100',
            )}
          >
            Request more
          </button>
        )}
      </div>

      <div {...slotProps('body', 'mt-3 space-y-3')}>
        {items.length === 0 ? (
          <p {...slotProps('empty', 'text-xs text-[var(--tsui-text-soft,#71717a)]')}>
            No allocations configured.
          </p>
        ) : (
          items.map((item) => {
            const unlimited = item.limit === null || item.limit <= 0;
            const actualPercent = unlimited ? 0 : (item.used / item.limit!) * 100;
            const bounds = periodBoundsUtc('month', new Date());
            const autoProj =
              showProjection && item.projectedPercent === undefined && !unlimited
                ? computeLinearProjection({ used: item.used, limit: item.limit, periodStart: bounds.start, periodEnd: bounds.end })
                : null;
            const effectiveProjected = item.projectedPercent ?? autoProj?.projectedPercent ?? undefined;
            const effectiveShortfall =
              item.shortfallLabel ?? (autoProj && autoProj.shortfall > 0 ? `${Math.round(autoProj.shortfall)} ${item.unit}` : undefined);
            const effectiveHitDate =
              item.hitDateLabel ?? (autoProj?.hitDate ? autoProj.hitDate.toLocaleDateString() : undefined);
            const itemCapMode = item.capMode ?? capMode;
            const readout =
              item.slug === 'credits'
                ? formatRatioDisplayValue({
                    used: item.used,
                    limit: unlimited ? null : item.limit,
                    usdUsed: item.usdUsed,
                    usdLimit: item.usdLimit,
                    displayMode,
                    unitSuffix: item.unit,
                  })
                : unlimited
                  ? `${item.used} ${item.unit} / ∞`
                  : `${item.used} / ${item.limit} ${item.unit} (${Math.round(actualPercent)}%)`;

            return (
              <div key={item.slug} {...slotProps('row', 'space-y-1')}>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-[var(--tsui-text,#18181b)]">
                    {item.label}
                    <span
                      {...slotProps(
                        'badge',
                        `rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${
                          itemCapMode === 'hard_stop'
                            ? 'border-red-200 bg-red-50 text-red-800'
                            : 'border-amber-200 bg-amber-50 text-amber-900'
                        }`,
                      )}
                    >
                      {itemCapMode === 'hard_stop' ? 'Hard stop' : 'Overage billed'}
                    </span>
                  </span>
                  <span className="font-mono text-[var(--tsui-text-muted,#52525b)]">{readout}</span>
                </div>
                <UtilizationBar
                  actualPercent={actualPercent}
                  reservedPercent={item.reservedPercent}
                  projectedPercent={effectiveProjected}
                  showProjection={showProjection}
                  capMode={itemCapMode}
                  unlimited={unlimited}
                  insufficientProjectionData={autoProj?.insufficientData ?? false}
                  size="sm"
                  shortfallLabel={effectiveShortfall}
                  overageLabel={item.overageLabel}
                  hitDateLabel={effectiveHitDate}
                  ctaLabel={onPurchase ? 'Add' : undefined}
                  onCtaClick={onPurchase ? () => onPurchase(item.slug) : undefined}
                  label={item.label}
                  unstyled={props.unstyled}
                />
              </div>
            );
          })
        )}
      </div>

      {velocitySummary && (
        <div
          {...slotProps(
            'footer',
            'mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--tsui-border,#e4e4e7)] pt-2 text-[11.5px] text-[var(--tsui-text-muted,#52525b)]',
          )}
        >
          <span>
            Today&apos;s velocity: <strong className="font-mono">{velocitySummary.today}</strong>
          </span>
          <span>
            7-day avg: <strong className="font-mono">{velocitySummary.avg7d}</strong>
          </span>
        </div>
      )}
    </div>
  );
}

function UserAllocationCardConnected(props: UserAllocationCardProps) {
  const balance = useOrgCreditBalance(props.orgId);
  const entitlements = useOrgEntitlements(props.orgId);
  const { rootProps, slotProps } = useWidgetStyling('user-allocation-card', props);

  if (balance.isPending || entitlements.isPending) {
    return (
      <div
        {...rootProps(
          'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 text-sm text-zinc-500',
          { 'data-tsui-state': 'loading' },
        )}
      >
        <span {...slotProps('loading')}>Loading…</span>
      </div>
    );
  }

  if (balance.isError && entitlements.isError) {
    return (
      <div
        {...rootProps(
          'rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700',
          { 'data-tsui-state': 'error' },
        )}
        role="alert"
      >
        <span {...slotProps('error')}>Couldn&apos;t load allocations.</span>
      </div>
    );
  }

  const allowed = props.meters ? new Set(props.meters) : null;
  const items: UserAllocationItem[] = [];

  if (balance.data && (!allowed || allowed.has('credits'))) {
    const limitNum = parseNumeric(balance.data.effectiveLimitCredits);
    items.push({
      slug: 'credits',
      label: 'LLM Credits',
      used: parseNumeric(balance.data.spentCredits),
      limit: limitNum > 0 ? limitNum : null,
      unit: 'cr',
      capMode: props.capMode ?? 'hard_stop',
    });
  }

  for (const cap of entitlements.data?.meterCaps ?? []) {
    if (allowed && !allowed.has(cap.meterSlug)) continue;
    if (props.subjectId && cap.dimensionKey === 'subjectId' && cap.dimensionValue !== props.subjectId) {
      continue;
    }
    const rawLimit = cap.hardCapDecimal ?? cap.softCapDecimal;
    items.push({
      slug: cap.meterSlug,
      label: cap.meterDisplayName,
      used: parseNumeric(cap.usedDecimal),
      limit: rawLimit !== null ? parseNumeric(rawLimit) : null,
      unit: cap.unit,
      capMode: cap.enforceHardCap ? 'hard_stop' : 'overage',
    });
  }

  return <UserAllocationCardView {...props} items={items} />;
}

export function UserAllocationCard(props: UserAllocationCardProps) {
  if (props.allocations) return <UserAllocationCardView {...props} items={props.allocations} />;
  return <UserAllocationCardConnected {...props} />;
}
