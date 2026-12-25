import { useOrgEntitlements } from '../../hooks/org/useOrgEntitlements';
import { Card, CardTitle } from '../shared/ui/Card';
import { formatEntitlementValue } from '../../types';
import { STRINGS } from '../../strings';

export interface OrgEntitlementsCardProps {
  orgId: string;
  className?: string;
}

export function OrgEntitlementsCard({ orgId, className }: OrgEntitlementsCardProps) {
  const query = useOrgEntitlements(orgId);

  if (query.isPending) {
    return (
      <Card className={className}>
        <CardTitle>{STRINGS.entitlements.title}</CardTitle>
        <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>
      </Card>
    );
  }

  if (query.isError) {
    return (
      <Card className={className}>
        <CardTitle>{STRINGS.entitlements.title}</CardTitle>
        <p role="alert" className="text-sm text-red-700">
          {STRINGS.state.networkError}
        </p>
      </Card>
    );
  }

  const snap = query.data;
  if (!snap) return null;

  const featureEntries = Object.entries(snap.entitlements ?? {});
  const caps = snap.meterCaps ?? [];

  return (
    <Card className={className}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <CardTitle>{STRINGS.entitlements.title}</CardTitle>
        <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-800">
          {snap.plan ? snap.plan.name : STRINGS.plans.noPlanAssigned}
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="mb-1.5 text-xs font-semibold uppercase text-zinc-500">
            {STRINGS.entitlements.featuresTitle}
          </h4>
          {featureEntries.length === 0 ? (
            <p className="text-xs text-zinc-500">{STRINGS.entitlements.noFeatures}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {featureEntries.map(([key, value]) => (
                <span
                  key={key}
                  className={`rounded-md border px-2 py-1 text-xs ${
                    value === true
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : value === false
                        ? 'border-zinc-200 bg-zinc-100 text-zinc-500'
                        : 'border-blue-200 bg-blue-50 text-blue-800'
                  }`}
                >
                  <span className="font-mono">{key}</span>: {formatEntitlementValue(value)}
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          <h4 className="mb-1.5 text-xs font-semibold uppercase text-zinc-500">
            {STRINGS.entitlements.meterCapsTitle}
          </h4>
          {caps.length === 0 ? (
            <p className="text-xs text-zinc-500">{STRINGS.entitlements.noCaps}</p>
          ) : (
            <div className="space-y-2.5">
              {caps.map((cap) => {
                const pct = Math.min(100, Math.max(0, cap.utilizationPercent ?? 0));
                const barColor = cap.hardCapExceeded
                  ? 'bg-red-600'
                  : cap.softCapExceeded || pct >= 80
                    ? 'bg-amber-500'
                    : 'bg-emerald-600';
                const limitLabel = cap.hardCapDecimal ?? cap.softCapDecimal ?? '∞';
                return (
                  <div key={cap.capId} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-800">
                        {cap.meterDisplayName}
                        {cap.dimensionKey && cap.dimensionValue ? ` (${cap.dimensionKey}=${cap.dimensionValue})` : ''}
                      </span>
                      <span className="text-zinc-600">
                        {cap.usedDecimal} / {limitLabel} {cap.unit}
                        {cap.utilizationPercent !== null ? ` (${cap.utilizationPercent}%)` : ''}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200">
                      <div className={`h-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {snap.credits && (
          <div className="border-t border-zinc-200 pt-2 text-xs text-zinc-600">
            {STRINGS.credits.remaining}: <strong className="text-zinc-900">{snap.credits.remainingCredits}</strong> /{' '}
            {snap.credits.effectiveLimitCredits}
          </div>
        )}
      </div>
    </Card>
  );
}
