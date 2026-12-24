import React, { useState } from 'react';
import { useBillingExportRuns } from '../../../../../hooks/admin/useBillingExportRuns';
import { useTriggerBillingExport } from '../../../../../hooks/admin/useTriggerBillingExport';
import { useDownloadExportCsv } from '../../../../../hooks/admin/useDownloadExportCsv';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { Button } from '../../../../shared/ui/Button';
import { LoadMore } from '../../../../shared/LoadMore';
import { formatMoney } from '../../../../../money/formatMoney';
import { STRINGS } from '../../../../../strings';
import { parseTokenSvcError } from '../../../../../errors/parseTokenSvcError';
import { TokenBillingExportStatusENUM } from '../../../../../types';
import type { BillingExportRunRowDTO } from '../../../../../types';

export function BillingExportsSubTab({ orgId }: { orgId: string }) {
  const runs = useBillingExportRuns({ orgId });
  const trigger = useTriggerBillingExport(orgId);
  const [period, setPeriod] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleTrigger = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) {
      setSubmitError(`${STRINGS.fields.period}: ${STRINGS.placeholders.periodYYYYMM}`);
      return;
    }
    try {
      await trigger.mutateAsync({ period });
      setPeriod('');
    } catch (err) {
      setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  };

  return (
    <Card>
      <CardTitle>{STRINGS.nav.billingExports}</CardTitle>
      <form className="mb-4 flex flex-col gap-2" onSubmit={handleTrigger}>
        <div className="flex gap-2">
          <label className="sr-only" htmlFor="billing-export-period-input">
            {STRINGS.fields.period}
          </label>
          <input
            id="billing-export-period-input"
            aria-label={STRINGS.fields.period}
            className="h-9 w-32 rounded-md border border-zinc-300 px-3 text-sm"
            placeholder={STRINGS.placeholders.periodYYYYMM}
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          />
          <Button type="submit" disabled={trigger.isPending}>
            {trigger.isPending ? STRINGS.state.saving : STRINGS.cta.triggerExport}
          </Button>
        </div>
        {submitError && (
          <p role="alert" className="text-sm text-red-700">{submitError}</p>
        )}
      </form>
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
              <th>{STRINGS.fields.period}</th>
              <th>{STRINGS.fields.total}</th>
              <th>{STRINGS.fields.status}</th>
              <th>{STRINGS.fields.events}</th>
              <th>{STRINGS.fields.csv}</th>
            </tr>
          </thead>
          <tbody>
            {runs.data.pages.flatMap((p) => p.items).map((r) => (
              <BillingExportRunRow key={r.id} row={r} orgId={orgId} />
            ))}
          </tbody>
        </table>
      )}
      <LoadMore query={runs} />
    </Card>
  );
}

function BillingExportRunRow({ row, orgId }: { row: BillingExportRunRowDTO; orgId: string }) {
  // Each row owns its own mutation instance so one in-flight download does NOT
  // disable the buttons of other rows. Mirrors BillingExportRow in BillingExportsTab.
  // svc has no route to mint a signed CSV URL — the only producer endpoint
  // (admin-token-svc.controller.ts exportCsv) is the JWT-gated GET itself, and its
  // guard reads a Bearer header, not a cookie. A plain <a href> navigation can't
  // carry that header, so we fetch the bytes through the http client (which
  // injects the right credentials for either auth mode) and save them as a Blob.
  const download = useDownloadExportCsv(orgId);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  async function handleDownload() {
    setDownloadError(null);
    try {
      await download.mutateAsync({
        exportId: row.id,
        fallbackFilename: `billing-export-${orgId}-${row.periodStart.slice(0, 7)}.csv`,
      });
    } catch (err) {
      // The response interceptor already routes 5xx/network failures to
      // config.onError; surface the failure locally instead of double-firing it
      // (4xx are inline-only by design).
      setDownloadError(parseTokenSvcError(err).message || STRINGS.state.networkError);
    }
  }

  return (
    <>
      <tr className="border-t border-zinc-200">
        <td className="py-1">{row.periodStart.slice(0, 7)}</td>
        <td>{formatMoney({ cents: row.totalCostCents, currency: row.currency })}</td>
        <td>{row.status}</td>
        <td>{row.eventCount}</td>
        <td>
          <button
            type="button"
            className="text-blue-700 underline disabled:opacity-50"
            disabled={row.status === TokenBillingExportStatusENUM.PENDING || download.isPending}
            onClick={() => void handleDownload()}
          >
            {download.isPending ? STRINGS.state.loading : STRINGS.cta.download}
          </button>
        </td>
      </tr>
      {downloadError && (
        <tr>
          <td colSpan={5}>
            <p role="alert" className="text-sm text-red-700">{downloadError}</p>
          </td>
        </tr>
      )}
    </>
  );
}
