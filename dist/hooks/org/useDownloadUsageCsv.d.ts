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
export declare function useDownloadUsageCsv(orgId: string): import('@tanstack/react-query').UseMutationResult<void, unknown, DownloadUsageCsvArgs, unknown>;
//# sourceMappingURL=useDownloadUsageCsv.d.ts.map