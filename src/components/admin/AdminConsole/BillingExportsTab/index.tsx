import { useState } from 'react';
import { useBillingExportRuns } from '../../../../hooks/admin/useBillingExportRuns';
import { useDownloadExportCsv } from '../../../../hooks/admin/useDownloadExportCsv';
import { Card, CardTitle } from '../../../shared/ui/Card';
import { Button } from '../../../shared/ui/Button';
import { LoadMore } from '../../../shared/LoadMore';
import { formatMoney } from '../../../../money/formatMoney';
import { STRINGS } from '../../../../strings';
import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';
import { TokenBillingExportStatusENUM } from '../../../../types';
import type { BillingExportRunRowDTO } from '../../../../types';

/**
 * Status label map — routes status values through STRINGS so they are
 * translatable and avoid raw enum values in the UI.
 */
const STATUS_LABELS: Record<TokenBillingExportStatusENUM, string> = {
  [TokenBillingExportStatusENUM.PENDING]: STRINGS.billing.statusPending,
  [TokenBillingExportStatusENUM.DELIVERED]: STRINGS.billing.statusDelivered,
  [TokenBillingExportStatusENUM.FAILED]: STRINGS.billing.statusFailed,
};

/**
 * All-orgs billing exports view.
 *
 * Rerun/trigger is out of scope for this view — no per-row org period input
 * is present and triggering a rerun silently for an unknown period risks a
 * double-bill. Download-only is intentional.
 * See: STRINGS.billing.downloadNote
 */
export function BillingExportsTab() {
  const [orgId, setOrgId] = useState<string>('');
  const runs = useBillingExportRuns({ orgId: orgId || undefined });

  return (
    <Card>
      <CardTitle>{STRINGS.billing.tableTitle}</CardTitle>
      <div className="mb-3 flex gap-2">
        <input
          aria-label={STRINGS.fields.orgIdFilter}
          className="h-9 flex-1 rounded-md border border-zinc-300 px-3 text-sm"
          placeholder={STRINGS.placeholders.orgIdFilter}
          value={orgId}
          onChange={(e) => setOrgId(e.target.value)}
        />
      </div>

      {/* PATTERN-QSTATE */}
      {runs.isPending && (
        <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>
      )}
      {runs.isError && !runs.data && (
        <p className="text-sm text-red-700" role="alert">{STRINGS.state.networkError}</p>
      )}
      {runs.data && runs.data.pages.flatMap((p) => p.items).length === 0 && (
        <p className="text-sm text-zinc-500">{runs.hasNextPage ? STRINGS.state.noneSoFar : STRINGS.state.empty}</p>
      )}
      {runs.data && runs.data.pages.flatMap((p) => p.items).length > 0 && (
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase text-zinc-500">
            <tr>
              <th>{STRINGS.fields.org}</th>
              <th>{STRINGS.fields.period}</th>
              <th>{STRINGS.fields.total}</th>
              <th>{STRINGS.fields.status}</th>
              <th>{STRINGS.fields.attempts}</th>
              <th>{STRINGS.fields.csv}</th>
            </tr>
          </thead>
          <tbody>
            {runs.data.pages.flatMap((p) => p.items).map((r) => (
              <BillingExportRow key={r.id} row={r} />
            ))}
          </tbody>
        </table>
      )}
      <LoadMore query={runs} />
    </Card>
  );
}

interface RowProps {
  row: BillingExportRunRowDTO;
}

function BillingExportRow({ row }: RowProps) {
  // svc has no route to mint a signed CSV URL — the only producer endpoint
  // (admin-token-svc.controller.ts exportCsv) is the JWT-gated GET itself, and
  // its guard reads a Bearer header, not a cookie. A plain <a href> navigation
  // can't carry that header, so we fetch the bytes through the http client
  // (which injects the right credentials for either auth mode) and save them
  // as a Blob instead.
  const download = useDownloadExportCsv(row.orgId);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  async function handleDownload() {
    setDownloadError(null);
    try {
      await download.mutateAsync({
        exportId: row.id,
        fallbackFilename: `billing-export-${row.orgId}-${row.periodStart.slice(0, 7)}.csv`,
      });
    } catch (err) {
      // The response interceptor already routes 5xx/network failures to
      // config.onError; calling it here too would double-fire. Surface the
      // failure locally instead (4xx are inline-only by design).
      setDownloadError(parseTokenSvcError(err).message || STRINGS.state.networkError);
    }
  }

  const isInFlight = row.status === TokenBillingExportStatusENUM.PENDING;

  return (
    <>
      <tr className="border-t border-zinc-200">
        <td className="py-1">
          <span title={row.orgId}>{row.orgId.slice(0, 8)}…</span>
        </td>
        <td>{row.periodStart.slice(0, 7)}</td>
        <td>{formatMoney({ cents: row.totalCostCents, currency: row.currency })}</td>
        <td>{STATUS_LABELS[row.status] ?? row.status}</td>
        <td>{row.attempts}</td>
        <td>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isInFlight || download.isPending}
            onClick={() => void handleDownload()}
          >
            {download.isPending ? STRINGS.state.loading : STRINGS.cta.download}
          </Button>
        </td>
      </tr>
      {downloadError && (
        <tr>
          <td colSpan={6}>
            <p role="alert" className="text-sm text-red-700">{downloadError}</p>
          </td>
        </tr>
      )}
    </>
  );
}
