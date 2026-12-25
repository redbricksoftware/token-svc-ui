import type { ReactNode } from 'react';
import { useOrgEntitlements } from '../../../hooks/org/useOrgEntitlements';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import type { OrgEntitlementsSnapshotDTO } from '../../../types';

export interface EntitlementGuardProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  feature?: string;
  meterSlug?: string;
  requireCredits?: boolean;
  blockedMode?: 'overlay' | 'disable' | 'hide';
  fallback?: ReactNode;
  blockedTitle?: string;
  blockedDescription?: string;
  upgradeLabel?: string;
  onUpgrade?: () => void;
  onRequestMore?: () => void;
  /** Controlled override — skips network fetch when provided. */
  entitlements?: OrgEntitlementsSnapshotDTO;
  children: ReactNode;
}

function evaluateGuard(
  snap: OrgEntitlementsSnapshotDTO,
  opts: Pick<EntitlementGuardProps, 'feature' | 'meterSlug' | 'requireCredits'>,
): { allowed: boolean; reason: 'feature' | 'meter' | 'credits' | null; detail: string } {
  if (opts.feature) {
    const val = snap.entitlements?.[opts.feature];
    if (val === false || val === undefined) {
      return {
        allowed: false,
        reason: 'feature',
        detail: `Feature "${opts.feature}" is not included in your current plan.`,
      };
    }
  }
  if (opts.meterSlug) {
    const cap = snap.meterCaps.find((c) => c.meterSlug === opts.meterSlug);
    if (cap?.hardCapExceeded && cap.enforceHardCap) {
      return {
        allowed: false,
        reason: 'meter',
        detail: `${cap.meterDisplayName} hard cap reached (${cap.usedDecimal} / ${cap.hardCapDecimal ?? 'cap'} ${cap.unit}).`,
      };
    }
  }
  if (opts.requireCredits && snap.credits && !snap.credits.canProceed) {
    return {
      allowed: false,
      reason: 'credits',
      detail: 'Credit allotment exhausted for this period.',
    };
  }
  return { allowed: true, reason: null, detail: '' };
}

function EntitlementGuardView(
  props: EntitlementGuardProps & { snapshot: OrgEntitlementsSnapshotDTO },
) {
  const {
    feature,
    meterSlug,
    requireCredits,
    blockedMode = 'overlay',
    fallback = null,
    blockedTitle,
    blockedDescription,
    upgradeLabel,
    onUpgrade,
    onRequestMore,
    snapshot,
    children,
  } = props;

  const { rootProps, slotProps } = useWidgetStyling('entitlement-guard', props);
  const verdict = evaluateGuard(snapshot, { feature, meterSlug, requireCredits });

  if (verdict.allowed) {
    return (
      <div {...rootProps('relative', { 'data-tsui-state': 'allowed' })}>
        {children}
      </div>
    );
  }

  if (blockedMode === 'hide') {
    return <>{fallback}</>;
  }

  const title =
    blockedTitle ??
    (verdict.reason === 'feature'
      ? `Feature locked (${feature})`
      : verdict.reason === 'meter'
        ? 'Meter hard cap reached (429)'
        : 'Credit limit reached');
  const desc = blockedDescription ?? verdict.detail;
  const actionLabel = upgradeLabel ?? (verdict.reason === 'feature' ? 'Upgrade plan' : 'Request more / Top up');
  const handleAction = verdict.reason === 'feature' ? onUpgrade : (onRequestMore ?? onUpgrade);

  if (blockedMode === 'disable') {
    return (
      <div {...rootProps('space-y-2', { 'data-tsui-state': 'blocked' })}>
        <div aria-disabled="true" className="pointer-events-none opacity-50">
          {children}
        </div>
        <div
          {...slotProps(
            'banner',
            'flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900',
          )}
          role="status"
        >
          <span>
            <strong>{title}</strong> — {desc}
          </span>
          {handleAction && (
            <button
              type="button"
              onClick={handleAction}
              {...slotProps(
                'cta',
                'cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-2.5 py-1 text-xs font-semibold text-white',
              )}
            >
              {actionLabel}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      {...rootProps('relative overflow-hidden rounded-lg', { 'data-tsui-state': 'blocked' })}
    >
      <div aria-hidden="true" className="pointer-events-none opacity-40 select-none">
        {children}
      </div>
      <div
        {...slotProps(
          'overlay',
          'absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/85 p-4 text-center backdrop-blur-[2px]',
        )}
        role="status"
      >
        <strong {...slotProps('title', 'text-xs font-semibold text-[var(--tsui-text,#18181b)]')}>
          {title}
        </strong>
        <p {...slotProps('subtitle', 'm-0 max-w-xs text-xs text-[var(--tsui-text-muted,#52525b)]')}>
          {desc}
        </p>
        {handleAction && (
          <button
            type="button"
            onClick={handleAction}
            {...slotProps(
              'cta',
              'cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-3 py-1.5 text-xs font-semibold text-white',
            )}
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}

function EntitlementGuardConnected(props: EntitlementGuardProps) {
  const query = useOrgEntitlements(props.orgId);
  if (query.isPending || query.isError || !query.data) {
    return <div aria-busy={query.isPending}>{props.children}</div>;
  }
  return <EntitlementGuardView {...props} snapshot={query.data} />;
}

export function EntitlementGuard(props: EntitlementGuardProps) {
  if (props.entitlements) {
    return <EntitlementGuardView {...props} snapshot={props.entitlements} />;
  }
  return <EntitlementGuardConnected {...props} />;
}
