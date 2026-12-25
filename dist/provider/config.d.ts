import { StringsOverride } from '../strings';
import { TokenSvcAppearance } from '../styling/types';
import { TokenSvcApiStyle, TokenSvcRoutes } from './routes';
export type { TokenSvcAppearance };
export type TokenSvcAuthMode = {
    mode: 'cookie';
} | {
    mode: 'header';
    getHeaders: () => Record<string, string> | Promise<Record<string, string>>;
};
export interface TokenSvcConfig {
    baseUrl: string;
    /**
     * Authentication mode used by this client.
     *
     * - `'cookie'` — browser sends session cookies automatically (HttpOnly, SameSite=strict).
     * - `'header'` — custom headers (e.g. `Authorization: Bearer ...` or `X-Admin-Key: ...`)
     *   are injected by axios on each request.
     */
    auth: TokenSvcAuthMode;
    /**
     * Built-in URL path preset.
     *
     * - `'direct'` (default) — calls `@redbricksoftware/token-svc` `/v1/*` routes directly.
     * - `'bff'` — calls a host BFF proxy using `/admin/token-svc/*`,
     *   `/organizations/:orgId/token-svc/*`, and `/token-svc/catalog/*`.
     */
    apiStyle?: TokenSvcApiStyle;
    /** Optional per-endpoint path overrides merged on top of the selected `apiStyle` preset. */
    routes?: Partial<TokenSvcRoutes>;
    onError?: (err: unknown) => void;
    /** Axios request timeout in ms. Defaults to 15_000. CSV downloads have their own, longer one. */
    timeoutMs?: number;
    /**
     * Per-namespace overrides merged over the default English copy (`strings.ts`).
     * Lets the host localize or rebrand any string rendered by this library's
     * components.
     */
    strings?: StringsOverride;
    /**
     * Global Bring Your Own Styles (BYOS) appearance configuration: theme, CSS
     * custom properties (`--tsui-*`), per-slot class overrides, `unstyled` mode,
     * and default credit/USD display mode.
     */
    appearance?: TokenSvcAppearance;
}
//# sourceMappingURL=config.d.ts.map