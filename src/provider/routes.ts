import type { TokenSvcConfig } from './config';

export type TokenSvcApiStyle = 'direct' | 'bff';

export interface TokenSvcRoutes {
  adminOrgs: () => string;
  adminOrg: (id: string) => string;
  adminOrgApiKeys: (orgId: string) => string;
  adminOrgApiKey: (orgId: string, keyId: string) => string;
  adminOrgWebhooks: (orgId: string) => string;
  adminOrgWebhookDeliveries: (orgId: string) => string;
  adminOrgWebhookDeliveryReplay: (orgId: string, deliveryId: string) => string;
  adminOrgWebhookTest: (orgId: string) => string;
  adminOrgUsage: (orgId: string) => string;
  adminOrgUsageRollups: (orgId: string) => string;
  adminOrgUsageBreakdown: (orgId: string) => string;
  adminOrgCreditPolicy: (orgId: string) => string;
  adminOrgCreditMetering: (orgId: string) => string;
  adminOrgCreditGrants: (orgId: string) => string;
  adminOrgCreditReserve: (orgId: string) => string;
  adminOrgCreditExtend: (orgId: string) => string;
  adminOrgCreditConsume: (orgId: string) => string;
  adminOrgCreditRelease: (orgId: string) => string;
  adminCreditPeg: () => string;
  adminCreditRateCards: () => string;
  adminCreditRateCard: (id: string) => string;
  adminCreditRateCardPublish: (id: string) => string;
  adminCreditRateCardRetire: (id: string) => string;
  adminCreditRateCardMarginReadout: (id: string) => string;
  adminCreditReconciliation: () => string;
  publicCreditRateCards: () => string;
  adminMeters: () => string;
  adminMeter: (id: string) => string;
  adminMeterRateCards: (meterId: string) => string;
  adminMeterRateCardPublish: (id: string) => string;
  adminMeterRateCardRetire: (id: string) => string;
  adminMeterRateCardSimulate: (id: string) => string;
  adminMeterEvents: () => string;
  adminOrgMeterEvents: (orgId: string) => string;
  adminOrgVoidMeterEvent: (orgId: string, eventId: string) => string;
  adminOrgRatingSummary: (orgId: string) => string;
  adminOrgFeeSchedules: (orgId: string) => string;
  adminOrgFeeSchedule: (orgId: string, feeId: string) => string;
  adminOrgMeterCaps: (orgId: string) => string;
  adminOrgMeterCap: (orgId: string, capId: string) => string;
  adminOrgMeterBreakdown: (orgId: string) => string;
  adminCrossOrgRatingSummary: () => string;
  adminCrossOrgCostSummary: () => string;
  adminPlans: () => string;
  adminPlan: (id: string) => string;
  adminFeatures: () => string;
  adminFeature: (id: string) => string;
  adminOrgPlan: (orgId: string) => string;
  adminOrgEntitlements: (orgId: string) => string;
  adminBillingTargets: () => string;
  adminBillingTarget: (id: string) => string;
  adminBillingTargetPreview: (id: string) => string;
  adminBillingTargetSubmit: (id: string) => string;
  adminBillingSubmissions: () => string;
  adminBillingSubmissionCsv: (id: string) => string;
  adminBillingSubmissionReplay: (id: string) => string;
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
  orgEntitlements: (orgId: string) => string;
  orgMeterUsageSummary: (orgId: string) => string;
  orgMeterUsageBreakdown: (orgId: string) => string;
  publicCatalogLlms: () => string;
  publicCatalogModels: () => string;
  aiStatus: () => string;
  adminAiSettings: () => string;
  adminAiChat: () => string;
  orgAiChat: () => string;
  adminAiProposalConfirm: (id: string) => string;
  adminAiProposalCancel: (id: string) => string;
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
  adminOrgWebhookDeliveries: (orgId) => `/v1/admin/organizations/${enc(orgId)}/webhooks/deliveries`,
  adminOrgWebhookDeliveryReplay: (orgId, deliveryId) => `/v1/admin/organizations/${enc(orgId)}/webhooks/deliveries/${enc(deliveryId)}/replay`,
  adminOrgWebhookTest: (orgId) => `/v1/admin/organizations/${enc(orgId)}/webhooks/test`,
  adminOrgUsage: (orgId) => `/v1/admin/organizations/${enc(orgId)}/usage`,
  adminOrgUsageRollups: (orgId) => `/v1/admin/usage/${enc(orgId)}/rollups`,
  adminOrgUsageBreakdown: (orgId) => `/v1/admin/usage/${enc(orgId)}/breakdown`,
  adminOrgCreditPolicy: (orgId) => `/v1/admin/organizations/${enc(orgId)}/credit/policy`,
  adminOrgCreditMetering: (orgId) => `/v1/admin/organizations/${enc(orgId)}/credit/metering`,
  adminOrgCreditGrants: (orgId) => `/v1/admin/organizations/${enc(orgId)}/credit/grants`,
  adminOrgCreditReserve: (orgId) => `/v1/admin/organizations/${enc(orgId)}/credit/reserve`,
  adminOrgCreditExtend: (orgId) => `/v1/admin/organizations/${enc(orgId)}/credit/extend`,
  adminOrgCreditConsume: (orgId) => `/v1/admin/organizations/${enc(orgId)}/credit/consume`,
  adminOrgCreditRelease: (orgId) => `/v1/admin/organizations/${enc(orgId)}/credit/release`,
  adminCreditPeg: () => '/v1/admin/credit/peg',
  adminCreditRateCards: () => '/v1/admin/credit/rate-cards',
  adminCreditRateCard: (id) => `/v1/admin/credit/rate-cards/${enc(id)}`,
  adminCreditRateCardPublish: (id) => `/v1/admin/credit/rate-cards/${enc(id)}/publish`,
  adminCreditRateCardRetire: (id) => `/v1/admin/credit/rate-cards/${enc(id)}/retire`,
  adminCreditRateCardMarginReadout: (id) => `/v1/admin/credit/rate-cards/${enc(id)}/margin-readout`,
  adminCreditReconciliation: () => '/v1/admin/credit/reconciliation',
  publicCreditRateCards: () => '/v1/credit/rate-cards',
  adminMeters: () => '/v1/admin/meters',
  adminMeter: (id) => `/v1/admin/meters/${enc(id)}`,
  adminMeterRateCards: (meterId) => `/v1/admin/meters/${enc(meterId)}/rate-cards`,
  adminMeterRateCardPublish: (id) => `/v1/admin/meters/rate-cards/${enc(id)}/publish`,
  adminMeterRateCardRetire: (id) => `/v1/admin/meters/rate-cards/${enc(id)}/retire`,
  adminMeterRateCardSimulate: (id) => `/v1/admin/meters/rate-cards/${enc(id)}/simulate`,
  adminMeterEvents: () => '/v1/admin/meter-events',
  adminOrgMeterEvents: (orgId) => `/v1/admin/organizations/${enc(orgId)}/meter-events`,
  adminOrgVoidMeterEvent: (orgId, eventId) => `/v1/admin/organizations/${enc(orgId)}/meter-events/${enc(eventId)}/void`,
  adminOrgRatingSummary: (orgId) => `/v1/admin/organizations/${enc(orgId)}/rating-summary`,
  adminOrgFeeSchedules: (orgId) => `/v1/admin/organizations/${enc(orgId)}/fee-schedules`,
  adminOrgFeeSchedule: (orgId, feeId) => `/v1/admin/organizations/${enc(orgId)}/fee-schedules/${enc(feeId)}`,
  adminOrgMeterCaps: (orgId) => `/v1/admin/organizations/${enc(orgId)}/meter-caps`,
  adminOrgMeterCap: (orgId, capId) => `/v1/admin/organizations/${enc(orgId)}/meter-caps/${enc(capId)}`,
  adminOrgMeterBreakdown: (orgId) => `/v1/admin/organizations/${enc(orgId)}/meter-usage/breakdown`,
  adminCrossOrgRatingSummary: () => '/v1/admin/rating/cross-org-summary',
  adminCrossOrgCostSummary: () => '/v1/admin/cost/cross-org-summary',
  adminPlans: () => '/v1/admin/plans',
  adminPlan: (id) => `/v1/admin/plans/${enc(id)}`,
  adminFeatures: () => '/v1/admin/features',
  adminFeature: (id) => `/v1/admin/features/${enc(id)}`,
  adminOrgPlan: (orgId) => `/v1/admin/organizations/${enc(orgId)}/plan`,
  adminOrgEntitlements: (orgId) => `/v1/admin/organizations/${enc(orgId)}/entitlements`,
  adminBillingTargets: () => '/v1/admin/billing-targets',
  adminBillingTarget: (id) => `/v1/admin/billing-targets/${enc(id)}`,
  adminBillingTargetPreview: (id) => `/v1/admin/billing-targets/${enc(id)}/preview`,
  adminBillingTargetSubmit: (id) => `/v1/admin/billing-targets/${enc(id)}/submit`,
  adminBillingSubmissions: () => '/v1/admin/billing-submissions',
  adminBillingSubmissionCsv: (id) => `/v1/admin/billing-submissions/${enc(id)}/csv`,
  adminBillingSubmissionReplay: (id) => `/v1/admin/billing-submissions/${enc(id)}/replay`,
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
  orgEntitlements: () => '/v1/entitlements',
  orgMeterUsageSummary: () => '/v1/meter-usage/summary',
  orgMeterUsageBreakdown: () => '/v1/meter-usage/breakdown',
  publicCatalogLlms: () => '/v1/catalog/llms',
  publicCatalogModels: () => '/v1/catalog/models',
  aiStatus: () => '/v1/ai/status',
  adminAiSettings: () => '/v1/admin/ai/settings',
  adminAiChat: () => '/v1/admin/ai/chat',
  orgAiChat: () => '/v1/ai/chat',
  adminAiProposalConfirm: (id) => `/v1/admin/ai/proposals/${enc(id)}/confirm`,
  adminAiProposalCancel: (id) => `/v1/admin/ai/proposals/${enc(id)}`,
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
  adminOrgWebhookDeliveries: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/webhooks/deliveries`,
  adminOrgWebhookDeliveryReplay: (orgId, deliveryId) => `/admin/token-svc/orgs/${enc(orgId)}/webhooks/deliveries/${enc(deliveryId)}/replay`,
  adminOrgWebhookTest: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/webhooks/test`,
  adminOrgUsage: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/usage`,
  adminOrgUsageRollups: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/usage/rollups`,
  adminOrgUsageBreakdown: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/usage/breakdown`,
  adminOrgCreditPolicy: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/credit/policy`,
  adminOrgCreditMetering: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/credit/metering`,
  adminOrgCreditGrants: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/credit/grants`,
  adminOrgCreditReserve: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/credit/reserve`,
  adminOrgCreditExtend: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/credit/extend`,
  adminOrgCreditConsume: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/credit/consume`,
  adminOrgCreditRelease: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/credit/release`,
  adminCreditPeg: () => '/admin/token-svc/credit/peg',
  adminCreditRateCards: () => '/admin/token-svc/credit/rate-cards',
  adminCreditRateCard: (id) => `/admin/token-svc/credit/rate-cards/${enc(id)}`,
  adminCreditRateCardPublish: (id) => `/admin/token-svc/credit/rate-cards/${enc(id)}/publish`,
  adminCreditRateCardRetire: (id) => `/admin/token-svc/credit/rate-cards/${enc(id)}/retire`,
  adminCreditRateCardMarginReadout: (id) => `/admin/token-svc/credit/rate-cards/${enc(id)}/margin-readout`,
  adminCreditReconciliation: () => '/admin/token-svc/credit/reconciliation',
  publicCreditRateCards: () => '/token-svc/credit/rate-cards',
  adminMeters: () => '/admin/token-svc/meters',
  adminMeter: (id) => `/admin/token-svc/meters/${enc(id)}`,
  adminMeterRateCards: (meterId) => `/admin/token-svc/meters/${enc(meterId)}/rate-cards`,
  adminMeterRateCardPublish: (id) => `/admin/token-svc/meters/rate-cards/${enc(id)}/publish`,
  adminMeterRateCardRetire: (id) => `/admin/token-svc/meters/rate-cards/${enc(id)}/retire`,
  adminMeterRateCardSimulate: (id) => `/admin/token-svc/meters/rate-cards/${enc(id)}/simulate`,
  adminMeterEvents: () => '/admin/token-svc/meter-events',
  adminOrgMeterEvents: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/meter-events`,
  adminOrgVoidMeterEvent: (orgId, eventId) => `/admin/token-svc/orgs/${enc(orgId)}/meter-events/${enc(eventId)}/void`,
  adminOrgRatingSummary: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/rating-summary`,
  adminOrgFeeSchedules: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/fee-schedules`,
  adminOrgFeeSchedule: (orgId, feeId) => `/admin/token-svc/orgs/${enc(orgId)}/fee-schedules/${enc(feeId)}`,
  adminOrgMeterCaps: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/meter-caps`,
  adminOrgMeterCap: (orgId, capId) => `/admin/token-svc/orgs/${enc(orgId)}/meter-caps/${enc(capId)}`,
  adminOrgMeterBreakdown: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/meter-usage/breakdown`,
  adminCrossOrgRatingSummary: () => '/admin/token-svc/rating/cross-org-summary',
  adminCrossOrgCostSummary: () => '/admin/token-svc/cost/cross-org-summary',
  adminPlans: () => '/admin/token-svc/plans',
  adminPlan: (id) => `/admin/token-svc/plans/${enc(id)}`,
  adminFeatures: () => '/admin/token-svc/features',
  adminFeature: (id) => `/admin/token-svc/features/${enc(id)}`,
  adminOrgPlan: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/plan`,
  adminOrgEntitlements: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/entitlements`,
  adminBillingTargets: () => '/admin/token-svc/billing-targets',
  adminBillingTarget: (id) => `/admin/token-svc/billing-targets/${enc(id)}`,
  adminBillingTargetPreview: (id) => `/admin/token-svc/billing-targets/${enc(id)}/preview`,
  adminBillingTargetSubmit: (id) => `/admin/token-svc/billing-targets/${enc(id)}/submit`,
  adminBillingSubmissions: () => '/admin/token-svc/billing-submissions',
  adminBillingSubmissionCsv: (id) => `/admin/token-svc/billing-submissions/${enc(id)}/csv`,
  adminBillingSubmissionReplay: (id) => `/admin/token-svc/billing-submissions/${enc(id)}/replay`,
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
  orgEntitlements: (orgId) => `/organizations/${enc(orgId)}/token-svc/entitlements`,
  orgMeterUsageSummary: (orgId) => `/organizations/${enc(orgId)}/token-svc/meter-usage/summary`,
  orgMeterUsageBreakdown: (orgId) => `/organizations/${enc(orgId)}/token-svc/meter-usage/breakdown`,
  publicCatalogLlms: () => '/token-svc/catalog/llms',
  publicCatalogModels: () => '/token-svc/catalog/models',
  aiStatus: () => '/token-svc/ai/status',
  adminAiSettings: () => '/admin/token-svc/ai/settings',
  adminAiChat: () => '/admin/token-svc/ai/chat',
  orgAiChat: () => '/token-svc/ai/chat',
  adminAiProposalConfirm: (id) => `/admin/token-svc/ai/proposals/${enc(id)}/confirm`,
  adminAiProposalCancel: (id) => `/admin/token-svc/ai/proposals/${enc(id)}`,
};

export function resolveTokenSvcRoutes(config: Pick<TokenSvcConfig, 'apiStyle' | 'routes'>): TokenSvcRoutes {
  const base = config.apiStyle === 'bff' ? BFF_ROUTES : DIRECT_ROUTES;
  if (!config.routes) return base;
  return { ...base, ...config.routes };
}
