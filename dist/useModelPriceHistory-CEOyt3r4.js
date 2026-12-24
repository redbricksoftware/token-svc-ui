import { createContext, useContext } from "react";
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
	adminOrgUsage: (orgId) => `/v1/admin/organizations/${enc(orgId)}/usage`,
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
	publicCatalogLlms: () => "/v1/catalog/llms",
	publicCatalogModels: () => "/v1/catalog/models"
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
	adminOrgUsage: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/usage`,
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
	publicCatalogLlms: () => "/token-svc/catalog/llms",
	publicCatalogModels: () => "/token-svc/catalog/models"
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
		usage: (orgId, range) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"usage",
			range.from,
			range.to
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
		]
	},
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
export { DIRECT_ROUTES as A, usePublicCatalogLlms as C, TokenSvcContext as D, cacheKeys as E, useTokenSvc as O, usePublicCatalogModels as S, useOrgCreditEstimate as T, useTokenSvcOrg as _, useCreateLlm as a, useDownloadUsageCsv as b, useTriggerBillingExport as c, useUpdateOrgWebhooks as d, useOrgWebhooks as f, useUpdateOrg as g, useOrgApiKeys as h, useCatalogModels as i, resolveTokenSvcRoutes as j, BFF_ROUTES as k, useBillingExportRuns as l, useCreateOrgApiKey as m, useSetModelPrice as n, useCatalogLlms as o, useRevokeOrgApiKey as p, useCreateModel as r, useDownloadExportCsv as s, useModelPriceHistory as t, useAdminUsage as u, useCreateOrg as v, useOrgCreditBalance as w, useOrgUsage as x, useTokenSvcOrgs as y };

//# sourceMappingURL=useModelPriceHistory-CEOyt3r4.js.map