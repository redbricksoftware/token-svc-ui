import type { AxiosInstance } from 'axios';
import axios from 'axios';
import type { TokenSvcConfig } from './config';
import { scrubError } from '../errors/scrubError';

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
export function createHttpClient(initialConfig: TokenSvcConfig): HttpClientHandle {
  let config = initialConfig;
  const client = axios.create({
    baseURL: initialConfig.baseUrl,
    withCredentials: initialConfig.auth.mode === 'cookie',
    timeout: initialConfig.timeoutMs ?? 15_000,
  });

  client.interceptors.request.use(async (req) => {
    // Derive withCredentials per-request from the LIVE config so a host that flips
    // auth.mode after mount (cookie<->header) tracks setConfig like header injection
    // does — the instance default is only the initial value (cf. defaults frozen at
    // axios.create time).
    req.withCredentials = config.auth.mode === 'cookie';
    if (config.auth.mode === 'header') {
      const headers = await config.auth.getHeaders();
      for (const [k, v] of Object.entries(headers)) {
        req.headers.set(k, v);
      }
    }
    return req;
  });

  client.interceptors.response.use(
    (res) => res,
    (err: unknown) => {
      // Narrow with axios.isAxiosError (realm-safe; axios is a peerDep so the host may
      // bundle its own copy and `instanceof` would fail) before reading .response,
      // mirroring parseTokenSvcError. A non-axios rejection yields an undefined status
      // and routes to onError — the safe branch.
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      // 401 intentionally bubbles unchanged: token-svc-ui does NOT own refresh —
      // the host web shell's axios client owns session refresh. We never retry here.
      // 403 is handled in components via NotAuthorized — bubble too.
      // 4xx domain errors handled by parseTokenSvcError at the call site.
      // 5xx / network calls onError so the host can toast.
      if (status === undefined || status >= 500) {
        // Scrub credential-bearing fields (injected auth header, request body)
        // before handing the error to the host sink, which may log/telemeter it.
        // The raw error is still rejected to the call site for parseTokenSvcError.
        config.onError?.(scrubError(err));
      }
      return Promise.reject(err);
    },
  );

  return {
    client,
    setConfig: (next) => {
      config = next;
    },
  };
}
