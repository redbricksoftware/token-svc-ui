import { TokenSvcConfig } from './config';
export type TokenSvcApiStyle = 'direct' | 'bff';
export interface TokenSvcRoutes {
    adminOrgs: () => string;
    adminOrg: (id: string) => string;
    adminOrgTree: (orgId: string) => string;
    adminOrgDescendants: (orgId: string) => string;
    adminOrgReparent: (orgId: string) => string;
    adminOrgEncryptionKey: (orgId: string) => string;
    adminOrgEncryptionKeyRotate: (orgId: string) => string;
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
    adminDiscounts: () => string;
    adminDiscount: (id: string) => string;
    adminOrgDiscounts: (orgId: string) => string;
    adminOrgDiscount: (orgId: string, discountId: string) => string;
    adminOrgDiscountRevoke: (orgId: string, discountId: string) => string;
    adminOrgDiscountPreview: (orgId: string) => string;
    adminOrgDiscountApplications: (orgId: string) => string;
    orgDiscounts: (orgId: string) => string;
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