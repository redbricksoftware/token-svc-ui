import { useMutation } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { CSV_TIMEOUT_MS } from '../../download/csvTimeout';
import { downloadBlob } from '../../download/downloadBlob';
import { parseContentDispositionFilename } from '../../download/parseContentDispositionFilename';

export interface DownloadExportCsvArgs {
  exportId: string;
  /** Used when the response has no (or a cross-origin-hidden) Content-Disposition header. */
  fallbackFilename: string;
}

/**
 * Fetch a billing-export CSV through the svc proxy's cookie/header-agnostic
 * http client and trigger a browser file-save.
 *
 * svc has no route to mint a signed download URL (see admin-token-svc.
 * controller.ts) — the only producer endpoint is the JWT-gated GET itself
 * (AccessTokenGuard reads a Bearer header, not a cookie; the deployed web
 * host runs this library in 'header' auth mode). A plain `<a href>`
 * navigation can't carry that header, so we fetch the bytes ourselves
 * (the http client already injects the right credentials for either auth
 * mode) and save them via a Blob + object URL instead of navigating.
 */
export function useDownloadExportCsv(orgId: string) {
  const { http, routes } = useTokenSvc();
  return useMutation<void, unknown, DownloadExportCsvArgs>({
    mutationFn: async ({ exportId, fallbackFilename }) => {
      if (!orgId) throw new Error('useDownloadExportCsv: orgId cannot be empty');
      const res = await http.get<string>(
        routes.adminOrgExportCsv(orgId, exportId),
        { responseType: 'text', timeout: CSV_TIMEOUT_MS },
      );
      const filename = parseContentDispositionFilename(res.headers['content-disposition'] as string | undefined) ?? fallbackFilename;
      downloadBlob(new Blob([res.data], { type: 'text/csv' }), filename);
    },
  });
}
