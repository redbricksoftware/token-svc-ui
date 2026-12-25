import { useOrgCreditBalance } from '../../hooks/org/useOrgCreditBalance';
import { Card, CardTitle } from '../shared/ui/Card';
import { STRINGS } from '../../strings';

export interface OrgCreditBalanceCardProps {
  orgId: string;
  className?: string;
}

export function OrgCreditBalanceCard({ orgId, className }: OrgCreditBalanceCardProps) {
  const balance = useOrgCreditBalance(orgId);

  if (balance.isPending) {
    return (
      <Card className={className}>
        <CardTitle>{STRINGS.credits.balanceTitle}</CardTitle>
        <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>
      </Card>
    );
  }

  if (balance.isError || !balance.data) {
    return (
      <Card className={className}>
        <CardTitle>{STRINGS.credits.balanceTitle}</CardTitle>
        <p className="text-sm text-red-700" role="alert">
          {STRINGS.state.networkError}
        </p>
      </Card>
    );
  }

  const d = balance.data;
  const statusText = !d.configured
    ? 'Unmetered (exempt)'
    : d.canProceed
      ? STRINGS.credits.canProceed
      : STRINGS.credits.blocked(d.boundWindow ?? null);
  const badgeClass = !d.configured
    ? 'bg-blue-100 text-blue-800'
    : d.canProceed
      ? 'bg-green-100 text-green-800'
      : 'bg-red-100 text-red-800';

  return (
    <Card className={className}>
      <div className="flex items-center justify-between gap-2">
        <CardTitle>{STRINGS.credits.balanceTitle}</CardTitle>
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${badgeClass}`}>
          {statusText}
          {d.configured && !d.canProceed && d.blockedBy ? ` (${d.blockedBy})` : ''}
        </span>
      </div>
      {(d.softCapExceeded || (d.warnings && d.warnings.length > 0)) && (
        <div
          role="status"
          className="mt-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900"
        >
          <p className="font-semibold">{STRINGS.targets.softCapWarningsTitle}</p>
          {d.warnings && d.warnings.length > 0 && (
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              {d.warnings.map((w, idx) => (
                <li key={`${w.kind}-${w.window ?? w.meterSlug ?? idx}`}>
                  <span className="font-medium">{w.kind}</span>
                  {w.meterSlug ? ` (${w.meterSlug})` : w.window ? ` (${w.window})` : ''}: {w.used} / {w.limit}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <dl className="mt-2 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs text-zinc-500">{STRINGS.credits.billingMode}</dt>
          <dd className="m-0 font-medium">{d.billingMode}</dd>
        </div>
        <div>
          <dt className="text-xs text-zinc-500">{STRINGS.credits.allotment}</dt>
          <dd className="m-0 font-medium">{d.allotmentCredits}</dd>
        </div>
        <div>
          <dt className="text-xs text-zinc-500">{STRINGS.credits.granted}</dt>
          <dd className="m-0 font-medium">{d.grantedCredits}</dd>
        </div>
        <div>
          <dt className="text-xs text-zinc-500">{STRINGS.credits.spent}</dt>
          <dd className="m-0 font-medium">{d.spentCredits}</dd>
        </div>
        <div>
          <dt className="text-xs text-zinc-500">{STRINGS.credits.remaining}</dt>
          <dd className="m-0 font-medium">{d.remainingCredits}</dd>
        </div>
        <div>
          <dt className="text-xs text-zinc-500">{STRINGS.credits.effectiveLimit}</dt>
          <dd className="m-0 font-medium">{d.effectiveLimitCredits}</dd>
        </div>
        {d.overageCapCredits !== null && (
          <div>
            <dt className="text-xs text-zinc-500">{STRINGS.credits.overageCap}</dt>
            <dd className="m-0 font-medium">{d.overageCapCredits}</dd>
          </div>
        )}
      </dl>
    </Card>
  );
}
