import { TokenSvcConfig } from './config';
export type TokenSvcApiStyle = 'direct' | 'bff';
export interface TokenSvcRoutes {
    adminOrgs: () => string;
    adminOrg: (id: string) => string;
    adminOrgApiKeys: (orgId: string) => string;
    adminOrgApiKey: (orgId: string, keyId: string) => string;
    adminOrgWebhooks: (orgId: string) => string;
    adminOrgUsage: (orgId: string) => string;
    adminOrgTriggerBillingExport: (orgId: string) => string;
    adminOrgExportCsv: (orgId: string, exportId: string) => string;
    adminBillingExports: () => string;
    adminCatalogLlms: () => string;
    adminCatalogListLlms: () => string;
    adminCatalogModels: () => string;
    adminCatalogListModels: () => string;
    adminModelPrices: (modelId: string) => string;
    adminSystemAdminKeys: () => string;
    /** Return `null` when the target backend does not expose a BFF environment endpoint. */
    adminSystemEnv: () => string | null;
    orgUsage: (orgId: string) => string;
    orgUsageCsv: (orgId: string) => string;
    orgCreditBalance: (orgId: string) => string;
    orgCreditEstimate: (orgId: string) => string;
    publicCatalogLlms: () => string;
    publicCatalogModels: () => string;
}
/**
 * Default route map targeting `@redbricksoftware/token-svc` directly (`/v1/*`).
 * Best for server-rendered admin tools, local development, or private internal
 * networks where the caller has direct access to `token-svc`.
 */
export declare const DIRECT_ROUTES: TokenSvcRoutes;
/**
 * BFF proxy route map (`/admin/token-svc/*`, `/organizations/:orgId/token-svc/*`,
 * `/token-svc/catalog/*`) for host backends that proxy `token-svc` behind their
 * own user authentication layer so `tok_admin_*` keys never reach the browser.
 */
export declare const BFF_ROUTES: TokenSvcRoutes;
export declare function resolveTokenSvcRoutes(config: Pick<TokenSvcConfig, 'apiStyle' | 'routes'>): TokenSvcRoutes;
//# sourceMappingURL=routes.d.ts.map