import { useMutation } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { CSV_TIMEOUT_MS } from '../../download/csvTimeout';
import { downloadBlob } from '../../download/downloadBlob';
import { parseContentDispositionFilename } from '../../download/parseContentDispositionFilename';

export interface DownloadUsageCsvArgs {
  /** ISO-8601 lower bound (inclusive) — required, mirrors the svc route (no unranged export). */
  from: string;
  /** ISO-8601 upper bound (exclusive) — required. */
  to: string;
}

/**
 * Fetch the org's raw-usage CSV through the svc proxy's cookie/header-agnostic
 * http client and trigger a browser file-save.
 *
 * Mirrors useDownloadExportCsv: svc's `usage.csv` route is gated by
 * AccessTokenGuard (Bearer header, not a cookie), and the deployed web host
 * runs this library in 'header' auth mode, so a plain `<a href>` navigation
 * can't carry the auth. We fetch the bytes via the http client (which injects
 * the right credentials for either auth mode) and save them as a Blob instead.
 */
export function useDownloadUsageCsv(orgId: string) {
  const { http, routes } = useTokenSvc();
  return useMutation<void, unknown, DownloadUsageCsvArgs>({
    mutationFn: async ({ from, to }) => {
      if (!orgId) throw new Error('useDownloadUsageCsv: orgId cannot be empty');
      const res = await http.get<Blob>(routes.orgUsageCsv(orgId), {
        params: { from, to },
        responseType: 'blob',
        timeout: CSV_TIMEOUT_MS,
      });
      // Matches the fallback filename svc itself sets when the upstream token-svc
      // response has no Content-Disposition (org-token-svc.controller.ts usageCsv).
      const filename = parseContentDispositionFilename(res.headers['content-disposition'] as string | undefined) ?? `usage-${orgId}-${from}-${to}.csv`;
      downloadBlob(res.data, filename);
    },
  });
}
