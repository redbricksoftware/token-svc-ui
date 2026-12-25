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
import type { CreditVerdictDTO, OrgEntitlementsSnapshotDTO } from '../../../types';
import { UtilizationBar } from '../shared/UtilizationBar';
import { formatRatioDisplayValue, parseNumeric } from '../shared/formatDisplayValue';

export interface OrgOverviewDashboardProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  orgName?: string;
  showProjection?: boolean;
  capMode?: CapBehaviorMode;
  displayMode?: DisplayUnitMode;
  reservedPercent?: number;
  projectedPercent?: number;
  runOutEstimate?: string;
  creditsPerUsd?: number;
  onTopUp?: () => void;
  onManagePlan?: () => void;
  balance?: CreditVerdictDTO;
  entitlements?: OrgEntitlementsSnapshotDTO;
}

function OrgOverviewDashboardView(
  props: OrgOverviewDashboardProps & {
    balData: CreditVerdictDTO | undefined;
    entData: OrgEntitlementsSnapshotDTO | undefined;
  },
) {
  const {
    orgName = 'Organization Overview',
    showProjection = false,
    capMode = 'overage',
    reservedPercent = 0,
    projectedPercent,
    runOutEstimate,
    creditsPerUsd,
    onTopUp,
    onManagePlan,
    balData,
    entData,
  } = props;

  const { displayMode, rootProps, slotProps } = useWidgetStyling('org-overview-dashboard', props, {
    displayMode: props.displayMode,
  });

  const used = parseNumeric(balData?.spentCredits);
  const limitRaw = parseNumeric(balData?.effectiveLimitCredits);
  const unlimited = limitRaw <= 0;
  const actualPercent = unlimited ? 0 : (used / limitRaw) * 100;
  const bounds = periodBoundsUtc('month', new Date());
  const autoCreditProj =
    showProjection && projectedPercent === undefined && !unlimited
      ? computeLinearProjection({ used, limit: limitRaw, periodStart: bounds.start, periodEnd: bounds.end })
      : null;
  const effectiveProjectedPercent = projectedPercent ?? autoCreditProj?.projectedPercent ?? undefined;
  const effectiveRunOut =
    runOutEstimate ?? (autoCreditProj?.hitDate ? autoCreditProj.hitDate.toLocaleDateString() : undefined);
  const featureEntries = Object.entries(entData?.entitlements ?? {});
  const caps = entData?.meterCaps ?? [];

  const stateAttr =
    balData && !balData.canProceed
      ? 'blocked'
      : balData?.softCapExceeded || actualPercent >= 80
        ? 'warning'
        : 'healthy';

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
        { 'data-tsui-state': stateAttr },
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-center justify-between gap-2')}>
        <div className="flex flex-wrap items-center gap-2">
          <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
            {orgName}
          </h3>
          <span {...slotProps('badge', 'rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800')}>
            {entData?.plan ? entData.plan.name : 'No plan'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onManagePlan && (
            <button
              type="button"
              onClick={onManagePlan}
              {...slotProps(
                'button',
                'cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1 text-xs font-medium',
              )}
            >
              Upgrade Plan
            </button>
          )}
          {onTopUp && (
            <button
              type="button"
              onClick={onTopUp}
              {...slotProps(
                'cta',
                'cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-2.5 py-1 text-xs font-semibold text-white',
              )}
            >
              Buy Credits
            </button>
          )}
        </div>
      </div>

      <div {...slotProps('body', 'mt-3 grid grid-cols-1 gap-4 md:grid-cols-2')}>
        <div {...slotProps('kpiTile', 'space-y-2 rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-3')}>
          <div className="flex items-center justify-between gap-2 text-xs">
            <strong>Primary Credit Pool</strong>
            <span className="font-mono">
              {formatRatioDisplayValue({
                used,
                limit: unlimited ? null : limitRaw,
                usdUsed: creditsPerUsd ? used / creditsPerUsd : null,
                usdLimit: creditsPerUsd && !unlimited ? limitRaw / creditsPerUsd : null,
                displayMode,
                unitSuffix: 'cr',
              })}
            </span>
          </div>
          <UtilizationBar
            actualPercent={actualPercent}
            reservedPercent={reservedPercent}
            projectedPercent={effectiveProjectedPercent}
            showProjection={showProjection}
            capMode={capMode}
            unlimited={unlimited}
            insufficientProjectionData={autoCreditProj?.insufficientData ?? false}
            softCapPercent={80}
            size="lg"
            shortfallLabel={autoCreditProj && autoCreditProj.shortfall > 0 ? `${Math.round(autoCreditProj.shortfall)} cr` : undefined}
            hitDateLabel={effectiveRunOut}
            label="Primary credit pool"
            unstyled={props.unstyled}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--tsui-text-soft,#71717a)]">
            <span>
              Allotment: {balData?.allotmentCredits ?? '0'} · Grants: {balData?.grantedCredits ?? '0'}
            </span>
            {effectiveRunOut && <span>Est. run-out: {effectiveRunOut}</span>}
          </div>

          {featureEntries.length > 0 && (
            <div className="border-t border-[var(--tsui-border,#e4e4e7)] pt-2">
              <div className="mb-1 text-[10.5px] font-semibold uppercase text-[var(--tsui-text-soft,#71717a)]">
                Feature Entitlements
              </div>
              <div className="flex flex-wrap gap-1.5">
                {featureEntries.map(([k, v]) => (
                  <span
                    key={k}
                    {...slotProps(
                      'badge',
                      `rounded-md border px-1.5 py-0.5 font-mono text-[11px] ${
                        v === true
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : v === false
                            ? 'border-zinc-200 bg-zinc-100 text-zinc-500'
                            : 'border-blue-200 bg-blue-50 text-blue-800'
                      }`,
                    )}
                  >
                    {k}: {String(v)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2.5">
          {caps.length === 0 ? (
            <p {...slotProps('empty', 'text-xs text-[var(--tsui-text-soft,#71717a)]')}>
              No meter caps configured.
            </p>
          ) : (
            caps.map((cap) => {
              const lim = cap.hardCapDecimal ?? cap.softCapDecimal;
              const limNum = lim !== null ? parseNumeric(lim) : null;
              const usedNum = parseNumeric(cap.usedDecimal);
              const pct = cap.utilizationPercent ?? (limNum && limNum > 0 ? (usedNum / limNum) * 100 : 0);
              const mp =
                showProjection && limNum && limNum > 0
                  ? computeLinearProjection({ used: usedNum, limit: limNum, periodStart: bounds.start, periodEnd: bounds.end })
                  : null;
              return (
                <div key={cap.capId} {...slotProps('row', 'space-y-1')}>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium">
                      {cap.meterDisplayName}
                      <span
                        {...slotProps(
                          'badge',
                          `ml-1.5 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${
                            cap.enforceHardCap
                              ? 'border-red-200 bg-red-50 text-red-800'
                              : 'border-amber-200 bg-amber-50 text-amber-900'
                          }`,
                        )}
                      >
                        {cap.enforceHardCap ? 'Hard stop' : 'Overage'}
                      </span>
                    </span>
                    <span className="font-mono text-[var(--tsui-text-muted,#52525b)]">
                      {cap.usedDecimal} / {lim ?? '∞'} {cap.unit}
                    </span>
                  </div>
                  <UtilizationBar
                    actualPercent={pct}
                    projectedPercent={mp?.projectedPercent ?? undefined}
                    insufficientProjectionData={mp?.insufficientData ?? false}
                    showProjection={showProjection}
                    capMode={cap.enforceHardCap ? 'hard_stop' : 'overage'}
                    unlimited={limNum === null || limNum <= 0}
                    size="sm"
                    label={cap.meterDisplayName}
                    unstyled={props.unstyled}
                  />
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function OrgOverviewDashboardConnected(props: OrgOverviewDashboardProps) {
  const balance = useOrgCreditBalance(props.orgId);
  const entitlements = useOrgEntitlements(props.orgId);
  const { rootProps, slotProps } = useWidgetStyling('org-overview-dashboard', props);

  if (balance.isPending || entitlements.isPending) {
    return (
      <div {...rootProps('rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500')}>
        <span {...slotProps('loading')}>Loading…</span>
      </div>
    );
  }

  return (
    <OrgOverviewDashboardView
      {...props}
      balData={balance.data}
      entData={entitlements.data}
    />
  );
}

export function OrgOverviewDashboard(props: OrgOverviewDashboardProps) {
  if (props.balance !== undefined || props.entitlements !== undefined) {
    return (
      <OrgOverviewDashboardView
        {...props}
        balData={props.balance}
        entData={props.entitlements}
      />
    );
  }
  return <OrgOverviewDashboardConnected {...props} />;
}
