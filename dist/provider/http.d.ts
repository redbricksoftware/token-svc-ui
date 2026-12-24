import { AxiosInstance } from 'axios';
import { TokenSvcConfig } from './config';
/** A built axios client plus an updater to push the latest config into it. */
export interface HttpClientHandle {
    client: AxiosInstance;
    /** Replace the live config the client's interceptors read on each request. */
    setConfig: (config: TokenSvcConfig) => void;
}
/**
 * Build the axios client once and read mutable config from a closure variable on
 * every request/response. Callers push updates via `setConfig` (e.g. from an
 * effect) so a recreated `auth.getHeaders` or `onError` is honored without
 * rebuilding the client or capturing a stale snapshot.
 */
export declare function createHttpClient(initialConfig: TokenSvcConfig): HttpClientHandle;
//# sourceMappingURL=http.d.ts.map