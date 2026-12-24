import type { TokenSvcConfig } from './config';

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

const enc = (value: string): string => encodeURIComponent(value);

/**
 * Default route map targeting `@redbricksoftware/token-svc` directly (`/v1/*`).
 * Best for server-rendered admin tools, local development, or private internal
 * networks where the caller has direct access to `token-svc`.
 */
export const DIRECT_ROUTES: TokenSvcRoutes = {
  adminOrgs: () => '/v1/admin/organizations',
  adminOrg: (id) => `/v1/admin/organizations/${enc(id)}`,
  adminOrgApiKeys: (orgId) => `/v1/admin/organizations/${enc(orgId)}/api-keys`,
  adminOrgApiKey: (orgId, keyId) => `/v1/admin/organizations/${enc(orgId)}/api-keys/${enc(keyId)}`,
  adminOrgWebhooks: (orgId) => `/v1/admin/organizations/${enc(orgId)}/webhooks`,
  adminOrgUsage: (orgId) => `/v1/admin/organizations/${enc(orgId)}/usage`,
  adminOrgTriggerBillingExport: (orgId) => `/v1/admin/organizations/${enc(orgId)}/billing-export/run`,
  adminOrgExportCsv: (orgId, exportId) => `/v1/admin/organizations/${enc(orgId)}/exports/${enc(exportId)}.csv`,
  adminBillingExports: () => '/v1/admin/billing-exports',
  adminCatalogLlms: () => '/v1/admin/catalog/llms',
  adminCatalogListLlms: () => '/v1/catalog/llms',
  adminCatalogModels: () => '/v1/admin/catalog/models',
  adminCatalogListModels: () => '/v1/catalog/models',
  adminModelPrices: (modelId) => `/v1/admin/catalog/models/${enc(modelId)}/prices`,
  adminSystemAdminKeys: () => '/v1/admin/api-keys',
  adminSystemEnv: () => null,
  orgUsage: (orgId) => `/v1/admin/organizations/${enc(orgId)}/usage`,
  orgUsageCsv: (orgId) => `/v1/admin/organizations/${enc(orgId)}/usage.csv`,
  orgCreditBalance: (orgId) => `/v1/organizations/${enc(orgId)}/credit/balance`,
  orgCreditEstimate: (orgId) => `/v1/organizations/${enc(orgId)}/credit/estimate`,
  publicCatalogLlms: () => '/v1/catalog/llms',
  publicCatalogModels: () => '/v1/catalog/models',
};

/**
 * BFF proxy route map (`/admin/token-svc/*`, `/organizations/:orgId/token-svc/*`,
 * `/token-svc/catalog/*`) for host backends that proxy `token-svc` behind their
 * own user authentication layer so `tok_admin_*` keys never reach the browser.
 */
export const BFF_ROUTES: TokenSvcRoutes = {
  adminOrgs: () => '/admin/token-svc/orgs',
  adminOrg: (id) => `/admin/token-svc/orgs/${enc(id)}`,
  adminOrgApiKeys: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/api-keys`,
  adminOrgApiKey: (orgId, keyId) => `/admin/token-svc/orgs/${enc(orgId)}/api-keys/${enc(keyId)}`,
  adminOrgWebhooks: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/webhooks`,
  adminOrgUsage: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/usage`,
  adminOrgTriggerBillingExport: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/billing-export/run`,
  adminOrgExportCsv: (orgId, exportId) => `/admin/token-svc/orgs/${enc(orgId)}/exports/${enc(exportId)}.csv`,
  adminBillingExports: () => '/admin/token-svc/billing-exports',
  adminCatalogLlms: () => '/admin/token-svc/catalog/llms',
  adminCatalogListLlms: () => '/admin/token-svc/catalog/llms',
  adminCatalogModels: () => '/admin/token-svc/catalog/models',
  adminCatalogListModels: () => '/admin/token-svc/catalog/models',
  adminModelPrices: (modelId) => `/admin/token-svc/catalog/models/${enc(modelId)}/prices`,
  adminSystemAdminKeys: () => '/admin/token-svc/system/admin-keys',
  adminSystemEnv: () => '/admin/token-svc/system/env',
  orgUsage: (orgId) => `/organizations/${enc(orgId)}/token-svc/usage`,
  orgUsageCsv: (orgId) => `/organizations/${enc(orgId)}/token-svc/usage.csv`,
  orgCreditBalance: (orgId) => `/organizations/${enc(orgId)}/token-svc/credit/balance`,
  orgCreditEstimate: (orgId) => `/organizations/${enc(orgId)}/token-svc/credit/estimate`,
  publicCatalogLlms: () => '/token-svc/catalog/llms',
  publicCatalogModels: () => '/token-svc/catalog/models',
};

export function resolveTokenSvcRoutes(config: Pick<TokenSvcConfig, 'apiStyle' | 'routes'>): TokenSvcRoutes {
  const base = config.apiStyle === 'bff' ? BFF_ROUTES : DIRECT_ROUTES;
  if (!config.routes) return base;
  return { ...base, ...config.routes };
}
