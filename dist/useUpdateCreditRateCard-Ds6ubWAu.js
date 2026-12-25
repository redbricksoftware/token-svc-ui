import { createContext, useContext } from "react";
import axios from "axios";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
// src/provider/routes.ts
var enc = (value) => encodeURIComponent(value);
/**
* Default route map targeting `@redbricksoftware/token-svc` directly (`/v1/*`).
* Best for server-rendered admin tools, local development, or private internal
* networks where the caller has direct access to `token-svc`.
*/
var DIRECT_ROUTES = {
	adminOrgs: () => "/v1/admin/organizations",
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
	adminCreditPeg: () => "/v1/admin/credit/peg",
	adminCreditRateCards: () => "/v1/admin/credit/rate-cards",
	adminCreditRateCard: (id) => `/v1/admin/credit/rate-cards/${enc(id)}`,
	adminCreditRateCardPublish: (id) => `/v1/admin/credit/rate-cards/${enc(id)}/publish`,
	adminCreditRateCardRetire: (id) => `/v1/admin/credit/rate-cards/${enc(id)}/retire`,
	adminCreditRateCardMarginReadout: (id) => `/v1/admin/credit/rate-cards/${enc(id)}/margin-readout`,
	adminCreditReconciliation: () => "/v1/admin/credit/reconciliation",
	publicCreditRateCards: () => "/v1/credit/rate-cards",
	adminMeters: () => "/v1/admin/meters",
	adminMeter: (id) => `/v1/admin/meters/${enc(id)}`,
	adminMeterRateCards: (meterId) => `/v1/admin/meters/${enc(meterId)}/rate-cards`,
	adminMeterRateCardPublish: (id) => `/v1/admin/meters/rate-cards/${enc(id)}/publish`,
	adminMeterRateCardRetire: (id) => `/v1/admin/meters/rate-cards/${enc(id)}/retire`,
	adminMeterRateCardSimulate: (id) => `/v1/admin/meters/rate-cards/${enc(id)}/simulate`,
	adminMeterEvents: () => "/v1/admin/meter-events",
	adminOrgMeterEvents: (orgId) => `/v1/admin/organizations/${enc(orgId)}/meter-events`,
	adminOrgVoidMeterEvent: (orgId, eventId) => `/v1/admin/organizations/${enc(orgId)}/meter-events/${enc(eventId)}/void`,
	adminOrgRatingSummary: (orgId) => `/v1/admin/organizations/${enc(orgId)}/rating-summary`,
	adminOrgFeeSchedules: (orgId) => `/v1/admin/organizations/${enc(orgId)}/fee-schedules`,
	adminOrgFeeSchedule: (orgId, feeId) => `/v1/admin/organizations/${enc(orgId)}/fee-schedules/${enc(feeId)}`,
	adminOrgMeterCaps: (orgId) => `/v1/admin/organizations/${enc(orgId)}/meter-caps`,
	adminOrgMeterCap: (orgId, capId) => `/v1/admin/organizations/${enc(orgId)}/meter-caps/${enc(capId)}`,
	adminOrgMeterBreakdown: (orgId) => `/v1/admin/organizations/${enc(orgId)}/meter-usage/breakdown`,
	adminCrossOrgRatingSummary: () => "/v1/admin/rating/cross-org-summary",
	adminPlans: () => "/v1/admin/plans",
	adminPlan: (id) => `/v1/admin/plans/${enc(id)}`,
	adminOrgPlan: (orgId) => `/v1/admin/organizations/${enc(orgId)}/plan`,
	adminOrgEntitlements: (orgId) => `/v1/admin/organizations/${enc(orgId)}/entitlements`,
	adminBillingTargets: () => "/v1/admin/billing-targets",
	adminBillingTarget: (id) => `/v1/admin/billing-targets/${enc(id)}`,
	adminBillingTargetPreview: (id) => `/v1/admin/billing-targets/${enc(id)}/preview`,
	adminBillingTargetSubmit: (id) => `/v1/admin/billing-targets/${enc(id)}/submit`,
	adminBillingSubmissions: () => "/v1/admin/billing-submissions",
	adminBillingSubmissionCsv: (id) => `/v1/admin/billing-submissions/${enc(id)}/csv`,
	adminBillingSubmissionReplay: (id) => `/v1/admin/billing-submissions/${enc(id)}/replay`,
	adminOrgTriggerBillingExport: (orgId) => `/v1/admin/organizations/${enc(orgId)}/billing-export/run`,
	adminOrgExportCsv: (orgId, exportId) => `/v1/admin/organizations/${enc(orgId)}/exports/${enc(exportId)}.csv`,
	adminBillingExports: () => "/v1/admin/billing-exports",
	adminCatalogLlms: () => "/v1/admin/catalog/llms",
	adminCatalogListLlms: () => "/v1/catalog/llms",
	adminCatalogModels: () => "/v1/admin/catalog/models",
	adminCatalogListModels: () => "/v1/catalog/models",
	adminModelPrices: (modelId) => `/v1/admin/catalog/models/${enc(modelId)}/prices`,
	adminSystemAdminKeys: () => "/v1/admin/api-keys",
	adminSystemEnv: () => null,
	orgUsage: (orgId) => `/v1/admin/organizations/${enc(orgId)}/usage`,
	orgUsageCsv: (orgId) => `/v1/admin/organizations/${enc(orgId)}/usage.csv`,
	orgCreditBalance: (orgId) => `/v1/organizations/${enc(orgId)}/credit/balance`,
	orgCreditEstimate: (orgId) => `/v1/organizations/${enc(orgId)}/credit/estimate`,
	orgEntitlements: () => "/v1/entitlements",
	orgMeterUsageSummary: () => "/v1/meter-usage/summary",
	orgMeterUsageBreakdown: () => "/v1/meter-usage/breakdown",
	publicCatalogLlms: () => "/v1/catalog/llms",
	publicCatalogModels: () => "/v1/catalog/models",
	aiStatus: () => "/v1/ai/status",
	adminAiSettings: () => "/v1/admin/ai/settings",
	adminAiChat: () => "/v1/admin/ai/chat",
	orgAiChat: () => "/v1/ai/chat",
	adminAiProposalConfirm: (id) => `/v1/admin/ai/proposals/${enc(id)}/confirm`,
	adminAiProposalCancel: (id) => `/v1/admin/ai/proposals/${enc(id)}`
};
/**
* BFF proxy route map (`/admin/token-svc/*`, `/organizations/:orgId/token-svc/*`,
* `/token-svc/catalog/*`) for host backends that proxy `token-svc` behind their
* own user authentication layer so `tok_admin_*` keys never reach the browser.
*/
var BFF_ROUTES = {
	adminOrgs: () => "/admin/token-svc/orgs",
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
	adminCreditPeg: () => "/admin/token-svc/credit/peg",
	adminCreditRateCards: () => "/admin/token-svc/credit/rate-cards",
	adminCreditRateCard: (id) => `/admin/token-svc/credit/rate-cards/${enc(id)}`,
	adminCreditRateCardPublish: (id) => `/admin/token-svc/credit/rate-cards/${enc(id)}/publish`,
	adminCreditRateCardRetire: (id) => `/admin/token-svc/credit/rate-cards/${enc(id)}/retire`,
	adminCreditRateCardMarginReadout: (id) => `/admin/token-svc/credit/rate-cards/${enc(id)}/margin-readout`,
	adminCreditReconciliation: () => "/admin/token-svc/credit/reconciliation",
	publicCreditRateCards: () => "/token-svc/credit/rate-cards",
	adminMeters: () => "/admin/token-svc/meters",
	adminMeter: (id) => `/admin/token-svc/meters/${enc(id)}`,
	adminMeterRateCards: (meterId) => `/admin/token-svc/meters/${enc(meterId)}/rate-cards`,
	adminMeterRateCardPublish: (id) => `/admin/token-svc/meters/rate-cards/${enc(id)}/publish`,
	adminMeterRateCardRetire: (id) => `/admin/token-svc/meters/rate-cards/${enc(id)}/retire`,
	adminMeterRateCardSimulate: (id) => `/admin/token-svc/meters/rate-cards/${enc(id)}/simulate`,
	adminMeterEvents: () => "/admin/token-svc/meter-events",
	adminOrgMeterEvents: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/meter-events`,
	adminOrgVoidMeterEvent: (orgId, eventId) => `/admin/token-svc/orgs/${enc(orgId)}/meter-events/${enc(eventId)}/void`,
	adminOrgRatingSummary: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/rating-summary`,
	adminOrgFeeSchedules: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/fee-schedules`,
	adminOrgFeeSchedule: (orgId, feeId) => `/admin/token-svc/orgs/${enc(orgId)}/fee-schedules/${enc(feeId)}`,
	adminOrgMeterCaps: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/meter-caps`,
	adminOrgMeterCap: (orgId, capId) => `/admin/token-svc/orgs/${enc(orgId)}/meter-caps/${enc(capId)}`,
	adminOrgMeterBreakdown: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/meter-usage/breakdown`,
	adminCrossOrgRatingSummary: () => "/admin/token-svc/rating/cross-org-summary",
	adminPlans: () => "/admin/token-svc/plans",
	adminPlan: (id) => `/admin/token-svc/plans/${enc(id)}`,
	adminOrgPlan: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/plan`,
	adminOrgEntitlements: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/entitlements`,
	adminBillingTargets: () => "/admin/token-svc/billing-targets",
	adminBillingTarget: (id) => `/admin/token-svc/billing-targets/${enc(id)}`,
	adminBillingTargetPreview: (id) => `/admin/token-svc/billing-targets/${enc(id)}/preview`,
	adminBillingTargetSubmit: (id) => `/admin/token-svc/billing-targets/${enc(id)}/submit`,
	adminBillingSubmissions: () => "/admin/token-svc/billing-submissions",
	adminBillingSubmissionCsv: (id) => `/admin/token-svc/billing-submissions/${enc(id)}/csv`,
	adminBillingSubmissionReplay: (id) => `/admin/token-svc/billing-submissions/${enc(id)}/replay`,
	adminOrgTriggerBillingExport: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/billing-export/run`,
	adminOrgExportCsv: (orgId, exportId) => `/admin/token-svc/orgs/${enc(orgId)}/exports/${enc(exportId)}.csv`,
	adminBillingExports: () => "/admin/token-svc/billing-exports",
	adminCatalogLlms: () => "/admin/token-svc/catalog/llms",
	adminCatalogListLlms: () => "/admin/token-svc/catalog/llms",
	adminCatalogModels: () => "/admin/token-svc/catalog/models",
	adminCatalogListModels: () => "/admin/token-svc/catalog/models",
	adminModelPrices: (modelId) => `/admin/token-svc/catalog/models/${enc(modelId)}/prices`,
	adminSystemAdminKeys: () => "/admin/token-svc/system/admin-keys",
	adminSystemEnv: () => "/admin/token-svc/system/env",
	orgUsage: (orgId) => `/organizations/${enc(orgId)}/token-svc/usage`,
	orgUsageCsv: (orgId) => `/organizations/${enc(orgId)}/token-svc/usage.csv`,
	orgCreditBalance: (orgId) => `/organizations/${enc(orgId)}/token-svc/credit/balance`,
	orgCreditEstimate: (orgId) => `/organizations/${enc(orgId)}/token-svc/credit/estimate`,
	orgEntitlements: (orgId) => `/organizations/${enc(orgId)}/token-svc/entitlements`,
	orgMeterUsageSummary: (orgId) => `/organizations/${enc(orgId)}/token-svc/meter-usage/summary`,
	orgMeterUsageBreakdown: (orgId) => `/organizations/${enc(orgId)}/token-svc/meter-usage/breakdown`,
	publicCatalogLlms: () => "/token-svc/catalog/llms",
	publicCatalogModels: () => "/token-svc/catalog/models",
	aiStatus: () => "/token-svc/ai/status",
	adminAiSettings: () => "/admin/token-svc/ai/settings",
	adminAiChat: () => "/admin/token-svc/ai/chat",
	orgAiChat: () => "/token-svc/ai/chat",
	adminAiProposalConfirm: (id) => `/admin/token-svc/ai/proposals/${enc(id)}/confirm`,
	adminAiProposalCancel: (id) => `/admin/token-svc/ai/proposals/${enc(id)}`
};
function resolveTokenSvcRoutes(config) {
	const base = config.apiStyle === "bff" ? BFF_ROUTES : DIRECT_ROUTES;
	if (!config.routes) return base;
	return {
		...base,
		...config.routes
	};
}
// src/provider/tokenSvcContext.ts
var TokenSvcContext = createContext(null);
function useTokenSvc() {
	const ctx = useContext(TokenSvcContext);
	if (!ctx) throw new Error("useTokenSvc must be used inside <TokenSvcProvider>");
	return ctx;
}
// src/errors/parseTokenSvcError.ts
function parseTokenSvcError(err) {
	if (axios.isAxiosError(err)) {
		const status = err.response?.status ?? null;
		const data = err.response?.data;
		if (data && typeof data === "object" && !Array.isArray(data)) {
			const d = data;
			let message;
			if (Array.isArray(d.message)) message = d.message.filter((m) => typeof m === "string").join(", ");
			else if (typeof d.message === "string") message = d.message;
			else message = err.message;
			return {
				status,
				code: typeof d.code === "string" ? d.code : "UNKNOWN",
				field: typeof d.field === "string" ? d.field : null,
				message
			};
		}
		return {
			status,
			code: "UNKNOWN",
			field: null,
			message: err.message
		};
	}
	if (err instanceof Error) return {
		status: null,
		code: "UNKNOWN",
		field: null,
		message: err.message
	};
	return {
		status: null,
		code: "UNKNOWN",
		field: null,
		message: "Unknown error"
	};
}
// src/hooks/cacheKeys.ts
var cacheKeys = {
	all: ["tokenSvc"],
	admin: {
		all: ["tokenSvc", "admin"],
		orgs: [
			"tokenSvc",
			"admin",
			"orgs"
		],
		org: (id) => [
			"tokenSvc",
			"admin",
			"orgs",
			id
		],
		apiKeys: (orgId) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"api-keys"
		],
		webhooks: (orgId) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"webhooks"
		],
		webhookDeliveries: (orgId) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"webhook-deliveries"
		],
		usage: (orgId, range) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"usage",
			range.from,
			range.to
		],
		usageRollups: (orgId, range) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"usage-rollups",
			range.from,
			range.to
		],
		usageBreakdown: (orgId, range) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"usage-breakdown",
			range.from,
			range.to,
			range.by
		],
		creditPolicy: (orgId) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"credit-policy"
		],
		creditGrants: (orgId) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"credit-grants"
		],
		creditPeg: [
			"tokenSvc",
			"admin",
			"credit",
			"peg"
		],
		creditRateCards: (status) => [
			"tokenSvc",
			"admin",
			"credit",
			"rate-cards",
			status ?? "all"
		],
		creditRateCardsPrefix: [
			"tokenSvc",
			"admin",
			"credit",
			"rate-cards"
		],
		creditRateCardMargin: (id) => [
			"tokenSvc",
			"admin",
			"credit",
			"rate-cards",
			id,
			"margin"
		],
		creditRateCardMarginsPrefix: [
			"tokenSvc",
			"admin",
			"credit",
			"rate-cards"
		],
		creditReconciliation: (args) => [
			"tokenSvc",
			"admin",
			"credit",
			"reconciliation",
			args.orgId ?? "all",
			args.from,
			args.to,
			args.groupBy
		],
		meters: [
			"tokenSvc",
			"admin",
			"meters"
		],
		meterRateCards: (meterId) => [
			"tokenSvc",
			"admin",
			"meters",
			meterId,
			"rate-cards"
		],
		orgMeterEvents: (orgId) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"meter-events"
		],
		orgRatingSummary: (orgId, range) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"rating-summary",
			range.from,
			range.to
		],
		orgFeeSchedules: (orgId) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"fee-schedules"
		],
		orgMeterCaps: (orgId) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"meter-caps"
		],
		orgMeterBreakdown: (orgId, args) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"meter-breakdown",
			args.meterSlug,
			args.from,
			args.to,
			args.granularity,
			args.groupBy ?? ""
		],
		crossOrgRatingSummary: (args) => [
			"tokenSvc",
			"admin",
			"rating",
			"cross-org-summary",
			args.from,
			args.to,
			String(args.onlyActive ?? true)
		],
		plans: [
			"tokenSvc",
			"admin",
			"plans"
		],
		orgPlan: (orgId) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"plan"
		],
		orgEntitlements: (orgId) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"entitlements"
		],
		billingTargets: [
			"tokenSvc",
			"admin",
			"billing-targets"
		],
		billingSubmissions: [
			"tokenSvc",
			"admin",
			"billing-submissions"
		],
		catalog: {
			llms: [
				"tokenSvc",
				"admin",
				"catalog",
				"llms"
			],
			models: (llm) => [
				"tokenSvc",
				"admin",
				"catalog",
				"models",
				llm ?? "all"
			],
			modelsPrefix: [
				"tokenSvc",
				"admin",
				"catalog",
				"models"
			],
			modelPrices: (modelId) => [
				"tokenSvc",
				"admin",
				"catalog",
				"models",
				modelId,
				"prices"
			]
		},
		system: {
			adminKeys: [
				"tokenSvc",
				"admin",
				"system",
				"admin-keys"
			],
			env: [
				"tokenSvc",
				"admin",
				"system",
				"env"
			]
		},
		billingExports: [
			"tokenSvc",
			"admin",
			"billing-exports"
		],
		aiSettings: [
			"tokenSvc",
			"admin",
			"ai",
			"settings"
		]
	},
	ai: { status: [
		"tokenSvc",
		"ai",
		"status"
	] },
	org: {
		all: ["tokenSvc", "org"],
		creditBalance: (orgId) => [
			"tokenSvc",
			"org",
			orgId,
			"credit-balance"
		],
		creditEstimate: (orgId, args) => [
			"tokenSvc",
			"org",
			orgId,
			"credit-estimate",
			args.llm,
			args.model,
			args.estimateHash
		],
		usage: (orgId, range) => [
			"tokenSvc",
			"org",
			orgId,
			"usage",
			range.from,
			range.to
		],
		entitlements: (orgId) => [
			"tokenSvc",
			"org",
			orgId,
			"entitlements"
		],
		meterUsageSummary: (orgId, range) => [
			"tokenSvc",
			"org",
			orgId,
			"meter-usage-summary",
			range.from,
			range.to
		],
		meterUsageBreakdown: (orgId, args) => [
			"tokenSvc",
			"org",
			orgId,
			"meter-usage-breakdown",
			args.meterSlug,
			args.from,
			args.to,
			args.granularity,
			args.groupBy ?? ""
		]
	},
	catalog: {
		publicLlms: [
			"tokenSvc",
			"catalog",
			"llms"
		],
		publicModels: (llm) => [
			"tokenSvc",
			"catalog",
			"models",
			llm ?? "all"
		],
		publicModelsPrefix: [
			"tokenSvc",
			"catalog",
			"models"
		]
	}
};
// src/hooks/org/useOrgCreditEstimate.ts
/**
* Prices a planned LLM call in CREDITS.
*
* Replaces `useOrgBudgetCheck`, which POSTed the retired cents `budget/check`.
* The arithmetic used to run here in the browser, off the public catalog's
* micro-cents-per-token figures; it now runs in svc, because credits are
* token-svc's unit and the peg is its pricing data. That also means this hook
* no longer needs the catalog at all.
*
* Balance/verdict is a SEPARATE concern now — see `useOrgCreditBalance`. The
* cents route answered both at once; nothing needs them coupled.
*/
function useOrgCreditEstimate(orgId, args) {
	const { http, routes } = useTokenSvc();
	const body = {
		llm: args.llm,
		model: args.model,
		estimate: {
			inputTokens: args.estimate.inputTokens.toString(),
			outputTokens: args.estimate.outputTokens.toString(),
			...args.estimate.cacheWriteTokens !== void 0 ? { cacheWriteTokens: args.estimate.cacheWriteTokens.toString() } : {},
			...args.estimate.cacheReadTokens !== void 0 ? { cacheReadTokens: args.estimate.cacheReadTokens.toString() } : {}
		}
	};
	return useQuery({
		enabled: args.enabled !== false && Boolean(orgId && args.llm && args.model),
		queryKey: cacheKeys.org.creditEstimate(orgId, {
			llm: args.llm,
			model: args.model,
			estimateHash: hashEstimate(args.estimate)
		}),
		staleTime: 3e5,
		queryFn: async () => (await http.post(routes.orgCreditEstimate(orgId), body)).data
	});
}
/** Token counts are the whole cache identity — a different shape is a different price. */
function hashEstimate(e) {
	return `${e.inputTokens}/${e.outputTokens}/${e.cacheWriteTokens ?? 0n}/${e.cacheReadTokens ?? 0n}`;
}
// src/hooks/org/useOrgCreditBalance.ts
/**
* The org's live credit verdict for the current billing
* period. Replaces `useOrgBalances`, which read the retired cents
* `GET .../token-svc/balances` (per-period remaining in USD).
*
* Unlike its predecessor this is NOT parameterised by a planned call: the
* verdict is a property of the org, not of the call being priced. Pricing lives
* in `useOrgCreditEstimate`.
*/
function useOrgCreditBalance(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(orgId),
		queryKey: cacheKeys.org.creditBalance(orgId ?? ""),
		queryFn: async () => (await http.get(routes.orgCreditBalance(orgId ?? ""))).data
	});
}
// src/hooks/catalog/usePublicCatalogLlms.ts
function usePublicCatalogLlms() {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.catalog.publicLlms,
		staleTime: 3e5,
		queryFn: async () => (await http.get(routes.publicCatalogLlms())).data
	});
}
// src/hooks/catalog/usePublicCatalogModels.ts
function usePublicCatalogModels(args = {}) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.catalog.publicModels(args.llm),
		staleTime: 3e5,
		queryFn: async () => (await http.get(routes.publicCatalogModels(), { params: args.llm ? { llm: args.llm } : void 0 })).data
	});
}
// src/hooks/org/useOrgUsage.ts
function useOrgUsage({ orgId, from, to, pageSize = 50 }) {
	const { http, routes } = useTokenSvc();
	return useInfiniteQuery({
		enabled: Boolean(orgId),
		queryKey: cacheKeys.org.usage(orgId, {
			from,
			to
		}),
		initialPageParam: null,
		queryFn: async ({ pageParam }) => {
			const params = {
				from,
				to,
				limit: pageSize
			};
			if (pageParam) params.cursor = String(pageParam);
			return (await http.get(routes.orgUsage(orgId), { params })).data;
		},
		getNextPageParam: (last) => last.nextCursor ?? void 0
	});
}
// src/download/csvTimeout.ts
/**
* A CSV is streamed, and axios counts until its last byte. svc ends a stream that stands still for
* 30 seconds or takes longer than 10 minutes, so this is only the net below that.
*/
var CSV_TIMEOUT_MS = 63e4;
// src/download/downloadBlob.ts
/**
* Trigger a browser file-save for `blob` via a temporary object URL and a
* hidden `<a download>` click, then clean up the URL.
*
* Unlike a plain `<a href>` navigation (which the browser sends with cookies
* but never an `Authorization` header), this works regardless of auth
* transport — the caller has already fetched the bytes through the
* authenticated http client before calling this.
*/
function downloadBlob(blob, filename) {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	URL.revokeObjectURL(url);
}
// src/download/parseContentDispositionFilename.ts
/**
* Extract a filename from a `Content-Disposition` response header, preferring
* the RFC 5987 `filename*=UTF-8''...` extended form over the plain
* `filename="..."` form. Returns null if the header is absent or unparsable —
* callers should fall back to a filename they construct themselves (the
* header may also be invisible cross-origin if the server doesn't set
* `Access-Control-Expose-Headers: Content-Disposition`).
*/
function parseContentDispositionFilename(header) {
	if (!header) return null;
	const extended = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(header);
	if (extended?.[1]) try {
		return decodeURIComponent(extended[1]);
	} catch {
		return null;
	}
	return /filename\s*=\s*"?([^";]+)"?/i.exec(header)?.[1] ?? null;
}
// src/hooks/org/useDownloadUsageCsv.ts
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
function useDownloadUsageCsv(orgId) {
	const { http, routes } = useTokenSvc();
	return useMutation({ mutationFn: async ({ from, to }) => {
		if (!orgId) throw new Error("useDownloadUsageCsv: orgId cannot be empty");
		const res = await http.get(routes.orgUsageCsv(orgId), {
			params: {
				from,
				to
			},
			responseType: "blob",
			timeout: CSV_TIMEOUT_MS
		});
		const filename = parseContentDispositionFilename(res.headers["content-disposition"]) ?? `usage-${orgId}-${from}-${to}.csv`;
		downloadBlob(res.data, filename);
	} });
}
// src/hooks/org/useOrgEntitlements.ts
function useOrgEntitlements(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.org.entitlements(orgId),
		queryFn: async () => (await http.get(routes.orgEntitlements(orgId))).data,
		enabled: Boolean(orgId)
	});
}
// src/hooks/org/useOrgMeterUsage.ts
function useOrgMeterUsageSummary(orgId, range) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.org.meterUsageSummary(orgId, range),
		queryFn: async () => (await http.get(routes.orgMeterUsageSummary(orgId), { params: {
			from: range.from,
			to: range.to
		} })).data,
		enabled: Boolean(orgId && range.from && range.to)
	});
}
function useOrgMeterUsageBreakdown(orgId, params, enabled = true) {
	const { http, routes } = useTokenSvc();
	const granularity = params.granularity ?? "day";
	return useQuery({
		queryKey: cacheKeys.org.meterUsageBreakdown(orgId, {
			meterSlug: params.meterSlug,
			from: params.from,
			to: params.to,
			granularity,
			groupBy: params.groupBy
		}),
		queryFn: async () => (await http.get(routes.orgMeterUsageBreakdown(orgId), { params: {
			meterSlug: params.meterSlug,
			from: params.from,
			to: params.to,
			granularity,
			...params.groupBy ? { groupBy: params.groupBy } : {}
		} })).data,
		enabled: enabled && Boolean(orgId && params.meterSlug && params.from && params.to)
	});
}
// src/hooks/admin/useTokenSvcOrgs.ts
function useTokenSvcOrgs(_args = {}) {
	const { http, routes } = useTokenSvc();
	return useInfiniteQuery({
		queryKey: cacheKeys.admin.orgs,
		staleTime: 3e4,
		initialPageParam: null,
		queryFn: async ({ pageParam }) => {
			return (await http.get(routes.adminOrgs(), { params: pageParam ? { cursor: pageParam } : void 0 })).data;
		},
		getNextPageParam: (last) => last.nextCursor ?? void 0
	});
}
// src/hooks/admin/useCreateOrg.ts
function useCreateOrg() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => {
			return (await http.post(routes.adminOrgs(), input)).data;
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgs });
		}
	});
}
// src/hooks/admin/useTokenSvcOrg.ts
function useTokenSvcOrg(id) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(id),
		queryKey: cacheKeys.admin.org(id ?? ""),
		queryFn: async () => {
			return (await http.get(routes.adminOrg(id ?? ""))).data;
		}
	});
}
// src/hooks/admin/useUpdateOrg.ts
function useUpdateOrg(id) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => {
			if (!id) throw new Error("useUpdateOrg: id cannot be empty");
			return (await http.patch(routes.adminOrg(id), input)).data;
		},
		onSuccess: (data) => {
			qc.setQueryData(cacheKeys.admin.org(id), data);
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgs });
		}
	});
}
// src/hooks/admin/usePlans.ts
function usePlans() {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.plans,
		queryFn: async () => (await http.get(routes.adminPlans())).data
	});
}
function useCreatePlan() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (body) => (await http.post(routes.adminPlans(), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.plans });
		}
	});
}
function useUpdatePlan() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ id, body }) => (await http.patch(routes.adminPlan(id), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.plans });
		}
	});
}
function useDeletePlan() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (id) => {
			await http.delete(routes.adminPlan(id));
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.plans });
		}
	});
}
function useOrgPlan(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.orgPlan(orgId),
		queryFn: async () => (await http.get(routes.adminOrgPlan(orgId))).data ?? null,
		enabled: Boolean(orgId)
	});
}
function useAssignOrgPlan(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (body) => (await http.put(routes.adminOrgPlan(orgId), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgPlan(orgId) });
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgEntitlements(orgId) });
			qc.invalidateQueries({ queryKey: cacheKeys.admin.creditPolicy(orgId) });
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgFeeSchedules(orgId) });
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgMeterCaps(orgId) });
		}
	});
}
function useUnassignOrgPlan(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async () => {
			await http.delete(routes.adminOrgPlan(orgId));
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgPlan(orgId) });
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgEntitlements(orgId) });
		}
	});
}
function useAdminOrgEntitlements(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.orgEntitlements(orgId),
		queryFn: async () => (await http.get(routes.adminOrgEntitlements(orgId))).data,
		enabled: Boolean(orgId)
	});
}
// src/hooks/admin/useOrgApiKeys.ts
function useOrgApiKeys(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(orgId),
		queryKey: cacheKeys.admin.apiKeys(orgId ?? ""),
		queryFn: async () => (await http.get(routes.adminOrgApiKeys(orgId ?? ""))).data
	});
}
// src/hooks/admin/useCreateOrgApiKey.ts
function useCreateOrgApiKey(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => {
			if (!orgId) throw new Error("useCreateOrgApiKey: orgId cannot be empty");
			return (await http.post(routes.adminOrgApiKeys(orgId), input)).data;
		},
		onSuccess: () => qc.invalidateQueries({ queryKey: cacheKeys.admin.apiKeys(orgId) })
	});
}
// src/hooks/admin/useRevokeOrgApiKey.ts
function useRevokeOrgApiKey(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ keyId }) => {
			if (!orgId) throw new Error("useRevokeOrgApiKey: orgId cannot be empty");
			await http.delete(routes.adminOrgApiKey(orgId, keyId));
		},
		onSuccess: () => qc.invalidateQueries({ queryKey: cacheKeys.admin.apiKeys(orgId) })
	});
}
// src/hooks/admin/useOrgWebhooks.ts
function useOrgWebhooks(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(orgId),
		queryKey: cacheKeys.admin.webhooks(orgId ?? ""),
		queryFn: async () => (await http.get(routes.adminOrgWebhooks(orgId ?? ""))).data
	});
}
// src/hooks/admin/useUpdateOrgWebhooks.ts
function useUpdateOrgWebhooks(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => {
			if (!orgId) throw new Error("useUpdateOrgWebhooks: orgId cannot be empty");
			return (await http.put(routes.adminOrgWebhooks(orgId), input)).data;
		},
		onSuccess: () => qc.invalidateQueries({ queryKey: cacheKeys.admin.webhooks(orgId) })
	});
}
// src/hooks/admin/useOrgWebhookDeliveries.ts
function useOrgWebhookDeliveriesInfinite(orgId, filters) {
	const { http, routes } = useTokenSvc();
	const limit = filters?.limit ?? 20;
	return useInfiniteQuery({
		enabled: Boolean(orgId),
		queryKey: [
			...cacheKeys.admin.webhookDeliveries(orgId ?? ""),
			filters?.eventType ?? "all",
			filters?.status ?? "all",
			limit
		],
		initialPageParam: void 0,
		queryFn: async ({ pageParam }) => (await http.get(routes.adminOrgWebhookDeliveries(orgId ?? ""), { params: {
			limit,
			...pageParam ? { cursor: pageParam } : {},
			...filters?.eventType ? { eventType: filters.eventType } : {},
			...filters?.status ? { status: filters.status } : {}
		} })).data,
		getNextPageParam: (lastPage) => lastPage.nextCursor ?? void 0
	});
}
function useReplayOrgWebhookDelivery(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (deliveryId) => (await http.post(routes.adminOrgWebhookDeliveryReplay(orgId, deliveryId), {})).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.webhookDeliveries(orgId) });
		}
	});
}
function useTestOrgWebhook(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (body) => (await http.post(routes.adminOrgWebhookTest(orgId), body ?? {})).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.webhookDeliveries(orgId) });
		}
	});
}
// src/hooks/admin/useOrgCreditPolicy.ts
function useOrgCreditPolicy(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(orgId),
		queryKey: cacheKeys.admin.creditPolicy(orgId ?? ""),
		queryFn: async () => (await http.get(routes.adminOrgCreditPolicy(orgId ?? ""))).data
	});
}
// src/hooks/admin/useUpdateOrgCreditPolicy.ts
function useUpdateOrgCreditPolicy(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => {
			if (!orgId) throw new Error("useUpdateOrgCreditPolicy: orgId cannot be empty");
			return (await http.patch(routes.adminOrgCreditPolicy(orgId), input)).data;
		},
		onSuccess: (updated) => {
			qc.setQueryData(cacheKeys.admin.creditPolicy(orgId), updated);
			qc.invalidateQueries({ queryKey: cacheKeys.org.creditBalance(orgId) });
		}
	});
}
// src/hooks/admin/useSetOrgCreditMetering.ts
function useSetOrgCreditMetering(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => {
			if (!orgId) throw new Error("useSetOrgCreditMetering: orgId cannot be empty");
			return (await http.put(routes.adminOrgCreditMetering(orgId), input)).data;
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.creditPolicy(orgId) });
			qc.invalidateQueries({ queryKey: cacheKeys.org.creditBalance(orgId) });
		}
	});
}
// src/hooks/admin/useOrgCreditGrants.ts
function useOrgCreditGrants(orgId, pageSize = 50) {
	const { http, routes } = useTokenSvc();
	return useInfiniteQuery({
		enabled: Boolean(orgId),
		queryKey: [...cacheKeys.admin.creditGrants(orgId ?? ""), pageSize],
		initialPageParam: void 0,
		queryFn: async ({ pageParam }) => {
			const params = { limit: pageSize };
			if (typeof pageParam === "string") params.cursor = pageParam;
			return (await http.get(routes.adminOrgCreditGrants(orgId ?? ""), { params })).data;
		},
		getNextPageParam: (last) => last.nextCursor ?? void 0
	});
}
// src/hooks/admin/useCreateOrgCreditGrant.ts
function useCreateOrgCreditGrant(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => {
			if (!orgId) throw new Error("useCreateOrgCreditGrant: orgId cannot be empty");
			return (await http.post(routes.adminOrgCreditGrants(orgId), input)).data;
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.creditGrants(orgId) });
			qc.invalidateQueries({ queryKey: cacheKeys.org.creditBalance(orgId) });
		}
	});
}
// src/hooks/admin/useFeesAndCaps.ts
function useOrgFeeSchedules(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(orgId),
		queryKey: cacheKeys.admin.orgFeeSchedules(orgId ?? ""),
		queryFn: async () => (await http.get(routes.adminOrgFeeSchedules(orgId ?? ""))).data
	});
}
function useCreateOrgFeeSchedule(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => (await http.post(routes.adminOrgFeeSchedules(orgId), input)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgFeeSchedules(orgId) });
		}
	});
}
function useDeleteOrgFeeSchedule(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (feeId) => {
			await http.delete(routes.adminOrgFeeSchedule(orgId, feeId));
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgFeeSchedules(orgId) });
		}
	});
}
function useOrgMeterCaps(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(orgId),
		queryKey: cacheKeys.admin.orgMeterCaps(orgId ?? ""),
		queryFn: async () => (await http.get(routes.adminOrgMeterCaps(orgId ?? ""))).data
	});
}
function useCreateOrgMeterCap(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => (await http.post(routes.adminOrgMeterCaps(orgId), input)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgMeterCaps(orgId) });
		}
	});
}
function useDeleteOrgMeterCap(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (capId) => {
			await http.delete(routes.adminOrgMeterCap(orgId, capId));
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgMeterCaps(orgId) });
		}
	});
}
// src/hooks/admin/useAdminUsage.ts
function useAdminUsage({ orgId, from, to, pageSize = 50 }) {
	const { http, routes } = useTokenSvc();
	return useInfiniteQuery({
		enabled: Boolean(orgId),
		queryKey: cacheKeys.admin.usage(orgId, {
			from,
			to
		}),
		initialPageParam: null,
		queryFn: async ({ pageParam }) => {
			const params = {
				from,
				to,
				limit: pageSize
			};
			if (pageParam) params.cursor = String(pageParam);
			return (await http.get(routes.adminOrgUsage(orgId), { params })).data;
		},
		getNextPageParam: (last) => last.nextCursor ?? void 0
	});
}
// src/hooks/admin/useAdminUsageRollups.ts
function useAdminUsageRollups({ orgId, from, to, enabled = true }) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(orgId && from && to) && enabled,
		queryKey: cacheKeys.admin.usageRollups(orgId, {
			from,
			to
		}),
		queryFn: async () => (await http.get(routes.adminOrgUsageRollups(orgId), { params: {
			from,
			to
		} })).data
	});
}
// src/hooks/admin/useAdminUsageBreakdown.ts
function useAdminUsageBreakdown({ orgId, from, to, by, enabled = true }) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(orgId && from && to) && enabled,
		queryKey: cacheKeys.admin.usageBreakdown(orgId, {
			from,
			to,
			by
		}),
		queryFn: async () => (await http.get(routes.adminOrgUsageBreakdown(orgId), { params: {
			from,
			to,
			by
		} })).data
	});
}
// src/hooks/admin/useMeterEventsAndSummary.ts
function useOrgMeterEvents(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(orgId),
		queryKey: cacheKeys.admin.orgMeterEvents(orgId ?? ""),
		queryFn: async () => (await http.get(routes.adminOrgMeterEvents(orgId ?? ""))).data
	});
}
function useSubmitMeterEvent(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => (await http.post(routes.adminMeterEvents(), {
			...input,
			orgId
		})).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgMeterEvents(orgId) });
			qc.invalidateQueries({ queryKey: [
				"tokenSvc",
				"admin",
				"orgs",
				orgId,
				"rating-summary"
			] });
		}
	});
}
function useOrgRatingSummary(orgId, from, to, enabled = true) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(orgId && from && to) && enabled,
		queryKey: cacheKeys.admin.orgRatingSummary(orgId ?? "", {
			from,
			to
		}),
		queryFn: async () => (await http.get(routes.adminOrgRatingSummary(orgId ?? ""), { params: {
			from,
			to
		} })).data
	});
}
function useVoidMeterEvent(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ eventId, body }) => (await http.post(routes.adminOrgVoidMeterEvent(orgId, eventId), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgMeterEvents(orgId) });
			qc.invalidateQueries({ queryKey: [
				"tokenSvc",
				"admin",
				"orgs",
				orgId,
				"rating-summary"
			] });
		}
	});
}
// src/hooks/admin/useMeterAnalytics.ts
function useOrgMeterBreakdown(orgId, params, enabled = true) {
	const { http, routes } = useTokenSvc();
	const granularity = params.granularity ?? "day";
	return useQuery({
		queryKey: cacheKeys.admin.orgMeterBreakdown(orgId, {
			meterSlug: params.meterSlug,
			from: params.from,
			to: params.to,
			granularity,
			groupBy: params.groupBy
		}),
		queryFn: async () => (await http.get(routes.adminOrgMeterBreakdown(orgId), { params: {
			meterSlug: params.meterSlug,
			from: params.from,
			to: params.to,
			granularity,
			...params.groupBy ? { groupBy: params.groupBy } : {}
		} })).data,
		enabled: enabled && Boolean(orgId && params.meterSlug && params.from && params.to)
	});
}
function useCrossOrgRatingSummary(params) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.crossOrgRatingSummary(params),
		queryFn: async () => (await http.get(routes.adminCrossOrgRatingSummary(), { params: {
			from: params.from,
			to: params.to,
			...params.onlyActive !== void 0 ? { onlyActive: String(params.onlyActive) } : {}
		} })).data,
		enabled: Boolean(params.from && params.to)
	});
}
// src/hooks/admin/useBillingExportRuns.ts
function useBillingExportRuns(args = {}) {
	const { http, routes } = useTokenSvc();
	return useInfiniteQuery({
		queryKey: [...cacheKeys.admin.billingExports, args.orgId ?? null],
		staleTime: 3e4,
		initialPageParam: null,
		queryFn: async ({ pageParam }) => {
			const params = {};
			if (pageParam) params.cursor = String(pageParam);
			const data = (await http.get(routes.adminBillingExports(), { params })).data;
			if (!args.orgId) return data;
			return {
				...data,
				items: data.items.filter((row) => row.orgId === args.orgId)
			};
		},
		getNextPageParam: (last) => last.nextCursor ?? void 0
	});
}
// src/hooks/admin/useTriggerBillingExport.ts
function useTriggerBillingExport(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => {
			if (!orgId) throw new Error("useTriggerBillingExport: orgId cannot be empty");
			return (await http.post(routes.adminOrgTriggerBillingExport(orgId), void 0, { params: { period: input.period } })).data;
		},
		onSuccess: () => qc.invalidateQueries({ queryKey: cacheKeys.admin.billingExports })
	});
}
// src/hooks/admin/useDownloadExportCsv.ts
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
function useDownloadExportCsv(orgId) {
	const { http, routes } = useTokenSvc();
	return useMutation({ mutationFn: async ({ exportId, fallbackFilename }) => {
		if (!orgId) throw new Error("useDownloadExportCsv: orgId cannot be empty");
		const res = await http.get(routes.adminOrgExportCsv(orgId, exportId), {
			responseType: "text",
			timeout: CSV_TIMEOUT_MS
		});
		const filename = parseContentDispositionFilename(res.headers["content-disposition"]) ?? fallbackFilename;
		downloadBlob(new Blob([res.data], { type: "text/csv" }), filename);
	} });
}
// src/hooks/admin/useCatalogLlms.ts
function useCatalogLlms() {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.catalog.llms,
		staleTime: 3e5,
		queryFn: async () => (await http.get(routes.adminCatalogListLlms())).data
	});
}
// src/hooks/admin/useCreateLlm.ts
function useCreateLlm() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => (await http.post(routes.adminCatalogLlms(), input)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.catalog.llms });
			qc.invalidateQueries({ queryKey: cacheKeys.catalog.publicLlms });
		}
	});
}
// src/hooks/admin/useCatalogModels.ts
function useCatalogModels(args = {}) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.catalog.models(args.llm),
		staleTime: 3e5,
		enabled: args.enabled ?? Boolean(args.llm),
		queryFn: async () => (await http.get(routes.adminCatalogListModels(), { params: args.llm ? { llm: args.llm } : void 0 })).data
	});
}
// src/hooks/admin/useCreateModel.ts
function useCreateModel() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => (await http.post(routes.adminCatalogModels(), input)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.catalog.modelsPrefix });
			qc.invalidateQueries({ queryKey: cacheKeys.catalog.publicModelsPrefix });
		}
	});
}
// src/hooks/admin/useSetModelPrice.ts
function useSetModelPrice(modelId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => {
			if (!modelId) throw new Error("useSetModelPrice: modelId cannot be empty");
			return (await http.post(routes.adminModelPrices(modelId), input)).data;
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.catalog.modelPrices(modelId) });
			qc.invalidateQueries({ queryKey: cacheKeys.admin.catalog.modelsPrefix });
			qc.invalidateQueries({ queryKey: cacheKeys.catalog.publicModelsPrefix });
		}
	});
}
// src/hooks/admin/useModelPriceHistory.ts
function useModelPriceHistory(modelId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.catalog.modelPrices(modelId),
		queryFn: async () => (await http.get(routes.adminModelPrices(modelId))).data,
		enabled: !!modelId
	});
}
// src/hooks/admin/useMeters.ts
function useMeters() {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.meters,
		queryFn: async () => (await http.get(routes.adminMeters())).data
	});
}
function useCreateMeter() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => (await http.post(routes.adminMeters(), input)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.meters });
		}
	});
}
function useUpdateMeter() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ id, body }) => (await http.patch(routes.adminMeter(id), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.meters });
		}
	});
}
function useMeterRateCards(meterId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(meterId),
		queryKey: cacheKeys.admin.meterRateCards(meterId ?? ""),
		queryFn: async () => (await http.get(routes.adminMeterRateCards(meterId ?? ""))).data
	});
}
function useCreateMeterRateCard(meterId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => (await http.post(routes.adminMeterRateCards(meterId), input)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.meterRateCards(meterId) });
		}
	});
}
function usePublishMeterRateCard(meterId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (id) => (await http.post(routes.adminMeterRateCardPublish(id), {})).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.meterRateCards(meterId) });
		}
	});
}
function useRetireMeterRateCard(meterId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (id) => (await http.post(routes.adminMeterRateCardRetire(id), {})).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.meterRateCards(meterId) });
		}
	});
}
function useSimulateMeterRateCard() {
	const { http, routes } = useTokenSvc();
	return useMutation({ mutationFn: async ({ id, body }) => (await http.post(routes.adminMeterRateCardSimulate(id), body)).data });
}
// src/hooks/admin/useCreditPeg.ts
function useCreditPeg() {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.creditPeg,
		queryFn: async () => {
			try {
				return (await http.get(routes.adminCreditPeg())).data;
			} catch (err) {
				if (parseTokenSvcError(err).status === 404) return null;
				throw err;
			}
		}
	});
}
// src/hooks/admin/useSetCreditPeg.ts
function useSetCreditPeg() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => (await http.post(routes.adminCreditPeg(), input)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.creditPeg });
			qc.invalidateQueries({ queryKey: cacheKeys.admin.creditRateCardMarginsPrefix });
		}
	});
}
// src/hooks/admin/useCreditRateCards.ts
function useCreditRateCards(params = {}) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.creditRateCards(params.status),
		queryFn: async () => {
			const query = {};
			if (params.status) query.status = params.status;
			if (params.llmSlug) query.llmSlug = params.llmSlug;
			if (params.modelSlug) query.modelSlug = params.modelSlug;
			return (await http.get(routes.adminCreditRateCards(), { params: query })).data;
		}
	});
}
// src/hooks/admin/useCreateCreditRateCard.ts
function useCreateCreditRateCard() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => (await http.post(routes.adminCreditRateCards(), input)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.creditRateCardsPrefix });
		}
	});
}
// src/hooks/admin/useDeleteCreditRateCard.ts
function useDeleteCreditRateCard() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (id) => {
			await http.delete(routes.adminCreditRateCard(id));
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.creditRateCardsPrefix });
		}
	});
}
// src/hooks/admin/usePublishCreditRateCard.ts
function usePublishCreditRateCard() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ id, body }) => (await http.post(routes.adminCreditRateCardPublish(id), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.creditRateCardsPrefix });
		}
	});
}
// src/hooks/admin/useRetireCreditRateCard.ts
function useRetireCreditRateCard() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (id) => (await http.post(routes.adminCreditRateCardRetire(id), {})).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.creditRateCardsPrefix });
		}
	});
}
// src/hooks/admin/useCreditRateCardMarginReadout.ts
function useCreditRateCardMarginReadout(id) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(id),
		queryKey: cacheKeys.admin.creditRateCardMargin(id ?? ""),
		queryFn: async () => (await http.get(routes.adminCreditRateCardMarginReadout(id ?? ""))).data
	});
}
// src/hooks/admin/useCreditReconciliation.ts
function useCreditReconciliation(params, enabled = true) {
	const { http, routes } = useTokenSvc();
	const groupBy = params.groupBy ?? "org";
	return useQuery({
		enabled: Boolean(params.from && params.to) && enabled,
		queryKey: cacheKeys.admin.creditReconciliation({
			orgId: params.orgId,
			from: params.from,
			to: params.to,
			groupBy
		}),
		queryFn: async () => {
			const query = {
				from: params.from,
				to: params.to,
				groupBy
			};
			if (params.orgId) query.orgId = params.orgId;
			return (await http.get(routes.adminCreditReconciliation(), { params: query })).data;
		}
	});
}
// src/hooks/admin/useBillingTargets.ts
function useBillingTargets(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: orgId ? [...cacheKeys.admin.billingTargets, orgId] : cacheKeys.admin.billingTargets,
		queryFn: async () => (await http.get(routes.adminBillingTargets(), { params: orgId ? { orgId } : void 0 })).data
	});
}
function useCreateBillingTarget() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => (await http.post(routes.adminBillingTargets(), input)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.billingTargets });
		}
	});
}
function useUpdateBillingTarget() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ id, body }) => (await http.patch(routes.adminBillingTarget(id), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.billingTargets });
		}
	});
}
function useDeleteBillingTarget() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (id) => {
			await http.delete(routes.adminBillingTarget(id));
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.billingTargets });
		}
	});
}
function usePreviewBillingTarget() {
	const { http, routes } = useTokenSvc();
	return useMutation({ mutationFn: async ({ id, body }) => (await http.post(routes.adminBillingTargetPreview(id), body)).data });
}
function useSubmitBillingTarget() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ id, body }) => (await http.post(routes.adminBillingTargetSubmit(id), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.billingSubmissions });
		}
	});
}
function useBillingSubmissions(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: orgId ? [...cacheKeys.admin.billingSubmissions, orgId] : cacheKeys.admin.billingSubmissions,
		queryFn: async () => (await http.get(routes.adminBillingSubmissions(), { params: orgId ? { orgId } : void 0 })).data
	});
}
function useBillingSubmissionsInfinite(orgId, limit = 20) {
	const { http, routes } = useTokenSvc();
	return useInfiniteQuery({
		queryKey: orgId ? [
			...cacheKeys.admin.billingSubmissions,
			"infinite",
			orgId,
			limit
		] : [
			...cacheKeys.admin.billingSubmissions,
			"infinite",
			limit
		],
		initialPageParam: void 0,
		queryFn: async ({ pageParam }) => (await http.get(routes.adminBillingSubmissions(), { params: {
			...orgId ? { orgId } : {},
			limit,
			...pageParam ? { cursor: pageParam } : {}
		} })).data,
		getNextPageParam: (lastPage) => lastPage.nextCursor ?? void 0
	});
}
function useReplayBillingSubmission() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (submissionId) => (await http.post(routes.adminBillingSubmissionReplay(submissionId), {})).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.billingSubmissions });
		}
	});
}
function useDownloadSubmissionCsv() {
	const { http, routes } = useTokenSvc();
	return useMutation({ mutationFn: async ({ submissionId, filename }) => {
		const resp = await http.get(routes.adminBillingSubmissionCsv(submissionId), {
			responseType: "text",
			timeout: CSV_TIMEOUT_MS
		});
		downloadBlob(new Blob([resp.data], { type: "text/csv;charset=utf-8" }), filename ?? `billing-submission-${submissionId}.csv`);
	} });
}
// src/hooks/ai/useAi.ts
function useAiStatus() {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.ai.status,
		staleTime: 3e4,
		queryFn: async () => {
			return (await http.get(routes.aiStatus())).data;
		}
	});
}
function useAdminAiSettings() {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.aiSettings,
		staleTime: 15e3,
		queryFn: async () => {
			return (await http.get(routes.adminAiSettings())).data;
		}
	});
}
function useUpdateAdminAiSettings() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (patch) => {
			return (await http.put(routes.adminAiSettings(), patch)).data;
		},
		onSuccess: (data) => {
			qc.setQueryData(cacheKeys.admin.aiSettings, data);
			qc.invalidateQueries({ queryKey: cacheKeys.ai.status });
		}
	});
}
function useConfirmAiProposal() {
	const { http, routes } = useTokenSvc();
	return useMutation({ mutationFn: async (proposalId) => {
		return (await http.post(routes.adminAiProposalConfirm(proposalId))).data;
	} });
}
function useCancelAiProposal() {
	const { http, routes } = useTokenSvc();
	return useMutation({ mutationFn: async (proposalId) => {
		return (await http.delete(routes.adminAiProposalCancel(proposalId))).data;
	} });
}
// src/hooks/admin/useUpdateCreditRateCard.ts
function useUpdateCreditRateCard() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ id, body }) => (await http.patch(routes.adminCreditRateCard(id), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.creditRateCardsPrefix });
		}
	});
}
export { useCreateOrgMeterCap as $, usePublishMeterRateCard as A, useOrgMeterUsageSummary as At, useDownloadExportCsv as B, TokenSvcContext as Bt, useCreditRateCards as C, useUnassignOrgPlan as Ct, useCreateMeterRateCard as D, useCreateOrg as Dt, useCreateMeter as E, useTokenSvcOrg as Et, useSetModelPrice as F, usePublicCatalogLlms as Ft, useOrgMeterEvents as G, useBillingExportRuns as H, BFF_ROUTES as Ht, useCreateModel as I, useOrgCreditBalance as It, useVoidMeterEvent as J, useOrgRatingSummary as K, useCatalogModels as L, useOrgCreditEstimate as Lt, useSimulateMeterRateCard as M, useDownloadUsageCsv as Mt, useUpdateMeter as N, useOrgUsage as Nt, useMeterRateCards as O, useTokenSvcOrgs as Ot, useModelPriceHistory as P, usePublicCatalogModels as Pt, useCreateOrgFeeSchedule as Q, useCreateLlm as R, cacheKeys as Rt, useCreateCreditRateCard as S, usePlans as St, useCreditPeg as T, useUpdateOrg as Tt, useCrossOrgRatingSummary as U, DIRECT_ROUTES as Ut, useTriggerBillingExport as V, useTokenSvc as Vt, useOrgMeterBreakdown as W, resolveTokenSvcRoutes as Wt, useAdminUsageRollups as X, useAdminUsageBreakdown as Y, useAdminUsage as Z, useCreditReconciliation as _, useAdminOrgEntitlements as _t, useConfirmAiProposal as a, useOrgCreditGrants as at, usePublishCreditRateCard as b, useDeletePlan as bt, useBillingSubmissionsInfinite as c, useOrgCreditPolicy as ct, useDeleteBillingTarget as d, useTestOrgWebhook as dt, useDeleteOrgFeeSchedule as et, useDownloadSubmissionCsv as f, useUpdateOrgWebhooks as ft, useUpdateBillingTarget as g, useOrgApiKeys as gt, useSubmitBillingTarget as h, useCreateOrgApiKey as ht, useCancelAiProposal as i, useCreateOrgCreditGrant as it, useRetireMeterRateCard as j, useOrgEntitlements as jt, useMeters as k, useOrgMeterUsageBreakdown as kt, useBillingTargets as l, useOrgWebhookDeliveriesInfinite as lt, useReplayBillingSubmission as m, useRevokeOrgApiKey as mt, useAdminAiSettings as n, useOrgFeeSchedules as nt, useUpdateAdminAiSettings as o, useSetOrgCreditMetering as ot, usePreviewBillingTarget as p, useOrgWebhooks as pt, useSubmitMeterEvent as q, useAiStatus as r, useOrgMeterCaps as rt, useBillingSubmissions as s, useUpdateOrgCreditPolicy as st, useUpdateCreditRateCard as t, useDeleteOrgMeterCap as tt, useCreateBillingTarget as u, useReplayOrgWebhookDelivery as ut, useCreditRateCardMarginReadout as v, useAssignOrgPlan as vt, useSetCreditPeg as w, useUpdatePlan as wt, useDeleteCreditRateCard as x, useOrgPlan as xt, useRetireCreditRateCard as y, useCreatePlan as yt, useCatalogLlms as z, parseTokenSvcError as zt };

//# sourceMappingURL=useUpdateCreditRateCard-Ds6ubWAu.js.map