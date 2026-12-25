import { useMemo } from 'react';
import { useOrgMeterUsageSummary } from '../../hooks/org/useOrgMeterUsage';
import { periodBoundsUtc } from '../../period/periodBoundsUtc';
import { Card, CardTitle } from '../shared/ui/Card';
import { STRINGS } from '../../strings';

export interface OrgMetersUsageCardProps {
  orgId: string;
  from?: string;
  to?: string;
  className?: string;
}

export function OrgMetersUsageCard({ orgId, from, to, className }: OrgMetersUsageCardProps) {
  const defaultRange = useMemo(() => {
    const { start, end } = periodBoundsUtc('month', new Date());
    return { from: start.toISOString(), to: end.toISOString() };
  }, []);
  const range = {
    from: from ?? defaultRange.from,
    to: to ?? defaultRange.to,
  };
  const query = useOrgMeterUsageSummary(orgId, range);

  if (query.isPending) {
    return (
      <Card className={className}>
        <CardTitle>{STRINGS.entitlements.usageSummaryTitle}</CardTitle>
        <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>
      </Card>
    );
  }

  if (query.isError) {
    return (
      <Card className={className}>
        <CardTitle>{STRINGS.entitlements.usageSummaryTitle}</CardTitle>
        <p role="alert" className="text-sm text-red-700">
          {STRINGS.state.networkError}
        </p>
      </Card>
    );
  }

  const summary = query.data;
  if (!summary) return null;

  return (
    <Card className={className}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <CardTitle>{STRINGS.entitlements.usageSummaryTitle}</CardTitle>
        <span className="text-sm font-semibold text-zinc-900">{summary.totalUsd}</span>
      </div>
      {summary.lines.length === 0 ? (
        <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
      ) : (
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase text-zinc-500">
            <tr>
              <th scope="col">{STRINGS.fields.name}</th>
              <th scope="col">{STRINGS.meters.kind}</th>
              <th scope="col" className="text-right">
                {STRINGS.meters.quantity}
              </th>
              <th scope="col" className="text-right">
                {STRINGS.fields.cost}
              </th>
            </tr>
          </thead>
          <tbody>
            {summary.lines.map((line) => (
              <tr key={`${line.kind}:${line.sku}`} className="border-t border-zinc-200">
                <td className="py-1.5 font-medium">{line.name}</td>
                <td className="text-xs text-zinc-600">{line.kind}</td>
                <td className="text-right">
                  {line.quantityDecimal} {line.unit}
                </td>
                <td className="text-right font-medium">{line.totalUsd}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
}
