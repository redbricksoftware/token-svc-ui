import { useMemo, useState } from 'react';
import { useOrgUsage } from '../../hooks/org/useOrgUsage';
import { useDownloadUsageCsv } from '../../hooks/org/useDownloadUsageCsv';
import { periodBoundsUtc } from '../../period/periodBoundsUtc';
import { formatCost } from '../../money/formatCost';
import { parseTokenSvcError } from '../../errors/parseTokenSvcError';
import { STRINGS } from '../../strings';
import { LoadMore } from '../shared/LoadMore';
import { Button } from '../shared/ui/Button';
import { Card, CardTitle } from '../shared/ui/Card';

export interface OrgUsageHistoryProps {
  orgId: string;
  pageSize?: number;
  allowExport?: boolean;
  from?: string;
  to?: string;
  className?: string;
}

export function OrgUsageHistory({ orgId, pageSize = 50, allowExport, from: fromProp, to: toProp, className }: OrgUsageHistoryProps) {
  const defaultBounds = useMemo(() => periodBoundsUtc('month', new Date()), []);
  const from = fromProp ?? defaultBounds.start.toISOString();
  const to = toProp ?? defaultBounds.end.toISOString();
  const usage = useOrgUsage({ orgId, from, to, pageSize });
  const download = useDownloadUsageCsv(orgId);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  async function handleDownload() {
    setDownloadError(null);
    try {
      await download.mutateAsync({ from, to });
    } catch (err) {
      // Response interceptor already routes scrubbed 5xx/network failures to config.onError.
      setDownloadError(parseTokenSvcError(err).message || STRINGS.state.networkError);
    }
  }

  if (usage.isPending) {
    return (
      <Card className={className}>
        <CardTitle>{STRINGS.usage.titleThisMonth}</CardTitle>
        <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>
      </Card>
    );
  }

  if (!usage.data) {
    return (
      <Card className={className}>
        <CardTitle>{STRINGS.usage.titleThisMonth}</CardTitle>
        <p className="text-sm text-red-700" role="alert">{STRINGS.state.networkError}</p>
      </Card>
    );
  }

  const rows = usage.data.pages.flatMap((p) => p.items);

  return (
    <Card className={className}>
      <CardTitle>{STRINGS.usage.titleThisMonth}</CardTitle>
      {rows.length === 0 && <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>}
      {rows.length > 0 && (
        <table className="w-full text-sm">
          <caption className="sr-only">{STRINGS.usage.titleThisMonth}</caption>
          <thead className="text-left text-xs uppercase text-zinc-500">
            <tr>
              <th scope="col" className="py-1">{STRINGS.fields.when}</th>
              <th scope="col">{STRINGS.fields.model}</th>
              <th scope="col">{STRINGS.fields.name}</th>
              <th scope="col" className="text-right">{STRINGS.fields.cost}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-zinc-200">
                <td className="py-1">
                  <time dateTime={r.occurredAt}>{new Date(r.occurredAt).toLocaleString()}</time>
                </td>
                <td>{r.llm} / {r.model}</td>
                <td>{r.name}</td>
                <td className="text-right">{formatCost({ cents: r.costCents, currency: r.currency })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <LoadMore query={usage} />
      {allowExport && (
        <div className="mt-3">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={download.isPending}
            onClick={() => void handleDownload()}
          >
            {download.isPending ? STRINGS.state.loading : `${STRINGS.cta.download} ${STRINGS.fields.csv}`}
          </Button>
        </div>
      )}
      {downloadError && (
        <p role="alert" className="mt-2 text-sm text-red-700">{downloadError}</p>
      )}
    </Card>
  );
}
