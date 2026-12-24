import { useMemo } from 'react';
import { useAdminUsage } from '../../../../../hooks/admin/useAdminUsage';
import { periodBoundsUtc } from '../../../../../period/periodBoundsUtc';
import { formatCost } from '../../../../../money/formatCost';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { Button } from '../../../../shared/ui/Button';
import { STRINGS } from '../../../../../strings';

export function UsageSubTab({ orgId }: { orgId: string }) {
  const { start, end } = useMemo(() => periodBoundsUtc('month', new Date()), []);
  const usage = useAdminUsage({ orgId, from: start.toISOString(), to: end.toISOString() });
  const rows = usage.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <Card>
      <CardTitle>{STRINGS.usage.titleThisMonth}</CardTitle>
      {usage.isPending && (
        <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>
      )}
      {usage.isError && (
        <p className="text-sm text-red-700" role="alert">{STRINGS.state.networkError}</p>
      )}
      {!usage.isPending && !usage.isError && rows.length === 0 && (
        <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
      )}
      {rows.length > 0 && (
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase text-zinc-500">
            <tr>
              <th>{STRINGS.fields.when}</th>
              <th>{STRINGS.fields.model}</th>
              <th>{STRINGS.fields.name}</th>
              <th className="text-right">{STRINGS.fields.cost}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-zinc-200">
                <td className="py-1">{new Date(r.occurredAt).toLocaleString()}</td>
                <td>{r.llm}/{r.model}</td>
                <td>{r.name}</td>
                <td className="text-right">
                  {formatCost({ cents: r.costCents, currency: r.currency })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {usage.hasNextPage && (
        <Button className="mt-3" size="sm" variant="secondary" onClick={() => void usage.fetchNextPage()}>
          {STRINGS.cta.loadMore}
        </Button>
      )}
    </Card>
  );
}
