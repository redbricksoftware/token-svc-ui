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
export declare function useDownloadExportCsv(orgId: string): import('@tanstack/react-query').UseMutationResult<void, unknown, DownloadExportCsvArgs, unknown>;
//# sourceMappingURL=useDownloadExportCsv.d.ts.map