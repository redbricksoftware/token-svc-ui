import React, { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import axios from "axios";
import { $ as useVoidMeterEvent, $t as useOptionalTokenSvc, A as useCreateModel, At as useCreatePlan, B as useModelPriceHistory, Bt as useOrgMeterUsageBreakdown, C as useCreditRateCardMarginReadout, Ct as useOrgApiKeys, D as useCreateCreditRateCard, Dt as useUpdateFeature, E as useDeleteCreditRateCard, Et as useFeatures, F as useMeters, Ft as useUpdatePlan, G as useTriggerBillingExport, Gt as usePublicCatalogModels, H as useCatalogModels, Ht as useOrgEntitlements, I as usePublishMeterRateCard, It as useUpdateOrg, J as useCrossOrgRatingSummary, Jt as useOrgCreditEstimate, K as useBillingExportRuns, Kt as usePublicCatalogLlms, L as useRetireMeterRateCard, Lt as useTokenSvcOrg, M as useCreateMeter, Mt as useOrgPlan, N as useCreateMeterRateCard, Nt as usePlans, O as useSetCreditPeg, Ot as useAdminOrgEntitlements, P as useMeterRateCards, Pt as useUnassignOrgPlan, Q as useSubmitMeterEvent, Qt as computeLinearProjection, R as useSimulateMeterRateCard, Rt as useCreateOrg, S as useCreditReconciliation, St as useCreateOrgApiKey, T as usePublishCreditRateCard, Tt as useDeleteFeature, U as useCatalogLlms, Ut as useDownloadUsageCsv, V as useCreditRateCards, Vt as useOrgMeterUsageSummary, W as useDownloadExportCsv, Wt as useOrgUsage, X as useOrgMeterEvents, Xt as parseTokenSvcError, Y as useOrgMeterBreakdown, Yt as cacheKeys, Z as useOrgRatingSummary, Zt as computeBarGeometry, _ as useDownloadSubmissionCsv, _t as useReplayOrgWebhookDelivery, a as useCancelAiProposal, an as BFF_ROUTES, at as useDeleteOrgFeeSchedule, b as useSubmitBillingTarget, bt as useOrgWebhooks, c as useConsumeCreditReservation, ct as useOrgMeterCaps, d as useReserveCredit, dt as useCreateOrgCreditGrant, en as useWidgetStyling, et as useAdminUsageBreakdown, f as useBillingSubmissions, ft as useOrgCreditGrants, g as useDeleteBillingTarget, gt as useOrgWebhookDeliveriesInfinite, h as useCreateBillingTarget, ht as useOrgCreditPolicy, i as useAiStatus, in as useTokenSvc, it as useCreateOrgMeterCap, j as useCreateLlm, jt as useDeletePlan, k as useSetModelPrice, kt as useAssignOrgPlan, l as useExtendCreditReservation, lt as useUpdateOrgMeterCap, m as useBillingTargets, mt as useUpdateOrgCreditPolicy, n as useUpdateCreditRateCard, nn as clsx, nt as useAdminUsage, o as useConfirmAiProposal, on as DIRECT_ROUTES, ot as useDeleteOrgMeterCap, p as useBillingSubmissionsInfinite, pt as useSetOrgCreditMetering, q as useCrossOrgCostSummary, qt as useOrgCreditBalance, r as useAdminAiSettings, rn as TokenSvcContext, rt as useCreateOrgFeeSchedule, s as useUpdateAdminAiSettings, sn as resolveTokenSvcRoutes, st as useOrgFeeSchedules, t as useInvalidateTokenSvc, tn as cn, tt as useAdminUsageRollups, u as useReleaseCreditReservation, ut as useCreditPeg, v as usePreviewBillingTarget, vt as useTestOrgWebhook, w as useRetireCreditRateCard, wt as useCreateFeature, x as useUpdateBillingTarget, xt as useRevokeOrgApiKey, y as useReplayBillingSubmission, yt as useUpdateOrgWebhooks, z as useUpdateMeter, zt as useTokenSvcOrgs } from "./useInvalidateTokenSvc-BAEPQKY1.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { Controller, useForm } from "react-hook-form";
import { NavLink, Navigate, Route, Routes, useNavigate, useParams } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
// package.json
var version$1 = "0.1.0";
// src/errors/scrubError.ts
var REDACTED = "[redacted]";
/**
* Header names whose values may carry the caller's credentials. In `header` auth
* mode the request interceptor (provider/http.ts) injects the host-supplied auth
* header onto every request, and cookies / API keys can ride along too. Matched
* case-insensitively.
*/
var SENSITIVE_HEADERS = /* @__PURE__ */ new Set([
	"authorization",
	"proxy-authorization",
	"cookie",
	"set-cookie",
	"x-access-token",
	"x-admin-key",
	"x-api-key",
	"x-auth-token"
]);
function stripQueryString(url) {
	if (typeof url !== "string") return url;
	const q = url.indexOf("?");
	return q === -1 ? url : `${url.slice(0, q)}?[redacted]`;
}
function redactHeaders(headers) {
	if (!headers || typeof headers !== "object") return headers;
	const source = headers;
	const out = {};
	for (const key of Object.keys(source)) out[key] = SENSITIVE_HEADERS.has(key.toLowerCase()) ? REDACTED : source[key];
	return out;
}
function redactConfig(config) {
	if (!config || typeof config !== "object") return config;
	const c = config;
	return {
		...c,
		url: stripQueryString(c.url),
		headers: redactHeaders(c.headers),
		data: c.data === void 0 ? void 0 : REDACTED,
		auth: c.auth === void 0 ? void 0 : REDACTED
	};
}
/**
* Return a structural clone of an error whose credential-bearing fields
* (injected request headers, request body, HTTP basic-auth) are redacted, so it
* is safe to hand to a host `onError` sink that may serialize it to logs or
* telemetry (Sentry, Datadog, console). Non-axios rejections are returned
* unchanged — they never carry credentials this library injected.
*
* The original error is NOT mutated: call sites still reject and read the raw
* error via parseTokenSvcError; only the copy handed to `onError` is scrubbed.
*/
function scrubError(err) {
	if (!axios.isAxiosError(err)) return err;
	const scrubbed = Object.assign(Object.create(Object.getPrototypeOf(err)), err);
	scrubbed.config = redactConfig(err.config);
	if (err.response) scrubbed.response = {
		...err.response,
		config: redactConfig(err.response.config),
		request: void 0
	};
	scrubbed.request = void 0;
	return scrubbed;
}
// src/provider/http.ts
/**
* Build the axios client once and read mutable config from a closure variable on
* every request/response. Callers push updates via `setConfig` (e.g. from an
* effect) so a recreated `auth.getHeaders` or `onError` is honored without
* rebuilding the client or capturing a stale snapshot.
*/
function createHttpClient(initialConfig) {
	let config = initialConfig;
	const client = axios.create({
		baseURL: initialConfig.baseUrl,
		withCredentials: initialConfig.auth.mode === "cookie",
		timeout: initialConfig.timeoutMs ?? 15e3
	});
	client.interceptors.request.use(async (req) => {
		req.withCredentials = config.auth.mode === "cookie";
		if (config.auth.mode === "header") {
			const headers = await config.auth.getHeaders();
			for (const [k, v] of Object.entries(headers)) req.headers.set(k, v);
		}
		return req;
	});
	client.interceptors.response.use((res) => res, (err) => {
		const status = axios.isAxiosError(err) ? err.response?.status : void 0;
		if (status === void 0 || status >= 500) config.onError?.(scrubError(err));
		return Promise.reject(err);
	});
	return {
		client,
		setConfig: (next) => {
			config = next;
		}
	};
}
// src/strings.ts
/**
* Default English copy for every string this library renders. Every
* component imports the mutable `STRINGS` export (below) directly; host apps
* that need different copy (localization, rebranding) pass a `strings`
* override in `TokenSvcConfig`, which `TokenSvcProvider` applies to `STRINGS`
* in place via `applyStringsOverride` on every render — see that function's
* doc comment for why this is a shared mutable table rather than a React
* Context value.
*/
var DEFAULT_STRINGS = {
	cta: {
		save: "Save",
		cancel: "Cancel",
		create: "Create",
		delete: "Delete",
		revoke: "Revoke",
		issueKey: "Issue key",
		triggerExport: "Trigger billing export",
		setPrice: "Set price",
		download: "Download",
		copy: "Copy",
		retry: "Retry",
		done: "Done",
		copied: "Copied",
		loadMore: "Load more",
		addLlm: "Add LLM",
		addModel: "Add model",
		newPrice: "New price",
		select: "Select",
		all: "All"
	},
	state: {
		loading: "Loading...",
		saving: "Saving...",
		saved: "Saved",
		empty: "Nothing to show.",
		noneSoFar: "Nothing found so far. Load more to look further.",
		notAuthorized: "You don't have permission to view this.",
		networkError: "Couldn't reach the service. Try again.",
		couldntRevoke: "Couldn't revoke",
		couldntSave: "Couldn't save. Your changes were restored.",
		notConfigured: "Not yet configured",
		configured: "Currently configured",
		retired: "(retired)",
		revoked: "(revoked)",
		copyFailed: "Couldn't copy to clipboard."
	},
	credits: {
		canProceed: "Within your credit balance",
		/**
		* The verdict includes `boundWindow`, so a refusal can say WHICH
		* limit bound it — a daily/weekly velocity cap or the billing-period
		* allotment — instead of the flat "out of credits" the cents copy managed.
		*/
		blocked: (window) => window === "DAY" ? "Daily credit limit reached" : window === "WEEK" ? "Weekly credit limit reached" : window === "PERIOD" ? "Credit allotment exhausted for this billing period" : "Out of credits",
		estimateUnavailable: "Estimate unavailable right now.",
		balanceTitle: "Credit balance",
		policyTitle: "Credit policy & caps",
		meteringTitle: "Metering",
		grantsTitle: "Credit grants & clawbacks",
		pegTitle: "Credit-to-Currency Ratio settings",
		rateCardsTitle: "Token-to-credit rate cards",
		reconciliationTitle: "Realized margin reconciliation",
		billingMode: "Billing mode",
		billingPeriod: "Billing period",
		allotment: "Period budget / allotment ($)",
		allotmentCredits: "Period budget / allotment (credits)",
		granted: "Granted",
		spent: "Spent",
		remaining: "Remaining",
		overageCap: "Overage cap ($, blank = unlimited)",
		overageCapCredits: "Overage cap (credits, blank = unlimited)",
		effectiveLimit: "Effective limit",
		rolloverPercent: "Rollover %",
		thresholdPercents: "Alert thresholds % (comma-separated)",
		dailyCutoff: "Daily cutoff ($)",
		weeklyCutoff: "Weekly cutoff ($)",
		dailyWarning: "Daily warning ($)",
		weeklyWarning: "Weekly warning ($)",
		dailyCutoffCredits: "Daily cutoff (credits)",
		weeklyCutoffCredits: "Weekly cutoff (credits)",
		dailyWarningCredits: "Daily warning (credits)",
		weeklyWarningCredits: "Weekly warning (credits)",
		metered: "Metered",
		unmetered: "Unmetered",
		reason: "Reason",
		amountCredits: "Amount ($, negative = clawback)",
		amountCreditsRaw: "Amount (credits, negative = clawback)",
		actorUserId: "Actor user ID",
		issueGrant: "Issue grant",
		pegMicroCents: "Credit value ($ per credit)",
		effectiveFrom: "Effective from",
		setPeg: "Save ratio",
		noPegConfigured: "No credit-to-currency ratio configured yet.",
		subCentPegNote: "Exact value configured via API (rounded to nearest cent for display).",
		inPerCredit: "Input ($ / 1M tokens)",
		outPerCredit: "Output ($ / 1M tokens)",
		cacheReadPerCredit: "Cache read ($ / 1M tokens)",
		cacheWritePerCredit: "Cache write ($ / 1M tokens)",
		marginTargetBps: "Target margin alert (%)",
		marginFloorBps: "Minimum margin floor (%)",
		setPegFirst: "Set a credit-to-currency ratio ($ / credit) above before creating token rate cards.",
		belowFloorWarning: "Warning: one or more token rates fall below your minimum markup floor.",
		rateChangeNote: "Rate change note",
		createDraft: "Create draft",
		publish: "Publish",
		retire: "Retire",
		marginReadout: "Margin readout",
		hideMargin: "Hide margin",
		admissible: "Admissible",
		belowFloor: "Below floor",
		blendedMargin: "Blended margin",
		revenue: "Revenue",
		providerCost: "Provider cost",
		realizedMargin: "Realized margin",
		groupBy: "Group by",
		llmSlug: "Provider slug",
		modelSlug: "Model slug",
		rateCardSlugLabel: "Profile / rate card slug (rateCardSlug)",
		rateCardSlugHint: "Create multiple live pricing profiles per model (e.g. ai-assistant-opus, doc-agent-opus) and pass rateCardSlug from your app.",
		version: "Version",
		source: "Source"
	},
	apiKey: { plaintextOnce: "Copy this key now - it will not be shown again." },
	errors: {
		unknown: "Something went wrong.",
		unknownModel: "That model isn't in the catalog.",
		idempotencyReplay: "Already recorded.",
		missingPermission: (perm) => `Missing permission: ${perm}`
	},
	nav: {
		wizard: "Setup Wizard",
		organizations: "Organizations",
		catalog: "Catalog",
		meters: "Meters",
		plans: "Plans",
		creditPricing: "Credit pricing",
		billingTargets: "Billing targets",
		billingExports: "Billing exports",
		billing: "Billing",
		credits: "Credits",
		system: "System",
		adminNavLabel: "Token-svc admin navigation",
		orgSectionsLabel: "Org sections",
		catalogSectionsLabel: "Catalog sections",
		overview: "Overview",
		keys: "Keys",
		webhooks: "Webhooks",
		usage: "Usage"
	},
	fields: {
		name: "Name",
		slug: "Slug",
		displayName: "Display name",
		active: "Active",
		inactive: "Inactive",
		keyLabel: "Key label",
		alertWebhookUrl: "Alert webhook URL",
		alertWebhookSecret: "Alert webhook secret (set to overwrite)",
		billingWebhookUrl: "Billing webhook URL",
		billingWebhookSecret: "Billing webhook secret (set to overwrite)",
		orgIdFilter: "Org ID filter",
		period: "Period",
		billingDay: "Billing day",
		warning: "Warning",
		cutoff: "Cutoff",
		priceIn: "In ($ / 1M tokens)",
		priceOut: "Out ($ / 1M tokens)",
		priceCacheWrite: "Cache write ($ / 1M tokens)",
		priceCacheRead: "Cache read ($ / 1M tokens)",
		priceAudioSecond: "Audio ($ / sec)",
		priceChar: "Characters ($ / 1M chars)",
		from: "From",
		to: "To",
		in: "In",
		out: "Out",
		cw: "CW",
		cr: "CR",
		as: "A/s",
		ch: "Ch",
		when: "When",
		model: "Model",
		org: "Org",
		cost: "Cost",
		status: "Status",
		attempts: "Attempts",
		total: "Total",
		events: "Events",
		csv: "CSV"
	},
	money: {
		tooManyDecimals: "Use at most 2 decimal places.",
		notANumber: "Enter a number.",
		nonNegative: "Enter $0.00 or more.",
		minAmount: (min) => `Enter at least $${min}.`,
		required: "Required.",
		wholeNumber: "Enter a whole number.",
		exceedsPeg: "Rate exceeds the current credit value. Raise the credit value or lower this rate."
	},
	placeholders: {
		newOrgName: "New org name",
		keyLabel: "Key label",
		periodYYYYMM: "YYYY-MM",
		slug: "slug",
		displayName: "Display name",
		orgIdFilter: "Filter by org id (optional)"
	},
	usage: {
		titleThisMonth: "Usage (this month)",
		costUnknown: "Cost unknown",
		dailyRollupsTitle: "Daily rollups",
		breakdownTitle: "Breakdown",
		byVendor: "Vendor",
		byModel: "Model",
		preset7d: "7d",
		preset30d: "30d",
		presetMonth: "This month",
		presetCustom: "Custom",
		eventCount: "Events",
		creditsUsed: "Credits",
		unknownEvents: "Unpriced"
	},
	catalog: {
		llmsTitle: "Providers",
		modelsTitle: "Models",
		priceHistory: "Price history",
		pickLlm: "Pick provider…",
		current: "— current —",
		microCents: "µ¢",
		currencyIso: "Enter a 3-letter ISO currency code.",
		keepsCurrentRate: (rate) => `Blank keeps ${rate}`,
		costEstimateTitle: "Cost estimate",
		modelCatalogTitle: "Model catalog",
		inputPricePerMTok: (price) => `in: ${price} / 1M tok`
	},
	billing: {
		tableTitle: "Billing exports (all orgs)",
		statusPending: "Pending",
		statusDelivered: "Delivered",
		statusFailed: "Failed",
		downloadNote: "Rerun is out of scope for the all-orgs view (no per-org period selected); Download only."
	},
	system: {
		envTitle: "Environment",
		adminKeysTitle: "Admin keys",
		tokenSvcBaseUrl: "token-svc base URL",
		timeout: "Timeout",
		lastUsed: "last used",
		revoked: "(revoked)",
		msUnit: "ms",
		crossOrgRatingTitle: "Cross-org rating summary"
	},
	meters: {
		title: "Billable meters",
		rateCardsTitle: "Meter rate cards",
		simulatorTitle: "Rate simulator",
		createMeter: "Create meter",
		unit: "Unit",
		aggregation: "Aggregation",
		pricingModel: "Pricing model",
		unitPriceMicroCents: "Unit price ($)",
		packagePriceUsd: "Package price ($)",
		packageSizeMicro: "Package size (units)",
		includedQuantity: "Included free units",
		minChargeCents: "Min charge ($)",
		maxChargeCents: "Max charge ($)",
		breakdownTitle: "Meter usage breakdown",
		tiersJson: "Tiers JSON",
		simulate: "Simulate",
		quantity: "Quantity",
		submitUsageTitle: "Submit meter usage",
		meterSlug: "Meter slug",
		subjectId: "Subject ID (seats/user)",
		description: "Description",
		submitUsage: "Submit usage",
		ratingSummaryTitle: "Period rating summary",
		feeSchedulesTitle: "Base & flat fee schedules",
		meterCapsTitle: "Meter soft & hard caps",
		addFee: "Add fee",
		addCap: "Add cap",
		kind: "Kind",
		cadence: "Cadence",
		sku: "SKU",
		amountCents: "Amount ($)",
		window: "Window",
		softCap: "Soft cap",
		hardCap: "Hard cap",
		dimensionKey: "Dimension key",
		dimensionValue: "Dimension value",
		thresholdPercents: "Thresholds (%)",
		enforceHardCap: "Enforce hard cap (429)",
		enforced: "Enforced"
	},
	targets: {
		title: "Billing submission targets",
		submissionsTitle: "Submissions history",
		type: "Type",
		cadence: "Cadence",
		configJson: "Config JSON",
		createTarget: "Create target",
		editTarget: "Edit",
		saveChanges: "Save changes",
		cancelEdit: "Cancel",
		secretConfiguredHint: "Secret configured — leave blank to keep existing",
		activate: "Activate",
		deactivate: "Deactivate",
		preview: "Preview",
		submit: "Submit",
		replay: "Replay",
		downloadCsv: "Download CSV",
		inspect: "Inspect",
		hideOutput: "Hide",
		rawJson: "Raw JSON",
		visualBuilder: "Visual builder",
		addColumn: "Add column",
		addMapping: "Add mapping",
		addTier: "Add tier",
		remove: "Remove",
		voidEvent: "Void",
		voided: "Voided",
		submittedEventsTitle: "Submitted meter events",
		softCapWarningsTitle: "Soft cap warnings",
		orgId: "Org ID",
		externalRef: "External ref",
		lines: "Lines"
	},
	webhooks: {
		eventFilterLabel: "Alert event filter",
		eventFilterHint: "Leave all unchecked to deliver every alert event type.",
		sendTest: "Send test webhook",
		sendingTest: "Sending…",
		deliveriesTitle: "Recent webhook deliveries",
		eventType: "Event type",
		httpStatus: "HTTP",
		latency: "Latency",
		payload: "Payload",
		replay: "Replay"
	},
	plans: {
		title: "Plans & entitlement templates",
		createPlan: "Create plan",
		editPlan: "Edit plan",
		slug: "Plan slug",
		name: "Plan name",
		description: "Description",
		creditDefaultsTitle: "Credit policy defaults",
		feeDefaultsTitle: "Fee defaults",
		capDefaultsTitle: "Meter cap defaults",
		entitlementsTitle: "Feature entitlements",
		addFeeDefault: "Add fee default",
		addCapDefault: "Add cap default",
		addEntitlement: "Add entitlement",
		assignTitle: "Plan & entitlements",
		assignedPlan: "Assigned plan",
		noPlanAssigned: "No plan assigned",
		assignPlan: "Assign plan",
		unassignPlan: "Unassign",
		applyDefaults: "Apply plan defaults (credit policy, fees, meter caps)",
		overridesJson: "Entitlement overrides (JSON)"
	},
	entitlements: {
		title: "Plan & entitlements",
		featuresTitle: "Features",
		meterCapsTitle: "Meter caps",
		usageSummaryTitle: "Period usage & charges",
		noFeatures: "No feature entitlements configured.",
		noCaps: "No meter caps configured."
	},
	wizard: {
		title: "Setup Wizard",
		subtitle: "Configure credit-to-currency ratio, AI models, meters, plans, and caps in one guided flow.",
		stepsNavLabel: "Setup wizard steps",
		stepCreditModels: "Credits & Models",
		stepMeters: "Meters",
		stepPlanFees: "Plan & Fees",
		stepCaps: "Caps",
		stepReviewAssign: "Review & Apply",
		back: "Back",
		next: "Next",
		reset: "Start over",
		apply: "Apply setup",
		applying: "Applying setup…",
		retryRemaining: "Retry remaining",
		startAnother: "Start another setup",
		badgeReusing: "Reusing",
		badgeWillCreate: "Will create",
		badgeWillPublish: "Will create & publish",
		badgeWillReprice: "Will reprice",
		badgeReady: "Ready",
		badgeNeedsPricing: "Needs client pricing",
		badgeNeedsCost: "Needs provider cost",
		badgeSkipped: "Skipped",
		planHeaderTitle: "Setup goal & plan",
		modeCreatePlan: "Create new plan",
		modeReusePlan: "Reuse existing plan as-is",
		modeClonePlan: "Clone & customize existing plan",
		modeSkipPlan: "Catalog & pricing only (no plan)",
		skipPlanNotice: "Only credit-to-currency ratio, AI models, rate cards, and meters will be applied. No plan will be created.",
		providersTitle: "AI Providers",
		providersSubtitle: "Select which hosting providers (e.g. Anthropic, AWS Bedrock, Google Vertex) you use, or add a new one. The same model can have different vendor costs and client rates per provider.",
		pricingModeFlat: "Flat % markup",
		pricingModeCustom: "Custom per-token rates (Advanced)",
		guardrailsNote: "Guardrails check safety before publishing; they do not change the client rates above.",
		addPricingProfile: "+ Add pricing profile",
		pricingProfileHint: "Your app passes rateCardSlug on usage requests to bill each feature/agent at its own rate while keeping other profiles live.",
		pegBlastRadiusWarning: "Changing the credit-to-currency ratio shifts the effective $/1M rate and markup of existing published rate cards and the dollar value of existing plan and org credit balances.",
		saveAllowedModels: "Save selected models to this plan's allowedModels entitlement",
		allowedModelsReuseNotice: "You selected \"Reuse as-is\" for this plan, so the shared plan will not be modified. Clone the plan to save allowedModels on it, or configure per-client overrides under Organizations.",
		cloneToCustomize: "Clone & customize",
		applyAllowedModelsAsOverride: "Apply allowedModels as per-client override in Step 5",
		noPegCreditBudgetPrompt: "Set a credit-to-currency ratio ($ / credit) in Step 1 to configure a USD credit budget.",
		goToStep1: "Go to Step 1",
		completeTitle: "Setup complete",
		completeSubtitle: "Your configuration is live. You can inspect or fine-tune everything in the Advanced Mode tabs."
	}
};
/**
* Namespace names read off `DEFAULT_STRINGS` itself, so a namespace added to
* the table above is merged by `buildStrings` without any second list needing
* to be extended in step. A hand-written list of assignments here would drop
* a forgotten namespace's host overrides silently and permanently.
*/
var NAMESPACE_NAMES = Object.keys(DEFAULT_STRINGS);
/**
* Rebuilds one namespace from its defaults with the host's overrides for that
* same namespace merged on top. Generic in `N` so both halves of the merge —
* and the slot they land in — are pinned to the same namespace, which is what
* lets the caller loop over the key list without an assertion.
*/
function assignNamespace(target, ns, overrides) {
	target[ns] = {
		...DEFAULT_STRINGS[ns],
		...overrides?.[ns]
	};
}
/** A fresh table: every namespace at its defaults, with `overrides` merged in. */
function buildStrings(overrides) {
	const built = {};
	for (const ns of NAMESPACE_NAMES) assignNamespace(built, ns, overrides);
	return built;
}
/**
* The live string table every component reads from (imported directly, not via
* context — see the module doc comment above). This is a mutable clone of
* `DEFAULT_STRINGS`; `TokenSvcProvider` reconciles it against `config.strings`
* on every render via `applyStringsOverride`, below.
*/
var STRINGS = buildStrings();
/**
* Resets `STRINGS` to the defaults and re-applies `overrides` on top, one
* namespace at a time, mutating `STRINGS` in place so every existing import
* of it picks up the change without re-importing anything. Called by
* `TokenSvcProvider` on every render — always resetting first means a field
* left out of a later override reverts to the default instead of sticking
* from a previous render.
*
* This is intentionally a single shared table rather than a React Context
* value: `TokenSvcErrorBoundary` must keep rendering correctly even when
* mounted outside a `<TokenSvcProvider>` (its own tests do exactly that), so
* it — like every other component — reads the module-level `STRINGS` export
* rather than a context-scoped one. The trade-off: two `<TokenSvcProvider>`s
* with different `strings` overrides mounted concurrently on one page would
* clobber each other. Single-provider apps mount exactly one provider, so
* this is accepted (the same trade-off most single-instance i18next setups
* make).
*/
function applyStringsOverride(overrides) {
	for (const ns of NAMESPACE_NAMES) assignNamespace(STRINGS, ns, overrides);
}
// src/provider/TokenSvcProvider.tsx
function TokenSvcProvider({ config, children }) {
	const [handle] = useState(() => createHttpClient(config));
	useEffect(() => {
		handle.setConfig(config);
	}, [config, handle]);
	applyStringsOverride(config.strings);
	const routes = useMemo(() => resolveTokenSvcRoutes(config), [config]);
	const value = useMemo(() => ({
		config,
		http: handle.client,
		routes
	}), [
		config,
		handle,
		routes
	]);
	return /* @__PURE__ */ jsx(TokenSvcContext.Provider, {
		value,
		children
	});
}
// src/money/formatMoney.ts
/** Resolve a currency's minor-unit digit count via Intl, defaulting to 2. */
function resolveMinorUnitDigits(locale, currency) {
	try {
		return new Intl.NumberFormat(locale, {
			style: "currency",
			currency
		}).resolvedOptions().maximumFractionDigits ?? 2;
	} catch {
		return 2;
	}
}
/**
* Build the {@link CurrencyLayout} for a locale/currency. Constructing an
* `Intl.NumberFormat` with a malformed currency (e.g. `'US'`) or invalid locale
* throws `RangeError`; the caller guards this and falls back to a safe default.
*/
function buildCurrencyLayout(locale, currency, minorUnitDigits, negative) {
	const digits = minorUnitDigits ?? resolveMinorUnitDigits(locale, currency);
	const currencyFormatter = new Intl.NumberFormat(locale, {
		style: "currency",
		currency,
		minimumFractionDigits: digits,
		maximumFractionDigits: digits
	});
	const wholeFormatter = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
	const sampleParts = currencyFormatter.formatToParts(negative ? -1234.5 : 1234.5);
	let decimalSeparator = ".";
	const leading = [];
	const trailing = [];
	let seenNumber = false;
	for (const part of sampleParts) switch (part.type) {
		case "currency":
		case "literal":
		case "minusSign":
			(seenNumber ? trailing : leading).push(part.value);
			break;
		case "decimal":
			decimalSeparator = part.value;
			break;
		case "integer":
		case "fraction": seenNumber = true;
	}
	return {
		digits,
		wholeFormatter,
		decimalSeparator,
		leading,
		trailing
	};
}
/**
* Format an integer cent amount as a localized currency string.
*
* The value is held as a {@link bigint} end-to-end. We never call
* `Intl.NumberFormat.prototype.format(Number(...))` on the real amount, because
* coercing a large cent value through a JS `Number` corrupts it above the
* IEEE-754 safe-integer boundary (e.g. `Number('90071992547409.93')` rounds to
* `...409.94`). Instead we ask the formatter to lay out a *sample* value, read
* the locale's currency symbol / decimal separator / minus placement and the
* symbol's placement from the resulting parts, group the exact BigInt whole part
* via `Intl.NumberFormat` (BigInt-safe), and append the exact fractional digits.
*
* The output matches native `Intl.NumberFormat(locale, { style: 'currency',
* currency }).format(amount)` for the exact amount, for every locale, without
* ever Number-coercing the bigint.
*/
function formatMoney({ cents, currency: rawCurrency, locale = "en-US", minorUnitDigits }) {
	const currency = rawCurrency || "USD";
	const big = typeof cents === "string" ? BigInt(cents) : cents;
	const negative = big < 0n;
	let layout;
	try {
		layout = buildCurrencyLayout(locale, currency, minorUnitDigits, negative);
	} catch {
		layout = buildCurrencyLayout("en-US", "USD", minorUnitDigits ?? 2, negative);
	}
	const { digits, wholeFormatter, decimalSeparator, leading, trailing } = layout;
	const scale = 10n ** BigInt(digits);
	const abs = negative ? -big : big;
	const whole = abs / scale;
	const fractional = abs % scale;
	const groupedWhole = wholeFormatter.format(whole);
	const numberPart = digits > 0 ? `${groupedWhole}${decimalSeparator}${fractional.toString().padStart(digits, "0")}` : groupedWhole;
	return `${leading.join("")}${numberPart}${trailing.join("")}`;
}
// src/money/formatCredits.ts
/** Micro-credits per whole credit. token-svc: `credit.helpers.MICRO_CREDITS_PER_CREDIT`. */
var MICRO_CREDITS_PER_CREDIT = 1000000n;
/**
* Format micro-credits as a localized credit amount.
*
* BigInt end-to-end for the same reason {@link formatMoney} is: routing the
* real value through a JS `Number` corrupts it past the IEEE-754 safe-integer
* boundary. A credit is not a currency, so `Intl.NumberFormat` is asked only
* for the locale's separators — never to lay out the amount itself.
*
* Rounds HALF-UP, matching token-svc's `roundDiv` (and svc's mirror of it), so
* a displayed figure never disagrees with the charge in the last place.
*/
function formatCredits(input) {
	const args = typeof input === "bigint" || typeof input === "string" ? { microCredits: input } : input;
	const { locale = "en-US", fractionDigits = 2 } = args;
	const micro = typeof args.microCredits === "string" ? BigInt(args.microCredits) : args.microCredits;
	const negative = micro < 0n;
	const abs = negative ? -micro : micro;
	const divisor = MICRO_CREDITS_PER_CREDIT / 10n ** BigInt(fractionDigits);
	const scaled = divisor > 0n ? (abs + divisor / 2n) / divisor : abs * (10n ** BigInt(fractionDigits) / MICRO_CREDITS_PER_CREDIT);
	const scale = 10n ** BigInt(fractionDigits);
	const whole = scaled / scale;
	const fractional = scaled % scale;
	const { groupSeparator, decimalSeparator } = separatorsFor(locale);
	const groupedWhole = groupDigits(whole.toString(), groupSeparator);
	const numberPart = fractionDigits > 0 ? `${groupedWhole}${decimalSeparator}${fractional.toString().padStart(fractionDigits, "0")}` : groupedWhole;
	return `${negative ? "-" : ""}${numberPart} ${whole === 1n && fractional === 0n ? "credit" : "credits"}`;
}
function separatorsFor(locale) {
	let groupSeparator = "";
	let decimalSeparator = ".";
	try {
		for (const part of new Intl.NumberFormat(locale, { minimumFractionDigits: 2 }).formatToParts(1234.5)) {
			if (part.type === "group") groupSeparator = part.value;
			if (part.type === "decimal") decimalSeparator = part.value;
		}
	} catch {}
	return {
		groupSeparator,
		decimalSeparator
	};
}
/** Insert `separator` every three digits from the right of a non-negative integer string. */
function groupDigits(digits, separator) {
	if (!separator || digits.length <= 3) return digits;
	let out = "";
	for (let i = 0; i < digits.length; i += 1) {
		if (i > 0 && (digits.length - i) % 3 === 0) out += separator;
		out += digits[i];
	}
	return out;
}
// src/money/parseMoneyInput.ts
/** Read a locale's group + decimal separators from Intl (en-US fallback on failure). */
function localeSeparators(locale, currency) {
	try {
		const parts = new Intl.NumberFormat(locale, {
			style: "currency",
			currency
		}).formatToParts(1234.5);
		return {
			group: parts.find((p) => p.type === "group")?.value ?? ",",
			decimal: parts.find((p) => p.type === "decimal")?.value ?? "."
		};
	} catch {
		return {
			group: ",",
			decimal: "."
		};
	}
}
function parseMoneyInput(input, currency, options = {}) {
	const { allowNegative = false, minorUnitDigits = 2, locale } = options;
	let cleaned = input.trim().replace(/[$€£¥\s]/g, "");
	if (locale) {
		const { group, decimal } = localeSeparators(locale, currency);
		if (group) cleaned = cleaned.split(group).join("");
		if (decimal && decimal !== ".") cleaned = cleaned.split(decimal).join(".");
	} else cleaned = cleaned.replace(/,/g, "");
	const trimmed = cleaned;
	if (trimmed === "" || !(allowNegative ? /^-?\d+(\.\d+)?$/ : /^\d+(\.\d+)?$/).test(trimmed)) return { error: "NOT_A_NUMBER" };
	const negative = trimmed.startsWith("-");
	const [whole = "0", frac = ""] = (negative ? trimmed.slice(1) : trimmed).split(".");
	if (frac.length > minorUnitDigits) return { error: "TOO_MANY_DECIMALS" };
	const scale = 10n ** BigInt(minorUnitDigits);
	const padded = frac.padEnd(minorUnitDigits, "0");
	const cents = BigInt(whole) * scale + (padded === "" ? 0n : BigInt(padded));
	return {
		cents: negative ? -cents : cents,
		currency
	};
}
// src/period/periodBoundsUtc.ts
function periodBoundsUtc(period, at) {
	const y = at.getUTCFullYear();
	const m = at.getUTCMonth();
	const d = at.getUTCDate();
	switch (period) {
		case "day": return {
			start: new Date(Date.UTC(y, m, d)),
			end: new Date(Date.UTC(y, m, d + 1))
		};
		case "week": {
			const daysSinceMonday = (at.getUTCDay() + 6) % 7;
			return {
				start: new Date(Date.UTC(y, m, d - daysSinceMonday)),
				end: new Date(Date.UTC(y, m, d - daysSinceMonday + 7))
			};
		}
		case "month": return {
			start: new Date(Date.UTC(y, m, 1)),
			end: new Date(Date.UTC(y, m + 1, 1))
		};
		case "year": return {
			start: new Date(Date.UTC(y, 0, 1)),
			end: new Date(Date.UTC(y + 1, 0, 1))
		};
	}
}
// src/types/features.ts
function formatEntitlementValue(value) {
	if (Array.isArray(value)) return value.length > 0 ? value.map(String).join(", ") : "—";
	return String(value);
}
function featureValueTypeLabel(valueType) {
	switch (valueType) {
		case "boolean": return "Boolean";
		case "number": return "Number";
		case "string": return "Text";
		case "single_select": return "Single-select";
		case "multi_select": return "Multi-select";
		default: return valueType;
	}
}
function isSelectFeatureType(valueType) {
	return valueType === "single_select" || valueType === "multi_select";
}
// node_modules/@redbricksoftware/token-svc-sdk/dist/types/enums.js
var BillingModeENUM;
(function(BillingModeENUM) {
	BillingModeENUM["PREPAID"] = "PREPAID";
	BillingModeENUM["POSTPAID"] = "POSTPAID";
})(BillingModeENUM || (BillingModeENUM = {}));
var CreditBillingPeriodENUM;
(function(CreditBillingPeriodENUM) {
	CreditBillingPeriodENUM["MONTHLY"] = "MONTHLY";
	CreditBillingPeriodENUM["QUARTERLY"] = "QUARTERLY";
	CreditBillingPeriodENUM["ANNUALLY"] = "ANNUALLY";
})(CreditBillingPeriodENUM || (CreditBillingPeriodENUM = {}));
var CreditCapWindowENUM;
(function(CreditCapWindowENUM) {
	CreditCapWindowENUM["DAY"] = "DAY";
	CreditCapWindowENUM["WEEK"] = "WEEK";
	CreditCapWindowENUM["PERIOD"] = "PERIOD";
})(CreditCapWindowENUM || (CreditCapWindowENUM = {}));
var CreditGrantSourceENUM;
(function(CreditGrantSourceENUM) {
	CreditGrantSourceENUM["PLAN_ALLOTMENT"] = "PLAN_ALLOTMENT";
	CreditGrantSourceENUM["TOP_UP"] = "TOP_UP";
	CreditGrantSourceENUM["PROMO"] = "PROMO";
	CreditGrantSourceENUM["ADJUSTMENT"] = "ADJUSTMENT";
	CreditGrantSourceENUM["ROLLOVER"] = "ROLLOVER";
})(CreditGrantSourceENUM || (CreditGrantSourceENUM = {}));
var CreditOverageStatusENUM;
(function(CreditOverageStatusENUM) {
	CreditOverageStatusENUM["PENDING"] = "PENDING";
	CreditOverageStatusENUM["INVOICED"] = "INVOICED";
	CreditOverageStatusENUM["DELETED_AT_STRIPE"] = "DELETED_AT_STRIPE";
})(CreditOverageStatusENUM || (CreditOverageStatusENUM = {}));
var CreditRateCardStatusENUM;
(function(CreditRateCardStatusENUM) {
	CreditRateCardStatusENUM["DRAFT"] = "DRAFT";
	CreditRateCardStatusENUM["PUBLISHED"] = "PUBLISHED";
	CreditRateCardStatusENUM["RETIRED"] = "RETIRED";
})(CreditRateCardStatusENUM || (CreditRateCardStatusENUM = {}));
var TokenAlertThresholdENUM;
(function(TokenAlertThresholdENUM) {
	TokenAlertThresholdENUM["WARNING"] = "WARNING";
	TokenAlertThresholdENUM["CUTOFF"] = "CUTOFF";
})(TokenAlertThresholdENUM || (TokenAlertThresholdENUM = {}));
var TokenApiKeyScopeENUM;
(function(TokenApiKeyScopeENUM) {
	TokenApiKeyScopeENUM["ORG"] = "ORG";
	TokenApiKeyScopeENUM["ADMIN"] = "ADMIN";
})(TokenApiKeyScopeENUM || (TokenApiKeyScopeENUM = {}));
var TokenBillingExportStatusENUM;
(function(TokenBillingExportStatusENUM) {
	TokenBillingExportStatusENUM["PENDING"] = "PENDING";
	TokenBillingExportStatusENUM["DELIVERED"] = "DELIVERED";
	TokenBillingExportStatusENUM["FAILED"] = "FAILED";
})(TokenBillingExportStatusENUM || (TokenBillingExportStatusENUM = {}));
var TokenBudgetBlockerENUM;
(function(TokenBudgetBlockerENUM) {
	TokenBudgetBlockerENUM["DAY"] = "DAY";
	TokenBudgetBlockerENUM["WEEK"] = "WEEK";
	TokenBudgetBlockerENUM["MONTH"] = "MONTH";
	TokenBudgetBlockerENUM["YEAR"] = "YEAR";
	TokenBudgetBlockerENUM["CREDITS"] = "CREDITS";
	TokenBudgetBlockerENUM["BILLING"] = "BILLING";
})(TokenBudgetBlockerENUM || (TokenBudgetBlockerENUM = {}));
var MeterAggregationENUM;
(function(MeterAggregationENUM) {
	MeterAggregationENUM["SUM"] = "SUM";
	MeterAggregationENUM["COUNT"] = "COUNT";
	MeterAggregationENUM["UNIQUE_COUNT"] = "UNIQUE_COUNT";
	MeterAggregationENUM["MAX"] = "MAX";
	MeterAggregationENUM["LAST"] = "LAST";
	MeterAggregationENUM["TIME_WEIGHTED"] = "TIME_WEIGHTED";
})(MeterAggregationENUM || (MeterAggregationENUM = {}));
var MeterEventSourceENUM;
(function(MeterEventSourceENUM) {
	MeterEventSourceENUM["API"] = "API";
	MeterEventSourceENUM["MANUAL"] = "MANUAL";
	MeterEventSourceENUM["SYSTEM"] = "SYSTEM";
})(MeterEventSourceENUM || (MeterEventSourceENUM = {}));
var PricingModelENUM;
(function(PricingModelENUM) {
	PricingModelENUM["PER_UNIT"] = "PER_UNIT";
	PricingModelENUM["GRADUATED"] = "GRADUATED";
	PricingModelENUM["VOLUME"] = "VOLUME";
	PricingModelENUM["PACKAGE"] = "PACKAGE";
})(PricingModelENUM || (PricingModelENUM = {}));
var ChargeKindENUM;
(function(ChargeKindENUM) {
	ChargeKindENUM["BASE_FEE"] = "BASE_FEE";
	ChargeKindENUM["FLAT_FEE"] = "FLAT_FEE";
})(ChargeKindENUM || (ChargeKindENUM = {}));
var ChargeCadenceENUM;
(function(ChargeCadenceENUM) {
	ChargeCadenceENUM["ONE_TIME"] = "ONE_TIME";
	ChargeCadenceENUM["MONTHLY"] = "MONTHLY";
	ChargeCadenceENUM["QUARTERLY"] = "QUARTERLY";
	ChargeCadenceENUM["ANNUALLY"] = "ANNUALLY";
})(ChargeCadenceENUM || (ChargeCadenceENUM = {}));
var MeterRateCardStatusENUM;
(function(MeterRateCardStatusENUM) {
	MeterRateCardStatusENUM["DRAFT"] = "DRAFT";
	MeterRateCardStatusENUM["PUBLISHED"] = "PUBLISHED";
	MeterRateCardStatusENUM["RETIRED"] = "RETIRED";
})(MeterRateCardStatusENUM || (MeterRateCardStatusENUM = {}));
var MeterCapWindowENUM;
(function(MeterCapWindowENUM) {
	MeterCapWindowENUM["DAY"] = "DAY";
	MeterCapWindowENUM["WEEK"] = "WEEK";
	MeterCapWindowENUM["MONTH"] = "MONTH";
	MeterCapWindowENUM["PERIOD"] = "PERIOD";
})(MeterCapWindowENUM || (MeterCapWindowENUM = {}));
var BillingTargetTypeENUM;
(function(BillingTargetTypeENUM) {
	BillingTargetTypeENUM["CSV_TEMPLATE"] = "CSV_TEMPLATE";
	BillingTargetTypeENUM["HTTP_MAPPED"] = "HTTP_MAPPED";
	BillingTargetTypeENUM["STRIPE"] = "STRIPE";
})(BillingTargetTypeENUM || (BillingTargetTypeENUM = {}));
var BillingTargetCadenceENUM;
(function(BillingTargetCadenceENUM) {
	BillingTargetCadenceENUM["MANUAL"] = "MANUAL";
	BillingTargetCadenceENUM["DAILY"] = "DAILY";
	BillingTargetCadenceENUM["WEEKLY"] = "WEEKLY";
	BillingTargetCadenceENUM["MONTHLY"] = "MONTHLY";
})(BillingTargetCadenceENUM || (BillingTargetCadenceENUM = {}));
var BillingSubmissionStatusENUM;
(function(BillingSubmissionStatusENUM) {
	BillingSubmissionStatusENUM["PENDING"] = "PENDING";
	BillingSubmissionStatusENUM["SUBMITTED"] = "SUBMITTED";
	BillingSubmissionStatusENUM["FAILED"] = "FAILED";
})(BillingSubmissionStatusENUM || (BillingSubmissionStatusENUM = {}));
var MappingTransformENUM;
(function(MappingTransformENUM) {
	MappingTransformENUM["IDENTITY"] = "IDENTITY";
	MappingTransformENUM["CENTS_TO_DECIMAL"] = "CENTS_TO_DECIMAL";
	MappingTransformENUM["CENTS_TO_USD"] = "CENTS_TO_USD";
	MappingTransformENUM["ISO_DATE"] = "ISO_DATE";
	MappingTransformENUM["ISO_DATE_ONLY"] = "ISO_DATE_ONLY";
	MappingTransformENUM["UPPERCASE"] = "UPPERCASE";
	MappingTransformENUM["LOWERCASE"] = "LOWERCASE";
	MappingTransformENUM["MICRO_TO_DECIMAL"] = "MICRO_TO_DECIMAL";
	MappingTransformENUM["STRING"] = "STRING";
	MappingTransformENUM["NUMBER"] = "NUMBER";
})(MappingTransformENUM || (MappingTransformENUM = {}));
var WebhookEventTypeENUM;
(function(WebhookEventTypeENUM) {
	WebhookEventTypeENUM["CREDIT_THRESHOLD_REACHED"] = "credit.threshold_reached";
	WebhookEventTypeENUM["CREDIT_SOFT_CAP_REACHED"] = "credit.soft_cap_reached";
	WebhookEventTypeENUM["CREDIT_HARD_CAP_REACHED"] = "credit.hard_cap_reached";
	WebhookEventTypeENUM["CREDIT_VELOCITY_CUTOFF_REACHED"] = "credit.velocity_cutoff_reached";
	WebhookEventTypeENUM["CREDIT_OVERAGE_STARTED"] = "credit.overage_started";
	WebhookEventTypeENUM["CREDIT_OVERAGE_CAP_REACHED"] = "credit.overage_cap_reached";
	WebhookEventTypeENUM["CREDIT_OVERAGE_CLOSED"] = "credit.overage_closed";
	WebhookEventTypeENUM["METER_THRESHOLD_REACHED"] = "meter.threshold_reached";
	WebhookEventTypeENUM["METER_SOFT_CAP_REACHED"] = "meter.soft_cap_reached";
	WebhookEventTypeENUM["METER_HARD_CAP_REACHED"] = "meter.hard_cap_reached";
	WebhookEventTypeENUM["WEBHOOK_TEST"] = "webhook.test";
})(WebhookEventTypeENUM || (WebhookEventTypeENUM = {}));
var WebhookDeliveryStatusENUM;
(function(WebhookDeliveryStatusENUM) {
	WebhookDeliveryStatusENUM["DELIVERED"] = "DELIVERED";
	WebhookDeliveryStatusENUM["FAILED"] = "FAILED";
	WebhookDeliveryStatusENUM["SKIPPED"] = "SKIPPED";
})(WebhookDeliveryStatusENUM || (WebhookDeliveryStatusENUM = {}));
var MeterBreakdownGranularityENUM;
(function(MeterBreakdownGranularityENUM) {
	MeterBreakdownGranularityENUM["DAY"] = "day";
	MeterBreakdownGranularityENUM["HOUR"] = "hour";
})(MeterBreakdownGranularityENUM || (MeterBreakdownGranularityENUM = {}));
// src/components/shared/ui/Card.tsx
var Card = React.forwardRef(function Card({ className, children, ...rest }, ref) {
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: cn("rounded-lg border border-zinc-200 bg-white p-4 shadow-sm", className),
		...rest,
		children
	});
});
var CardTitle = React.forwardRef(function CardTitle({ className, children, ...rest }, ref) {
	return /* @__PURE__ */ jsx("h3", {
		ref,
		className: cn("mb-2 text-base font-semibold", className),
		...rest,
		children
	});
});
// src/components/shared/CostEstimator.tsx
/**
* Credit-denominated cost estimator.
*
* Same shape as the cents version it replaces: a titled card with the estimate,
* and under it a coloured line saying whether the org may proceed. What changed
* is where the numbers come from. The old component priced the call ITSELF from
* public-catalog micro-cents and read a cents budget verdict; both are gone. It
* now asks svc for a credit-denominated estimate and reads the org's credit
* verdict — separate concerns and separate calls, which the retired
* `budget/check` route merely happened to answer together.
*
* No fiat hint is rendered. Converting credits back to currency needs the peg,
* which is token-svc pricing data the browser deliberately no longer receives.
*/
function CostEstimator({ llm, model, estimate, orgId, onVerdict, className }) {
	const priced = useOrgCreditEstimate(orgId, {
		llm,
		model,
		estimate
	});
	const verdict = useOrgCreditBalance(orgId);
	const onVerdictRef = React.useRef(onVerdict);
	React.useEffect(() => {
		onVerdictRef.current = onVerdict;
	});
	React.useEffect(() => {
		if (verdict.data) onVerdictRef.current?.(verdict.data);
	}, [verdict.data]);
	const credits = priced.data?.estimatedCreditsMicro ?? null;
	return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [
			/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.catalog.costEstimateTitle }),
			credits === null && !priced.isPending && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-zinc-500",
				children: priced.data?.modelKnown === false ? STRINGS.errors.unknownModel : STRINGS.credits.estimateUnavailable
			}),
			credits !== null && /* @__PURE__ */ jsx("p", {
				className: "text-2xl font-semibold",
				children: formatCredits(credits)
			}),
			verdict.data?.configured && /* @__PURE__ */ jsx("p", {
				className: verdict.data.canProceed ? "mt-2 text-sm text-emerald-700" : "mt-2 text-sm text-red-700",
				children: verdict.data.canProceed ? STRINGS.credits.canProceed : STRINGS.credits.blocked(verdict.data.boundWindow ?? null)
			})
		]
	});
}
// node_modules/class-variance-authority/dist/index.mjs
/**
* Copyright 2022 Joe Bell. All rights reserved.
*
* This file is licensed to you under the Apache License, Version 2.0
* (the "License"); you may not use this file except in compliance with the
* License. You may obtain a copy of the License at
*
*   http://www.apache.org/licenses/LICENSE-2.0
*
* Unless required by applicable law or agreed to in writing, software
* distributed under the License is distributed on an "AS IS" BASIS, WITHOUT
* WARRANTIES OR REPRESENTATIONS OF ANY KIND, either express or implied. See the
* License for the specific language governing permissions and limitations under
* the License.
*/ var falsyToString = (value) => typeof value === "boolean" ? `${value}` : value === 0 ? "0" : value;
var cx = clsx;
var cva = (base, config) => (props) => {
	var _config_compoundVariants;
	if ((config === null || config === void 0 ? void 0 : config.variants) == null) return cx(base, props === null || props === void 0 ? void 0 : props.class, props === null || props === void 0 ? void 0 : props.className);
	const { variants, defaultVariants } = config;
	const getVariantClassNames = Object.keys(variants).map((variant) => {
		const variantProp = props === null || props === void 0 ? void 0 : props[variant];
		const defaultVariantProp = defaultVariants === null || defaultVariants === void 0 ? void 0 : defaultVariants[variant];
		if (variantProp === null) return null;
		const variantKey = falsyToString(variantProp) || falsyToString(defaultVariantProp);
		return variants[variant][variantKey];
	});
	const propsWithoutUndefined = props && Object.entries(props).reduce((acc, param) => {
		let [key, value] = param;
		if (value === void 0) return acc;
		acc[key] = value;
		return acc;
	}, {});
	return cx(base, getVariantClassNames, config === null || config === void 0 ? void 0 : (_config_compoundVariants = config.compoundVariants) === null || _config_compoundVariants === void 0 ? void 0 : _config_compoundVariants.reduce((acc, param) => {
		let { class: cvClass, className: cvClassName, ...compoundVariantOptions } = param;
		return Object.entries(compoundVariantOptions).every((param) => {
			let [key, value] = param;
			return Array.isArray(value) ? value.includes({
				...defaultVariants,
				...propsWithoutUndefined
			}[key]) : {
				...defaultVariants,
				...propsWithoutUndefined
			}[key] === value;
		}) ? [
			...acc,
			cvClass,
			cvClassName
		] : acc;
	}, []), props === null || props === void 0 ? void 0 : props.class, props === null || props === void 0 ? void 0 : props.className);
};
// src/components/shared/ui/Button.tsx
var button = cva("inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border-0 text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2", {
	variants: {
		variant: {
			primary: "bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-600",
			secondary: "bg-zinc-100 text-zinc-900 hover:bg-zinc-200 focus-visible:ring-zinc-400",
			danger: "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600",
			ghost: "bg-transparent hover:bg-zinc-100"
		},
		size: {
			sm: "h-8 px-3",
			md: "h-9 px-4",
			lg: "h-10 px-5"
		}
	},
	defaultVariants: {
		variant: "primary",
		size: "md"
	}
});
var Button = React.forwardRef(function Button({ className, variant, size, ...rest }, ref) {
	return /* @__PURE__ */ jsx("button", {
		ref,
		className: cn(button({
			variant,
			size
		}), className),
		...rest
	});
});
// src/components/shared/ModelCatalogBrowser.tsx
function ModelCatalogBrowser({ selectedSlug, onSelect, className }) {
	const [llm, setLlm] = useState(void 0);
	const llms = usePublicCatalogLlms();
	const effectiveLlm = llm === void 0 && llms.data?.items[0] ? llms.data.items[0].slug : llm ?? void 0;
	const models = usePublicCatalogModels({ llm: effectiveLlm });
	return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [
			/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.catalog.modelCatalogTitle }),
			/* @__PURE__ */ jsxs("div", {
				className: "mb-3 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ jsx(Button, {
					variant: effectiveLlm === void 0 ? "primary" : "ghost",
					size: "sm",
					onClick: () => setLlm(null),
					children: STRINGS.cta.all
				}), llms.data?.items.map((l) => /* @__PURE__ */ jsx(Button, {
					variant: effectiveLlm === l.slug ? "primary" : "ghost",
					size: "sm",
					onClick: () => setLlm(l.slug),
					children: l.displayName
				}, l.slug))]
			}),
			/* @__PURE__ */ jsx("ul", {
				className: "divide-y divide-zinc-200",
				children: models.data?.items.map((m) => {
					const price = m.currentPrice;
					if (!price) return /* @__PURE__ */ jsxs("li", {
						className: "py-2",
						children: [
							m.displayName,
							" ",
							/* @__PURE__ */ jsx("span", {
								className: "text-xs text-zinc-500",
								children: STRINGS.state.empty
							})
						]
					}, m.id);
					const inputMicroCentsPerToken = BigInt(price.inputMicroCentsPerToken);
					return /* @__PURE__ */ jsxs("li", {
						className: `flex items-center justify-between py-2 ${selectedSlug === m.slug ? "bg-blue-50" : ""}`,
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("div", {
							className: "text-sm font-medium",
							children: m.displayName
						}), /* @__PURE__ */ jsxs("div", {
							className: "text-xs text-zinc-500",
							children: [
								m.llm?.displayName,
								" · ",
								m.slug
							]
						})] }), /* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ jsx("div", {
								className: "text-xs text-zinc-700",
								children: STRINGS.catalog.inputPricePerMTok(formatMoney({
									cents: inputMicroCentsPerToken,
									currency: price.currency ?? "USD"
								}))
							}), onSelect && /* @__PURE__ */ jsx(Button, {
								size: "sm",
								variant: "secondary",
								onClick: () => onSelect(m),
								children: STRINGS.cta.select
							})]
						})]
					}, m.id);
				})
			})
		]
	});
}
// src/components/shared/MoneyInput.tsx
function MoneyInputField({ field, currency, locale, className, placeholder = "0.00" }) {
	const value = field.value;
	const [text, setText] = useState(value ? formatMoney({
		cents: value.cents,
		currency: value.currency,
		locale
	}) : "");
	const [error, setError] = useState(null);
	const isFocusedRef = useRef(false);
	const errorId = `${React.useId()}-error`;
	useEffect(() => {
		if (isFocusedRef.current) return;
		setText(value ? formatMoney({
			cents: value.cents,
			currency: value.currency,
			locale
		}) : "");
	}, [
		value?.cents,
		value?.currency,
		locale
	]);
	return /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("input", {
		type: "text",
		inputMode: "decimal",
		"aria-invalid": !!error,
		"aria-describedby": error ? errorId : void 0,
		className: cn("h-9 rounded-md border border-zinc-300 px-3 text-sm", error && "border-red-500", className),
		value: text,
		placeholder,
		onFocus: () => {
			isFocusedRef.current = true;
		},
		onChange: (e) => {
			setText(e.target.value);
			setError(null);
		},
		onBlur: () => {
			isFocusedRef.current = false;
			if (text.trim() === "") {
				field.onChange(void 0);
				return;
			}
			const parsed = parseMoneyInput(text, currency, { locale });
			if ("error" in parsed) {
				setError(parsed.error === "TOO_MANY_DECIMALS" ? STRINGS.money.tooManyDecimals : STRINGS.money.notANumber);
				return;
			}
			field.onChange(parsed);
			setText(formatMoney({
				cents: parsed.cents,
				currency: parsed.currency,
				locale
			}));
		}
	}), error && /* @__PURE__ */ jsx("div", {
		id: errorId,
		role: "alert",
		className: "mt-1 text-xs text-red-600",
		children: error
	})] });
}
/**
* Adapts the generic ControllerRenderProps to the concrete MoneyInputField field shape.
* MoneyInput enforces at the API level that the field value is a MoneyValue, so the
* narrowing is intentional: we read `value` as MoneyValue and wrap `onChange` + `onBlur`.
*/
function toMoneyField(field) {
	return {
		value: field.value,
		onChange: field.onChange,
		onBlur: field.onBlur
	};
}
function MoneyInput({ control, name, currency, locale, className, placeholder }) {
	return /* @__PURE__ */ jsx(Controller, {
		control,
		name,
		render: ({ field }) => /* @__PURE__ */ jsx(MoneyInputField, {
			field: toMoneyField(field),
			currency,
			locale,
			className,
			placeholder
		})
	});
}
// src/components/shared/NotAuthorized.tsx
function NotAuthorized({ missingPermission, className }) {
	return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [/* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-700",
			children: STRINGS.state.notAuthorized
		}), missingPermission && /* @__PURE__ */ jsx("p", {
			className: "mt-1 text-xs text-zinc-500",
			children: STRINGS.errors.missingPermission(missingPermission)
		})]
	});
}
// src/components/shared/TokenSvcErrorBoundary.tsx
var TokenSvcErrorBoundary = class extends React.Component {
	state = { error: null };
	static getDerivedStateFromError(error) {
		return { error };
	}
	componentDidCatch(error, info) {
		this.props.onError?.(error, info);
	}
	componentDidUpdate(prev) {
		if (this.state.error && this.props.resetKeys && (prev.resetKeys?.length !== this.props.resetKeys.length || this.props.resetKeys.some((k, i) => !Object.is(k, prev.resetKeys?.[i])))) this.reset();
	}
	reset = () => this.setState({ error: null });
	render() {
		if (this.state.error) {
			if (this.props.fallback) return this.props.fallback(this.state.error, this.reset);
			return /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx("p", {
				className: "text-sm text-red-700",
				children: STRINGS.errors.unknown
			}), /* @__PURE__ */ jsx("div", {
				className: "mt-3",
				children: /* @__PURE__ */ jsx(Button, {
					variant: "secondary",
					size: "sm",
					onClick: this.reset,
					children: STRINGS.cta.retry
				})
			})] });
		}
		return this.props.children;
	}
};
// src/money/formatCost.ts
/** The cost of a usage event. It is null while its model has no price: that is not 0. */
function formatCost({ cents, ...rest }) {
	return cents === null ? STRINGS.usage.costUnknown : formatMoney({
		cents,
		...rest
	});
}
// src/components/shared/LoadMore.tsx
/**
* Below the rows of a paged list. A query that has rows keeps them when a later request fails, so
* the page only makes way for the error when there are none; this says it next to the rows.
*/
function LoadMore({ query }) {
	const failed = query.isError && query.data !== void 0;
	if (!failed && !query.hasNextPage) return null;
	const more = !failed || query.isFetchNextPageError;
	return /* @__PURE__ */ jsxs("div", {
		className: "mt-3 flex items-center gap-2",
		children: [failed && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-red-700",
			role: "alert",
			children: STRINGS.state.networkError
		}), /* @__PURE__ */ jsx(Button, {
			type: "button",
			size: "sm",
			variant: "secondary",
			disabled: query.isFetching,
			onClick: () => void (more ? query.fetchNextPage() : query.refetch()),
			children: failed ? STRINGS.cta.retry : STRINGS.cta.loadMore
		})]
	});
}
// src/components/org/OrgUsageHistory.tsx
function OrgUsageHistory({ orgId, pageSize = 50, allowExport, from: fromProp, to: toProp, className }) {
	const defaultBounds = useMemo(() => periodBoundsUtc("month", /* @__PURE__ */ new Date()), []);
	const from = fromProp ?? defaultBounds.start.toISOString();
	const to = toProp ?? defaultBounds.end.toISOString();
	const usage = useOrgUsage({
		orgId,
		from,
		to,
		pageSize
	});
	const download = useDownloadUsageCsv(orgId);
	const [downloadError, setDownloadError] = useState(null);
	async function handleDownload() {
		setDownloadError(null);
		try {
			await download.mutateAsync({
				from,
				to
			});
		} catch (err) {
			setDownloadError(parseTokenSvcError(err).message || STRINGS.state.networkError);
		}
	}
	if (usage.isPending) return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.usage.titleThisMonth }), /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.loading
		})]
	});
	if (!usage.data) return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.usage.titleThisMonth }), /* @__PURE__ */ jsx("p", {
			className: "text-sm text-red-700",
			role: "alert",
			children: STRINGS.state.networkError
		})]
	});
	const rows = usage.data.pages.flatMap((p) => p.items);
	return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [
			/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.usage.titleThisMonth }),
			rows.length === 0 && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-zinc-500",
				children: STRINGS.state.empty
			}),
			rows.length > 0 && /* @__PURE__ */ jsxs("table", {
				className: "w-full text-sm",
				children: [
					/* @__PURE__ */ jsx("caption", {
						className: "sr-only",
						children: STRINGS.usage.titleThisMonth
					}),
					/* @__PURE__ */ jsx("thead", {
						className: "text-left text-xs uppercase text-zinc-500",
						children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "py-1",
								children: STRINGS.fields.when
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								children: STRINGS.fields.model
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								children: STRINGS.fields.name
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "text-right",
								children: STRINGS.fields.cost
							})
						] })
					}),
					/* @__PURE__ */ jsx("tbody", { children: rows.map((r) => /* @__PURE__ */ jsxs("tr", {
						className: "border-t border-zinc-200",
						children: [
							/* @__PURE__ */ jsx("td", {
								className: "py-1",
								children: /* @__PURE__ */ jsx("time", {
									dateTime: r.occurredAt,
									children: new Date(r.occurredAt).toLocaleString()
								})
							}),
							/* @__PURE__ */ jsxs("td", { children: [
								r.llm,
								" / ",
								r.model
							] }),
							/* @__PURE__ */ jsx("td", { children: r.name }),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: formatCost({
									cents: r.costCents,
									currency: r.currency
								})
							})
						]
					}, r.id)) })
				]
			}),
			/* @__PURE__ */ jsx(LoadMore, { query: usage }),
			allowExport && /* @__PURE__ */ jsx("div", {
				className: "mt-3",
				children: /* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "sm",
					variant: "ghost",
					disabled: download.isPending,
					onClick: () => void handleDownload(),
					children: download.isPending ? STRINGS.state.loading : `${STRINGS.cta.download} ${STRINGS.fields.csv}`
				})
			}),
			downloadError && /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "mt-2 text-sm text-red-700",
				children: downloadError
			})
		]
	});
}
// src/components/org/OrgCreditBalanceCard.tsx
function OrgCreditBalanceCard({ orgId, className }) {
	const balance = useOrgCreditBalance(orgId);
	if (balance.isPending) return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.credits.balanceTitle }), /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.loading
		})]
	});
	if (balance.isError || !balance.data) return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.credits.balanceTitle }), /* @__PURE__ */ jsx("p", {
			className: "text-sm text-red-700",
			role: "alert",
			children: STRINGS.state.networkError
		})]
	});
	const d = balance.data;
	const statusText = !d.configured ? "Unmetered (exempt)" : d.canProceed ? STRINGS.credits.canProceed : STRINGS.credits.blocked(d.boundWindow ?? null);
	const badgeClass = !d.configured ? "bg-blue-100 text-blue-800" : d.canProceed ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800";
	return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.credits.balanceTitle }), /* @__PURE__ */ jsxs("span", {
					className: `rounded-full px-2 py-0.5 text-xs font-medium ${badgeClass}`,
					children: [statusText, d.configured && !d.canProceed && d.blockedBy ? ` (${d.blockedBy})` : ""]
				})]
			}),
			(d.softCapExceeded || d.warnings && d.warnings.length > 0) && /* @__PURE__ */ jsxs("div", {
				role: "status",
				className: "mt-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900",
				children: [/* @__PURE__ */ jsx("p", {
					className: "font-semibold",
					children: STRINGS.targets.softCapWarningsTitle
				}), d.warnings && d.warnings.length > 0 && /* @__PURE__ */ jsx("ul", {
					className: "mt-1 list-disc space-y-0.5 pl-4",
					children: d.warnings.map((w, idx) => /* @__PURE__ */ jsxs("li", { children: [
						/* @__PURE__ */ jsx("span", {
							className: "font-medium",
							children: w.kind
						}),
						w.meterSlug ? ` (${w.meterSlug})` : w.window ? ` (${w.window})` : "",
						": ",
						w.used,
						" / ",
						w.limit
					] }, `${w.kind}-${w.window ?? w.meterSlug ?? idx}`))
				})]
			}),
			/* @__PURE__ */ jsxs("dl", {
				className: "mt-2 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3",
				children: [
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
						className: "text-xs text-zinc-500",
						children: STRINGS.credits.billingMode
					}), /* @__PURE__ */ jsx("dd", {
						className: "m-0 font-medium",
						children: d.billingMode
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
						className: "text-xs text-zinc-500",
						children: STRINGS.credits.allotment
					}), /* @__PURE__ */ jsx("dd", {
						className: "m-0 font-medium",
						children: d.allotmentCredits
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
						className: "text-xs text-zinc-500",
						children: STRINGS.credits.granted
					}), /* @__PURE__ */ jsx("dd", {
						className: "m-0 font-medium",
						children: d.grantedCredits
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
						className: "text-xs text-zinc-500",
						children: STRINGS.credits.spent
					}), /* @__PURE__ */ jsx("dd", {
						className: "m-0 font-medium",
						children: d.spentCredits
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
						className: "text-xs text-zinc-500",
						children: STRINGS.credits.remaining
					}), /* @__PURE__ */ jsx("dd", {
						className: "m-0 font-medium",
						children: d.remainingCredits
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
						className: "text-xs text-zinc-500",
						children: STRINGS.credits.effectiveLimit
					}), /* @__PURE__ */ jsx("dd", {
						className: "m-0 font-medium",
						children: d.effectiveLimitCredits
					})] }),
					d.overageCapCredits !== null && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
						className: "text-xs text-zinc-500",
						children: STRINGS.credits.overageCap
					}), /* @__PURE__ */ jsx("dd", {
						className: "m-0 font-medium",
						children: d.overageCapCredits
					})] })
				]
			})
		]
	});
}
// src/components/org/OrgEntitlementsCard.tsx
function OrgEntitlementsCard({ orgId, className }) {
	const query = useOrgEntitlements(orgId);
	if (query.isPending) return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.entitlements.title }), /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.loading
		})]
	});
	if (query.isError) return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.entitlements.title }), /* @__PURE__ */ jsx("p", {
			role: "alert",
			className: "text-sm text-red-700",
			children: STRINGS.state.networkError
		})]
	});
	const snap = query.data;
	if (!snap) return null;
	const featureEntries = Object.entries(snap.entitlements ?? {});
	const caps = snap.meterCaps ?? [];
	return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "mb-3 flex items-center justify-between gap-2",
			children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.entitlements.title }), /* @__PURE__ */ jsx("span", {
				className: "rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-800",
				children: snap.plan ? snap.plan.name : STRINGS.plans.noPlanAssigned
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h4", {
					className: "mb-1.5 text-xs font-semibold uppercase text-zinc-500",
					children: STRINGS.entitlements.featuresTitle
				}), featureEntries.length === 0 ? /* @__PURE__ */ jsx("p", {
					className: "text-xs text-zinc-500",
					children: STRINGS.entitlements.noFeatures
				}) : /* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-2",
					children: featureEntries.map(([key, value]) => /* @__PURE__ */ jsxs("span", {
						className: `rounded-md border px-2 py-1 text-xs ${value === true ? "border-emerald-200 bg-emerald-50 text-emerald-800" : value === false ? "border-zinc-200 bg-zinc-100 text-zinc-500" : "border-blue-200 bg-blue-50 text-blue-800"}`,
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "font-mono",
								children: key
							}),
							": ",
							formatEntitlementValue(value)
						]
					}, key))
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h4", {
					className: "mb-1.5 text-xs font-semibold uppercase text-zinc-500",
					children: STRINGS.entitlements.meterCapsTitle
				}), caps.length === 0 ? /* @__PURE__ */ jsx("p", {
					className: "text-xs text-zinc-500",
					children: STRINGS.entitlements.noCaps
				}) : /* @__PURE__ */ jsx("div", {
					className: "space-y-2.5",
					children: caps.map((cap) => {
						const pct = Math.min(100, Math.max(0, cap.utilizationPercent ?? 0));
						const barColor = cap.hardCapExceeded ? "bg-red-600" : cap.softCapExceeded || pct >= 80 ? "bg-amber-500" : "bg-emerald-600";
						const limitLabel = cap.hardCapDecimal ?? cap.softCapDecimal ?? "∞";
						return /* @__PURE__ */ jsxs("div", {
							className: "space-y-1 text-xs",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ jsxs("span", {
									className: "font-medium text-zinc-800",
									children: [cap.meterDisplayName, cap.dimensionKey && cap.dimensionValue ? ` (${cap.dimensionKey}=${cap.dimensionValue})` : ""]
								}), /* @__PURE__ */ jsxs("span", {
									className: "text-zinc-600",
									children: [
										cap.usedDecimal,
										" / ",
										limitLabel,
										" ",
										cap.unit,
										cap.utilizationPercent !== null ? ` (${cap.utilizationPercent}%)` : ""
									]
								})]
							}), /* @__PURE__ */ jsx("div", {
								className: "h-2 w-full overflow-hidden rounded-full bg-zinc-200",
								children: /* @__PURE__ */ jsx("div", {
									className: `h-full transition-all ${barColor}`,
									style: { width: `${pct}%` }
								})
							})]
						}, cap.capId);
					})
				})] }),
				snap.credits && /* @__PURE__ */ jsxs("div", {
					className: "border-t border-zinc-200 pt-2 text-xs text-zinc-600",
					children: [
						STRINGS.credits.remaining,
						": ",
						/* @__PURE__ */ jsx("strong", {
							className: "text-zinc-900",
							children: snap.credits.remainingCredits
						}),
						" /",
						" ",
						snap.credits.effectiveLimitCredits
					]
				})
			]
		})]
	});
}
// src/components/org/OrgMetersUsageCard.tsx
function OrgMetersUsageCard({ orgId, from, to, className }) {
	const defaultRange = useMemo(() => {
		const { start, end } = periodBoundsUtc("month", /* @__PURE__ */ new Date());
		return {
			from: start.toISOString(),
			to: end.toISOString()
		};
	}, []);
	const range = {
		from: from ?? defaultRange.from,
		to: to ?? defaultRange.to
	};
	const query = useOrgMeterUsageSummary(orgId, range);
	if (query.isPending) return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.entitlements.usageSummaryTitle }), /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.loading
		})]
	});
	if (query.isError) return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.entitlements.usageSummaryTitle }), /* @__PURE__ */ jsx("p", {
			role: "alert",
			className: "text-sm text-red-700",
			children: STRINGS.state.networkError
		})]
	});
	const summary = query.data;
	if (!summary) return null;
	return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "mb-3 flex items-center justify-between gap-2",
			children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.entitlements.usageSummaryTitle }), /* @__PURE__ */ jsx("span", {
				className: "text-sm font-semibold text-zinc-900",
				children: summary.totalUsd
			})]
		}), summary.lines.length === 0 ? /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.empty
		}) : /* @__PURE__ */ jsxs("table", {
			className: "w-full text-sm",
			children: [/* @__PURE__ */ jsx("thead", {
				className: "text-left text-xs uppercase text-zinc-500",
				children: /* @__PURE__ */ jsxs("tr", { children: [
					/* @__PURE__ */ jsx("th", {
						scope: "col",
						children: STRINGS.fields.name
					}),
					/* @__PURE__ */ jsx("th", {
						scope: "col",
						children: STRINGS.meters.kind
					}),
					/* @__PURE__ */ jsx("th", {
						scope: "col",
						className: "text-right",
						children: STRINGS.meters.quantity
					}),
					/* @__PURE__ */ jsx("th", {
						scope: "col",
						className: "text-right",
						children: STRINGS.fields.cost
					})
				] })
			}), /* @__PURE__ */ jsx("tbody", { children: summary.lines.map((line) => /* @__PURE__ */ jsxs("tr", {
				className: "border-t border-zinc-200",
				children: [
					/* @__PURE__ */ jsx("td", {
						className: "py-1.5 font-medium",
						children: line.name
					}),
					/* @__PURE__ */ jsx("td", {
						className: "text-xs text-zinc-600",
						children: line.kind
					}),
					/* @__PURE__ */ jsxs("td", {
						className: "text-right",
						children: [
							line.quantityDecimal,
							" ",
							line.unit
						]
					}),
					/* @__PURE__ */ jsx("td", {
						className: "text-right font-medium",
						children: line.totalUsd
					})
				]
			}, `${line.kind}:${line.sku}`)) })]
		})]
	});
}
// src/money/usdConfig.ts
var MICROS_PER_CENT = 1000000n;
var MICROS_PER_UNIT = 1000000n;
var UNBILLED_TOKENS_PER_CREDIT = 2e9;
function isZeroUsd(raw) {
	if (!raw?.trim()) return true;
	const parsed = parseUsdToCents(raw);
	return !("error" in parsed) && parsed.cents === 0n;
}
function isZeroMicroCents(raw) {
	if (!raw?.trim()) return true;
	return /^0+$/.test(raw.trim());
}
function usdParseErrorMessage(error) {
	if (error === "TOO_MANY_DECIMALS") return STRINGS.money.tooManyDecimals;
	if (error === "NEGATIVE") return STRINGS.money.nonNegative;
	return STRINGS.money.notANumber;
}
function roundDivBigInt(numer, denom) {
	if (denom <= 0n) throw new Error("denom must be positive");
	if (numer < 0n) return -((-numer + denom / 2n) / denom);
	return (numer + denom / 2n) / denom;
}
function parseUsdToCents(raw, opts = {}) {
	const { allowNegative = false } = opts;
	const parsed = parseMoneyInput(raw, "USD", { allowNegative: true });
	if ("error" in parsed) return { error: parsed.error };
	if (!allowNegative && parsed.cents < 0n) return { error: "NEGATIVE" };
	return { cents: parsed.cents };
}
function usdToCentsString(raw, opts = {}) {
	const parsed = parseUsdToCents(raw, opts);
	if ("error" in parsed) return null;
	return parsed.cents.toString();
}
function centsToUsdInput(cents) {
	const big = typeof cents === "string" ? BigInt(cents) : cents;
	const negative = big < 0n;
	const abs = negative ? -big : big;
	const whole = abs / 100n;
	const frac = (abs % 100n).toString().padStart(2, "0");
	return `${negative ? "-" : ""}${whole.toString()}.${frac}`;
}
function centsToUsdDisplay(cents) {
	return formatMoney({
		cents,
		currency: "USD"
	});
}
function usdToMicroCentsString(raw) {
	const parsed = parseUsdToCents(raw);
	if ("error" in parsed) return null;
	return (parsed.cents * MICROS_PER_CENT).toString();
}
function microCentsToCentsRounded(microCents) {
	return roundDivBigInt(typeof microCents === "string" ? BigInt(microCents) : microCents, MICROS_PER_CENT);
}
function hasSubCentMicroRemainder(microCents) {
	const mc = typeof microCents === "string" ? BigInt(microCents) : microCents;
	return (mc < 0n ? -mc : mc) % MICROS_PER_CENT !== 0n;
}
function microCentsToUsdDisplay(microCents) {
	return formatMoney({
		cents: microCentsToCentsRounded(microCents),
		currency: "USD"
	});
}
function usdPer1MToMicroCentsPerToken(raw) {
	return usdToCentsString(raw);
}
function microCentsPerTokenToUsdPer1MDisplay(raw) {
	return `${centsToUsdDisplay(raw)} / 1M`;
}
function usdPer1MToTokensPerCredit(clientUsdPer1M, pegMicroCents, opts = {}) {
	const parsed = parseUsdToCents(clientUsdPer1M);
	if ("error" in parsed) return { error: "INVALID_USD" };
	if (parsed.cents <= 0n) {
		if (parsed.cents === 0n && opts.allowZero) return {
			tokensPerCredit: UNBILLED_TOKENS_PER_CREDIT,
			effectiveCentsPer1M: 0n
		};
		return { error: "ZERO_RATE" };
	}
	const peg = typeof pegMicroCents === "string" ? BigInt(pegMicroCents) : pegMicroCents;
	if (peg <= 0n || parsed.cents > peg) return { error: "EXCEEDS_PEG" };
	const tokensPerCreditBig = roundDivBigInt(peg, parsed.cents);
	if (tokensPerCreditBig < 1n || tokensPerCreditBig > BigInt(Number.MAX_SAFE_INTEGER)) return { error: "EXCEEDS_PEG" };
	return {
		tokensPerCredit: Number(tokensPerCreditBig),
		effectiveCentsPer1M: roundDivBigInt(peg, tokensPerCreditBig)
	};
}
function tokensPerCreditToUsdPer1M(tokensPerCredit, pegMicroCents) {
	if (tokensPerCredit <= 0) return 0n;
	return roundDivBigInt(typeof pegMicroCents === "string" ? BigInt(pegMicroCents) : pegMicroCents, BigInt(Math.trunc(tokensPerCredit)));
}
function markupPctToBps(markupPct) {
	return Math.round((100 + markupPct) * 100);
}
function bpsToMarkupPct(bps) {
	return bps / 100 - 100;
}
function formatMarginReadout(bps) {
	if (bps === null || !Number.isFinite(bps) || bps >= Number.MAX_SAFE_INTEGER || bps <= 0) return "—";
	const markupPct = bpsToMarkupPct(bps);
	const sign = markupPct >= 0 ? "+" : "";
	const multiplier = bps / 1e4;
	const grossMarginPct = (1 - 1e4 / bps) * 100;
	return `${sign}${markupPct.toFixed(1)}% markup (${multiplier.toFixed(1)}x · ${grossMarginPct.toFixed(1)}% gross margin)`;
}
function usdToCreditsString(rawUsd, pegMicroCents, opts = {}) {
	const parsed = parseUsdToCents(rawUsd, opts);
	if ("error" in parsed) return null;
	const peg = typeof pegMicroCents === "string" ? BigInt(pegMicroCents) : pegMicroCents;
	if (peg <= 0n) return null;
	return roundDivBigInt(parsed.cents * MICROS_PER_CENT, peg).toString();
}
function creditsToUsdCents(credits, pegMicroCents) {
	return roundDivBigInt((typeof credits === "string" ? BigInt(credits) : credits) * (typeof pegMicroCents === "string" ? BigInt(pegMicroCents) : pegMicroCents), MICROS_PER_CENT);
}
function decimalToMicroString(raw) {
	const trimmed = raw.trim();
	if (!trimmed) return null;
	const match = /^(\d+)(?:\.(\d{1,6}))?$/.exec(trimmed);
	if (!match) return null;
	const whole = BigInt(match[1]);
	const frac = BigInt((match[2] ?? "").padEnd(6, "0"));
	return (whole * MICROS_PER_UNIT + frac).toString();
}
function microToDecimalString(micro) {
	const big = typeof micro === "string" ? BigInt(micro) : micro;
	const negative = big < 0n;
	const abs = negative ? -big : big;
	const whole = abs / MICROS_PER_UNIT;
	const frac = abs % MICROS_PER_UNIT;
	if (frac === 0n) return `${negative ? "-" : ""}${whole.toString()}`;
	const fracStr = frac.toString().padStart(6, "0").replace(/0+$/, "");
	return `${negative ? "-" : ""}${whole.toString()}.${fracStr}`;
}
function ceilDivBigInt(numer, denom) {
	if (numer <= 0n) return 0n;
	return (numer + denom - 1n) / denom;
}
function estimateMeterUsdCents(input) {
	const qtyStr = decimalToMicroString(input.quantity);
	if (qtyStr === null) return null;
	const qtyMicro = BigInt(qtyStr);
	const includedStr = input.includedQuantity?.trim() ? decimalToMicroString(input.includedQuantity) : "0";
	if (includedStr === null) return null;
	const includedMicro = BigInt(includedStr);
	const billableMicro = qtyMicro > includedMicro ? qtyMicro - includedMicro : 0n;
	let totalMicroCents = 0n;
	if (input.pricingModel === PricingModelENUM.PER_UNIT) {
		const unitMicroCentsStr = usdToMicroCentsString(input.unitPriceUsd || "0");
		if (unitMicroCentsStr === null) return null;
		totalMicroCents = roundDivBigInt(billableMicro * BigInt(unitMicroCentsStr), MICROS_PER_UNIT);
	} else if (input.pricingModel === PricingModelENUM.PACKAGE) {
		const unitMicroCentsStr = usdToMicroCentsString(input.unitPriceUsd || "0");
		const pkgStr = input.packageSize?.trim() ? decimalToMicroString(input.packageSize) : null;
		if (unitMicroCentsStr === null || pkgStr === null) return null;
		const pkgMicro = BigInt(pkgStr);
		if (pkgMicro <= 0n) return null;
		totalMicroCents = ceilDivBigInt(billableMicro, pkgMicro) * BigInt(unitMicroCentsStr);
	} else if (input.pricingModel === PricingModelENUM.GRADUATED) {
		const tiers = input.tiers ?? [];
		let remaining = billableMicro;
		let prevCap = 0n;
		for (const tier of tiers) {
			if (remaining <= 0n) break;
			const tierUnitStr = usdToMicroCentsString(tier.unitPriceUsd || "0");
			if (tierUnitStr === null) return null;
			const flatCentsStr = tier.flatFeeUsd?.trim() ? usdToCentsString(tier.flatFeeUsd) : "0";
			if (flatCentsStr === null) return null;
			const hasCap = tier.upToUnits.trim() !== "";
			let capMicro = null;
			if (hasCap) {
				const capStr = decimalToMicroString(tier.upToUnits);
				if (capStr === null) return null;
				capMicro = BigInt(capStr);
			}
			const bandWidth = capMicro === null ? remaining : capMicro > prevCap ? capMicro - prevCap : 0n;
			const usedInTier = remaining < bandWidth ? remaining : bandWidth;
			if (usedInTier > 0n) {
				totalMicroCents += roundDivBigInt(usedInTier * BigInt(tierUnitStr), MICROS_PER_UNIT) + BigInt(flatCentsStr) * MICROS_PER_CENT;
				remaining -= usedInTier;
			}
			if (capMicro !== null) prevCap = capMicro;
		}
	} else if (input.pricingModel === PricingModelENUM.VOLUME) {
		const tiers = input.tiers ?? [];
		if (billableMicro > 0n && tiers.length > 0) {
			let chosen = tiers[tiers.length - 1];
			for (const tier of tiers) {
				if (tier.upToUnits.trim() === "") {
					chosen = tier;
					break;
				}
				const capStr = decimalToMicroString(tier.upToUnits);
				if (capStr === null) return null;
				if (billableMicro <= BigInt(capStr)) {
					chosen = tier;
					break;
				}
			}
			const tierUnitStr = usdToMicroCentsString(chosen.unitPriceUsd || "0");
			if (tierUnitStr === null) return null;
			const flatCentsStr = chosen.flatFeeUsd?.trim() ? usdToCentsString(chosen.flatFeeUsd) : "0";
			if (flatCentsStr === null) return null;
			totalMicroCents = roundDivBigInt(billableMicro * BigInt(tierUnitStr), MICROS_PER_UNIT) + BigInt(flatCentsStr) * MICROS_PER_CENT;
		}
	}
	let totalCents = ceilDivBigInt(totalMicroCents, MICROS_PER_CENT);
	if (input.minChargeUsd?.trim()) {
		const minStr = usdToCentsString(input.minChargeUsd);
		if (minStr === null) return null;
		const minCents = BigInt(minStr);
		if (totalCents < minCents) totalCents = minCents;
	}
	if (input.maxChargeUsd?.trim()) {
		const maxStr = usdToCentsString(input.maxChargeUsd);
		if (maxStr === null) return null;
		const maxCents = BigInt(maxStr);
		if (totalCents > maxCents) totalCents = maxCents;
	}
	return totalCents;
}
function bumpVersionString(version) {
	const trimmed = version.trim();
	const match = /^(.*?)(\d+)$/.exec(trimmed);
	if (!match) return `${trimmed}.1`;
	const prefix = match[1];
	const num = Number(match[2]);
	if (prefix.includes(".") && Number.isFinite(num)) return `${prefix}${num + 1}`;
	return `${trimmed}.1`;
}
function slugify(input) {
	return input.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
// src/components/admin/AdminConsole/PlansTab/FeatureEntitlementsEditor.tsx
function entitlementEntryToValue(entry) {
	if (entry.kind === "boolean") return entry.value === "true";
	if (entry.kind === "number") {
		const n = Number(entry.value);
		return Number.isFinite(n) ? n : null;
	}
	if (entry.kind === "multi_select") return Array.from(new Set(entry.selectedValues ?? []));
	return entry.value;
}
function entitlementEntriesToRecord(entries) {
	const out = {};
	for (const entry of entries) {
		const key = entry.key.trim();
		if (!key) continue;
		const val = entitlementEntryToValue(entry);
		if (val !== null) out[key] = val;
	}
	return out;
}
function recordToEntitlementEntries(map) {
	if (!map) return [];
	return Object.entries(map).map(([key, val]) => {
		if (Array.isArray(val)) return {
			key,
			kind: "multi_select",
			value: val.join(", "),
			selectedValues: val.map(String)
		};
		if (typeof val === "boolean") return {
			key,
			kind: "boolean",
			value: String(val)
		};
		if (typeof val === "number") return {
			key,
			kind: "number",
			value: String(val)
		};
		return {
			key,
			kind: "string",
			value: String(val)
		};
	});
}
function defaultEntryForFeature(def) {
	if (def.valueType === "boolean") return {
		key: def.key,
		kind: "boolean",
		value: def.defaultValue === true ? "true" : "false"
	};
	if (def.valueType === "number") return {
		key: def.key,
		kind: "number",
		value: typeof def.defaultValue === "number" ? String(def.defaultValue) : "0"
	};
	if (def.valueType === "single_select") {
		const fallback = def.options[0] ?? "";
		const chosen = typeof def.defaultValue === "string" && def.options.includes(def.defaultValue) ? def.defaultValue : fallback;
		return {
			key: def.key,
			kind: "single_select",
			value: chosen
		};
	}
	if (def.valueType === "multi_select") {
		const chosen = Array.isArray(def.defaultValue) ? def.defaultValue.filter((v) => def.options.includes(v)) : [];
		return {
			key: def.key,
			kind: "multi_select",
			value: chosen.join(", "),
			selectedValues: chosen
		};
	}
	return {
		key: def.key,
		kind: "string",
		value: typeof def.defaultValue === "string" ? def.defaultValue : ""
	};
}
function toCamelKey$1(name) {
	const parts = slugify(name).split("-").filter(Boolean);
	if (parts.length === 0) return "";
	return parts.map((p, i) => i === 0 ? p : `${p[0].toUpperCase()}${p.slice(1)}`).join("");
}
function parseOptionsInput$1(raw) {
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const part of raw.split(",")) {
		const trimmed = part.trim();
		if (!trimmed || seen.has(trimmed)) continue;
		seen.add(trimmed);
		out.push(trimmed);
	}
	return out;
}
function FeatureEntitlementsEditor({ value, onChange, title = STRINGS.plans.entitlementsTitle, emptyMessage, idPrefix = "entitlement", allowedModelsPreview, allowInlineCreate = true, baseValues }) {
	const featuresQuery = useFeatures();
	const createFeature = useCreateFeature();
	const [selectedKey, setSelectedKey] = useState("");
	const [showCreate, setShowCreate] = useState(false);
	const [newName, setNewName] = useState("");
	const [newKey, setNewKey] = useState("");
	const [newKeyEdited, setNewKeyEdited] = useState(false);
	const [newType, setNewType] = useState("boolean");
	const [newOptionsRaw, setNewOptionsRaw] = useState("");
	const [createError, setCreateError] = useState(null);
	const catalog = useMemo(() => featuresQuery.data?.items ?? [], [featuresQuery.data?.items]);
	const defsByKey = useMemo(() => new Map(catalog.map((f) => [f.key, f])), [catalog]);
	const assignedKeys = useMemo(() => new Set(value.map((e) => e.key)), [value]);
	const availableFeatures = useMemo(() => catalog.filter((f) => f.isActive && !assignedKeys.has(f.key)), [catalog, assignedKeys]);
	const chosenFeature = availableFeatures.find((f) => f.key === selectedKey) ?? availableFeatures[0] ?? null;
	function handleAddSelected() {
		if (!chosenFeature) return;
		onChange([...value, defaultEntryForFeature(chosenFeature)]);
		setSelectedKey("");
	}
	async function handleCreateAndAdd() {
		setCreateError(null);
		const trimmedName = newName.trim();
		const trimmedKey = newKey.trim() || toCamelKey$1(trimmedName);
		if (!trimmedName || !trimmedKey) {
			setCreateError("Feature name and key are required.");
			return;
		}
		const opts = parseOptionsInput$1(newOptionsRaw);
		if (isSelectFeatureType(newType) && opts.length === 0) {
			setCreateError("Enter at least one option (comma-separated) for select features.");
			return;
		}
		try {
			const created = await createFeature.mutateAsync({
				key: trimmedKey,
				name: trimmedName,
				valueType: newType,
				...isSelectFeatureType(newType) ? { options: opts } : {}
			});
			if (!assignedKeys.has(created.key)) onChange([...value, defaultEntryForFeature(created)]);
			setNewName("");
			setNewKey("");
			setNewKeyEdited(false);
			setNewType("boolean");
			setNewOptionsRaw("");
			setShowCreate(false);
		} catch (err) {
			setCreateError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	function updateEntry(idx, patch) {
		onChange(value.map((row, i) => i === idx ? {
			...row,
			...patch
		} : row));
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-2.5 rounded-md border border-zinc-200 p-3",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-sm font-medium",
					children: title
				}), allowInlineCreate && /* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "sm",
					variant: "secondary",
					onClick: () => {
						setShowCreate((v) => !v);
						setCreateError(null);
					},
					children: showCreate ? STRINGS.cta.cancel : "+ Configure new feature"
				})]
			}),
			allowedModelsPreview && /* @__PURE__ */ jsxs("p", {
				className: "rounded bg-zinc-50 px-2 py-1 font-mono text-xs text-zinc-700",
				children: ["allowedModels = ", allowedModelsPreview]
			}),
			showCreate && /* @__PURE__ */ jsxs("div", {
				className: "space-y-2 rounded-md border border-blue-200 bg-blue-50/40 p-3",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 gap-2 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: ["Feature name", /* @__PURE__ */ jsx("input", {
									"aria-label": "New feature name",
									placeholder: "e.g. Support tier",
									className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs",
									value: newName,
									onChange: (e) => {
										const next = e.target.value;
										setNewName(next);
										if (!newKeyEdited) setNewKey(toCamelKey$1(next));
									}
								})]
							}),
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: ["Feature key", /* @__PURE__ */ jsx("input", {
									"aria-label": "New feature key",
									placeholder: "e.g. supportTier",
									className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 font-mono text-xs",
									value: newKey,
									onChange: (e) => {
										setNewKeyEdited(true);
										setNewKey(e.target.value);
									}
								})]
							}),
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: ["Feature type", /* @__PURE__ */ jsxs("select", {
									"aria-label": "New feature type",
									className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs",
									value: newType,
									onChange: (e) => setNewType(e.target.value),
									children: [
										/* @__PURE__ */ jsx("option", {
											value: "boolean",
											children: "Boolean (on/off)"
										}),
										/* @__PURE__ */ jsx("option", {
											value: "number",
											children: "Number"
										}),
										/* @__PURE__ */ jsx("option", {
											value: "string",
											children: "Text (string)"
										}),
										/* @__PURE__ */ jsx("option", {
											value: "single_select",
											children: "Single-select (enum)"
										}),
										/* @__PURE__ */ jsx("option", {
											value: "multi_select",
											children: "Multi-select (enum)"
										})
									]
								})]
							})
						]
					}),
					isSelectFeatureType(newType) && /* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: ["Allowed options (comma-separated)", /* @__PURE__ */ jsx("input", {
							"aria-label": "New feature options",
							placeholder: "e.g. email, priority, dedicated",
							className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs",
							value: newOptionsRaw,
							onChange: (e) => setNewOptionsRaw(e.target.value)
						})]
					}),
					createError && /* @__PURE__ */ jsx("p", {
						role: "alert",
						className: "text-xs text-red-700",
						children: createError
					}),
					/* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "sm",
						disabled: createFeature.isPending,
						onClick: () => void handleCreateAndAdd(),
						children: createFeature.isPending ? STRINGS.state.saving : "Save feature & add"
					})
				]
			}),
			!featuresQuery.isPending && catalog.length === 0 && !showCreate && /* @__PURE__ */ jsx("p", {
				className: "rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900",
				children: "No features configured yet. Configure a feature first (boolean, number, text, single-select, or multi-select) before assigning it to plans."
			}),
			availableFeatures.length > 0 && /* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ jsx("select", {
					"aria-label": `Select feature for ${idPrefix}`,
					className: "box-border h-8 min-w-[220px] flex-1 rounded-md border border-zinc-300 px-2 text-xs",
					value: chosenFeature?.key ?? "",
					onChange: (e) => setSelectedKey(e.target.value),
					children: availableFeatures.map((f) => /* @__PURE__ */ jsxs("option", {
						value: f.key,
						children: [
							f.name,
							" (",
							f.key,
							" · ",
							featureValueTypeLabel(f.valueType),
							")"
						]
					}, f.id))
				}), /* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "sm",
					variant: "secondary",
					onClick: handleAddSelected,
					children: "Add feature"
				})]
			}),
			value.length === 0 && emptyMessage && /* @__PURE__ */ jsx("p", {
				className: "text-xs text-zinc-500",
				children: emptyMessage
			}),
			value.map((ent, idx) => {
				const def = defsByKey.get(ent.key);
				const rowType = def?.valueType ?? ent.kind;
				const baseVal = baseValues?.[ent.key];
				return /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-2",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "min-w-[160px]",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap items-center gap-1.5",
							children: [
								/* @__PURE__ */ jsx("span", {
									className: "text-xs font-medium text-zinc-900",
									children: def ? def.name : ent.key
								}),
								/* @__PURE__ */ jsx("span", {
									className: "font-mono text-[11px] text-zinc-500",
									children: ent.key
								}),
								def ? /* @__PURE__ */ jsx("span", {
									className: "rounded bg-zinc-200 px-1.5 py-0.5 text-[10px] font-medium text-zinc-700",
									children: featureValueTypeLabel(def.valueType)
								}) : /* @__PURE__ */ jsx("span", {
									className: "rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800",
									children: "Unregistered"
								})
							]
						}), baseVal !== void 0 && /* @__PURE__ */ jsxs("p", {
							className: "text-[11px] text-zinc-500",
							children: ["Plan default: ", formatEntitlementValue(baseVal)]
						})]
					}), /* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [!def ? /* @__PURE__ */ jsx("span", {
							className: "rounded bg-white px-2 py-1 font-mono text-xs text-zinc-700 ring-1 ring-zinc-200",
							children: ent.kind === "multi_select" ? formatEntitlementValue(ent.selectedValues ?? []) : ent.value || "—"
						}) : rowType === "boolean" ? /* @__PURE__ */ jsxs("select", {
							"aria-label": `${def.name} value`,
							className: "box-border h-8 rounded-md border border-zinc-300 bg-white px-2 text-xs",
							value: ent.value === "true" ? "true" : "false",
							onChange: (e) => updateEntry(idx, {
								kind: "boolean",
								value: e.target.value
							}),
							children: [/* @__PURE__ */ jsx("option", {
								value: "true",
								children: "true"
							}), /* @__PURE__ */ jsx("option", {
								value: "false",
								children: "false"
							})]
						}) : rowType === "number" ? /* @__PURE__ */ jsx("input", {
							"aria-label": `${def.name} value`,
							type: "number",
							className: "box-border h-8 w-28 rounded-md border border-zinc-300 bg-white px-2 text-xs",
							value: ent.value,
							onChange: (e) => updateEntry(idx, {
								kind: "number",
								value: e.target.value
							})
						}) : rowType === "single_select" ? /* @__PURE__ */ jsx("select", {
							"aria-label": `${def.name} value`,
							className: "box-border h-8 rounded-md border border-zinc-300 bg-white px-2 text-xs",
							value: def.options.includes(ent.value) ? ent.value : def.options[0] ?? "",
							onChange: (e) => updateEntry(idx, {
								kind: "single_select",
								value: e.target.value
							}),
							children: def.options.map((opt) => /* @__PURE__ */ jsx("option", {
								value: opt,
								children: opt
							}, opt))
						}) : rowType === "multi_select" ? /* @__PURE__ */ jsx("div", {
							className: "flex flex-wrap gap-1.5",
							children: def.options.map((opt) => {
								const selected = ent.selectedValues ?? [];
								const checked = selected.includes(opt);
								return /* @__PURE__ */ jsxs("label", {
									className: `inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs ${checked ? "border-blue-500 bg-blue-50 text-blue-900" : "border-zinc-300 bg-white text-zinc-700"}`,
									children: [/* @__PURE__ */ jsx("input", {
										type: "checkbox",
										checked,
										onChange: () => {
											const next = checked ? selected.filter((x) => x !== opt) : [...selected, opt];
											updateEntry(idx, {
												kind: "multi_select",
												value: next.join(", "),
												selectedValues: next
											});
										}
									}), opt]
								}, opt);
							})
						}) : /* @__PURE__ */ jsx("input", {
							"aria-label": `${def.name} value`,
							type: "text",
							className: "box-border h-8 w-48 rounded-md border border-zinc-300 bg-white px-2 text-xs",
							value: ent.value,
							onChange: (e) => updateEntry(idx, {
								kind: "string",
								value: e.target.value
							})
						}), /* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "sm",
							variant: "ghost",
							onClick: () => onChange(value.filter((_, i) => i !== idx)),
							children: STRINGS.targets.remove
						})]
					})]
				}, `${ent.key}-${idx}`);
			})
		]
	});
}
// src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/OverviewSubTab.tsx
function OverviewSubTab({ orgId }) {
	const org = useTokenSvcOrg(orgId);
	const update = useUpdateOrg(orgId);
	const plans = usePlans();
	const orgPlan = useOrgPlan(orgId);
	const assignPlan = useAssignOrgPlan(orgId);
	const unassignPlan = useUnassignOrgPlan(orgId);
	const entitlements = useAdminOrgEntitlements(orgId);
	const [submitError, setSubmitError] = useState(null);
	const [selectedPlanSlug, setSelectedPlanSlug] = useState("");
	const [applyDefaults, setApplyDefaults] = useState(true);
	const [overrideRows, setOverrideRows] = useState([]);
	const [planError, setPlanError] = useState(null);
	const { register, handleSubmit, reset, formState } = useForm({ values: org.data ? {
		name: org.data.name,
		isActive: org.data.isActive,
		billingExportDayOfMonth: org.data.billingExportDayOfMonth
	} : void 0 });
	if (org.isPending) return /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.nav.overview }), /* @__PURE__ */ jsx("p", {
		className: "text-sm text-zinc-500",
		children: STRINGS.state.loading
	})] });
	if (org.isError) return /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.nav.overview }), /* @__PURE__ */ jsx("p", {
		className: "text-sm text-red-700",
		role: "alert",
		children: STRINGS.state.networkError
	})] });
	const onSubmit = handleSubmit(async (vals) => {
		setSubmitError(null);
		try {
			const updated = await update.mutateAsync(vals);
			reset({
				name: updated.name,
				isActive: updated.isActive,
				billingExportDayOfMonth: updated.billingExportDayOfMonth
			});
		} catch (err) {
			setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	});
	const planOptions = plans.data?.items ?? [];
	const activeAssignment = orgPlan.data ?? null;
	const snap = entitlements.data ?? null;
	const chosenPlan = planOptions.find((p) => p.slug === (selectedPlanSlug || planOptions[0]?.slug)) ?? null;
	async function handleAssignPlan(e) {
		e.preventDefault();
		setPlanError(null);
		const chosenSlug = selectedPlanSlug || planOptions[0]?.slug || "";
		if (!chosenSlug) {
			setPlanError("Select a plan");
			return;
		}
		const entitlementOverrides = entitlementEntriesToRecord(overrideRows);
		try {
			await assignPlan.mutateAsync({
				planSlug: chosenSlug,
				applyDefaults,
				...Object.keys(entitlementOverrides).length > 0 ? { entitlementOverrides } : {}
			});
			setOverrideRows([]);
		} catch (err) {
			setPlanError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.nav.overview }), /* @__PURE__ */ jsxs("form", {
			className: "space-y-3",
			onSubmit,
			children: [
				/* @__PURE__ */ jsxs("label", {
					className: "block text-sm",
					children: [STRINGS.fields.name, /* @__PURE__ */ jsx("input", {
						className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-3",
						...register("name")
					})]
				}),
				/* @__PURE__ */ jsxs("label", {
					className: "flex items-center gap-2 text-sm",
					children: [
						/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							...register("isActive")
						}),
						" ",
						STRINGS.fields.active
					]
				}),
				/* @__PURE__ */ jsxs("label", {
					className: "block text-sm",
					children: [STRINGS.fields.billingDay, /* @__PURE__ */ jsx("input", {
						type: "number",
						min: 1,
						max: 28,
						className: "mt-1 box-border block h-9 w-32 rounded-md border border-zinc-300 px-3",
						...register("billingExportDayOfMonth", { valueAsNumber: true })
					})]
				}),
				submitError && /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "mt-2 text-sm text-red-700",
					children: submitError
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "submit",
					disabled: !formState.isDirty || update.isPending,
					children: update.isPending ? STRINGS.state.saving : STRINGS.cta.save
				})
			]
		})] }), (activeAssignment || planOptions.length > 0 || snap && (Object.keys(snap.entitlements).length > 0 || snap.meterCaps.length > 0)) && /* @__PURE__ */ jsxs(Card, { children: [
			/* @__PURE__ */ jsxs("div", {
				className: "mb-3 flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.plans.assignTitle }), /* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ jsx("span", {
						className: "rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-800",
						children: activeAssignment ? `${activeAssignment.plan.name} (${activeAssignment.plan.slug})` : STRINGS.plans.noPlanAssigned
					}), activeAssignment && /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "sm",
						variant: "ghost",
						disabled: unassignPlan.isPending,
						onClick: () => void unassignPlan.mutateAsync(),
						children: STRINGS.plans.unassignPlan
					})]
				})]
			}),
			planOptions.length > 0 && /* @__PURE__ */ jsxs("form", {
				className: "mb-4 space-y-2.5",
				onSubmit: (e) => void handleAssignPlan(e),
				children: [
					/* @__PURE__ */ jsxs("label", {
						className: "block max-w-md text-xs",
						children: [STRINGS.plans.assignedPlan, /* @__PURE__ */ jsx("select", {
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
							value: selectedPlanSlug || planOptions[0]?.slug || "",
							onChange: (e) => setSelectedPlanSlug(e.target.value),
							children: planOptions.map((p) => /* @__PURE__ */ jsxs("option", {
								value: p.slug,
								children: [
									p.name,
									" (",
									p.slug,
									")"
								]
							}, p.id))
						})]
					}),
					/* @__PURE__ */ jsx(FeatureEntitlementsEditor, {
						idPrefix: "org-plan-override",
						title: "Custom feature overrides (optional)",
						emptyMessage: "No overrides — organization will inherit all selected plan defaults.",
						value: overrideRows,
						onChange: setOverrideRows,
						baseValues: chosenPlan?.entitlements
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "flex items-center gap-2 text-xs",
						children: [/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							checked: applyDefaults,
							onChange: (e) => setApplyDefaults(e.target.checked)
						}), STRINGS.plans.applyDefaults]
					}),
					planError && /* @__PURE__ */ jsx("p", {
						role: "alert",
						className: "text-sm text-red-700",
						children: planError
					}),
					/* @__PURE__ */ jsx(Button, {
						type: "submit",
						size: "sm",
						disabled: assignPlan.isPending,
						children: STRINGS.plans.assignPlan
					})
				]
			}),
			snap && Object.keys(snap.entitlements).length > 0 && /* @__PURE__ */ jsx("div", {
				className: "mb-3 flex flex-wrap gap-2",
				children: Object.entries(snap.entitlements).map(([k, v]) => /* @__PURE__ */ jsxs("span", {
					className: "rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "font-mono",
							children: k
						}),
						": ",
						formatEntitlementValue(v)
					]
				}, k))
			}),
			snap && snap.meterCaps.length > 0 && /* @__PURE__ */ jsx("div", {
				className: "space-y-2",
				children: snap.meterCaps.map((cap) => {
					const pct = Math.min(100, Math.max(0, cap.utilizationPercent ?? 0));
					const barColor = cap.hardCapExceeded ? "bg-red-600" : cap.softCapExceeded || pct >= 80 ? "bg-amber-500" : "bg-emerald-600";
					return /* @__PURE__ */ jsxs("div", {
						className: "space-y-1 text-xs",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ jsx("span", {
								className: "font-medium",
								children: cap.meterSlug
							}), /* @__PURE__ */ jsxs("span", { children: [
								cap.usedDecimal,
								" / ",
								cap.hardCapDecimal ?? cap.softCapDecimal ?? "∞",
								" ",
								cap.unit
							] })]
						}), /* @__PURE__ */ jsx("div", {
							className: "h-2 w-full overflow-hidden rounded-full bg-zinc-200",
							children: /* @__PURE__ */ jsx("div", {
								className: `h-full ${barColor}`,
								style: { width: `${pct}%` }
							})
						})]
					}, cap.capId);
				})
			})
		] })]
	});
}
// src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/KeysSubTab.tsx
function KeysSubTab({ orgId }) {
	const keys = useOrgApiKeys(orgId);
	const create = useCreateOrgApiKey(orgId);
	const revoke = useRevokeOrgApiKey(orgId);
	const [name, setName] = useState("");
	const [issued, setIssued] = useState(null);
	const [copied, setCopied] = useState(false);
	const [copyError, setCopyError] = useState(null);
	const [createError, setCreateError] = useState(null);
	const copiedTimerRef = useRef(null);
	useEffect(() => {
		if (!copied) return;
		copiedTimerRef.current = setTimeout(() => setCopied(false), 1500);
		return () => {
			if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
		};
	}, [copied]);
	const handleCopy = async () => {
		if (!issued) return;
		setCopyError(null);
		try {
			await navigator.clipboard.writeText(issued.plaintext);
			setCopied(true);
		} catch {
			setCopyError(STRINGS.state.copyFailed);
		}
	};
	const handleCreate = async (e) => {
		e.preventDefault();
		if (!name.trim()) return;
		setCreateError(null);
		try {
			const k = await create.mutateAsync({ name: name.trim() });
			setIssued(k);
			setCopied(false);
			setCopyError(null);
			setName("");
		} catch (err) {
			setCreateError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	};
	return /* @__PURE__ */ jsxs(Card, { children: [
		/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.nav.keys }),
		issued && /* @__PURE__ */ jsxs("div", {
			className: "mb-4 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm",
			children: [
				/* @__PURE__ */ jsx("div", {
					className: "mb-1 font-semibold",
					children: STRINGS.apiKey.plaintextOnce
				}),
				/* @__PURE__ */ jsx("code", {
					className: "break-all",
					children: issued.plaintext
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "mt-2 flex gap-2",
					children: [/* @__PURE__ */ jsx(Button, {
						size: "sm",
						variant: "secondary",
						onClick: handleCopy,
						children: copied ? STRINGS.cta.copied : STRINGS.cta.copy
					}), /* @__PURE__ */ jsx(Button, {
						size: "sm",
						variant: "secondary",
						onClick: () => setIssued(null),
						children: STRINGS.cta.done
					})]
				}),
				copyError && /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "mt-2 text-sm text-red-700",
					children: copyError
				})
			]
		}),
		/* @__PURE__ */ jsxs("form", {
			className: "mb-4 flex gap-2",
			onSubmit: handleCreate,
			children: [
				/* @__PURE__ */ jsx("label", {
					className: "sr-only",
					htmlFor: "key-label-input",
					children: STRINGS.fields.keyLabel
				}),
				/* @__PURE__ */ jsx("input", {
					id: "key-label-input",
					"aria-label": STRINGS.fields.keyLabel,
					className: "h-9 flex-1 rounded-md border border-zinc-300 px-3 text-sm",
					placeholder: STRINGS.placeholders.keyLabel,
					value: name,
					onChange: (e) => setName(e.target.value)
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "submit",
					disabled: create.isPending || !name.trim(),
					children: STRINGS.cta.issueKey
				})
			]
		}),
		createError && /* @__PURE__ */ jsx("p", {
			role: "alert",
			className: "mb-3 text-sm text-red-700",
			children: createError
		}),
		revoke.isError && /* @__PURE__ */ jsxs("p", {
			role: "alert",
			className: "mb-3 text-sm text-red-700",
			children: [
				STRINGS.state.couldntRevoke,
				" ",
				revoke.variables.name,
				". ",
				parseTokenSvcError(revoke.error).message
			]
		}),
		keys.isPending && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.loading
		}),
		keys.isError && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-red-700",
			role: "alert",
			children: STRINGS.state.networkError
		}),
		keys.data && keys.data.items.length === 0 && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.empty
		}),
		keys.data && keys.data.items.length > 0 && /* @__PURE__ */ jsx("ul", {
			className: "divide-y divide-zinc-200",
			children: keys.data.items.map((k) => /* @__PURE__ */ jsxs("li", {
				className: "flex items-center justify-between py-2 text-sm",
				children: [/* @__PURE__ */ jsxs("span", { children: [
					/* @__PURE__ */ jsx("code", {
						className: "text-xs",
						children: k.keyPrefix
					}),
					" · ",
					k.name,
					" · ",
					k.scope,
					k.revokedAt && /* @__PURE__ */ jsx("span", {
						className: "ml-2 text-zinc-500",
						children: STRINGS.state.revoked
					})
				] }), !k.revokedAt && /* @__PURE__ */ jsx(Button, {
					size: "sm",
					variant: "danger",
					onClick: () => revoke.mutate({
						keyId: k.id,
						name: k.name
					}),
					disabled: revoke.isPending,
					children: STRINGS.cta.revoke
				})]
			}, k.id))
		})
	] });
}
// src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/WebhooksSubTab.tsx
var ALL_ALERT_EVENTS = Object.values(WebhookEventTypeENUM).filter((e) => e !== WebhookEventTypeENUM.WEBHOOK_TEST);
function WebhooksSubTab({ orgId }) {
	const cfg = useOrgWebhooks(orgId);
	const update = useUpdateOrgWebhooks(orgId);
	const deliveries = useOrgWebhookDeliveriesInfinite(orgId);
	const replay = useReplayOrgWebhookDelivery(orgId);
	const testWebhook = useTestOrgWebhook(orgId);
	const [submitError, setSubmitError] = useState(null);
	const [testResult, setTestResult] = useState(null);
	const [inspectedDeliveryId, setInspectedDeliveryId] = useState(null);
	const [selectedEventsDraft, setSelectedEventsDraft] = useState(null);
	const { register, handleSubmit, reset, setValue, formState } = useForm({ values: cfg.data ? {
		alertWebhookUrl: cfg.data.alertWebhookUrl ?? void 0,
		billingWebhookUrl: cfg.data.billingWebhookUrl ?? void 0,
		emailRecipients: cfg.data.emailRecipients,
		billingExportDayOfMonth: cfg.data.billingExportDayOfMonth
	} : void 0 });
	if (cfg.isPending) return /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.nav.webhooks }), /* @__PURE__ */ jsx("p", {
		className: "text-sm text-zinc-500",
		children: STRINGS.state.loading
	})] });
	if (cfg.isError) return /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.nav.webhooks }), /* @__PURE__ */ jsx("p", {
		className: "text-sm text-red-700",
		role: "alert",
		children: STRINGS.state.networkError
	})] });
	const activeFilter = selectedEventsDraft !== null ? selectedEventsDraft : cfg.data.alertEventFilter ?? [];
	const filterDirty = selectedEventsDraft !== null;
	function toggleEvent(ev) {
		const next = activeFilter.includes(ev) ? activeFilter.filter((item) => item !== ev) : [...activeFilter, ev];
		setSelectedEventsDraft(next);
	}
	const onSubmit = handleSubmit(async (vals) => {
		setSubmitError(null);
		try {
			await update.mutateAsync({
				...vals,
				alertWebhookUrl: vals.alertWebhookUrl?.trim() || null,
				billingWebhookUrl: vals.billingWebhookUrl?.trim() || null,
				...selectedEventsDraft !== null ? { alertEventFilter: selectedEventsDraft.length > 0 ? selectedEventsDraft : null } : {}
			});
			setSelectedEventsDraft(null);
			reset({
				...vals,
				alertWebhookSecret: void 0,
				billingWebhookSecret: void 0
			});
			setValue("alertWebhookSecret", "", {
				shouldDirty: false,
				shouldTouch: false
			});
			setValue("billingWebhookSecret", "", {
				shouldDirty: false,
				shouldTouch: false
			});
		} catch (err) {
			setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	});
	async function handleTestWebhook() {
		setTestResult(null);
		try {
			const res = await testWebhook.mutateAsync({ message: "Test ping from token-svc-ui" });
			const statusCode = res.delivery.httpStatus ?? "—";
			setTestResult(res.delivered ? {
				ok: true,
				text: `Delivered (${statusCode})`
			} : {
				ok: false,
				text: res.delivery.errorMessage || `Failed (${statusCode})`
			});
		} catch (err) {
			setTestResult({
				ok: false,
				text: parseTokenSvcError(err).message || STRINGS.state.couldntSave
			});
		}
	}
	const deliveryRows = deliveries.data?.pages.flatMap((p) => p.items) ?? [];
	const canSendTest = Boolean(cfg.data.alertWebhookUrl && cfg.data.alertWebhookConfigured);
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.nav.webhooks }), /* @__PURE__ */ jsxs("form", {
			className: "space-y-3",
			onSubmit,
			children: [
				/* @__PURE__ */ jsxs("label", {
					className: "block text-sm",
					children: [STRINGS.fields.alertWebhookUrl, /* @__PURE__ */ jsx("input", {
						className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-3",
						...register("alertWebhookUrl")
					})]
				}),
				/* @__PURE__ */ jsxs("label", {
					className: "block text-sm",
					children: [
						STRINGS.fields.alertWebhookSecret,
						/* @__PURE__ */ jsx("input", {
							type: "password",
							autoComplete: "new-password",
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-3",
							...register("alertWebhookSecret", { setValueAs: (v) => v === "" ? void 0 : v })
						}),
						/* @__PURE__ */ jsx("span", {
							className: "text-xs text-zinc-500",
							children: cfg.data.alertWebhookConfigured ? STRINGS.state.configured : STRINGS.state.notConfigured
						})
					]
				}),
				/* @__PURE__ */ jsxs("fieldset", {
					className: "rounded-md border border-zinc-200 p-3",
					children: [
						/* @__PURE__ */ jsx("legend", {
							className: "px-1 text-xs font-medium text-zinc-700",
							children: STRINGS.webhooks.eventFilterLabel
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mb-2 text-xs text-zinc-500",
							children: STRINGS.webhooks.eventFilterHint
						}),
						/* @__PURE__ */ jsx("div", {
							className: "grid grid-cols-1 gap-1.5 sm:grid-cols-2",
							children: ALL_ALERT_EVENTS.map((ev) => /* @__PURE__ */ jsxs("label", {
								className: "inline-flex items-center gap-2 text-xs",
								children: [/* @__PURE__ */ jsx("input", {
									type: "checkbox",
									checked: activeFilter.includes(ev),
									onChange: () => toggleEvent(ev)
								}), /* @__PURE__ */ jsx("span", {
									className: "font-mono",
									children: ev
								})]
							}, ev))
						})
					]
				}),
				/* @__PURE__ */ jsxs("label", {
					className: "block text-sm",
					children: [STRINGS.fields.billingWebhookUrl, /* @__PURE__ */ jsx("input", {
						className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-3",
						...register("billingWebhookUrl")
					})]
				}),
				/* @__PURE__ */ jsxs("label", {
					className: "block text-sm",
					children: [
						STRINGS.fields.billingWebhookSecret,
						/* @__PURE__ */ jsx("input", {
							type: "password",
							autoComplete: "new-password",
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-3",
							...register("billingWebhookSecret", { setValueAs: (v) => v === "" ? void 0 : v })
						}),
						/* @__PURE__ */ jsx("span", {
							className: "text-xs text-zinc-500",
							children: cfg.data.billingWebhookConfigured ? STRINGS.state.configured : STRINGS.state.notConfigured
						})
					]
				}),
				submitError && /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "mt-2 text-sm text-red-700",
					children: submitError
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: !formState.isDirty && !filterDirty || update.isPending,
							children: update.isPending ? STRINGS.state.saving : STRINGS.cta.save
						}),
						/* @__PURE__ */ jsx(Button, {
							type: "button",
							variant: "secondary",
							disabled: !canSendTest || testWebhook.isPending,
							onClick: () => void handleTestWebhook(),
							children: testWebhook.isPending ? STRINGS.webhooks.sendingTest : STRINGS.webhooks.sendTest
						}),
						testResult && /* @__PURE__ */ jsx("span", {
							role: "status",
							className: `rounded-full px-2 py-0.5 text-xs font-medium ${testResult.ok ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`,
							children: testResult.text
						})
					]
				})
			]
		})] }), deliveryRows.length > 0 && /* @__PURE__ */ jsxs(Card, { children: [
			/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.webhooks.deliveriesTitle }),
			/* @__PURE__ */ jsxs("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ jsx("thead", {
					className: "text-left text-xs uppercase text-zinc-500",
					children: /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.webhooks.eventType
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.status
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: STRINGS.webhooks.httpStatus
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: STRINGS.webhooks.latency
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: STRINGS.fields.attempts
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: "Actions"
						})
					] })
				}), /* @__PURE__ */ jsx("tbody", { children: deliveryRows.map((d) => {
					const isInspected = inspectedDeliveryId === d.id;
					return /* @__PURE__ */ jsxs("tr", {
						className: "border-t border-zinc-200 align-top",
						children: [
							/* @__PURE__ */ jsx("td", {
								className: "py-1 font-mono text-xs",
								children: d.eventType
							}),
							/* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("span", {
								className: `rounded-full px-2 py-0.5 text-xs font-medium ${d.status === WebhookDeliveryStatusENUM.DELIVERED ? "bg-green-100 text-green-800" : d.status === WebhookDeliveryStatusENUM.SKIPPED ? "bg-zinc-200 text-zinc-700" : "bg-red-100 text-red-800"}`,
								children: d.status
							}) }),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: d.httpStatus ?? "—"
							}),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: d.latencyMs !== null ? `${d.latencyMs}ms` : "—"
							}),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: d.attempts
							}),
							/* @__PURE__ */ jsxs("td", {
								className: "py-1 text-right",
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "inline-flex gap-1",
										children: [/* @__PURE__ */ jsx(Button, {
											type: "button",
											size: "sm",
											variant: "ghost",
											onClick: () => setInspectedDeliveryId(isInspected ? null : d.id),
											children: isInspected ? STRINGS.targets.hideOutput : STRINGS.targets.inspect
										}), /* @__PURE__ */ jsx(Button, {
											type: "button",
											size: "sm",
											variant: "ghost",
											disabled: replay.isPending,
											onClick: () => {
												replay.mutate(d.id);
											},
											children: STRINGS.webhooks.replay
										})]
									}),
									replay.isError && replay.variables === d.id && /* @__PURE__ */ jsx("p", {
										role: "alert",
										className: "mt-1 rounded bg-red-50 px-2 py-1 text-left text-xs text-red-700",
										children: replay.error instanceof Error ? replay.error.message : "Replay failed"
									}),
									isInspected && /* @__PURE__ */ jsxs("div", {
										className: "mt-2 text-left",
										children: [d.errorMessage && /* @__PURE__ */ jsx("p", {
											role: "alert",
											className: "mb-1 rounded bg-red-50 px-2 py-1 text-xs text-red-700",
											children: d.errorMessage
										}), /* @__PURE__ */ jsx("pre", {
											className: "max-h-48 overflow-auto rounded bg-zinc-900 p-2 text-xs text-zinc-100",
											children: JSON.stringify(d.payload, null, 2)
										})]
									})
								]
							})
						]
					}, d.id);
				}) })]
			}),
			/* @__PURE__ */ jsx(LoadMore, { query: deliveries })
		] })]
	});
}
// src/components/shared/UsdInput.tsx
function UsdInput({ id, value, onChange, ariaLabel, placeholder = "0.00", required, disabled, allowNegative = false, minCents, className, error: externalError }) {
	const autoId = useId();
	const inputId = id ?? autoId;
	const errorId = `${inputId}-error`;
	let localError = null;
	if (value.trim() !== "") {
		const parsed = parseUsdToCents(value, { allowNegative });
		if ("error" in parsed) localError = usdParseErrorMessage(parsed.error);
		else if (minCents !== void 0 && parsed.cents < minCents) localError = STRINGS.money.minAmount(centsToUsdInput(minCents));
	}
	const displayedError = externalError ?? localError;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("w-full", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "relative flex items-center",
			children: [/* @__PURE__ */ jsx("span", {
				"aria-hidden": "true",
				className: "pointer-events-none absolute left-2.5 select-none text-sm text-zinc-500",
				children: "$"
			}), /* @__PURE__ */ jsx("input", {
				id: inputId,
				type: "text",
				inputMode: "decimal",
				"aria-label": ariaLabel,
				"aria-invalid": Boolean(displayedError),
				"aria-describedby": displayedError ? errorId : void 0,
				required,
				disabled,
				placeholder,
				value,
				onChange: (e) => onChange(e.target.value),
				onBlur: () => {
					if (value.trim() === "" || localError) return;
					const parsed = parseUsdToCents(value, { allowNegative });
					if (!("error" in parsed)) onChange(centsToUsdInput(parsed.cents));
				},
				className: cn("box-border block h-9 w-full rounded-md border border-zinc-300 bg-white pl-6 pr-2.5 text-sm text-zinc-900 disabled:bg-zinc-100", displayedError && "border-red-500")
			})]
		}), displayedError && /* @__PURE__ */ jsx("span", {
			id: errorId,
			role: "alert",
			className: "mt-1 block text-xs text-red-700",
			children: displayedError
		})]
	});
}
// src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/CreditsSubTab.tsx
var DEFAULT_ACTOR_ID$1 = "00000000-0000-4000-8000-000000000001";
function makeIdempotencyKey$1() {
	if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
	return `grant-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
function CreditPolicyForm({ orgId, initialPolicy, activePeg }) {
	const updatePolicy = useUpdateOrgCreditPolicy(orgId);
	const toUsd = (raw) => {
		if (!raw || !activePeg) return "";
		return centsToUsdInput(creditsToUsdCents(raw, activePeg));
	};
	const [billingMode, setBillingMode] = useState(initialPolicy?.billingMode ?? BillingModeENUM.PREPAID);
	const [billingPeriod, setBillingPeriod] = useState(initialPolicy?.billingPeriod ?? CreditBillingPeriodENUM.MONTHLY);
	const [allotmentCredits, setAllotmentCredits] = useState(initialPolicy?.allotmentCredits ?? "0");
	const [overageCapCredits, setOverageCapCredits] = useState(initialPolicy?.overageCapCredits ?? "");
	const [rolloverPercent, setRolloverPercent] = useState(String(initialPolicy?.rolloverPercent ?? 0));
	const [thresholdPercents, setThresholdPercents] = useState((initialPolicy?.thresholdPercents ?? [80, 95]).join(","));
	const [dailyCutoffCredits, setDailyCutoffCredits] = useState(initialPolicy?.dailyCutoffCredits ?? "");
	const [weeklyCutoffCredits, setWeeklyCutoffCredits] = useState(initialPolicy?.weeklyCutoffCredits ?? "");
	const [dailyWarningCredits, setDailyWarningCredits] = useState(initialPolicy?.dailyWarningCredits ?? "");
	const [weeklyWarningCredits, setWeeklyWarningCredits] = useState(initialPolicy?.weeklyWarningCredits ?? "");
	const [policyUsd, setPolicyUsd] = useState({
		allotment: "",
		overage: "",
		dailyCutoff: "",
		weeklyCutoff: "",
		dailyWarning: "",
		weeklyWarning: ""
	});
	const [dirtyUsd, setDirtyUsd] = useState({});
	const [policyMsg, setPolicyMsg] = useState(null);
	const [policyErr, setPolicyErr] = useState(null);
	const displayedUsd = (key, rawValue) => dirtyUsd[key] ? policyUsd[key] : toUsd(rawValue);
	function resolveField(key, label, rawFallback, allowNull) {
		if (!activePeg || !dirtyUsd[key]) {
			const trimmed = rawFallback.trim();
			return {
				ok: true,
				value: trimmed === "" ? allowNull ? null : "0" : trimmed
			};
		}
		const v = policyUsd[key].trim();
		if (v === "") return {
			ok: true,
			value: allowNull ? null : "0"
		};
		const parsed = parseUsdToCents(v);
		if ("error" in parsed) return {
			ok: false,
			error: `${label}: ${usdParseErrorMessage(parsed.error)}`
		};
		return {
			ok: true,
			value: roundDivBigInt(parsed.cents * MICROS_PER_CENT, BigInt(activePeg)).toString()
		};
	}
	async function handlePolicySubmit(e) {
		e.preventDefault();
		setPolicyErr(null);
		setPolicyMsg(null);
		const parsedThresholds = thresholdPercents.split(",").map((s) => s.trim()).filter(Boolean).map((s) => Number(s)).filter((n) => Number.isFinite(n));
		const rAllot = resolveField("allotment", STRINGS.credits.allotment, allotmentCredits, false);
		if (!rAllot.ok) {
			setPolicyErr(rAllot.error);
			return;
		}
		const rOverage = billingMode === BillingModeENUM.POSTPAID ? resolveField("overage", STRINGS.credits.overageCap, overageCapCredits, true) : {
			ok: true,
			value: null
		};
		if (!rOverage.ok) {
			setPolicyErr(rOverage.error);
			return;
		}
		const rDc = resolveField("dailyCutoff", STRINGS.credits.dailyCutoff, dailyCutoffCredits, true);
		if (!rDc.ok) {
			setPolicyErr(rDc.error);
			return;
		}
		const rWc = resolveField("weeklyCutoff", STRINGS.credits.weeklyCutoff, weeklyCutoffCredits, true);
		if (!rWc.ok) {
			setPolicyErr(rWc.error);
			return;
		}
		const rDw = resolveField("dailyWarning", STRINGS.credits.dailyWarning, dailyWarningCredits, true);
		if (!rDw.ok) {
			setPolicyErr(rDw.error);
			return;
		}
		const rWw = resolveField("weeklyWarning", STRINGS.credits.weeklyWarning, weeklyWarningCredits, true);
		if (!rWw.ok) {
			setPolicyErr(rWw.error);
			return;
		}
		try {
			await updatePolicy.mutateAsync({
				billingMode,
				billingPeriod,
				allotmentCredits: rAllot.value ?? "0",
				overageCapCredits: rOverage.value,
				rolloverPercent: Number(rolloverPercent) || 0,
				thresholdPercents: parsedThresholds,
				dailyCutoffCredits: rDc.value,
				weeklyCutoffCredits: rWc.value,
				dailyWarningCredits: rDw.value,
				weeklyWarningCredits: rWw.value
			});
			setPolicyMsg(STRINGS.state.saved);
			setDirtyUsd({});
		} catch (err) {
			setPolicyErr(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	const usdFields = [
		{
			key: "allotment",
			label: STRINGS.credits.allotment,
			rawLabel: STRINGS.credits.allotmentCredits,
			rawValue: allotmentCredits,
			setRaw: setAllotmentCredits
		},
		{
			key: "overage",
			label: STRINGS.credits.overageCap,
			rawLabel: STRINGS.credits.overageCapCredits,
			rawValue: overageCapCredits,
			setRaw: setOverageCapCredits,
			placeholder: "Unlimited"
		},
		{
			key: "dailyCutoff",
			label: STRINGS.credits.dailyCutoff,
			rawLabel: STRINGS.credits.dailyCutoffCredits,
			rawValue: dailyCutoffCredits,
			setRaw: setDailyCutoffCredits,
			placeholder: "None"
		},
		{
			key: "weeklyCutoff",
			label: STRINGS.credits.weeklyCutoff,
			rawLabel: STRINGS.credits.weeklyCutoffCredits,
			rawValue: weeklyCutoffCredits,
			setRaw: setWeeklyCutoffCredits,
			placeholder: "None"
		},
		{
			key: "dailyWarning",
			label: STRINGS.credits.dailyWarning,
			rawLabel: STRINGS.credits.dailyWarningCredits,
			rawValue: dailyWarningCredits,
			setRaw: setDailyWarningCredits,
			placeholder: "None"
		},
		{
			key: "weeklyWarning",
			label: STRINGS.credits.weeklyWarning,
			rawLabel: STRINGS.credits.weeklyWarningCredits,
			rawValue: weeklyWarningCredits,
			setRaw: setWeeklyWarningCredits,
			placeholder: "None"
		}
	];
	return /* @__PURE__ */ jsxs("form", {
		className: "grid grid-cols-1 gap-3 sm:grid-cols-2",
		onSubmit: (e) => void handlePolicySubmit(e),
		children: [
			/* @__PURE__ */ jsxs("label", {
				className: "block text-sm",
				children: [STRINGS.credits.billingMode, /* @__PURE__ */ jsxs("select", {
					className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
					value: billingMode,
					onChange: (e) => setBillingMode(e.target.value),
					children: [/* @__PURE__ */ jsx("option", {
						value: BillingModeENUM.PREPAID,
						children: "PREPAID"
					}), /* @__PURE__ */ jsx("option", {
						value: BillingModeENUM.POSTPAID,
						children: "POSTPAID"
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("label", {
				className: "block text-sm",
				children: [STRINGS.credits.billingPeriod, /* @__PURE__ */ jsxs("select", {
					className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
					value: billingPeriod,
					onChange: (e) => setBillingPeriod(e.target.value),
					children: [
						/* @__PURE__ */ jsx("option", {
							value: CreditBillingPeriodENUM.MONTHLY,
							children: "MONTHLY"
						}),
						/* @__PURE__ */ jsx("option", {
							value: CreditBillingPeriodENUM.QUARTERLY,
							children: "QUARTERLY"
						}),
						/* @__PURE__ */ jsx("option", {
							value: CreditBillingPeriodENUM.ANNUALLY,
							children: "ANNUALLY"
						})
					]
				})]
			}),
			usdFields.slice(0, 2).filter((f) => f.key !== "overage" || billingMode === BillingModeENUM.POSTPAID).map((f) => activePeg ? /* @__PURE__ */ jsxs("div", {
				className: "block text-sm",
				children: [
					/* @__PURE__ */ jsx("label", {
						htmlFor: `policy-${f.key}`,
						className: "block",
						children: f.label
					}),
					/* @__PURE__ */ jsx(UsdInput, {
						id: `policy-${f.key}`,
						className: "mt-1",
						placeholder: f.placeholder,
						value: displayedUsd(f.key, f.rawValue),
						onChange: (v) => {
							setPolicyUsd((prev) => ({
								...prev,
								[f.key]: v
							}));
							setDirtyUsd((prev) => ({
								...prev,
								[f.key]: true
							}));
						}
					}),
					displayedUsd(f.key, f.rawValue).trim() && usdToCreditsString(displayedUsd(f.key, f.rawValue), activePeg) !== null && /* @__PURE__ */ jsxs("span", {
						className: "mt-0.5 block text-xs text-zinc-500",
						children: [
							"= ",
							BigInt(usdToCreditsString(displayedUsd(f.key, f.rawValue), activePeg)).toLocaleString("en-US"),
							" credits"
						]
					})
				]
			}, f.key) : /* @__PURE__ */ jsxs("label", {
				className: "block text-sm",
				children: [f.rawLabel, /* @__PURE__ */ jsx("input", {
					className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
					value: f.rawValue,
					onChange: (e) => f.setRaw(e.target.value)
				})]
			}, f.key)),
			/* @__PURE__ */ jsxs("label", {
				className: "block text-sm",
				children: [STRINGS.credits.rolloverPercent, /* @__PURE__ */ jsx("input", {
					className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
					value: rolloverPercent,
					onChange: (e) => setRolloverPercent(e.target.value)
				})]
			}),
			/* @__PURE__ */ jsxs("label", {
				className: "block text-sm",
				children: [STRINGS.credits.thresholdPercents, /* @__PURE__ */ jsx("input", {
					className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
					value: thresholdPercents,
					onChange: (e) => setThresholdPercents(e.target.value)
				})]
			}),
			usdFields.slice(2).map((f) => activePeg ? /* @__PURE__ */ jsxs("div", {
				className: "block text-sm",
				children: [
					/* @__PURE__ */ jsx("label", {
						htmlFor: `policy-${f.key}`,
						className: "block",
						children: f.label
					}),
					/* @__PURE__ */ jsx(UsdInput, {
						id: `policy-${f.key}`,
						className: "mt-1",
						placeholder: f.placeholder,
						value: displayedUsd(f.key, f.rawValue),
						onChange: (v) => {
							setPolicyUsd((prev) => ({
								...prev,
								[f.key]: v
							}));
							setDirtyUsd((prev) => ({
								...prev,
								[f.key]: true
							}));
						}
					}),
					displayedUsd(f.key, f.rawValue).trim() && usdToCreditsString(displayedUsd(f.key, f.rawValue), activePeg) !== null && /* @__PURE__ */ jsxs("span", {
						className: "mt-0.5 block text-xs text-zinc-500",
						children: [
							"= ",
							BigInt(usdToCreditsString(displayedUsd(f.key, f.rawValue), activePeg)).toLocaleString("en-US"),
							" credits"
						]
					})
				]
			}, f.key) : /* @__PURE__ */ jsxs("label", {
				className: "block text-sm",
				children: [f.rawLabel, /* @__PURE__ */ jsx("input", {
					className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
					value: f.rawValue,
					onChange: (e) => f.setRaw(e.target.value)
				})]
			}, f.key)),
			/* @__PURE__ */ jsxs("div", {
				className: "sm:col-span-2",
				children: [
					/* @__PURE__ */ jsx(Button, {
						type: "submit",
						disabled: updatePolicy.isPending,
						children: updatePolicy.isPending ? STRINGS.state.saving : STRINGS.cta.save
					}),
					policyMsg && /* @__PURE__ */ jsx("span", {
						className: "ml-3 text-sm text-green-700",
						children: policyMsg
					}),
					policyErr && /* @__PURE__ */ jsx("p", {
						role: "alert",
						className: "mt-2 text-sm text-red-700",
						children: policyErr
					})
				]
			})
		]
	});
}
function CreditsSubTab({ orgId }) {
	const { config } = useTokenSvc();
	const isBff = config.apiStyle === "bff";
	const balance = useOrgCreditBalance(orgId);
	const policy = useOrgCreditPolicy(orgId);
	const activePeg = useCreditPeg().data?.creditValueMicroCents ?? null;
	const setMetering = useSetOrgCreditMetering(orgId);
	const grants = useOrgCreditGrants(orgId);
	const createGrant = useCreateOrgCreditGrant(orgId);
	const feeSchedules = useOrgFeeSchedules(orgId);
	const createFee = useCreateOrgFeeSchedule(orgId);
	const deleteFee = useDeleteOrgFeeSchedule(orgId);
	const meterCaps = useOrgMeterCaps(orgId);
	const createCap = useCreateOrgMeterCap(orgId);
	const deleteCap = useDeleteOrgMeterCap(orgId);
	const [feeKind, setFeeKind] = useState(ChargeKindENUM.BASE_FEE);
	const [feeCadence, setFeeCadence] = useState(ChargeCadenceENUM.MONTHLY);
	const [feeSku, setFeeSku] = useState("");
	const [feeName, setFeeName] = useState("");
	const [feeAmountUsd, setFeeAmountUsd] = useState("");
	const [feeErr, setFeeErr] = useState(null);
	const [capMeterSlug, setCapMeterSlug] = useState("");
	const [capWindow, setCapWindow] = useState(MeterCapWindowENUM.MONTH);
	const [capSoft, setCapSoft] = useState("");
	const [capHard, setCapHard] = useState("");
	const [capDimKey, setCapDimKey] = useState("");
	const [capDimVal, setCapDimVal] = useState("");
	const [capThresholds, setCapThresholds] = useState("");
	const [capEnforceHard, setCapEnforceHard] = useState(false);
	const policyMeta = policy.data;
	const serverMetered = policyMeta?.metering === "UNMETERED" ? false : policyMeta?.metering === "METERED" ? true : balance.data ? balance.data.configured : null;
	const [meteredDraft, setMeteredDraft] = useState(null);
	const effectiveMetered = meteredDraft ?? serverMetered ?? true;
	const [meteringReason, setMeteringReason] = useState("");
	const [meteringMsg, setMeteringMsg] = useState(null);
	const [meteringErr, setMeteringErr] = useState(null);
	const [grantAmount, setGrantAmount] = useState("");
	const [grantReason, setGrantReason] = useState("");
	const [actorUserId, setActorUserId] = useState(DEFAULT_ACTOR_ID$1);
	const [grantErr, setGrantErr] = useState(null);
	async function handleMeteringSubmit(e) {
		e.preventDefault();
		setMeteringErr(null);
		setMeteringMsg(null);
		try {
			await setMetering.mutateAsync({
				metered: effectiveMetered,
				reason: meteringReason.trim()
			});
			setMeteringReason("");
			setMeteredDraft(null);
			setMeteringMsg(STRINGS.state.saved);
		} catch (err) {
			setMeteringErr(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	async function handleGrantSubmit(e) {
		e.preventDefault();
		setGrantErr(null);
		let resolvedAmount;
		if (activePeg) {
			const parsed = parseUsdToCents(grantAmount, { allowNegative: true });
			if ("error" in parsed) {
				setGrantErr(usdParseErrorMessage(parsed.error));
				return;
			}
			resolvedAmount = roundDivBigInt(parsed.cents * MICROS_PER_CENT, BigInt(activePeg)).toString();
		} else resolvedAmount = grantAmount.trim();
		if (!resolvedAmount) {
			setGrantErr(STRINGS.money.notANumber);
			return;
		}
		try {
			await createGrant.mutateAsync({
				amountCredits: resolvedAmount,
				reason: grantReason.trim(),
				...isBff ? {} : { actorUserId: actorUserId.trim() },
				idempotencyKey: makeIdempotencyKey$1()
			});
			setGrantAmount("");
			setGrantReason("");
		} catch (err) {
			setGrantErr(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	const grantRows = grants.data?.pages.flatMap((p) => p.items) ?? [];
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ jsx(OrgCreditBalanceCard, { orgId }),
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.credits.policyTitle }),
				policy.isPending && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.loading
				}),
				policy.isError && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-red-700",
					role: "alert",
					children: STRINGS.state.networkError
				}),
				!policy.isPending && /* @__PURE__ */ jsx(CreditPolicyForm, {
					orgId,
					initialPolicy: policy.data,
					activePeg
				}, `${orgId}:${policy.dataUpdatedAt}`)
			] }),
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.credits.meteringTitle }), serverMetered !== null && /* @__PURE__ */ jsx("span", {
						className: `rounded-full px-2 py-0.5 text-xs font-medium ${serverMetered ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800"}`,
						children: serverMetered ? STRINGS.credits.metered : "Unmetered (exempt)"
					})]
				}),
				serverMetered === false && /* @__PURE__ */ jsx("p", {
					className: "mt-1 mb-2 text-xs text-zinc-600",
					children: "Credit metering and blocking are bypassed for this organization; usage is still tracked."
				}),
				policyMeta?.meteringReason && /* @__PURE__ */ jsxs("p", {
					className: "mb-3 rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "font-medium text-zinc-800",
							children: "Reason:"
						}),
						" ",
						policyMeta.meteringReason,
						policyMeta.meteringChangedAt && /* @__PURE__ */ jsxs("span", {
							className: "text-zinc-500",
							children: [
								" ",
								"· Updated ",
								new Date(policyMeta.meteringChangedAt).toLocaleString()
							]
						})
					]
				}),
				/* @__PURE__ */ jsxs("form", {
					className: "flex flex-wrap items-end gap-3",
					onSubmit: (e) => void handleMeteringSubmit(e),
					children: [
						/* @__PURE__ */ jsxs("label", {
							className: "block text-sm",
							children: [STRINGS.fields.status, /* @__PURE__ */ jsxs("select", {
								className: "mt-1 block h-9 rounded-md border border-zinc-300 px-3",
								value: effectiveMetered ? "metered" : "unmetered",
								onChange: (e) => setMeteredDraft(e.target.value === "metered"),
								children: [/* @__PURE__ */ jsx("option", {
									value: "metered",
									children: STRINGS.credits.metered
								}), /* @__PURE__ */ jsx("option", {
									value: "unmetered",
									children: STRINGS.credits.unmetered
								})]
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block flex-1 text-sm",
							children: [STRINGS.credits.reason, /* @__PURE__ */ jsx("input", {
								required: true,
								className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
								value: meteringReason,
								onChange: (e) => setMeteringReason(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: setMetering.isPending || !meteringReason.trim(),
							children: STRINGS.cta.save
						})
					]
				}),
				meteringMsg && /* @__PURE__ */ jsx("p", {
					className: "mt-2 text-sm text-green-700",
					children: meteringMsg
				}),
				meteringErr && /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "mt-2 text-sm text-red-700",
					children: meteringErr
				})
			] }),
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.credits.grantsTitle }),
				/* @__PURE__ */ jsxs("form", {
					className: `mb-4 grid grid-cols-1 gap-3 ${isBff ? "sm:grid-cols-2" : "sm:grid-cols-3"}`,
					onSubmit: (e) => void handleGrantSubmit(e),
					children: [
						activePeg ? /* @__PURE__ */ jsxs("div", {
							className: "block text-sm",
							children: [
								/* @__PURE__ */ jsx("label", {
									htmlFor: "grant-amount-usd",
									className: "block",
									children: STRINGS.credits.amountCredits
								}),
								/* @__PURE__ */ jsx(UsdInput, {
									id: "grant-amount-usd",
									required: true,
									allowNegative: true,
									className: "mt-1",
									value: grantAmount,
									onChange: setGrantAmount
								}),
								grantAmount.trim() && usdToCreditsString(grantAmount, activePeg, { allowNegative: true }) !== null && /* @__PURE__ */ jsxs("span", {
									className: "mt-0.5 block text-xs text-zinc-500",
									children: [
										"= ",
										BigInt(usdToCreditsString(grantAmount, activePeg, { allowNegative: true })).toLocaleString("en-US"),
										" credits"
									]
								})
							]
						}) : /* @__PURE__ */ jsxs("label", {
							className: "block text-sm",
							children: [STRINGS.credits.amountCreditsRaw, /* @__PURE__ */ jsx("input", {
								required: true,
								className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
								value: grantAmount,
								onChange: (e) => setGrantAmount(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-sm",
							children: [STRINGS.credits.reason, /* @__PURE__ */ jsx("input", {
								required: true,
								className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
								value: grantReason,
								onChange: (e) => setGrantReason(e.target.value)
							})]
						}),
						!isBff && /* @__PURE__ */ jsxs("label", {
							className: "block text-sm",
							children: [STRINGS.credits.actorUserId, /* @__PURE__ */ jsx("input", {
								required: true,
								className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
								value: actorUserId,
								onChange: (e) => setActorUserId(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: isBff ? "sm:col-span-2" : "sm:col-span-3",
							children: [/* @__PURE__ */ jsx(Button, {
								type: "submit",
								disabled: createGrant.isPending || !grantAmount.trim() || !grantReason.trim(),
								children: STRINGS.credits.issueGrant
							}), grantErr && /* @__PURE__ */ jsx("p", {
								role: "alert",
								className: "mt-2 text-sm text-red-700",
								children: grantErr
							})]
						})
					]
				}),
				grants.isPending && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.loading
				}),
				grants.isError && !grants.data && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-red-700",
					role: "alert",
					children: STRINGS.state.networkError
				}),
				!grants.isPending && !grants.isError && grantRows.length === 0 && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.empty
				}),
				grantRows.length > 0 && /* @__PURE__ */ jsxs("table", {
					className: "w-full text-sm",
					children: [/* @__PURE__ */ jsx("thead", {
						className: "text-left text-xs uppercase text-zinc-500",
						children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								children: STRINGS.fields.when
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								children: STRINGS.credits.source
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "pr-4 text-right",
								children: STRINGS.credits.amountCredits
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "pl-4",
								children: STRINGS.credits.reason
							})
						] })
					}), /* @__PURE__ */ jsx("tbody", { children: grantRows.map((g) => /* @__PURE__ */ jsxs("tr", {
						className: "border-t border-zinc-200",
						children: [
							/* @__PURE__ */ jsx("td", {
								className: "py-1",
								children: new Date(g.createdAt).toLocaleString()
							}),
							/* @__PURE__ */ jsx("td", { children: g.source }),
							/* @__PURE__ */ jsx("td", {
								className: "pr-4 text-right",
								children: activePeg ? `${centsToUsdDisplay(creditsToUsdCents(g.amountCredits, activePeg))} (${g.amountCredits} credits)` : g.amountCredits
							}),
							/* @__PURE__ */ jsx("td", {
								className: "pl-4",
								children: typeof g.metadata?.reason === "string" ? g.metadata.reason : "—"
							})
						]
					}, g.id)) })]
				}),
				/* @__PURE__ */ jsx(LoadMore, { query: grants })
			] }),
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.meters.feeSchedulesTitle }),
				/* @__PURE__ */ jsxs("form", {
					className: "mb-3 grid grid-cols-2 gap-2 sm:grid-cols-5",
					onSubmit: (e) => {
						e.preventDefault();
						setFeeErr(null);
						const parsed = parseUsdToCents(feeAmountUsd);
						if ("error" in parsed) {
							setFeeErr(usdParseErrorMessage(parsed.error));
							return;
						}
						const cents = parsed.cents.toString();
						createFee.mutateAsync({
							kind: feeKind,
							cadence: feeCadence,
							sku: feeSku.trim(),
							name: feeName.trim(),
							amountCents: cents,
							effectiveFrom: (/* @__PURE__ */ new Date()).toISOString()
						}).then(() => {
							setFeeSku("");
							setFeeName("");
							setFeeAmountUsd("");
						});
					},
					children: [
						/* @__PURE__ */ jsxs("select", {
							"aria-label": STRINGS.meters.kind,
							className: "h-9 rounded-md border border-zinc-300 px-2 text-xs",
							value: feeKind,
							onChange: (e) => setFeeKind(e.target.value),
							children: [/* @__PURE__ */ jsx("option", {
								value: ChargeKindENUM.BASE_FEE,
								children: "BASE_FEE"
							}), /* @__PURE__ */ jsx("option", {
								value: ChargeKindENUM.FLAT_FEE,
								children: "FLAT_FEE"
							})]
						}),
						/* @__PURE__ */ jsx("select", {
							"aria-label": STRINGS.meters.cadence,
							className: "h-9 rounded-md border border-zinc-300 px-2 text-xs",
							value: feeCadence,
							onChange: (e) => setFeeCadence(e.target.value),
							children: Object.values(ChargeCadenceENUM).map((c) => /* @__PURE__ */ jsx("option", {
								value: c,
								children: c
							}, c))
						}),
						/* @__PURE__ */ jsx("input", {
							required: true,
							placeholder: STRINGS.meters.sku,
							className: "h-9 rounded-md border border-zinc-300 px-2 text-xs",
							value: feeSku,
							onChange: (e) => setFeeSku(e.target.value)
						}),
						/* @__PURE__ */ jsx("input", {
							required: true,
							placeholder: STRINGS.fields.name,
							className: "h-9 rounded-md border border-zinc-300 px-2 text-xs",
							value: feeName,
							onChange: (e) => setFeeName(e.target.value)
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "flex gap-1",
							children: [/* @__PURE__ */ jsx(UsdInput, {
								required: true,
								ariaLabel: STRINGS.meters.amountCents,
								placeholder: "0.00",
								value: feeAmountUsd,
								onChange: setFeeAmountUsd
							}), /* @__PURE__ */ jsx(Button, {
								type: "submit",
								size: "sm",
								disabled: createFee.isPending,
								children: STRINGS.meters.addFee
							})]
						})
					]
				}),
				feeErr && /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "mb-2 text-xs text-red-700",
					children: feeErr
				}),
				(feeSchedules.data?.items ?? []).length === 0 ? /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.empty
				}) : /* @__PURE__ */ jsx("table", {
					className: "w-full text-sm",
					children: /* @__PURE__ */ jsx("tbody", { children: (feeSchedules.data?.items ?? []).map((f) => /* @__PURE__ */ jsxs("tr", {
						className: "border-t border-zinc-200",
						children: [
							/* @__PURE__ */ jsx("td", {
								className: "py-1 font-mono text-xs",
								children: f.sku
							}),
							/* @__PURE__ */ jsx("td", { children: f.name }),
							/* @__PURE__ */ jsxs("td", { children: [
								f.kind,
								" / ",
								f.cadence
							] }),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: centsToUsdDisplay(f.amountCents)
							}),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: /* @__PURE__ */ jsx(Button, {
									size: "sm",
									variant: "ghost",
									type: "button",
									onClick: () => void deleteFee.mutateAsync(f.id),
									children: STRINGS.cta.delete
								})
							})
						]
					}, f.id)) })
				})
			] }),
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.meters.meterCapsTitle }),
				/* @__PURE__ */ jsxs("form", {
					className: "mb-3 grid grid-cols-2 gap-2 sm:grid-cols-6",
					onSubmit: (e) => {
						e.preventDefault();
						const parsedThresholds = capThresholds.split(",").map((s) => Number(s.trim())).filter((n) => Number.isFinite(n) && n >= 1 && n <= 100);
						createCap.mutateAsync({
							meterSlug: capMeterSlug.trim(),
							window: capWindow,
							softCap: capSoft.trim() || null,
							hardCap: capHard.trim() || null,
							dimensionKey: capDimKey.trim() || null,
							dimensionValue: capDimVal.trim() || null,
							...parsedThresholds.length > 0 ? { thresholdPercents: parsedThresholds } : {},
							...capEnforceHard ? { enforceHardCap: true } : {}
						}).then(() => {
							setCapMeterSlug("");
							setCapSoft("");
							setCapHard("");
							setCapDimKey("");
							setCapDimVal("");
							setCapThresholds("");
							setCapEnforceHard(false);
						});
					},
					children: [
						/* @__PURE__ */ jsx("input", {
							required: true,
							placeholder: STRINGS.meters.meterSlug,
							className: "box-border h-9 rounded-md border border-zinc-300 px-2 text-xs",
							value: capMeterSlug,
							onChange: (e) => setCapMeterSlug(e.target.value)
						}),
						/* @__PURE__ */ jsx("select", {
							"aria-label": STRINGS.meters.window,
							className: "box-border h-9 rounded-md border border-zinc-300 px-2 text-xs",
							value: capWindow,
							onChange: (e) => setCapWindow(e.target.value),
							children: Object.values(MeterCapWindowENUM).map((w) => /* @__PURE__ */ jsx("option", {
								value: w,
								children: w
							}, w))
						}),
						/* @__PURE__ */ jsx("input", {
							placeholder: STRINGS.meters.softCap,
							className: "box-border h-9 rounded-md border border-zinc-300 px-2 text-xs",
							value: capSoft,
							onChange: (e) => setCapSoft(e.target.value)
						}),
						/* @__PURE__ */ jsx("input", {
							placeholder: STRINGS.meters.hardCap,
							className: "box-border h-9 rounded-md border border-zinc-300 px-2 text-xs",
							value: capHard,
							onChange: (e) => setCapHard(e.target.value)
						}),
						/* @__PURE__ */ jsx("input", {
							placeholder: STRINGS.meters.dimensionKey,
							className: "box-border h-9 rounded-md border border-zinc-300 px-2 text-xs",
							value: capDimKey,
							onChange: (e) => setCapDimKey(e.target.value)
						}),
						/* @__PURE__ */ jsx("input", {
							placeholder: STRINGS.meters.dimensionValue,
							className: "box-border h-9 rounded-md border border-zinc-300 px-2 text-xs",
							value: capDimVal,
							onChange: (e) => setCapDimVal(e.target.value)
						}),
						/* @__PURE__ */ jsx("input", {
							"aria-label": STRINGS.meters.thresholdPercents,
							placeholder: "75, 90",
							className: "box-border h-9 rounded-md border border-zinc-300 px-2 text-xs sm:col-span-2",
							value: capThresholds,
							onChange: (e) => setCapThresholds(e.target.value)
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "inline-flex items-center gap-2 text-xs sm:col-span-3",
							children: [/* @__PURE__ */ jsx("input", {
								type: "checkbox",
								checked: capEnforceHard,
								onChange: (e) => setCapEnforceHard(e.target.checked)
							}), STRINGS.meters.enforceHardCap]
						}),
						/* @__PURE__ */ jsx("div", {
							className: "flex justify-end",
							children: /* @__PURE__ */ jsx(Button, {
								type: "submit",
								size: "sm",
								disabled: createCap.isPending,
								children: STRINGS.meters.addCap
							})
						})
					]
				}),
				(meterCaps.data?.items ?? []).length === 0 ? /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.empty
				}) : /* @__PURE__ */ jsx("table", {
					className: "w-full text-sm",
					children: /* @__PURE__ */ jsx("tbody", { children: (meterCaps.data?.items ?? []).map((c) => /* @__PURE__ */ jsxs("tr", {
						className: "border-t border-zinc-200",
						children: [
							/* @__PURE__ */ jsx("td", {
								className: "py-1 font-medium",
								children: c.meterSlug
							}),
							/* @__PURE__ */ jsx("td", { children: c.window }),
							/* @__PURE__ */ jsx("td", { children: c.dimensionKey ? `${c.dimensionKey}=${c.dimensionValue}` : "org" }),
							/* @__PURE__ */ jsxs("td", {
								className: "text-right",
								children: [
									c.softCapMicro ?? "—",
									" / ",
									c.hardCapMicro ?? "—",
									c.thresholdPercents && c.thresholdPercents.length > 0 ? ` (${c.thresholdPercents.join(", ")}%)` : "",
									c.enforceHardCap ? ` · ${STRINGS.meters.enforced}` : ""
								]
							}),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: /* @__PURE__ */ jsx(Button, {
									size: "sm",
									variant: "ghost",
									type: "button",
									onClick: () => void deleteCap.mutateAsync(c.id),
									children: STRINGS.cta.delete
								})
							})
						]
					}, c.id)) })
				})
			] })
		]
	});
}
// src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/UsageSubTab.tsx
function computeRange(preset, now) {
	if (preset === "7d") return {
		from: (/* @__PURE__ */ new Date(now.getTime() - 6048e5)).toISOString(),
		to: now.toISOString()
	};
	if (preset === "30d") return {
		from: (/* @__PURE__ */ new Date(now.getTime() - 2592e6)).toISOString(),
		to: now.toISOString()
	};
	const { start, end } = periodBoundsUtc("month", now);
	return {
		from: start.toISOString(),
		to: end.toISOString()
	};
}
function UsageSubTab({ orgId }) {
	const initial = useMemo(() => computeRange("month", /* @__PURE__ */ new Date()), []);
	const [preset, setPreset] = useState("month");
	const [customFrom, setCustomFrom] = useState(initial.from);
	const [customTo, setCustomTo] = useState(initial.to);
	const [breakdownBy, setBreakdownBy] = useState("MODEL");
	const [analyticsMeterSlug, setAnalyticsMeterSlug] = useState("");
	const [analyticsGranularity, setAnalyticsGranularity] = useState("day");
	const [analyticsGroupBy, setAnalyticsGroupBy] = useState("");
	const activeRange = useMemo(() => {
		if (preset === "custom") return {
			from: customFrom,
			to: customTo
		};
		if (preset === "month") return initial;
		return computeRange(preset, /* @__PURE__ */ new Date());
	}, [
		preset,
		customFrom,
		customTo,
		initial
	]);
	const usage = useAdminUsage({
		orgId,
		from: activeRange.from,
		to: activeRange.to
	});
	const rollups = useAdminUsageRollups({
		orgId,
		from: activeRange.from,
		to: activeRange.to
	});
	const breakdown = useAdminUsageBreakdown({
		orgId,
		from: activeRange.from,
		to: activeRange.to,
		by: breakdownBy
	});
	const ratingSummary = useOrgRatingSummary(orgId, activeRange.from, activeRange.to);
	const meterEvents = useOrgMeterEvents(orgId);
	const meterBreakdown = useOrgMeterBreakdown(orgId, {
		meterSlug: analyticsMeterSlug.trim(),
		from: activeRange.from,
		to: activeRange.to,
		granularity: analyticsGranularity,
		...analyticsGroupBy.trim() ? { groupBy: analyticsGroupBy.trim() } : {}
	}, Boolean(analyticsMeterSlug.trim()));
	const voidMeterEvent = useVoidMeterEvent(orgId);
	const submitMeter = useSubmitMeterEvent(orgId);
	const [meterSlug, setMeterSlug] = useState("");
	const [meterQty, setMeterQty] = useState("1");
	const [meterSubjectId, setMeterSubjectId] = useState("");
	const [meterDesc, setMeterDesc] = useState("");
	const [meterErr, setMeterErr] = useState(null);
	const [meterSaved, setMeterSaved] = useState(false);
	async function handleSubmitMeter(e) {
		e.preventDefault();
		setMeterErr(null);
		setMeterSaved(false);
		try {
			await submitMeter.mutateAsync({
				meterSlug: meterSlug.trim(),
				occurredAt: (/* @__PURE__ */ new Date()).toISOString(),
				quantity: meterQty.trim(),
				subjectId: meterSubjectId.trim() || void 0,
				description: meterDesc.trim() || void 0
			});
			setMeterSlug("");
			setMeterQty("1");
			setMeterSubjectId("");
			setMeterDesc("");
			setMeterSaved(true);
		} catch (err) {
			setMeterErr(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	const rows = usage.data?.pages.flatMap((p) => p.items) ?? [];
	const rollupItems = rollups.data?.items ?? [];
	const breakdownItems = breakdown.data?.items ?? [];
	const summaryLines = ratingSummary.data?.lines ?? [];
	const meterEventRows = meterEvents.data?.items ?? [];
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsxs("div", {
					className: "mb-3 flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.usage.titleThisMonth }), /* @__PURE__ */ jsx("div", {
						className: "flex flex-wrap items-center gap-1",
						children: [
							"7d",
							"30d",
							"month",
							"custom"
						].map((p) => /* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "sm",
							variant: preset === p ? "primary" : "secondary",
							onClick: () => setPreset(p),
							children: p === "7d" ? STRINGS.usage.preset7d : p === "30d" ? STRINGS.usage.preset30d : p === "month" ? STRINGS.usage.presetMonth : STRINGS.usage.presetCustom
						}, p))
					})]
				}),
				preset === "custom" && /* @__PURE__ */ jsxs("div", {
					className: "mb-3 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ jsxs("label", {
						className: "text-xs",
						children: [STRINGS.fields.from, /* @__PURE__ */ jsx("input", {
							className: "ml-2 h-8 rounded-md border border-zinc-300 px-2 text-sm",
							value: customFrom,
							onChange: (e) => setCustomFrom(e.target.value)
						})]
					}), /* @__PURE__ */ jsxs("label", {
						className: "text-xs",
						children: [STRINGS.fields.to, /* @__PURE__ */ jsx("input", {
							className: "ml-2 h-8 rounded-md border border-zinc-300 px-2 text-sm",
							value: customTo,
							onChange: (e) => setCustomTo(e.target.value)
						})]
					})]
				}),
				usage.isPending && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.loading
				}),
				usage.isError && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-red-700",
					role: "alert",
					children: STRINGS.state.networkError
				}),
				!usage.isPending && !usage.isError && rows.length === 0 && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.empty
				}),
				rows.length > 0 && /* @__PURE__ */ jsxs("table", {
					className: "w-full text-sm",
					children: [/* @__PURE__ */ jsx("thead", {
						className: "text-left text-xs uppercase text-zinc-500",
						children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", { children: STRINGS.fields.when }),
							/* @__PURE__ */ jsx("th", { children: STRINGS.fields.model }),
							/* @__PURE__ */ jsx("th", { children: STRINGS.fields.name }),
							/* @__PURE__ */ jsx("th", {
								className: "text-right",
								children: STRINGS.fields.cost
							})
						] })
					}), /* @__PURE__ */ jsx("tbody", { children: rows.map((r) => /* @__PURE__ */ jsxs("tr", {
						className: "border-t border-zinc-200",
						children: [
							/* @__PURE__ */ jsx("td", {
								className: "py-1",
								children: new Date(r.occurredAt).toLocaleString()
							}),
							/* @__PURE__ */ jsxs("td", { children: [
								r.llm,
								"/",
								r.model
							] }),
							/* @__PURE__ */ jsx("td", { children: r.name }),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: formatCost({
									cents: r.costCents,
									currency: r.currency
								})
							})
						]
					}, r.id)) })]
				}),
				/* @__PURE__ */ jsx(LoadMore, { query: usage })
			] }),
			rollupItems.length > 0 && /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.usage.dailyRollupsTitle }), /* @__PURE__ */ jsxs("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ jsx("thead", {
					className: "text-left text-xs uppercase text-zinc-500",
					children: /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.when
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: STRINGS.usage.eventCount
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: STRINGS.usage.creditsUsed
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: STRINGS.fields.cost
						})
					] })
				}), /* @__PURE__ */ jsx("tbody", { children: rollupItems.map((item) => /* @__PURE__ */ jsxs("tr", {
					className: "border-t border-zinc-200",
					children: [
						/* @__PURE__ */ jsx("td", {
							className: "py-1",
							children: item.day
						}),
						/* @__PURE__ */ jsx("td", {
							className: "text-right",
							children: item.eventCount
						}),
						/* @__PURE__ */ jsx("td", {
							className: "text-right",
							children: formatCredits({ microCredits: item.totalCreditsMicro })
						}),
						/* @__PURE__ */ jsx("td", {
							className: "text-right",
							children: formatCost({
								cents: item.totalCostCents,
								currency: "USD"
							})
						})
					]
				}, item.day)) })]
			})] }),
			breakdownItems.length > 0 && /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs("div", {
				className: "mb-2 flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.usage.breakdownTitle }), /* @__PURE__ */ jsxs("select", {
					"aria-label": STRINGS.usage.breakdownTitle,
					className: "h-8 rounded-md border border-zinc-300 px-2 text-xs",
					value: breakdownBy,
					onChange: (e) => setBreakdownBy(e.target.value),
					children: [/* @__PURE__ */ jsx("option", {
						value: "MODEL",
						children: STRINGS.usage.byModel
					}), /* @__PURE__ */ jsx("option", {
						value: "VENDOR",
						children: STRINGS.usage.byVendor
					})]
				})]
			}), /* @__PURE__ */ jsxs("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ jsx("thead", {
					className: "text-left text-xs uppercase text-zinc-500",
					children: /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: breakdownBy === "VENDOR" ? STRINGS.usage.byVendor : STRINGS.usage.byModel
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: STRINGS.usage.eventCount
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: STRINGS.usage.creditsUsed
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: STRINGS.fields.cost
						})
					] })
				}), /* @__PURE__ */ jsx("tbody", { children: breakdownItems.map((item) => /* @__PURE__ */ jsxs("tr", {
					className: "border-t border-zinc-200",
					children: [
						/* @__PURE__ */ jsx("td", {
							className: "py-1",
							children: item.key
						}),
						/* @__PURE__ */ jsx("td", {
							className: "text-right",
							children: item.eventCount
						}),
						/* @__PURE__ */ jsx("td", {
							className: "text-right",
							children: formatCredits({ microCredits: item.totalCreditsMicro })
						}),
						/* @__PURE__ */ jsx("td", {
							className: "text-right",
							children: formatCost({
								cents: item.totalCostCents,
								currency: "USD"
							})
						})
					]
				}, item.key)) })]
			})] }),
			summaryLines.length > 0 && /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.meters.ratingSummaryTitle }), /* @__PURE__ */ jsxs("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ jsx("thead", {
					className: "text-left text-xs uppercase text-zinc-500",
					children: /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.meters.sku
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.name
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: STRINGS.meters.quantity
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: STRINGS.fields.total
						})
					] })
				}), /* @__PURE__ */ jsx("tbody", { children: summaryLines.map((line) => /* @__PURE__ */ jsxs("tr", {
					className: "border-t border-zinc-200",
					children: [
						/* @__PURE__ */ jsx("td", {
							className: "py-1 font-mono text-xs",
							children: line.sku
						}),
						/* @__PURE__ */ jsx("td", { children: line.name }),
						/* @__PURE__ */ jsxs("td", {
							className: "text-right",
							children: [
								line.quantityDecimal,
								" ",
								line.unit
							]
						}),
						/* @__PURE__ */ jsx("td", {
							className: "text-right",
							children: line.totalUsd
						})
					]
				}, `${line.kind}:${line.sku}`)) })]
			})] }),
			meterEventRows.length > 0 && /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.targets.submittedEventsTitle }), /* @__PURE__ */ jsxs("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ jsx("thead", {
					className: "text-left text-xs uppercase text-zinc-500",
					children: /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.when
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.meters.meterSlug
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: "Source"
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: STRINGS.meters.quantity
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.meters.description
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.status
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: "Actions"
						})
					] })
				}), /* @__PURE__ */ jsx("tbody", { children: meterEventRows.map((ev) => /* @__PURE__ */ jsxs("tr", {
					className: "border-t border-zinc-200",
					children: [
						/* @__PURE__ */ jsx("td", {
							className: "py-1",
							children: new Date(ev.occurredAt).toLocaleString()
						}),
						/* @__PURE__ */ jsx("td", {
							className: "font-mono text-xs",
							children: ev.meterSlug
						}),
						/* @__PURE__ */ jsx("td", { children: ev.source }),
						/* @__PURE__ */ jsx("td", {
							className: "text-right",
							children: ev.quantityDecimal
						}),
						/* @__PURE__ */ jsx("td", { children: ev.description ?? "—" }),
						/* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("span", {
							className: `rounded-full px-2 py-0.5 text-xs font-medium ${ev.billable ? "bg-green-100 text-green-800" : "bg-zinc-200 text-zinc-700"}`,
							children: ev.billable ? "Billable" : STRINGS.targets.voided
						}) }),
						/* @__PURE__ */ jsx("td", {
							className: "py-1 text-right",
							children: ev.billable && /* @__PURE__ */ jsx(Button, {
								size: "sm",
								variant: "ghost",
								type: "button",
								onClick: () => void voidMeterEvent.mutateAsync({
									eventId: ev.id,
									body: { reason: "Admin void" }
								}),
								children: STRINGS.targets.voidEvent
							})
						})
					]
				}, ev.id)) })]
			})] }),
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.meters.breakdownTitle }),
				/* @__PURE__ */ jsxs("div", {
					className: "mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "block",
							children: [/* @__PURE__ */ jsx("span", {
								className: "block",
								children: STRINGS.meters.meterSlug
							}), /* @__PURE__ */ jsx("input", {
								"aria-label": "Analytics meter slug",
								placeholder: "e.g. api-calls",
								className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2",
								value: analyticsMeterSlug,
								onChange: (e) => setAnalyticsMeterSlug(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "block",
							children: [/* @__PURE__ */ jsx("span", {
								className: "block",
								children: "Granularity"
							}), /* @__PURE__ */ jsxs("select", {
								"aria-label": "Analytics granularity",
								className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2",
								value: analyticsGranularity,
								onChange: (e) => setAnalyticsGranularity(e.target.value),
								children: [/* @__PURE__ */ jsx("option", {
									value: "day",
									children: "day"
								}), /* @__PURE__ */ jsx("option", {
									value: "hour",
									children: "hour"
								})]
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "block",
							children: [/* @__PURE__ */ jsx("span", {
								className: "block",
								children: STRINGS.credits.groupBy
							}), /* @__PURE__ */ jsx("input", {
								"aria-label": "Analytics group by",
								placeholder: "region or subjectId",
								className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2",
								value: analyticsGroupBy,
								onChange: (e) => setAnalyticsGroupBy(e.target.value)
							})]
						})
					]
				}),
				analyticsMeterSlug.trim() && meterBreakdown.isPending && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.loading
				}),
				analyticsMeterSlug.trim() && meterBreakdown.isError && /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "text-sm text-red-700",
					children: STRINGS.state.networkError
				}),
				analyticsMeterSlug.trim() && meterBreakdown.data && /* @__PURE__ */ jsxs("div", {
					className: "space-y-2 text-xs",
					children: [
						/* @__PURE__ */ jsxs("p", {
							className: "text-zinc-700",
							children: [
								STRINGS.fields.total,
								": ",
								/* @__PURE__ */ jsx("strong", { children: meterBreakdown.data.totalQuantityDecimal }),
								" ",
								meterBreakdown.data.unit,
								" (",
								meterBreakdown.data.totalEvents,
								" events)"
							]
						}),
						meterBreakdown.data.buckets.length > 0 && /* @__PURE__ */ jsxs("table", {
							className: "w-full text-sm",
							children: [/* @__PURE__ */ jsx("thead", {
								className: "text-left text-xs uppercase text-zinc-500",
								children: /* @__PURE__ */ jsxs("tr", { children: [
									/* @__PURE__ */ jsx("th", {
										scope: "col",
										children: "Bucket"
									}),
									/* @__PURE__ */ jsx("th", {
										scope: "col",
										className: "text-right",
										children: STRINGS.meters.quantity
									}),
									/* @__PURE__ */ jsx("th", {
										scope: "col",
										className: "text-right",
										children: STRINGS.usage.eventCount
									})
								] })
							}), /* @__PURE__ */ jsx("tbody", { children: meterBreakdown.data.buckets.map((b) => /* @__PURE__ */ jsxs("tr", {
								className: "border-t border-zinc-200",
								children: [
									/* @__PURE__ */ jsx("td", {
										className: "py-1 font-mono text-xs",
										children: b.bucketStart
									}),
									/* @__PURE__ */ jsx("td", {
										className: "text-right",
										children: b.quantityDecimal
									}),
									/* @__PURE__ */ jsx("td", {
										className: "text-right",
										children: b.eventCount
									})
								]
							}, b.bucketStart)) })]
						}),
						meterBreakdown.data.groups.length > 0 && /* @__PURE__ */ jsxs("table", {
							className: "w-full text-sm",
							children: [/* @__PURE__ */ jsx("thead", {
								className: "text-left text-xs uppercase text-zinc-500",
								children: /* @__PURE__ */ jsxs("tr", { children: [
									/* @__PURE__ */ jsx("th", {
										scope: "col",
										children: meterBreakdown.data.groupBy ?? "Group"
									}),
									/* @__PURE__ */ jsx("th", {
										scope: "col",
										className: "text-right",
										children: STRINGS.meters.quantity
									}),
									/* @__PURE__ */ jsx("th", {
										scope: "col",
										className: "text-right",
										children: STRINGS.usage.eventCount
									})
								] })
							}), /* @__PURE__ */ jsx("tbody", { children: meterBreakdown.data.groups.map((g) => /* @__PURE__ */ jsxs("tr", {
								className: "border-t border-zinc-200",
								children: [
									/* @__PURE__ */ jsx("td", {
										className: "py-1 font-medium",
										children: g.key
									}),
									/* @__PURE__ */ jsx("td", {
										className: "text-right",
										children: g.quantityDecimal
									}),
									/* @__PURE__ */ jsx("td", {
										className: "text-right",
										children: g.eventCount
									})
								]
							}, g.key)) })]
						})
					]
				})
			] }),
			/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.meters.submitUsageTitle }), /* @__PURE__ */ jsxs("form", {
				className: "grid grid-cols-1 gap-3 sm:grid-cols-4",
				onSubmit: (e) => void handleSubmitMeter(e),
				children: [
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.meters.meterSlug, /* @__PURE__ */ jsx("input", {
							required: true,
							className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
							value: meterSlug,
							onChange: (e) => setMeterSlug(e.target.value)
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.meters.quantity, /* @__PURE__ */ jsx("input", {
							required: true,
							className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
							value: meterQty,
							onChange: (e) => setMeterQty(e.target.value)
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.meters.subjectId, /* @__PURE__ */ jsx("input", {
							className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
							value: meterSubjectId,
							onChange: (e) => setMeterSubjectId(e.target.value)
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.meters.description, /* @__PURE__ */ jsx("input", {
							className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
							value: meterDesc,
							onChange: (e) => setMeterDesc(e.target.value)
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "sm:col-span-4",
						children: [
							/* @__PURE__ */ jsx(Button, {
								type: "submit",
								disabled: submitMeter.isPending,
								children: STRINGS.meters.submitUsage
							}),
							meterSaved && /* @__PURE__ */ jsx("span", {
								className: "ml-3 text-sm text-green-700",
								children: STRINGS.state.saved
							}),
							meterErr && /* @__PURE__ */ jsx("p", {
								role: "alert",
								className: "mt-2 text-sm text-red-700",
								children: meterErr
							})
						]
					})
				]
			})] })
		]
	});
}
// src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/BillingExportsSubTab.tsx
function BillingExportsSubTab({ orgId }) {
	const runs = useBillingExportRuns({ orgId });
	const trigger = useTriggerBillingExport(orgId);
	const [period, setPeriod] = useState("");
	const [submitError, setSubmitError] = useState(null);
	const handleTrigger = async (e) => {
		e.preventDefault();
		setSubmitError(null);
		if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) {
			setSubmitError(`${STRINGS.fields.period}: ${STRINGS.placeholders.periodYYYYMM}`);
			return;
		}
		try {
			await trigger.mutateAsync({ period });
			setPeriod("");
		} catch (err) {
			setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	};
	return /* @__PURE__ */ jsxs(Card, { children: [
		/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.nav.billingExports }),
		/* @__PURE__ */ jsxs("form", {
			className: "mb-4 flex flex-col gap-2",
			onSubmit: handleTrigger,
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex gap-2",
				children: [
					/* @__PURE__ */ jsx("label", {
						className: "sr-only",
						htmlFor: "billing-export-period-input",
						children: STRINGS.fields.period
					}),
					/* @__PURE__ */ jsx("input", {
						id: "billing-export-period-input",
						"aria-label": STRINGS.fields.period,
						className: "h-9 w-32 rounded-md border border-zinc-300 px-3 text-sm",
						placeholder: STRINGS.placeholders.periodYYYYMM,
						value: period,
						onChange: (e) => setPeriod(e.target.value)
					}),
					/* @__PURE__ */ jsx(Button, {
						type: "submit",
						disabled: trigger.isPending,
						children: trigger.isPending ? STRINGS.state.saving : STRINGS.cta.triggerExport
					})
				]
			}), submitError && /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "text-sm text-red-700",
				children: submitError
			})]
		}),
		runs.isPending && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.loading
		}),
		runs.isError && !runs.data && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-red-700",
			role: "alert",
			children: STRINGS.state.networkError
		}),
		runs.data && runs.data.pages.flatMap((p) => p.items).length === 0 && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: runs.hasNextPage ? STRINGS.state.noneSoFar : STRINGS.state.empty
		}),
		runs.data && runs.data.pages.flatMap((p) => p.items).length > 0 && /* @__PURE__ */ jsxs("table", {
			className: "w-full text-sm",
			children: [/* @__PURE__ */ jsx("thead", {
				className: "text-left text-xs uppercase text-zinc-500",
				children: /* @__PURE__ */ jsxs("tr", { children: [
					/* @__PURE__ */ jsx("th", { children: STRINGS.fields.period }),
					/* @__PURE__ */ jsx("th", { children: STRINGS.fields.total }),
					/* @__PURE__ */ jsx("th", { children: STRINGS.fields.status }),
					/* @__PURE__ */ jsx("th", { children: STRINGS.fields.events }),
					/* @__PURE__ */ jsx("th", { children: STRINGS.fields.csv })
				] })
			}), /* @__PURE__ */ jsx("tbody", { children: runs.data.pages.flatMap((p) => p.items).map((r) => /* @__PURE__ */ jsx(BillingExportRunRow, {
				row: r,
				orgId
			}, r.id)) })]
		}),
		/* @__PURE__ */ jsx(LoadMore, { query: runs })
	] });
}
function BillingExportRunRow({ row, orgId }) {
	const download = useDownloadExportCsv(orgId);
	const [downloadError, setDownloadError] = useState(null);
	async function handleDownload() {
		setDownloadError(null);
		try {
			await download.mutateAsync({
				exportId: row.id,
				fallbackFilename: `billing-export-${orgId}-${row.periodStart.slice(0, 7)}.csv`
			});
		} catch (err) {
			setDownloadError(parseTokenSvcError(err).message || STRINGS.state.networkError);
		}
	}
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("tr", {
		className: "border-t border-zinc-200",
		children: [
			/* @__PURE__ */ jsx("td", {
				className: "py-1",
				children: row.periodStart.slice(0, 7)
			}),
			/* @__PURE__ */ jsx("td", { children: formatMoney({
				cents: row.totalCostCents,
				currency: row.currency
			}) }),
			/* @__PURE__ */ jsx("td", { children: row.status }),
			/* @__PURE__ */ jsx("td", { children: row.eventCount }),
			/* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("button", {
				type: "button",
				className: "text-blue-700 underline disabled:opacity-50",
				disabled: row.status === TokenBillingExportStatusENUM.PENDING || download.isPending,
				onClick: () => void handleDownload(),
				children: download.isPending ? STRINGS.state.loading : STRINGS.cta.download
			}) })
		]
	}), downloadError && /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", {
		colSpan: 5,
		children: /* @__PURE__ */ jsx("p", {
			role: "alert",
			className: "text-sm text-red-700",
			children: downloadError
		})
	}) })] });
}
// src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/index.tsx
function OrgDetailContent({ id, basePath }) {
	const org = useTokenSvcOrg(id);
	const subTabs = [
		{
			id: "overview",
			label: STRINGS.nav.overview
		},
		{
			id: "keys",
			label: STRINGS.nav.keys
		},
		{
			id: "webhooks",
			label: STRINGS.nav.webhooks
		},
		{
			id: "credits",
			label: STRINGS.nav.credits
		},
		{
			id: "usage",
			label: STRINGS.nav.usage
		},
		{
			id: "billing",
			label: STRINGS.nav.billing
		}
	];
	return /* @__PURE__ */ jsxs("div", { children: [
		/* @__PURE__ */ jsx("h2", {
			className: "mb-2 text-xl font-semibold",
			children: org.data?.name ?? "…"
		}),
		/* @__PURE__ */ jsx("nav", {
			className: "mb-4 flex gap-1 border-b border-zinc-200",
			"aria-label": STRINGS.nav.orgSectionsLabel,
			children: subTabs.map((t) => /* @__PURE__ */ jsx(NavLink, {
				to: `${basePath}/${id}/${t.id}`,
				className: ({ isActive }) => `px-3 py-2 text-sm ${isActive ? "border-b-2 border-blue-600 text-blue-700" : "text-zinc-700"}`,
				children: t.label
			}, t.id))
		}),
		/* @__PURE__ */ jsxs(Routes, { children: [
			/* @__PURE__ */ jsx(Route, {
				index: true,
				element: /* @__PURE__ */ jsx(Navigate, {
					to: "overview",
					replace: true
				})
			}),
			/* @__PURE__ */ jsx(Route, {
				path: "overview",
				element: /* @__PURE__ */ jsx(OverviewSubTab, { orgId: id })
			}),
			/* @__PURE__ */ jsx(Route, {
				path: "keys",
				element: /* @__PURE__ */ jsx(KeysSubTab, { orgId: id })
			}),
			/* @__PURE__ */ jsx(Route, {
				path: "webhooks",
				element: /* @__PURE__ */ jsx(WebhooksSubTab, { orgId: id })
			}),
			/* @__PURE__ */ jsx(Route, {
				path: "credits",
				element: /* @__PURE__ */ jsx(CreditsSubTab, { orgId: id })
			}),
			/* @__PURE__ */ jsx(Route, {
				path: "usage",
				element: /* @__PURE__ */ jsx(UsageSubTab, { orgId: id })
			}),
			/* @__PURE__ */ jsx(Route, {
				path: "billing",
				element: /* @__PURE__ */ jsx(BillingExportsSubTab, { orgId: id })
			})
		] })
	] });
}
function OrgDetail({ basePath }) {
	const { id } = useParams();
	if (!id) return /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsx("p", {
		className: "text-sm text-zinc-500",
		children: STRINGS.state.empty
	}) });
	return /* @__PURE__ */ jsx(OrgDetailContent, {
		id,
		basePath
	});
}
// src/components/admin/AdminConsole/OrganizationsTab/index.tsx
function OrgList({ basePath }) {
	const orgs = useTokenSvcOrgs();
	const create = useCreateOrg();
	const [name, setName] = useState("");
	const [submitError, setSubmitError] = useState(null);
	const nav = useNavigate();
	return /* @__PURE__ */ jsxs(Card, { children: [
		/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.nav.organizations }),
		/* @__PURE__ */ jsxs("form", {
			className: "mb-4 flex gap-2",
			onSubmit: async (e) => {
				e.preventDefault();
				if (!name.trim()) return;
				setSubmitError(null);
				try {
					const o = await create.mutateAsync({ name: name.trim() });
					setName("");
					nav(`${basePath}/${o.id}`);
				} catch (err) {
					setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
				}
			},
			children: [
				/* @__PURE__ */ jsx("label", {
					htmlFor: "new-org-name",
					className: "sr-only",
					children: STRINGS.placeholders.newOrgName
				}),
				/* @__PURE__ */ jsx("input", {
					id: "new-org-name",
					className: "h-9 flex-1 rounded-md border border-zinc-300 px-3 text-sm",
					placeholder: STRINGS.placeholders.newOrgName,
					value: name,
					onChange: (e) => setName(e.target.value)
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "submit",
					disabled: create.isPending || !name.trim(),
					children: create.isPending ? STRINGS.state.loading : STRINGS.cta.create
				})
			]
		}),
		submitError && /* @__PURE__ */ jsx("p", {
			role: "alert",
			className: "mt-2 text-sm text-red-700",
			children: submitError
		}),
		orgs.isPending ? /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.loading
		}) : !orgs.data ? /* @__PURE__ */ jsx("p", {
			className: "text-sm text-red-700",
			role: "alert",
			children: STRINGS.state.networkError
		}) : (orgs.data?.pages.flatMap((p) => p.items) ?? []).length === 0 ? /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.empty
		}) : /* @__PURE__ */ jsx("ul", {
			className: "divide-y divide-zinc-200",
			children: (orgs.data?.pages.flatMap((p) => p.items) ?? []).map((o) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(NavLink, {
				to: `${basePath}/${o.id}`,
				className: "flex items-center justify-between py-2 hover:underline",
				children: [/* @__PURE__ */ jsx("span", { children: o.name }), /* @__PURE__ */ jsxs("span", {
					className: "text-xs text-zinc-500",
					children: [
						o.currency,
						" · ",
						o.isActive ? STRINGS.fields.active : STRINGS.fields.inactive
					]
				})]
			}) }, o.id))
		}),
		/* @__PURE__ */ jsx(LoadMore, { query: orgs })
	] });
}
function OrganizationsTab({ basePath }) {
	return /* @__PURE__ */ jsxs(Routes, { children: [/* @__PURE__ */ jsx(Route, {
		index: true,
		element: /* @__PURE__ */ jsx(OrgList, { basePath })
	}), /* @__PURE__ */ jsx(Route, {
		path: ":id/*",
		element: /* @__PURE__ */ jsx(OrgDetail, { basePath })
	})] });
}
// src/components/admin/AdminConsole/MetersTab/TierBracketsEditor.tsx
function tierRowsToDtos(rows) {
	return rows.map((r, idx) => {
		const unitParsed = parseUsdToCents(r.unitPriceUsd.trim() === "" ? "0" : r.unitPriceUsd);
		if ("error" in unitParsed) throw new Error(`Tier ${idx + 1} unit price: ${usdParseErrorMessage(unitParsed.error)}`);
		let flatFeeCents;
		if (r.flatFeeUsd.trim()) {
			const flatParsed = parseUsdToCents(r.flatFeeUsd);
			if ("error" in flatParsed) throw new Error(`Tier ${idx + 1} flat fee: ${usdParseErrorMessage(flatParsed.error)}`);
			flatFeeCents = flatParsed.cents.toString();
		}
		let upToUnitsMicro = null;
		if (r.upToUnits.trim()) {
			const parsedCap = decimalToMicroString(r.upToUnits);
			if (parsedCap === null) throw new Error(`Tier ${idx + 1} upper bound must be a valid non-negative number.`);
			upToUnitsMicro = parsedCap;
		}
		return {
			upToUnitsMicro,
			unitPriceMicroCents: (unitParsed.cents * MICROS_PER_CENT).toString(),
			...flatFeeCents !== void 0 ? { flatFeeCents } : {}
		};
	});
}
function TierBracketsEditor({ rows, onChange }) {
	const uid = useId();
	function updateRow(idx, patch) {
		onChange(rows.map((r, i) => i === idx ? {
			...r,
			...patch
		} : r));
	}
	function removeRow(idx) {
		onChange(rows.filter((_, i) => i !== idx));
	}
	function addRow() {
		onChange([...rows, {
			upToUnits: "",
			unitPriceUsd: "0.00",
			flatFeeUsd: ""
		}]);
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "col-span-2 space-y-2 sm:col-span-4",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center justify-between",
			children: [/* @__PURE__ */ jsx("span", {
				className: "text-xs font-medium text-zinc-700",
				children: "Tier brackets"
			}), /* @__PURE__ */ jsxs(Button, {
				type: "button",
				size: "sm",
				variant: "secondary",
				onClick: addRow,
				children: ["+ ", STRINGS.targets.addTier]
			})]
		}), rows.map((row, idx) => /* @__PURE__ */ jsxs("div", {
			className: "grid grid-cols-1 gap-2 rounded border border-zinc-200 p-2 sm:grid-cols-4",
			children: [
				/* @__PURE__ */ jsxs("label", {
					className: "block text-xs",
					children: ["Up to units (blank = ∞)", /* @__PURE__ */ jsx("input", {
						className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs",
						placeholder: "e.g. 10",
						value: row.upToUnits,
						onChange: (e) => updateRow(idx, { upToUnits: e.target.value })
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "block text-xs",
					children: [/* @__PURE__ */ jsx("label", {
						htmlFor: `${uid}-unit-${idx}`,
						className: "block",
						children: STRINGS.meters.unitPriceMicroCents
					}), /* @__PURE__ */ jsx(UsdInput, {
						id: `${uid}-unit-${idx}`,
						required: true,
						className: "mt-1",
						value: row.unitPriceUsd,
						onChange: (val) => updateRow(idx, { unitPriceUsd: val })
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "block text-xs",
					children: [/* @__PURE__ */ jsx("label", {
						htmlFor: `${uid}-flat-${idx}`,
						className: "block",
						children: "Flat fee ($)"
					}), /* @__PURE__ */ jsx(UsdInput, {
						id: `${uid}-flat-${idx}`,
						className: "mt-1",
						placeholder: "optional",
						value: row.flatFeeUsd,
						onChange: (val) => updateRow(idx, { flatFeeUsd: val })
					})]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "flex items-end",
					children: /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "sm",
						variant: "ghost",
						onClick: () => removeRow(idx),
						children: STRINGS.targets.remove
					})
				})
			]
		}, idx))]
	});
}
// src/components/admin/AdminConsole/SetupWizard/applyWizardPlan.ts
function buildAllowedModelsValue(draft) {
	const keys = [...draft.selectedModels.map((m) => `${m.llmSlug}/${m.modelSlug}`), ...draft.newModels.map((m) => `${m.llmSlug.trim()}/${m.modelSlug.trim()}`)].filter((k) => k !== "/" && !k.startsWith("/") && !k.endsWith("/"));
	return Array.from(new Set(keys)).join(",");
}
function effectivePlanAllowedModelsMode(draft) {
	if (!draft.saveAllowedModels || draft.plan.mode === "skip") return "none";
	if (draft.plan.mode !== "reuse") return "plan_entitlement";
	if (draft.clientAssignment.enabled && draft.clientAssignment.applyAllowedModelsAsClientOverride) return "client_override";
	return "needs_choice";
}
function parseEntitlementDrafts(rows) {
	const out = {};
	for (const r of rows) {
		const key = r.key.trim();
		if (!key) continue;
		if (r.kind === "boolean") out[key] = r.value === "true";
		else if (r.kind === "number") {
			const n = Number(r.value);
			if (Number.isFinite(n)) out[key] = n;
		} else if (r.kind === "multi_select") out[key] = Array.from(new Set(r.selectedValues ?? []));
		else out[key] = r.value;
	}
	return out;
}
function requireUsdCents(raw, label, opts) {
	const parsed = parseUsdToCents(raw, opts);
	if ("error" in parsed) throw new Error(`${label}: ${usdParseErrorMessage(parsed.error)}`);
	return parsed.cents;
}
function optionalUsdCentsString(raw, label) {
	if (!raw.trim()) return null;
	return requireUsdCents(raw, label).toString();
}
function optionalUsdCreditsString(raw, label, pegMicroCents) {
	if (!raw.trim()) return null;
	return roundDivBigInt(requireUsdCents(raw, label) * MICROS_PER_CENT, BigInt(pegMicroCents)).toString();
}
function parseThresholds(raw) {
	return raw.split(",").map((s) => Number(s.trim())).filter((n) => Number.isInteger(n) && n >= 1 && n <= 100);
}
function buildProviderPricePayload(cost) {
	const inMicro = usdPer1MToMicroCentsPerToken(cost.inUsd);
	const outMicro = usdPer1MToMicroCentsPerToken(cost.outUsd);
	const crMicro = usdPer1MToMicroCentsPerToken(cost.cacheReadUsd);
	const cwMicro = usdPer1MToMicroCentsPerToken(cost.cacheWriteUsd);
	if (!inMicro || !outMicro || !crMicro || !cwMicro) throw new Error("Invalid provider cost USD / 1M values.");
	return {
		inputMicroCentsPerToken: inMicro,
		outputMicroCentsPerToken: outMicro,
		cacheReadMicroCentsPerToken: crMicro,
		cacheWriteMicroCentsPerToken: cwMicro
	};
}
function buildCreditRateCardPayload(slug, version, llmSlug, modelSlug, rate, pegMicroCents) {
	const rIn = usdPer1MToTokensPerCredit(rate.inUsd.trim() || "0.00", pegMicroCents, { allowZero: true });
	const rOut = usdPer1MToTokensPerCredit(rate.outUsd.trim() || "0.00", pegMicroCents, { allowZero: true });
	const rCr = usdPer1MToTokensPerCredit(rate.cacheReadUsd.trim() || "0.00", pegMicroCents, { allowZero: true });
	const rCw = usdPer1MToTokensPerCredit(rate.cacheWriteUsd.trim() || "0.00", pegMicroCents, { allowZero: true });
	if ("error" in rIn || "error" in rOut || "error" in rCr || "error" in rCw) throw new Error("Invalid client token rates for current credit-to-currency ratio.");
	const targetMarkup = Number(rate.targetMarkupPct || "50");
	const floorMarkup = Number(rate.floorMarkupPct || "20");
	return {
		slug,
		version,
		llmSlug,
		modelSlug,
		inPerCredit: rIn.tokensPerCredit,
		outPerCredit: rOut.tokensPerCredit,
		cacheReadPerCredit: rCr.tokensPerCredit,
		cacheWritePerCredit: rCw.tokensPerCredit,
		marginTargetBps: markupPctToBps(targetMarkup),
		marginFloorBps: markupPctToBps(floorMarkup)
	};
}
function makeIdempotencyKey() {
	if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
	return `wiz-grant-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
function errorMessage(err) {
	const parsed = parseTokenSvcError(err);
	if (parsed.message) return parsed.message;
	if (err instanceof Error && err.message) return err.message;
	return "Request failed";
}
function cloneExec(exec) {
	return {
		...exec,
		items: { ...exec.items },
		createdIds: {
			...exec.createdIds,
			llmIdsBySlug: { ...exec.createdIds.llmIdsBySlug },
			modelIdsByKey: { ...exec.createdIds.modelIdsByKey },
			rateCardIdsByKey: { ...exec.createdIds.rateCardIdsByKey },
			rateCardRevisionsByKey: { ...exec.createdIds.rateCardRevisionsByKey },
			meterIdsBySlug: { ...exec.createdIds.meterIdsBySlug },
			meterRateCardIdsBySlug: { ...exec.createdIds.meterRateCardIdsBySlug }
		}
	};
}
async function applyWizardPlan(args) {
	const { draft, actorUserId, api, onProgress } = args;
	let exec = cloneExec(args.execution);
	let effectivePeg = args.activePegMicroCents;
	let issuedApiKeyPlaintext;
	function emit(next) {
		exec = next;
		onProgress(next);
	}
	async function runItem(key, label, fn, onSuccess) {
		const running = cloneExec(exec);
		running.items[key] = {
			key,
			label,
			status: "running"
		};
		emit(running);
		try {
			const value = await fn();
			const done = cloneExec(exec);
			done.items[key] = {
				key,
				label,
				status: "done"
			};
			onSuccess(value, done);
			emit(done);
			return {
				ok: true,
				value
			};
		} catch (err) {
			const failedRecord = {
				key,
				label,
				status: "failed",
				error: errorMessage(err)
			};
			const failed = cloneExec(exec);
			failed.items[key] = failedRecord;
			emit(failed);
			return {
				ok: false,
				failed: failedRecord
			};
		}
	}
	if (draft.pegMode === "set") {
		let pegMicro;
		try {
			const pegCents = requireUsdCents(draft.pendingPegUsd, "Credit-to-currency ratio");
			if (pegCents < 1n) throw new Error("Credit-to-currency ratio must be at least $0.01.");
			pegMicro = (pegCents * MICROS_PER_CENT).toString();
		} catch (err) {
			const failed = {
				key: "peg",
				label: "Set credit-to-currency ratio",
				status: "failed",
				error: errorMessage(err)
			};
			const next = cloneExec(exec);
			next.items.peg = failed;
			emit(next);
			return {
				execution: exec,
				failedItem: failed
			};
		}
		effectivePeg = pegMicro;
		if (exec.items.peg?.status !== "done") {
			const res = await runItem("peg", `Set credit-to-currency ratio to $${draft.pendingPegUsd} / credit`, () => api.setPeg({
				creditValueMicroCents: pegMicro,
				effectiveFrom: (/* @__PURE__ */ new Date()).toISOString()
			}), (_v, next) => {
				next.createdIds.pegSet = true;
			});
			if (!res.ok) return {
				execution: exec,
				failedItem: res.failed
			};
		}
	}
	for (const np of draft.newProviders ?? []) {
		const slug = np.slug.trim();
		if (!slug) continue;
		const llmKey = `llm:${slug}`;
		if (exec.items[llmKey]?.status !== "done") {
			const res = await runItem(llmKey, `Create provider ${np.displayName.trim() || slug}`, () => api.createLlm({
				slug,
				displayName: np.displayName.trim() || slug
			}), (val, next) => {
				next.createdIds.llmIdsBySlug[slug] = val.id;
				next.items[llmKey].createdId = val.id;
			});
			if (!res.ok) return {
				execution: exec,
				failedItem: res.failed
			};
		}
	}
	for (const nm of draft.newModels) {
		const llmSlug = nm.llmSlug.trim();
		const modelSlug = nm.modelSlug.trim();
		const modelKey = `${llmSlug}/${modelSlug}`;
		if (nm.llmMode === "new") {
			const llmKey = `llm:${llmSlug}`;
			if (exec.items[llmKey]?.status !== "done") {
				const res = await runItem(llmKey, `Create provider ${nm.llmDisplayName || llmSlug}`, () => api.createLlm({
					slug: llmSlug,
					displayName: nm.llmDisplayName.trim() || llmSlug
				}), (val, next) => {
					next.createdIds.llmIdsBySlug[llmSlug] = val.id;
					next.items[llmKey].createdId = val.id;
				});
				if (!res.ok) return {
					execution: exec,
					failedItem: res.failed
				};
			}
		}
		const mKey = `model:${modelKey}`;
		let modelId = exec.createdIds.modelIdsByKey[modelKey];
		if (exec.items[mKey]?.status !== "done" || !modelId) {
			const res = await runItem(mKey, `Create model ${nm.modelDisplayName || modelSlug}`, () => api.createModel({
				llmSlug,
				slug: modelSlug,
				displayName: nm.modelDisplayName.trim() || modelSlug
			}), (val, next) => {
				next.createdIds.modelIdsByKey[modelKey] = val.id;
				next.items[mKey].createdId = val.id;
			});
			if (!res.ok) return {
				execution: exec,
				failedItem: res.failed
			};
			modelId = res.value.id;
		}
		const pKey = `price:${modelKey}`;
		if (exec.items[pKey]?.status !== "done") {
			const res = await runItem(pKey, `Set provider cost for ${nm.modelDisplayName || modelSlug}`, () => api.setModelPrice(modelId, buildProviderPricePayload(nm.providerCost)), () => {});
			if (!res.ok) return {
				execution: exec,
				failedItem: res.failed
			};
		}
		const rcSlug = nm.clientRate.rateCardSlug?.trim() || `${llmSlug}-${modelSlug}-card`;
		const rcKey = `crc:${modelKey}`;
		let rcId = exec.createdIds.rateCardIdsByKey[modelKey];
		let rcRev = exec.createdIds.rateCardRevisionsByKey[modelKey] ?? 1;
		if (exec.items[rcKey]?.status !== "done" || !rcId) {
			if (!effectivePeg) {
				const failed = {
					key: rcKey,
					label: `Create rate card for ${modelSlug}`,
					status: "failed",
					error: "Credit value ($ / credit) is required before creating token rate cards."
				};
				const next = cloneExec(exec);
				next.items[rcKey] = failed;
				emit(next);
				return {
					execution: exec,
					failedItem: failed
				};
			}
			const res = await runItem(rcKey, `Create client rate card ${rcSlug}@1.0`, () => api.createCreditRateCard(buildCreditRateCardPayload(rcSlug, "1.0", llmSlug, modelSlug, nm.clientRate, effectivePeg)), (val, next) => {
				next.createdIds.rateCardIdsByKey[modelKey] = val.id;
				next.createdIds.rateCardRevisionsByKey[modelKey] = val.revision;
				next.items[rcKey].createdId = val.id;
			});
			if (!res.ok) return {
				execution: exec,
				failedItem: res.failed
			};
			rcId = res.value.id;
			rcRev = res.value.revision;
		}
		const pubKey = `crc-pub:${modelKey}`;
		if (exec.items[pubKey]?.status !== "done") {
			const res = await runItem(pubKey, `Publish client rate card ${rcSlug}@1.0`, () => api.publishCreditRateCard(rcId, { expectedRevision: rcRev }), () => {});
			if (!res.ok) return {
				execution: exec,
				failedItem: res.failed
			};
		}
	}
	for (const sel of draft.selectedModels) {
		const modelKey = `${sel.llmSlug}/${sel.modelSlug}`;
		if (sel.providerCostDraft) {
			const pKey = `price:${modelKey}`;
			if (exec.items[pKey]?.status !== "done") {
				const res = await runItem(pKey, `Set vendor cost for ${sel.displayName}`, () => api.setModelPrice(sel.modelId, buildProviderPricePayload(sel.providerCostDraft)), () => {});
				if (!res.ok) return {
					execution: exec,
					failedItem: res.failed
				};
			}
		}
		if (sel.mode !== "reuse" && sel.clientRateDraft) {
			const rcSlug = sel.clientRateDraft.rateCardSlug?.trim() || sel.existingRateCardSlug || `${sel.llmSlug}-${sel.modelSlug}-card`;
			const version = sel.mode === "reprice" && sel.existingRateCardVersion && rcSlug === sel.existingRateCardSlug ? bumpVersionString(sel.existingRateCardVersion) : "1.0";
			const rcKey = `crc:${modelKey}`;
			let rcId = exec.createdIds.rateCardIdsByKey[modelKey];
			let rcRev = exec.createdIds.rateCardRevisionsByKey[modelKey] ?? 1;
			if (exec.items[rcKey]?.status !== "done" || !rcId) {
				if (!effectivePeg) {
					const failed = {
						key: rcKey,
						label: `Create rate card for ${sel.modelSlug}`,
						status: "failed",
						error: "Credit-to-currency ratio ($ / credit) is required before creating token rate cards."
					};
					const next = cloneExec(exec);
					next.items[rcKey] = failed;
					emit(next);
					return {
						execution: exec,
						failedItem: failed
					};
				}
				const res = await runItem(rcKey, `${sel.mode === "reprice" ? "Reprice" : "Create"} rate card ${rcSlug}@${version}`, () => api.createCreditRateCard(buildCreditRateCardPayload(rcSlug, version, sel.llmSlug, sel.modelSlug, sel.clientRateDraft, effectivePeg)), (val, next) => {
					next.createdIds.rateCardIdsByKey[modelKey] = val.id;
					next.createdIds.rateCardRevisionsByKey[modelKey] = val.revision;
					next.items[rcKey].createdId = val.id;
				});
				if (!res.ok) return {
					execution: exec,
					failedItem: res.failed
				};
				rcId = res.value.id;
				rcRev = res.value.revision;
			}
			const pubKey = `crc-pub:${modelKey}`;
			if (exec.items[pubKey]?.status !== "done") {
				const res = await runItem(pubKey, `Publish rate card ${rcSlug}@${version}`, () => api.publishCreditRateCard(rcId, { expectedRevision: rcRev }), () => {});
				if (!res.ok) return {
					execution: exec,
					failedItem: res.failed
				};
			}
		}
		for (const extra of sel.extraRateCards ?? []) {
			const extraSlug = extra.slug.trim();
			if (!extraSlug) continue;
			const extraVersion = extra.existingVersion ? bumpVersionString(extra.existingVersion) : "1.0";
			const extraKey = `${modelKey}:${extraSlug}`;
			const rcKey = `crc:${extraKey}`;
			let rcId = exec.createdIds.rateCardIdsByKey[extraKey];
			let rcRev = exec.createdIds.rateCardRevisionsByKey[extraKey] ?? 1;
			if (exec.items[rcKey]?.status !== "done" || !rcId) {
				if (!effectivePeg) {
					const failed = {
						key: rcKey,
						label: `Create pricing profile ${extraSlug}`,
						status: "failed",
						error: "Credit-to-currency ratio ($ / credit) is required before creating token rate cards."
					};
					const next = cloneExec(exec);
					next.items[rcKey] = failed;
					emit(next);
					return {
						execution: exec,
						failedItem: failed
					};
				}
				const res = await runItem(rcKey, `Create pricing profile ${extraSlug}@${extraVersion}`, () => api.createCreditRateCard(buildCreditRateCardPayload(extraSlug, extraVersion, sel.llmSlug, sel.modelSlug, extra.rate, effectivePeg)), (val, next) => {
					next.createdIds.rateCardIdsByKey[extraKey] = val.id;
					next.createdIds.rateCardRevisionsByKey[extraKey] = val.revision;
					next.items[rcKey].createdId = val.id;
				});
				if (!res.ok) return {
					execution: exec,
					failedItem: res.failed
				};
				rcId = res.value.id;
				rcRev = res.value.revision;
			}
			const pubKey = `crc-pub:${extraKey}`;
			if (exec.items[pubKey]?.status !== "done") {
				const res = await runItem(pubKey, `Publish pricing profile ${extraSlug}@${extraVersion}`, () => api.publishCreditRateCard(rcId, { expectedRevision: rcRev }), () => {});
				if (!res.ok) return {
					execution: exec,
					failedItem: res.failed
				};
			}
		}
	}
	for (const m of draft.newMeters) {
		const slug = m.slug.trim();
		const mKey = `meter:${slug}`;
		let meterId = exec.createdIds.meterIdsBySlug[slug];
		if (exec.items[mKey]?.status !== "done" || !meterId) {
			const res = await runItem(mKey, `Create meter ${m.displayName || slug}`, () => api.createMeter({
				slug,
				displayName: m.displayName.trim() || slug,
				unit: m.unit.trim() || "unit",
				aggregation: m.aggregation
			}), (val, next) => {
				next.createdIds.meterIdsBySlug[slug] = val.id;
				next.items[mKey].createdId = val.id;
			});
			if (!res.ok) return {
				execution: exec,
				failedItem: res.failed
			};
			meterId = res.value.id;
		}
		const rcKey = `mrc:${slug}`;
		let mrcId = exec.createdIds.meterRateCardIdsBySlug[slug];
		if (exec.items[rcKey]?.status !== "done" || !mrcId) {
			const res = await runItem(rcKey, `Create meter rate card for ${slug}`, () => {
				const isTiered = m.pricingModel === PricingModelENUM.GRADUATED || m.pricingModel === PricingModelENUM.VOLUME;
				const unitCents = requireUsdCents(m.unitPriceUsd.trim() === "" ? "0" : m.unitPriceUsd, "Unit price");
				let pkgMicro = null;
				if (m.pricingModel === PricingModelENUM.PACKAGE) {
					pkgMicro = decimalToMicroString(m.packageSize);
					if (!pkgMicro || BigInt(pkgMicro) <= 0n) throw new Error("Package size must be greater than 0.");
				}
				const minCents = optionalUsdCentsString(m.minChargeUsd, "Min charge");
				const maxCents = optionalUsdCentsString(m.maxChargeUsd, "Max charge");
				return api.createMeterRateCard(meterId, {
					version: "1.0",
					pricingModel: m.pricingModel,
					unitPriceMicroCents: (unitCents * MICROS_PER_CENT).toString(),
					packageSizeMicro: pkgMicro,
					...m.includedQuantity.trim() ? { includedQuantity: m.includedQuantity.trim() } : {},
					minimumChargeCents: minCents,
					maximumChargeCents: maxCents,
					tiers: isTiered ? tierRowsToDtos(m.tiers) : null
				});
			}, (val, next) => {
				next.createdIds.meterRateCardIdsBySlug[slug] = val.id;
				next.items[rcKey].createdId = val.id;
			});
			if (!res.ok) return {
				execution: exec,
				failedItem: res.failed
			};
			mrcId = res.value.id;
		}
		const pubKey = `mrc-pub:${slug}`;
		if (exec.items[pubKey]?.status !== "done") {
			const res = await runItem(pubKey, `Publish meter rate card for ${slug}`, () => api.publishMeterRateCard(mrcId), () => {});
			if (!res.ok) return {
				execution: exec,
				failedItem: res.failed
			};
		}
	}
	let planId = draft.plan.mode === "reuse" ? draft.plan.sourcePlanId : draft.plan.mode === "skip" ? void 0 : exec.createdIds.planId;
	const allowedModelsValue = buildAllowedModelsValue(draft);
	const allowedMode = effectivePlanAllowedModelsMode(draft);
	if (draft.plan.mode === "create" || draft.plan.mode === "clone") {
		if (exec.items.plan?.status !== "done" || !planId) {
			const res = await runItem("plan", `Create plan ${draft.plan.name || draft.plan.slug}`, () => {
				let creditPolicyDefaults = null;
				if (draft.plan.includeCreditDefaults) {
					if (!effectivePeg) throw new Error("Credit-to-currency ratio ($ / credit) is required for USD credit defaults.");
					const allotCents = requireUsdCents(draft.plan.allotmentUsd.trim() === "" ? "0" : draft.plan.allotmentUsd, "Allotment");
					const overageCredits = draft.plan.billingMode === BillingModeENUM.POSTPAID ? optionalUsdCreditsString(draft.plan.overageCapUsd, "Overage cap", effectivePeg) : null;
					const dwCredits = optionalUsdCreditsString(draft.plan.dailyWarningUsd, "Daily warning", effectivePeg);
					const dcCredits = optionalUsdCreditsString(draft.plan.dailyCutoffUsd, "Daily cutoff", effectivePeg);
					const wwCredits = optionalUsdCreditsString(draft.plan.weeklyWarningUsd, "Weekly warning", effectivePeg);
					const wcCredits = optionalUsdCreditsString(draft.plan.weeklyCutoffUsd, "Weekly cutoff", effectivePeg);
					creditPolicyDefaults = {
						billingMode: draft.plan.billingMode,
						billingPeriod: draft.plan.billingPeriod,
						allotmentCredits: roundDivBigInt(allotCents * MICROS_PER_CENT, BigInt(effectivePeg)).toString(),
						overageCapCredits: overageCredits,
						rolloverPercent: Number(draft.plan.rolloverPercent) || 0,
						thresholdPercents: parseThresholds(draft.plan.thresholdPercentsRaw),
						...dwCredits !== null ? { dailyWarningCredits: dwCredits } : {},
						...dcCredits !== null ? { dailyCutoffCredits: dcCredits } : {},
						...wwCredits !== null ? { weeklyWarningCredits: wwCredits } : {},
						...wcCredits !== null ? { weeklyCutoffCredits: wcCredits } : {}
					};
				}
				const feeDefaults = draft.plan.fees.filter((f) => f.sku.trim() && f.name.trim()).map((f) => ({
					kind: f.kind,
					cadence: f.cadence,
					sku: f.sku.trim(),
					name: f.name.trim(),
					amountCents: requireUsdCents(f.amountUsd.trim() === "" ? "0" : f.amountUsd, `Fee "${f.name}"`).toString()
				}));
				const meterCapDefaults = draft.caps.filter((c) => c.meterSlug.trim() && (c.softCap.trim() || c.hardCap.trim())).map((c) => ({
					meterSlug: c.meterSlug.trim(),
					window: c.window,
					softCap: c.softCap.trim() || null,
					hardCap: c.hardCap.trim() || null,
					...c.dimensionKey.trim() ? { dimensionKey: c.dimensionKey.trim() } : {},
					...c.dimensionValue.trim() ? { dimensionValue: c.dimensionValue.trim() } : {},
					thresholdPercents: parseThresholds(c.thresholdPercentsRaw),
					enforceHardCap: c.enforceHardCap
				}));
				const entitlements = parseEntitlementDrafts(draft.plan.entitlements);
				if (allowedMode === "plan_entitlement" && allowedModelsValue) entitlements.allowedModels = allowedModelsValue;
				return api.createPlan({
					slug: draft.plan.slug.trim(),
					name: draft.plan.name.trim(),
					description: draft.plan.description.trim() || null,
					creditPolicyDefaults,
					feeDefaults,
					meterCapDefaults,
					entitlements
				});
			}, (val, next) => {
				next.createdIds.planId = val.id;
				next.items.plan.createdId = val.id;
			});
			if (!res.ok) return {
				execution: exec,
				failedItem: res.failed
			};
			planId = res.value.id;
		}
	}
	if (draft.clientAssignment.enabled) {
		let orgId = draft.clientAssignment.mode === "existing" ? draft.clientAssignment.existingOrgId : exec.createdIds.orgId;
		if (draft.clientAssignment.mode === "new") {
			if (exec.items.org?.status !== "done" || !orgId) {
				const res = await runItem("org", `Create organization ${draft.clientAssignment.newOrgName}`, () => api.createOrg({ name: draft.clientAssignment.newOrgName.trim() }), (val, next) => {
					next.createdIds.orgId = val.id;
					next.items.org.createdId = val.id;
				});
				if (!res.ok) return {
					execution: exec,
					failedItem: res.failed
				};
				orgId = res.value.id;
			}
			const exportDayRaw = draft.clientAssignment.billingExportDayOfMonth.trim();
			if (exportDayRaw !== "") {
				const exportDay = Number(exportDayRaw);
				if (!Number.isInteger(exportDay) || exportDay < 1 || exportDay > 28) {
					const failed = {
						key: "orgBillingDay",
						label: "Set billing export day",
						status: "failed",
						error: "Billing export day must be an integer between 1 and 28."
					};
					const next = cloneExec(exec);
					next.items.orgBillingDay = failed;
					emit(next);
					return {
						execution: exec,
						failedItem: failed
					};
				}
				if (orgId && api.updateOrg && exportDay >= 2 && exec.items.orgBillingDay?.status !== "done") {
					const res = await runItem("orgBillingDay", `Set billing export day to ${exportDay}`, () => api.updateOrg(orgId, { billingExportDayOfMonth: exportDay }), () => {});
					if (!res.ok) return {
						execution: exec,
						failedItem: res.failed
					};
				}
			}
		}
		if (orgId && planId && exec.items.assignPlan?.status !== "done") {
			const overrides = parseEntitlementDrafts(draft.clientAssignment.entitlementOverrides);
			if (allowedMode === "client_override" && allowedModelsValue) overrides.allowedModels = allowedModelsValue;
			const res = await runItem("assignPlan", "Assign plan to organization", () => api.assignOrgPlan(orgId, {
				planId,
				applyDefaults: draft.clientAssignment.applyDefaults,
				...Object.keys(overrides).length > 0 ? { entitlementOverrides: overrides } : {}
			}), (_v, next) => {
				next.createdIds.planAssigned = true;
			});
			if (!res.ok) return {
				execution: exec,
				failedItem: res.failed
			};
		}
		if (orgId && draft.clientAssignment.grantAmountUsd.trim() && exec.items.grant?.status !== "done") {
			if (!exec.grantIdempotencyKey) {
				const withKey = cloneExec(exec);
				withKey.grantIdempotencyKey = makeIdempotencyKey();
				emit(withKey);
			}
			if (!effectivePeg) {
				const failed = {
					key: "grant",
					label: "Issue promotional credit grant",
					status: "failed",
					error: "Credit-to-currency ratio ($ / credit) is required to issue a USD credit grant."
				};
				const next = cloneExec(exec);
				next.items.grant = failed;
				emit(next);
				return {
					execution: exec,
					failedItem: failed
				};
			}
			const idempotencyKey = exec.grantIdempotencyKey;
			const res = await runItem("grant", `Issue $${draft.clientAssignment.grantAmountUsd} promo credit grant`, () => {
				const credits = roundDivBigInt(requireUsdCents(draft.clientAssignment.grantAmountUsd, "Promo credit grant") * MICROS_PER_CENT, BigInt(effectivePeg)).toString();
				return api.createCreditGrant(orgId, {
					amountCredits: credits,
					reason: draft.clientAssignment.grantReason.trim() || "Setup wizard onboarding grant",
					actorUserId,
					idempotencyKey
				});
			}, (_v, next) => {
				next.createdIds.grantIssued = true;
			});
			if (!res.ok) return {
				execution: exec,
				failedItem: res.failed
			};
		}
		if (orgId && draft.clientAssignment.issueApiKey && exec.items.apiKey?.status !== "done") {
			const label = draft.clientAssignment.apiKeyLabel.trim() || "production-app";
			const res = await runItem("apiKey", `Issue API key "${label}"`, () => api.createOrgApiKey(orgId, { name: label }), (_v, next) => {
				next.createdIds.apiKeyIssued = true;
			});
			if (!res.ok) return {
				execution: exec,
				failedItem: res.failed
			};
			issuedApiKeyPlaintext = res.value.plaintext;
		}
	}
	return {
		execution: exec,
		issuedApiKeyPlaintext
	};
}
// src/components/admin/AdminConsole/SetupWizard/savedSetups.ts
var MAX_SAVED_SETUPS = 25;
function savedSetupsStorageKey(baseUrl) {
	return `token-svc-ui:saved-setups:${baseUrl}`;
}
function deriveSetupTitle(draft) {
	if (draft.plan.mode !== "skip") {
		const planTitle = draft.plan.name.trim() || draft.plan.slug.trim();
		if (planTitle) return planTitle;
	}
	const modelNames = [...draft.selectedModels.map((m) => m.displayName || m.modelSlug), ...draft.newModels.map((m) => m.modelDisplayName || m.modelSlug)].filter(Boolean);
	if (modelNames.length > 0) {
		const preview = modelNames.slice(0, 2).join(", ");
		return modelNames.length > 2 ? `Catalog setup — ${preview} +${modelNames.length - 2}` : `Catalog setup — ${preview}`;
	}
	const providers = (draft.newProviders ?? []).map((p) => p.displayName || p.slug).filter(Boolean);
	if (providers.length > 0) return `Provider setup — ${providers.slice(0, 2).join(", ")}`;
	const meters = [...draft.selectedMeterSlugs, ...draft.newMeters.map((m) => m.displayName || m.slug)].filter(Boolean);
	if (meters.length > 0) return `Meter setup — ${meters.slice(0, 2).join(", ")}`;
	return `Setup ${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`;
}
function loadSavedSetups(baseUrl) {
	try {
		if (typeof window === "undefined" || !window.localStorage) return [];
		const raw = window.localStorage.getItem(savedSetupsStorageKey(baseUrl));
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter((item) => Boolean(item) && typeof item === "object" && typeof item.id === "string" && typeof item.title === "string" && typeof item.draft === "object");
	} catch {
		return [];
	}
}
function saveSetupSnapshot(baseUrl, entry) {
	const existing = loadSavedSetups(baseUrl);
	const next = [{
		id: `setup-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
		savedAt: (/* @__PURE__ */ new Date()).toISOString(),
		title: entry.title,
		status: entry.status,
		draft: entry.draft,
		appliedLabels: entry.appliedLabels
	}, ...existing].slice(0, MAX_SAVED_SETUPS);
	try {
		if (typeof window !== "undefined" && window.localStorage) window.localStorage.setItem(savedSetupsStorageKey(baseUrl), JSON.stringify(next));
	} catch {}
	return next;
}
function deleteSavedSetup(baseUrl, id) {
	const next = loadSavedSetups(baseUrl).filter((item) => item.id !== id);
	try {
		if (typeof window !== "undefined" && window.localStorage) window.localStorage.setItem(savedSetupsStorageKey(baseUrl), JSON.stringify(next));
	} catch {}
	return next;
}
// src/components/admin/AdminConsole/SetupWizard/SavedSetupsPanel.tsx
function formatQuadUsd(q) {
	const fmt = (v) => v.trim() ? `$${v.trim()}` : "—";
	return `in ${fmt(q.inUsd)} · out ${fmt(q.outUsd)} · cr ${fmt(q.cacheReadUsd)} · cw ${fmt(q.cacheWriteUsd)} / 1M`;
}
function SavedSetupsPanel({ setups, onLoad, onDelete, onClose }) {
	const [expandedId, setExpandedId] = useState(setups[0]?.id ?? null);
	return /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs("div", {
		className: "mb-3 flex flex-wrap items-center justify-between gap-2",
		children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(CardTitle, { children: "Saved setups" }), /* @__PURE__ */ jsx("p", {
			className: "mt-0.5 text-xs text-zinc-600",
			children: "Every completed wizard run is saved here automatically (and you can save drafts anytime) so you can inspect all settings together as one snapshot."
		})] }), /* @__PURE__ */ jsx(Button, {
			type: "button",
			size: "sm",
			variant: "ghost",
			onClick: onClose,
			children: "Close"
		})]
	}), setups.length === 0 ? /* @__PURE__ */ jsx("p", {
		className: "text-sm text-zinc-500",
		children: "No saved setups yet. Apply a setup or click “Save draft” to keep a snapshot."
	}) : /* @__PURE__ */ jsx("ul", {
		className: "divide-y divide-zinc-200",
		children: setups.map((setup) => {
			const isExpanded = expandedId === setup.id;
			const d = setup.draft;
			const newProviders = d.newProviders ?? [];
			const hasModels = d.selectedModels.length > 0 || d.newModels.length > 0;
			const hasMeters = d.selectedMeterSlugs.length > 0 || d.newMeters.length > 0;
			return /* @__PURE__ */ jsxs("li", {
				className: "py-3",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ jsx("span", {
								className: "text-sm font-semibold text-zinc-900",
								children: setup.title
							}), /* @__PURE__ */ jsx("span", {
								className: `rounded-full px-2 py-0.5 text-xs font-medium ${setup.status === "applied" ? "bg-emerald-100 text-emerald-800" : "bg-zinc-200 text-zinc-700"}`,
								children: setup.status === "applied" ? "Applied" : "Draft"
							})]
						}), /* @__PURE__ */ jsxs("p", {
							className: "text-xs text-zinc-500",
							children: [
								new Date(setup.savedAt).toLocaleString("en-US"),
								d.plan.mode !== "skip" && d.plan.slug ? ` · plan: ${d.plan.slug}` : " · catalog & pricing only",
								hasModels ? ` · ${d.selectedModels.length + d.newModels.length} model(s)` : "",
								hasMeters ? ` · ${d.selectedMeterSlugs.length + d.newMeters.length} meter(s)` : ""
							]
						})]
					}), /* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap gap-1.5",
						children: [
							/* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "sm",
								variant: "secondary",
								onClick: () => setExpandedId(isExpanded ? null : setup.id),
								children: isExpanded ? "Hide" : "View details"
							}),
							/* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "sm",
								variant: "secondary",
								onClick: () => onLoad(setup),
								children: "Load into wizard"
							}),
							/* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "sm",
								variant: "ghost",
								onClick: () => onDelete(setup.id),
								children: "Delete"
							})
						]
					})]
				}), isExpanded && /* @__PURE__ */ jsxs("div", {
					className: "mt-3 space-y-3 rounded-md border border-zinc-200 bg-zinc-50 p-3 text-xs",
					children: [
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h4", {
							className: "font-semibold text-zinc-800",
							children: "Goal & Plan"
						}), d.plan.mode === "skip" ? /* @__PURE__ */ jsx("p", {
							className: "mt-0.5 text-zinc-600",
							children: "Catalog & pricing only (no plan)."
						}) : /* @__PURE__ */ jsxs("div", {
							className: "mt-0.5 space-y-0.5 text-zinc-700",
							children: [
								/* @__PURE__ */ jsxs("p", { children: [
									"Mode: ",
									/* @__PURE__ */ jsx("strong", { children: d.plan.mode }),
									" · ",
									/* @__PURE__ */ jsx("strong", { children: d.plan.name || "—" }),
									" ",
									d.plan.slug && /* @__PURE__ */ jsxs("span", {
										className: "font-mono text-zinc-500",
										children: [
											"(",
											d.plan.slug,
											")"
										]
									}),
									d.plan.description && ` — ${d.plan.description}`
								] }),
								d.plan.mode !== "reuse" && d.plan.includeCreditDefaults && /* @__PURE__ */ jsxs("p", { children: [
									"Credit budget: ",
									/* @__PURE__ */ jsxs("strong", { children: ["$", d.plan.allotmentUsd] }),
									" ",
									d.plan.billingMode.toLowerCase(),
									" / ",
									d.plan.billingPeriod.toLowerCase(),
									d.plan.overageCapUsd.trim() ? ` · overage cap $${d.plan.overageCapUsd}` : "",
									d.plan.rolloverPercent !== "0" ? ` · rollover ${d.plan.rolloverPercent}%` : "",
									d.plan.dailyWarningUsd.trim() ? ` · daily warn $${d.plan.dailyWarningUsd}` : "",
									d.plan.dailyCutoffUsd.trim() ? ` · daily stop $${d.plan.dailyCutoffUsd}` : ""
								] }),
								d.plan.mode !== "reuse" && d.plan.fees.length > 0 && /* @__PURE__ */ jsxs("p", { children: ["Fees: ", d.plan.fees.map((f) => `${f.name || f.sku} ($${f.amountUsd || "0.00"} ${f.cadence.toLowerCase()})`).join(", ")] }),
								d.plan.mode !== "reuse" && d.plan.entitlements.length > 0 && /* @__PURE__ */ jsxs("p", { children: [
									"Entitlements:",
									" ",
									d.plan.entitlements.map((e) => `${e.key}=${e.kind === "multi_select" ? formatEntitlementValue(e.selectedValues ?? []) : e.value}`).join(", ")
								] })
							]
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h4", {
							className: "font-semibold text-zinc-800",
							children: "Credit-to-Currency Ratio"
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-0.5 text-zinc-700",
							children: d.pegMode === "set" && d.pendingPegUsd.trim() ? `Set to $${d.pendingPegUsd} / credit` : "Kept current ratio"
						})] }),
						newProviders.length > 0 && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h4", {
							className: "font-semibold text-zinc-800",
							children: "Providers added"
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-0.5 text-zinc-700",
							children: newProviders.map((p) => `${p.displayName} (${p.slug})`).join(", ")
						})] }),
						hasModels && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h4", {
							className: "font-semibold text-zinc-800",
							children: "AI Models & Pricing"
						}), /* @__PURE__ */ jsxs("ul", {
							className: "mt-1 space-y-1.5 text-zinc-700",
							children: [d.selectedModels.map((m) => /* @__PURE__ */ jsxs("li", {
								className: "rounded border border-zinc-200 bg-white p-2",
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "font-medium",
										children: [
											m.displayName,
											" ",
											/* @__PURE__ */ jsxs("span", {
												className: "font-mono text-[11px] text-zinc-500",
												children: [
													"(",
													m.llmSlug,
													"/",
													m.modelSlug,
													")"
												]
											}),
											" ",
											/* @__PURE__ */ jsxs("span", {
												className: "text-[11px] text-zinc-500",
												children: ["· ", m.mode]
											})
										]
									}),
									m.providerCostDraft && /* @__PURE__ */ jsxs("div", { children: ["Vendor cost: ", formatQuadUsd(m.providerCostDraft)] }),
									m.clientRateDraft && /* @__PURE__ */ jsxs("div", { children: [
										"Client rate: ",
										formatQuadUsd(m.clientRateDraft),
										" ",
										/* @__PURE__ */ jsxs("span", {
											className: "text-zinc-500",
											children: [
												"(alert ",
												m.clientRateDraft.targetMarkupPct,
												"% / floor ",
												m.clientRateDraft.floorMarkupPct,
												"%)"
											]
										})
									] }),
									(m.extraRateCards ?? []).map((extra) => /* @__PURE__ */ jsxs("div", {
										className: "mt-1 text-blue-800",
										children: [
											"Profile ",
											/* @__PURE__ */ jsx("span", {
												className: "font-mono",
												children: extra.slug
											}),
											": ",
											formatQuadUsd(extra.rate)
										]
									}, extra.tempId))
								]
							}, m.modelId)), d.newModels.map((m) => /* @__PURE__ */ jsxs("li", {
								className: "rounded border border-zinc-200 bg-white p-2",
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "font-medium",
										children: [
											m.modelDisplayName,
											" ",
											/* @__PURE__ */ jsxs("span", {
												className: "font-mono text-[11px] text-zinc-500",
												children: [
													"(",
													m.llmSlug,
													"/",
													m.modelSlug,
													")"
												]
											}),
											" ",
											/* @__PURE__ */ jsx("span", {
												className: "text-[11px] text-blue-700",
												children: "· new"
											})
										]
									}),
									/* @__PURE__ */ jsxs("div", { children: ["Vendor cost: ", formatQuadUsd(m.providerCost)] }),
									/* @__PURE__ */ jsxs("div", { children: [
										"Client rate: ",
										formatQuadUsd(m.clientRate),
										" ",
										/* @__PURE__ */ jsxs("span", {
											className: "text-zinc-500",
											children: [
												"(alert ",
												m.clientRate.targetMarkupPct,
												"% / floor ",
												m.clientRate.floorMarkupPct,
												"%)"
											]
										})
									] })
								]
							}, m.tempId))]
						})] }),
						(hasMeters || d.caps.length > 0) && /* @__PURE__ */ jsxs("div", { children: [
							/* @__PURE__ */ jsx("h4", {
								className: "font-semibold text-zinc-800",
								children: "Meters & Caps"
							}),
							hasMeters && /* @__PURE__ */ jsxs("p", {
								className: "mt-0.5 text-zinc-700",
								children: [
									"Meters:",
									" ",
									[...d.selectedMeterSlugs, ...d.newMeters.map((m) => `${m.displayName || m.slug} (${m.pricingModel})`)].join(", ")
								]
							}),
							d.caps.length > 0 && /* @__PURE__ */ jsxs("p", {
								className: "mt-0.5 text-zinc-700",
								children: [
									"Caps:",
									" ",
									d.caps.map((c) => `${c.meterSlug} (${c.window}: soft ${c.softCap || "—"} / hard ${c.hardCap || "—"})`).join(", ")
								]
							})
						] }),
						d.clientAssignment.enabled && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h4", {
							className: "font-semibold text-zinc-800",
							children: "Client Assignment"
						}), /* @__PURE__ */ jsxs("p", {
							className: "mt-0.5 text-zinc-700",
							children: [
								d.clientAssignment.mode === "new" ? `New client: ${d.clientAssignment.newOrgName || "—"}` : `Existing client ID: ${d.clientAssignment.existingOrgId || "—"}`,
								d.clientAssignment.grantAmountUsd.trim() ? ` · $${d.clientAssignment.grantAmountUsd} promo grant` : "",
								d.clientAssignment.issueApiKey ? ` · API key "${d.clientAssignment.apiKeyLabel}" (secret not stored)` : ""
							]
						})] }),
						setup.appliedLabels.length > 0 && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h4", {
							className: "font-semibold text-zinc-800",
							children: "Applied actions"
						}), /* @__PURE__ */ jsx("ul", {
							className: "mt-0.5 list-disc space-y-0.5 pl-4 text-zinc-600",
							children: setup.appliedLabels.map((lbl, idx) => /* @__PURE__ */ jsx("li", { children: lbl }, idx))
						})] })
					]
				})]
			}, setup.id);
		})
	})] });
}
// src/components/admin/AdminConsole/SetupWizard/storage.ts
function wizardStorageKey(baseUrl) {
	return `token-svc-ui:setup-wizard:${baseUrl}`;
}
function loadWizardState(baseUrl) {
	try {
		if (typeof window === "undefined" || !window.sessionStorage) return null;
		const raw = window.sessionStorage.getItem(wizardStorageKey(baseUrl));
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (!parsed || typeof parsed !== "object" || !parsed.draft || !parsed.execution) return null;
		const step = parsed.step;
		if (step !== 1 && step !== 2 && step !== 3 && step !== 4 && step !== 5) return null;
		return parsed;
	} catch {
		return null;
	}
}
function saveWizardState(baseUrl, state) {
	try {
		if (typeof window === "undefined" || !window.sessionStorage) return;
		window.sessionStorage.setItem(wizardStorageKey(baseUrl), JSON.stringify(state));
	} catch {}
}
function clearWizardState(baseUrl) {
	try {
		if (typeof window === "undefined" || !window.sessionStorage) return;
		window.sessionStorage.removeItem(wizardStorageKey(baseUrl));
	} catch {}
}
// src/components/admin/AdminConsole/SetupWizard/planHelpers.ts
function makeUniquePlanSlug(base, existingSlugs) {
	const taken = existingSlugs instanceof Set ? existingSlugs : new Set(existingSlugs);
	const normalized = slugify(base) || "plan";
	if (!taken.has(normalized)) return normalized;
	let i = 2;
	while (taken.has(`${normalized}-${i}`)) i += 1;
	return `${normalized}-${i}`;
}
function entitlementsToDrafts(map) {
	return Object.entries(map).map(([key, val]) => {
		if (Array.isArray(val)) return {
			key,
			kind: "multi_select",
			value: val.join(", "),
			selectedValues: val.map(String)
		};
		return {
			key,
			kind: typeof val === "boolean" ? "boolean" : typeof val === "number" ? "number" : "string",
			value: String(val)
		};
	});
}
function planToCloneDraft(plan, activePegMicroCents, existingSlugs) {
	const cpd = plan.creditPolicyDefaults;
	const toUsd = (raw) => raw && activePegMicroCents ? centsToUsdInput(creditsToUsdCents(raw, activePegMicroCents)) : "";
	return {
		mode: "clone",
		sourcePlanId: plan.id,
		slug: makeUniquePlanSlug(`${plan.slug}-copy`, existingSlugs ?? [plan.slug]),
		name: `${plan.name} (Copy)`,
		description: plan.description ?? "",
		includeCreditDefaults: Boolean(cpd),
		billingMode: cpd?.billingMode ?? BillingModeENUM.PREPAID,
		billingPeriod: cpd?.billingPeriod ?? CreditBillingPeriodENUM.MONTHLY,
		allotmentUsd: cpd ? toUsd(cpd.allotmentCredits) || "50.00" : "50.00",
		overageCapUsd: toUsd(cpd?.overageCapCredits),
		rolloverPercent: String(cpd?.rolloverPercent ?? 0),
		thresholdPercentsRaw: (cpd?.thresholdPercents ?? [80, 95]).join(","),
		dailyWarningUsd: toUsd(cpd?.dailyWarningCredits),
		dailyCutoffUsd: toUsd(cpd?.dailyCutoffCredits),
		weeklyWarningUsd: toUsd(cpd?.weeklyWarningCredits),
		weeklyCutoffUsd: toUsd(cpd?.weeklyCutoffCredits),
		fees: (plan.feeDefaults ?? []).map((f) => ({
			kind: f.kind,
			cadence: f.cadence,
			sku: f.sku,
			name: f.name,
			amountUsd: centsToUsdInput(f.amountCents)
		})),
		entitlements: entitlementsToDrafts(plan.entitlements ?? {})
	};
}
// src/components/admin/AdminConsole/SetupWizard/steps/PricingProfileEditor.tsx
var MARKUP_PRESETS$1 = [
	["+50% (1.5x)", "50"],
	["+100% (2x)", "100"],
	["+200% (3x)", "200"]
];
var TOKEN_FIELDS$1 = [
	["inUsd", "Input"],
	["outUsd", "Output"],
	["cacheReadUsd", "Cache read"],
	["cacheWriteUsd", "Cache write"]
];
function activeTokenFieldsForCost$1(cost) {
	if (!cost) return TOKEN_FIELDS$1;
	const nonZero = TOKEN_FIELDS$1.filter(([k]) => !isZeroUsd(cost[k]));
	return nonZero.length > 0 ? nonZero : TOKEN_FIELDS$1;
}
function applyMarkup(rawUsd, markupPct) {
	const parsed = parseUsdToCents(rawUsd);
	if ("error" in parsed || !Number.isFinite(markupPct) || markupPct < 0) return "";
	const bps = BigInt(markupPctToBps(markupPct));
	return centsToUsdInput(roundDivBigInt(parsed.cents * bps, 10000n));
}
function computeRates(cost, markupPctStr) {
	const num = markupPctStr.trim() === "" ? NaN : Number(markupPctStr);
	if (!cost || !Number.isFinite(num) || num < 0) return {
		inUsd: "",
		outUsd: "",
		cacheReadUsd: "",
		cacheWriteUsd: ""
	};
	return {
		inUsd: applyMarkup(cost.inUsd, num),
		outUsd: applyMarkup(cost.outUsd, num),
		cacheReadUsd: applyMarkup(cost.cacheReadUsd, num),
		cacheWriteUsd: applyMarkup(cost.cacheWriteUsd, num)
	};
}
function formatMultiplier$1(markupPctStr) {
	const num = markupPctStr.trim() === "" ? NaN : Number(markupPctStr);
	if (!Number.isFinite(num) || num < 0) return null;
	return `${(1 + num / 100).toFixed(2).replace(/\.00$/, ".0").replace(/(\.\d)0$/, "$1")}x vendor cost`;
}
function validateProfileRate(cost, rate, pegMicroCents, label) {
	if (!pegMicroCents) return `${label}: Set a credit-to-currency ratio ($ / credit) first.`;
	if (rate.pricingMode === "flat_markup") {
		const flatNum = (rate.flatMarkupPct ?? "").trim() === "" ? NaN : Number(rate.flatMarkupPct);
		if (!Number.isFinite(flatNum) || flatNum < 0) return `${label}: Enter a valid non-negative flat markup %.`;
	}
	const targetNum = rate.targetMarkupPct.trim() === "" ? NaN : Number(rate.targetMarkupPct);
	const floorNum = rate.floorMarkupPct.trim() === "" ? NaN : Number(rate.floorMarkupPct);
	if (!Number.isFinite(targetNum) || !Number.isFinite(floorNum)) return `${label}: Enter valid margin guardrail percentages.`;
	if (targetNum < floorNum) return `${label}: Target margin alert % must be greater than or equal to minimum margin floor %.`;
	const floorBps = markupPctToBps(floorNum);
	const hasAnyPositiveCost = Boolean(cost && TOKEN_FIELDS$1.some(([k]) => !isZeroUsd(cost[k])));
	for (const [k, name] of TOKEN_FIELDS$1) {
		const clientRaw = rate[k];
		const costRaw = cost?.[k];
		if (hasAnyPositiveCost && isZeroUsd(costRaw) && isZeroUsd(clientRaw)) continue;
		if (!clientRaw.trim()) return `${label}: ${name} client rate is required.`;
		const parsedClient = parseUsdToCents(clientRaw);
		if ("error" in parsedClient) return `${label} (${name}): ${usdParseErrorMessage(parsedClient.error)}`;
		const conv = usdPer1MToTokensPerCredit(clientRaw, pegMicroCents);
		if ("error" in conv) {
			if (conv.error === "EXCEEDS_PEG") return `${label} (${name}): ${STRINGS.money.exceedsPeg}`;
			if (conv.error === "ZERO_RATE") return `${label} (${name}): Rate must be greater than $0.00.`;
			return `${label} (${name}): ${STRINGS.money.notANumber}`;
		}
		if (costRaw?.trim()) {
			const parsedCost = parseUsdToCents(costRaw);
			if (!("error" in parsedCost) && parsedCost.cents > 0n) {
				if (conv.effectiveCentsPer1M * 10000n < parsedCost.cents * BigInt(floorBps)) return `${label} (${name}): Effective client rate (${centsToUsdDisplay(conv.effectiveCentsPer1M)} / 1M) is below the ${floorNum}% minimum margin floor.`;
			}
		}
	}
	return null;
}
function PricingProfileEditor({ modelDisplayName, cost, pegMicroCents, existingSlugs, onAdd, onCancel }) {
	const uid = useId();
	const [label, setLabel] = useState("");
	const [slug, setSlug] = useState("");
	const [slugEdited, setSlugEdited] = useState(false);
	const [rate, setRate] = useState(() => ({
		...computeRates(cost, "100"),
		targetMarkupPct: "50",
		floorMarkupPct: "20",
		pricingMode: "flat_markup",
		flatMarkupPct: "100"
	}));
	const [error, setError] = useState(null);
	const mode = rate.pricingMode ?? "flat_markup";
	const flatPct = rate.flatMarkupPct ?? "100";
	const multText = formatMultiplier$1(flatPct);
	function handleSubmit() {
		setError(null);
		const resolvedSlug = (slug.trim() || slugify(label)).trim();
		if (!resolvedSlug) {
			setError("Enter a profile name or slug.");
			return;
		}
		if (existingSlugs.includes(resolvedSlug)) {
			setError(`Profile slug "${resolvedSlug}" already exists on this model.`);
			return;
		}
		const err = validateProfileRate(cost, rate, pegMicroCents, `${modelDisplayName} (${resolvedSlug})`);
		if (err) {
			setError(err);
			return;
		}
		onAdd({
			tempId: `prof-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
			slug: resolvedSlug,
			label: label.trim() || void 0,
			rate: {
				...rate,
				rateCardSlug: resolvedSlug
			}
		});
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-3 rounded-md border border-blue-300 bg-white p-3",
		children: [
			/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("span", {
				className: "text-xs font-semibold text-zinc-800",
				children: ["New pricing profile for ", modelDisplayName]
			}), /* @__PURE__ */ jsx("p", {
				className: "mt-0.5 text-[11px] text-zinc-600",
				children: STRINGS.wizard.pricingProfileHint
			})] }),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 gap-2 sm:grid-cols-2",
				children: [/* @__PURE__ */ jsxs("label", {
					className: "block text-xs",
					children: ["Profile name", /* @__PURE__ */ jsx("input", {
						placeholder: "e.g. Document Processing Agent",
						className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
						value: label,
						onChange: (e) => {
							const next = e.target.value;
							setLabel(next);
							if (!slugEdited) setSlug(slugify(next));
						}
					})]
				}), /* @__PURE__ */ jsxs("label", {
					className: "block text-xs",
					children: [STRINGS.credits.rateCardSlugLabel, /* @__PURE__ */ jsx("input", {
						placeholder: "e.g. doc-agent-opus",
						className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 font-mono text-xs",
						value: slug,
						onChange: (e) => {
							setSlugEdited(true);
							setSlug(e.target.value);
						}
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap gap-3 text-xs",
				children: [/* @__PURE__ */ jsxs("label", {
					className: "inline-flex items-center gap-1.5",
					children: [/* @__PURE__ */ jsx("input", {
						type: "radio",
						name: `${uid}-mode`,
						checked: mode === "flat_markup",
						onChange: () => setRate((prev) => ({
							...prev,
							pricingMode: "flat_markup",
							flatMarkupPct: flatPct,
							...computeRates(cost, flatPct)
						}))
					}), STRINGS.wizard.pricingModeFlat]
				}), /* @__PURE__ */ jsxs("label", {
					className: "inline-flex items-center gap-1.5",
					children: [/* @__PURE__ */ jsx("input", {
						type: "radio",
						name: `${uid}-mode`,
						checked: mode === "custom",
						onChange: () => setRate((prev) => ({
							...prev,
							pricingMode: "custom"
						}))
					}), STRINGS.wizard.pricingModeCustom]
				})]
			}),
			mode === "flat_markup" ? /* @__PURE__ */ jsxs("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-end gap-3",
					children: [
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: ["Profile markup over vendor cost (%)", /* @__PURE__ */ jsx("input", {
								className: "mt-1 box-border block h-9 w-28 rounded-md border border-zinc-300 bg-white px-2 text-sm",
								value: flatPct,
								onChange: (e) => {
									const nextPct = e.target.value;
									setRate((prev) => ({
										...prev,
										pricingMode: "flat_markup",
										flatMarkupPct: nextPct,
										...computeRates(cost, nextPct)
									}));
								}
							})]
						}),
						multText && /* @__PURE__ */ jsxs("span", {
							className: "pb-2 text-xs font-medium text-blue-700",
							children: ["= ", multText]
						}),
						/* @__PURE__ */ jsx("div", {
							className: "flex flex-wrap gap-1 pb-1",
							children: MARKUP_PRESETS$1.map(([lbl, pct]) => /* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "sm",
								variant: flatPct === pct ? "primary" : "secondary",
								onClick: () => setRate((prev) => ({
									...prev,
									pricingMode: "flat_markup",
									flatMarkupPct: pct,
									...computeRates(cost, pct)
								})),
								children: lbl
							}, lbl))
						})
					]
				}), /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
					children: activeTokenFieldsForCost$1(cost).map(([k, lbl]) => {
						const parsedCost = cost?.[k] ? parseUsdToCents(cost[k]) : null;
						const parsedClient = rate[k] ? parseUsdToCents(rate[k]) : null;
						return /* @__PURE__ */ jsxs("div", {
							className: "rounded border border-zinc-200 bg-zinc-50 p-2 text-xs",
							children: [/* @__PURE__ */ jsx("div", {
								className: "font-medium text-zinc-700",
								children: lbl
							}), /* @__PURE__ */ jsxs("div", {
								className: "mt-0.5",
								children: [
									parsedCost && !("error" in parsedCost) ? centsToUsdDisplay(parsedCost.cents) : "—",
									" → ",
									/* @__PURE__ */ jsx("strong", { children: parsedClient && !("error" in parsedClient) ? centsToUsdDisplay(parsedClient.cents) : "—" }),
									/* @__PURE__ */ jsx("span", {
										className: "text-zinc-500",
										children: " / 1M"
									})
								]
							})]
						}, k);
					})
				})]
			}) : /* @__PURE__ */ jsx("div", {
				className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
				children: activeTokenFieldsForCost$1(cost).map(([k, lbl]) => /* @__PURE__ */ jsxs("div", {
					className: "text-xs",
					children: [/* @__PURE__ */ jsxs("label", {
						htmlFor: `${uid}-${k}`,
						className: "block",
						children: [
							"Profile ",
							lbl,
							" ($ / 1M)"
						]
					}), /* @__PURE__ */ jsx(UsdInput, {
						id: `${uid}-${k}`,
						className: "mt-1",
						value: rate[k],
						onChange: (v) => setRate((prev) => ({
							...prev,
							pricingMode: "custom",
							[k]: v
						}))
					})]
				}, k))
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-2 gap-2 sm:w-96",
				children: [/* @__PURE__ */ jsxs("label", {
					className: "block text-xs",
					children: [STRINGS.credits.marginTargetBps, /* @__PURE__ */ jsx("input", {
						className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs",
						value: rate.targetMarkupPct,
						onChange: (e) => setRate((prev) => ({
							...prev,
							targetMarkupPct: e.target.value
						}))
					})]
				}), /* @__PURE__ */ jsxs("label", {
					className: "block text-xs",
					children: [STRINGS.credits.marginFloorBps, /* @__PURE__ */ jsx("input", {
						className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs",
						value: rate.floorMarkupPct,
						onChange: (e) => setRate((prev) => ({
							...prev,
							floorMarkupPct: e.target.value
						}))
					})]
				})]
			}),
			error && /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "text-xs text-red-700",
				children: error
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "sm",
					onClick: handleSubmit,
					children: "Add profile"
				}), /* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "sm",
					variant: "ghost",
					onClick: onCancel,
					children: STRINGS.cta.cancel
				})]
			})
		]
	});
}
// src/components/admin/AdminConsole/SetupWizard/steps/Step1CreditAndModels.tsx
var MARKUP_PRESETS = [
	["+50% (1.5x)", "50"],
	["+100% (2x)", "100"],
	["+200% (3x)", "200"]
];
var TOKEN_FIELDS = [
	["inUsd", "Input"],
	["outUsd", "Output"],
	["cacheReadUsd", "Cache read"],
	["cacheWriteUsd", "Cache write"]
];
function activeTokenFieldsForCost(cost) {
	if (!cost) return TOKEN_FIELDS;
	const nonZero = TOKEN_FIELDS.filter(([k]) => !isZeroUsd(cost[k]));
	return nonZero.length > 0 ? nonZero : TOKEN_FIELDS;
}
function applyMarkupPctToUsdPer1M(rawUsd, markupPct) {
	const parsed = parseUsdToCents(rawUsd);
	if ("error" in parsed || !Number.isFinite(markupPct) || markupPct < 0) return "";
	const bps = BigInt(markupPctToBps(markupPct));
	return centsToUsdInput(roundDivBigInt(parsed.cents * bps, 10000n));
}
function computeRatesFromMarkup(cost, markupPctStr) {
	const num = markupPctStr.trim() === "" ? NaN : Number(markupPctStr);
	if (!cost || !Number.isFinite(num) || num < 0) return {
		inUsd: "",
		outUsd: "",
		cacheReadUsd: "",
		cacheWriteUsd: ""
	};
	return {
		inUsd: applyMarkupPctToUsdPer1M(cost.inUsd, num),
		outUsd: applyMarkupPctToUsdPer1M(cost.outUsd, num),
		cacheReadUsd: applyMarkupPctToUsdPer1M(cost.cacheReadUsd, num),
		cacheWriteUsd: applyMarkupPctToUsdPer1M(cost.cacheWriteUsd, num)
	};
}
function priceToCostDraft(price) {
	return {
		inUsd: centsToUsdInput(price.inputMicroCentsPerToken),
		outUsd: centsToUsdInput(price.outputMicroCentsPerToken),
		cacheReadUsd: centsToUsdInput(price.cacheReadMicroCentsPerToken),
		cacheWriteUsd: centsToUsdInput(price.cacheWriteMicroCentsPerToken)
	};
}
function makeDefaultClientRate(cost) {
	const flatMarkupPct = "100";
	return {
		...computeRatesFromMarkup(cost, flatMarkupPct),
		targetMarkupPct: "50",
		floorMarkupPct: "20",
		pricingMode: "flat_markup",
		flatMarkupPct
	};
}
function bpsToMarkupPctString(bps, fallback) {
	if (typeof bps !== "number" || !Number.isFinite(bps)) return fallback;
	const pct = (bps - 1e4) / 100;
	return Number.isFinite(pct) && pct >= 0 ? String(pct) : fallback;
}
function cardToClientRateDraft(card, pegMicroCents, fallbackCost) {
	if (!pegMicroCents) return makeDefaultClientRate(fallbackCost);
	return {
		inUsd: centsToUsdInput(tokensPerCreditToUsdPer1M(card.inPerCredit, pegMicroCents)),
		outUsd: centsToUsdInput(tokensPerCreditToUsdPer1M(card.outPerCredit, pegMicroCents)),
		cacheReadUsd: centsToUsdInput(tokensPerCreditToUsdPer1M(card.cacheReadPerCredit, pegMicroCents)),
		cacheWriteUsd: centsToUsdInput(tokensPerCreditToUsdPer1M(card.cacheWritePerCredit, pegMicroCents)),
		targetMarkupPct: bpsToMarkupPctString(card.marginTargetBps, "50"),
		floorMarkupPct: bpsToMarkupPctString(card.marginFloorBps, "20"),
		pricingMode: "custom",
		flatMarkupPct: "100"
	};
}
function validateProviderCostDraft(cost, label) {
	if (!cost) return `${label}: Vendor cost is required.`;
	const entries = [
		["Input", cost.inUsd],
		["Output", cost.outUsd],
		["Cache read", cost.cacheReadUsd],
		["Cache write", cost.cacheWriteUsd]
	];
	for (const [name, raw] of entries) {
		if (!raw.trim()) return `${label}: ${name} vendor cost is required.`;
		const parsed = parseUsdToCents(raw);
		if ("error" in parsed) return `${label} (${name} cost): ${usdParseErrorMessage(parsed.error)}`;
	}
	return null;
}
function validateRateDraft(cost, rate, pegMicroCents, label) {
	if (!rate) return null;
	if (!pegMicroCents) return `${label}: Set a credit-to-currency ratio ($ / credit) first.`;
	if (rate.pricingMode === "flat_markup") {
		const flatRaw = rate.flatMarkupPct ?? "";
		const flatNum = flatRaw.trim() === "" ? NaN : Number(flatRaw);
		if (!Number.isFinite(flatNum) || flatNum < 0) return `${label}: Enter a valid non-negative flat markup %.`;
	}
	const targetNum = rate.targetMarkupPct.trim() === "" ? NaN : Number(rate.targetMarkupPct);
	const floorNum = rate.floorMarkupPct.trim() === "" ? NaN : Number(rate.floorMarkupPct);
	if (!Number.isFinite(targetNum) || !Number.isFinite(floorNum)) return `${label}: Enter valid margin guardrail percentages.`;
	if (targetNum < floorNum) return `${label}: Target margin alert % must be greater than or equal to minimum margin floor %.`;
	const floorBps = markupPctToBps(floorNum);
	const hasAnyPositiveCost = Boolean(cost && TOKEN_FIELDS.some(([k]) => !isZeroUsd(cost[k])));
	const fields = [
		[
			"Input",
			rate.inUsd,
			cost?.inUsd
		],
		[
			"Output",
			rate.outUsd,
			cost?.outUsd
		],
		[
			"Cache read",
			rate.cacheReadUsd,
			cost?.cacheReadUsd
		],
		[
			"Cache write",
			rate.cacheWriteUsd,
			cost?.cacheWriteUsd
		]
	];
	for (const [name, clientRaw, costRaw] of fields) {
		if (hasAnyPositiveCost && isZeroUsd(costRaw) && isZeroUsd(clientRaw)) continue;
		if (!clientRaw.trim()) return `${label}: ${name} client rate is required.`;
		const parsedClient = parseUsdToCents(clientRaw);
		if ("error" in parsedClient) return `${label} (${name}): ${usdParseErrorMessage(parsedClient.error)}`;
		const conv = usdPer1MToTokensPerCredit(clientRaw, pegMicroCents);
		if ("error" in conv) {
			if (conv.error === "EXCEEDS_PEG") return `${label} (${name}): ${STRINGS.money.exceedsPeg}`;
			if (conv.error === "ZERO_RATE") return `${label} (${name}): Rate must be greater than $0.00.`;
			return `${label} (${name}): ${STRINGS.money.notANumber}`;
		}
		if (costRaw?.trim()) {
			const parsedCost = parseUsdToCents(costRaw);
			if (!("error" in parsedCost) && parsedCost.cents > 0n) {
				if (conv.effectiveCentsPer1M * 10000n < parsedCost.cents * BigInt(floorBps)) return `${label} (${name}): Effective client rate (${centsToUsdDisplay(conv.effectiveCentsPer1M)} / 1M) is below the ${floorNum}% minimum margin floor.`;
			}
		}
	}
	return null;
}
function formatMultiplier(markupPctStr) {
	const num = markupPctStr.trim() === "" ? NaN : Number(markupPctStr);
	if (!Number.isFinite(num) || num < 0) return null;
	return `${(1 + num / 100).toFixed(2).replace(/\.00$/, ".0").replace(/(\.\d)0$/, "$1")}x vendor cost`;
}
function TokenRateHint({ rawUsd, pegMicroCents }) {
	if (!rawUsd.trim() || !pegMicroCents) return null;
	const conv = usdPer1MToTokensPerCredit(rawUsd, pegMicroCents);
	if ("error" in conv) return null;
	return /* @__PURE__ */ jsxs("span", {
		className: "mt-0.5 block text-[11px] text-zinc-500",
		children: [
			"= ",
			conv.tokensPerCredit.toLocaleString("en-US"),
			" tok/cr (",
			centsToUsdDisplay(conv.effectiveCentsPer1M),
			" / 1M)"
		]
	});
}
function LazyPriceProbe({ modelId, onLoaded }) {
	const history = useModelPriceHistory(modelId);
	const current = history.data?.items.find((p) => p.effectiveTo === null);
	if (history.isPending) return /* @__PURE__ */ jsx("span", {
		className: "text-xs text-zinc-500",
		children: STRINGS.state.loading
	});
	if (!current) return null;
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		size: "sm",
		variant: "ghost",
		onClick: () => onLoaded({
			inUsd: centsToUsdInput(current.inputMicroCentsPerToken),
			outUsd: centsToUsdInput(current.outputMicroCentsPerToken),
			cacheReadUsd: centsToUsdInput(current.cacheReadMicroCentsPerToken),
			cacheWriteUsd: centsToUsdInput(current.cacheWriteMicroCentsPerToken)
		}),
		children: "Load latest cost"
	});
}
function Step1CreditAndModels({ draft, onChange, onNext }) {
	const uid = useId();
	const peg = useCreditPeg();
	const llms = useCatalogLlms();
	const adminModels = useCatalogModels({ enabled: true });
	const publicModels = usePublicCatalogModels();
	const publishedCards = useCreditRateCards({ status: CreditRateCardStatusENUM.PUBLISHED });
	const plans = usePlans();
	const [planSlugEdited, setPlanSlugEdited] = useState(false);
	const [editingCostModelIds, setEditingCostModelIds] = useState({});
	const [costEditErrors, setCostEditErrors] = useState({});
	const [addingProfileModelIds, setAddingProfileModelIds] = useState({});
	const [showAddProvider, setShowAddProvider] = useState(false);
	const [providerNameInput, setProviderNameInput] = useState("");
	const [providerSlugInput, setProviderSlugInput] = useState("");
	const [providerSlugEdited, setProviderSlugEdited] = useState(false);
	const [providerFormError, setProviderFormError] = useState(null);
	const [showNewModel, setShowNewModel] = useState(false);
	const [newLlmMode, setNewLlmMode] = useState("existing");
	const [newLlmSlug, setNewLlmSlug] = useState("");
	const [newLlmName, setNewLlmName] = useState("");
	const [newLlmSlugEdited, setNewLlmSlugEdited] = useState(false);
	const [newModelName, setNewModelName] = useState("");
	const [newModelSlug, setNewModelSlug] = useState("");
	const [newModelSlugEdited, setNewModelSlugEdited] = useState(false);
	const [newCost, setNewCost] = useState({
		inUsd: "",
		outUsd: "",
		cacheReadUsd: "",
		cacheWriteUsd: ""
	});
	const [newRate, setNewRate] = useState({
		inUsd: "",
		outUsd: "",
		cacheReadUsd: "",
		cacheWriteUsd: "",
		targetMarkupPct: "50",
		floorMarkupPct: "20",
		pricingMode: "flat_markup",
		flatMarkupPct: "100"
	});
	const [newModelError, setNewModelError] = useState(null);
	const activePegMicroCents = peg.data?.creditValueMicroCents ?? null;
	const effectivePegMicroCents = draft.pegMode === "set" ? usdToMicroCentsString(draft.pendingPegUsd) : activePegMicroCents;
	const llmItems = useMemo(() => llms.data?.items ?? [], [llms.data?.items]);
	const stagedProviders = useMemo(() => draft.newProviders ?? [], [draft.newProviders]);
	const selectedProviderSlugs = useMemo(() => draft.selectedProviderSlugs ?? [], [draft.selectedProviderSlugs]);
	const cards = useMemo(() => publishedCards.data?.items ?? [], [publishedCards.data?.items]);
	const planList = useMemo(() => plans.data?.items ?? [], [plans.data?.items]);
	const existingPlanSlugs = useMemo(() => new Set(planList.map((item) => item.slug)), [planList]);
	const p = draft.plan;
	const selectedSourcePlan = planList.find((item) => item.id === p.sourcePlanId) ?? planList[0];
	const resolvedPlanSlug = p.mode === "create" || p.mode === "clone" ? p.slug.trim() || slugify(p.name) : "";
	const planSlugCollision = Boolean(resolvedPlanSlug && existingPlanSlugs.has(resolvedPlanSlug));
	function patchPlan(patch) {
		onChange({ plan: {
			...p,
			...patch
		} });
	}
	const priceByModelId = useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		for (const m of publicModels.data?.items ?? []) if (m.currentPrice) map.set(m.id, m.currentPrice);
		for (const m of adminModels.data?.items ?? []) if (m.currentPrice && !map.has(m.id)) map.set(m.id, m.currentPrice);
		return map;
	}, [publicModels.data?.items, adminModels.data?.items]);
	const cardsByModelKey = useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		const bestByModelAndSlug = /* @__PURE__ */ new Map();
		for (const c of cards) {
			const slugKey = `${c.llmSlug}/${c.modelSlug}::${c.slug}`;
			const existing = bestByModelAndSlug.get(slugKey);
			if (!existing) {
				bestByModelAndSlug.set(slugKey, c);
				continue;
			}
			if ((c.publishedAt ?? c.createdAt) >= (existing.publishedAt ?? existing.createdAt)) bestByModelAndSlug.set(slugKey, c);
		}
		for (const c of bestByModelAndSlug.values()) {
			const modelKey = `${c.llmSlug}/${c.modelSlug}`;
			if (!map.has(modelKey)) map.set(modelKey, []);
			map.get(modelKey).push(c);
		}
		return map;
	}, [cards]);
	const modelsByProvider = useMemo(() => {
		const llmById = new Map(llmItems.map((l) => [l.id, l]));
		const groups = /* @__PURE__ */ new Map();
		for (const np of stagedProviders) if (!groups.has(np.slug)) groups.set(np.slug, {
			slug: np.slug,
			name: np.displayName,
			isNew: true,
			models: []
		});
		for (const m of adminModels.data?.items ?? []) {
			if (!m.isActive) continue;
			const raw = m;
			const llm = raw.llmId ? llmById.get(raw.llmId) : llmItems.find((l) => l.slug === raw.llmSlug);
			const llmSlug = llm?.slug ?? raw.llmSlug ?? "unknown";
			const llmName = llm?.displayName ?? llmSlug;
			if (!groups.has(llmSlug)) groups.set(llmSlug, {
				slug: llmSlug,
				name: llmName,
				models: []
			});
			const modelCards = cardsByModelKey.get(`${llmSlug}/${m.slug}`) ?? [];
			groups.get(llmSlug).models.push({
				id: m.id,
				slug: m.slug,
				displayName: m.displayName,
				llmSlug,
				price: priceByModelId.get(m.id),
				card: modelCards[0],
				cards: modelCards
			});
		}
		const all = Array.from(groups.values());
		if (selectedProviderSlugs.length === 0) return all;
		return all.filter((g) => selectedProviderSlugs.includes(g.slug));
	}, [
		adminModels.data?.items,
		llmItems,
		stagedProviders,
		selectedProviderSlugs,
		priceByModelId,
		cardsByModelKey
	]);
	const allProviderOptions = useMemo(() => {
		const seen = /* @__PURE__ */ new Set();
		const out = [];
		for (const l of llmItems) {
			if (seen.has(l.slug)) continue;
			seen.add(l.slug);
			out.push({
				slug: l.slug,
				displayName: l.displayName,
				isNew: false
			});
		}
		for (const np of stagedProviders) {
			if (seen.has(np.slug)) continue;
			seen.add(np.slug);
			out.push({
				slug: np.slug,
				displayName: np.displayName,
				isNew: true
			});
		}
		return out;
	}, [llmItems, stagedProviders]);
	const validationError = useMemo(() => {
		if (planSlugCollision) return `Plan slug "${resolvedPlanSlug}" already exists. Choose a different slug or switch to "Reuse existing plan".`;
		if (draft.pegMode === "set") {
			if (!draft.pendingPegUsd.trim()) return "Enter a new credit-to-currency ratio ($ / credit) or keep the current value.";
			const parsedPeg = parseUsdToCents(draft.pendingPegUsd);
			if ("error" in parsedPeg) return `Credit-to-currency ratio: ${usdParseErrorMessage(parsedPeg.error)}`;
			if (parsedPeg.cents < 1n) return STRINGS.money.minAmount("0.01");
		}
		for (const sel of draft.selectedModels) {
			if (sel.providerCostDraft) {
				const costErr = validateProviderCostDraft(sel.providerCostDraft, sel.displayName);
				if (costErr) return costErr;
			}
			const price = priceByModelId.get(sel.modelId);
			const costDraft = sel.providerCostDraft ?? (price ? priceToCostDraft(price) : void 0);
			if (sel.mode !== "reuse") {
				const err = validateRateDraft(costDraft, sel.clientRateDraft, effectivePegMicroCents, sel.displayName);
				if (err) return err;
			}
			for (const extra of sel.extraRateCards ?? []) {
				const err = validateRateDraft(costDraft, extra.rate, effectivePegMicroCents, `${sel.displayName} (${extra.slug})`);
				if (err) return err;
			}
		}
		for (const nm of draft.newModels) {
			if (!nm.llmSlug.trim() || !nm.modelSlug.trim()) return "New model requires a provider and model slug.";
			const costErr = validateProviderCostDraft(nm.providerCost, nm.modelDisplayName || nm.modelSlug);
			if (costErr) return costErr;
			const err = validateRateDraft(nm.providerCost, nm.clientRate, effectivePegMicroCents, nm.modelDisplayName || nm.modelSlug);
			if (err) return err;
		}
		return null;
	}, [
		draft,
		effectivePegMicroCents,
		planSlugCollision,
		priceByModelId,
		resolvedPlanSlug
	]);
	function toggleExistingModel(m) {
		if (draft.selectedModels.find((s) => s.modelId === m.id)) {
			onChange({ selectedModels: draft.selectedModels.filter((s) => s.modelId !== m.id) });
			return;
		}
		const costDraft = m.price ? priceToCostDraft(m.price) : void 0;
		const nextSel = Boolean(m.price && m.card) ? {
			modelId: m.id,
			llmSlug: m.llmSlug,
			modelSlug: m.slug,
			displayName: m.displayName,
			mode: "reuse",
			existingRateCardSlug: m.card.slug,
			existingRateCardVersion: m.card.version
		} : {
			modelId: m.id,
			llmSlug: m.llmSlug,
			modelSlug: m.slug,
			displayName: m.displayName,
			mode: "configure",
			providerCostDraft: m.price ? void 0 : {
				inUsd: "",
				outUsd: "",
				cacheReadUsd: "",
				cacheWriteUsd: ""
			},
			clientRateDraft: makeDefaultClientRate(costDraft)
		};
		onChange({ selectedModels: [...draft.selectedModels, nextSel] });
	}
	function updateSelected(modelId, patch) {
		onChange({ selectedModels: draft.selectedModels.map((s) => s.modelId === modelId ? {
			...s,
			...patch
		} : s) });
	}
	function toggleProviderFilter(slug) {
		onChange({ selectedProviderSlugs: selectedProviderSlugs.includes(slug) ? selectedProviderSlugs.filter((s) => s !== slug) : [...selectedProviderSlugs, slug] });
	}
	function handleAddProvider() {
		setProviderFormError(null);
		const displayName = providerNameInput.trim();
		const slug = (providerSlugInput.trim() || slugify(displayName)).trim();
		if (!displayName || !slug) {
			setProviderFormError("Enter a provider name and slug.");
			return;
		}
		if (allProviderOptions.some((o) => o.slug === slug)) {
			setProviderFormError(`Provider "${slug}" already exists.`);
			return;
		}
		onChange({
			newProviders: [...stagedProviders, {
				slug,
				displayName
			}],
			selectedProviderSlugs: selectedProviderSlugs.length > 0 ? [...selectedProviderSlugs, slug] : selectedProviderSlugs
		});
		setProviderNameInput("");
		setProviderSlugInput("");
		setProviderSlugEdited(false);
		setShowAddProvider(false);
	}
	function handleRemoveStagedProvider(slug) {
		onChange({
			newProviders: stagedProviders.filter((p) => p.slug !== slug),
			selectedProviderSlugs: selectedProviderSlugs.filter((s) => s !== slug),
			newModels: draft.newModels.filter((nm) => nm.llmSlug !== slug)
		});
	}
	function openNewModelForProvider(slug) {
		const staged = stagedProviders.find((sp) => sp.slug === slug);
		setNewLlmMode("existing");
		setNewLlmSlug(slug);
		setNewLlmName(staged?.displayName ?? "");
		setNewModelError(null);
		setShowNewModel(true);
	}
	function handleAddNewModel() {
		setNewModelError(null);
		const stagedMatch = newLlmMode === "existing" ? stagedProviders.find((sp) => sp.slug === newLlmSlug) : void 0;
		const resolvedLlmSlug = newLlmMode === "existing" ? newLlmSlug : newLlmSlug.trim() || slugify(newLlmName);
		const resolvedLlmMode = stagedMatch ? "new" : newLlmMode;
		const resolvedLlmName = stagedMatch ? stagedMatch.displayName : newLlmName.trim() || resolvedLlmSlug;
		const resolvedModelSlug = newModelSlug.trim() || slugify(newModelName);
		if (!resolvedLlmSlug || !resolvedModelSlug) {
			setNewModelError("Enter a provider and model name.");
			return;
		}
		const costErr = validateProviderCostDraft(newCost, newModelName || resolvedModelSlug);
		if (costErr) {
			setNewModelError(costErr);
			return;
		}
		const err = validateRateDraft(newCost, newRate, effectivePegMicroCents, newModelName || resolvedModelSlug);
		if (err) {
			setNewModelError(err);
			return;
		}
		const item = {
			tempId: `nm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
			llmMode: resolvedLlmMode,
			llmSlug: resolvedLlmSlug,
			llmDisplayName: resolvedLlmName,
			modelSlug: resolvedModelSlug,
			modelDisplayName: newModelName.trim() || resolvedModelSlug,
			providerCost: { ...newCost },
			clientRate: { ...newRate }
		};
		onChange({ newModels: [...draft.newModels, item] });
		setNewModelName("");
		setNewModelSlug("");
		setNewModelSlugEdited(false);
		setNewCost({
			inUsd: "",
			outUsd: "",
			cacheReadUsd: "",
			cacheWriteUsd: ""
		});
		setNewRate({
			inUsd: "",
			outUsd: "",
			cacheReadUsd: "",
			cacheWriteUsd: "",
			targetMarkupPct: "50",
			floorMarkupPct: "20",
			pricingMode: "flat_markup",
			flatMarkupPct: "100"
		});
		setShowNewModel(false);
	}
	const pegId = `${uid}-peg`;
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.wizard.planHeaderTitle }),
				/* @__PURE__ */ jsxs("div", {
					className: "mb-3 flex flex-wrap gap-4 text-sm",
					children: [
						/* @__PURE__ */ jsxs("label", {
							className: "inline-flex items-center gap-2",
							children: [/* @__PURE__ */ jsx("input", {
								type: "radio",
								name: `${uid}-step1-plan-mode`,
								checked: p.mode === "create",
								onChange: () => {
									if (p.mode === "reuse" || existingPlanSlugs.has(p.slug)) {
										setPlanSlugEdited(false);
										patchPlan({
											mode: "create",
											sourcePlanId: void 0,
											name: "",
											slug: "",
											description: ""
										});
									} else patchPlan({
										mode: "create",
										sourcePlanId: void 0
									});
								}
							}), STRINGS.wizard.modeCreatePlan]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "inline-flex items-center gap-2",
							children: [/* @__PURE__ */ jsx("input", {
								type: "radio",
								name: `${uid}-step1-plan-mode`,
								checked: p.mode === "reuse",
								onChange: () => {
									const first = selectedSourcePlan;
									patchPlan({
										mode: "reuse",
										sourcePlanId: first?.id,
										slug: first?.slug ?? "",
										name: first?.name ?? ""
									});
								}
							}), STRINGS.wizard.modeReusePlan]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "inline-flex items-center gap-2",
							children: [/* @__PURE__ */ jsx("input", {
								type: "radio",
								name: `${uid}-step1-plan-mode`,
								checked: p.mode === "clone",
								onChange: () => {
									if (selectedSourcePlan) {
										setPlanSlugEdited(true);
										onChange({ plan: planToCloneDraft(selectedSourcePlan, effectivePegMicroCents, existingPlanSlugs) });
									} else patchPlan({ mode: "clone" });
								}
							}), STRINGS.wizard.modeClonePlan]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "inline-flex items-center gap-2",
							children: [/* @__PURE__ */ jsx("input", {
								type: "radio",
								name: `${uid}-step1-plan-mode`,
								checked: p.mode === "skip",
								onChange: () => onChange({
									plan: {
										...p,
										mode: "skip",
										sourcePlanId: void 0
									},
									saveAllowedModels: false
								})
							}), STRINGS.wizard.modeSkipPlan]
						})
					]
				}),
				(p.mode === "reuse" || p.mode === "clone") && /* @__PURE__ */ jsx("div", {
					className: "mb-3",
					children: /* @__PURE__ */ jsxs("label", {
						className: "block max-w-md text-xs",
						children: ["Existing plan", /* @__PURE__ */ jsxs("select", {
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
							value: p.sourcePlanId ?? selectedSourcePlan?.id ?? "",
							onChange: (e) => {
								const chosen = planList.find((x) => x.id === e.target.value);
								if (!chosen) return;
								if (p.mode === "reuse") patchPlan({
									sourcePlanId: chosen.id,
									slug: chosen.slug,
									name: chosen.name
								});
								else {
									setPlanSlugEdited(true);
									onChange({ plan: planToCloneDraft(chosen, effectivePegMicroCents, existingPlanSlugs) });
								}
							},
							children: [planList.length === 0 && /* @__PURE__ */ jsx("option", {
								value: "",
								children: "No plans yet"
							}), planList.map((item) => /* @__PURE__ */ jsxs("option", {
								value: item.id,
								children: [
									item.name,
									" (",
									item.slug,
									")"
								]
							}, item.id))]
						})]
					})
				}),
				p.mode === "reuse" && selectedSourcePlan && /* @__PURE__ */ jsxs("p", {
					className: "rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600",
					children: [
						/* @__PURE__ */ jsx("strong", {
							className: "text-zinc-800",
							children: selectedSourcePlan.name
						}),
						" (",
						selectedSourcePlan.slug,
						") ·",
						" ",
						selectedSourcePlan.feeDefaults.length,
						" fee default(s) · ",
						selectedSourcePlan.meterCapDefaults.length,
						" cap default(s) ·",
						" ",
						Object.keys(selectedSourcePlan.entitlements).length,
						" entitlement(s)"
					]
				}),
				(p.mode === "create" || p.mode === "clone") && /* @__PURE__ */ jsxs("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: [STRINGS.plans.name, /* @__PURE__ */ jsx("input", {
									placeholder: "e.g. Starter Plan",
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
									value: p.name,
									onChange: (e) => {
										const name = e.target.value;
										patchPlan({
											name,
											...!planSlugEdited || existingPlanSlugs.has(p.slug) ? { slug: slugify(name) } : {}
										});
									}
								})]
							}),
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: [STRINGS.plans.slug, /* @__PURE__ */ jsx("input", {
									placeholder: "e.g. starter-plan",
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
									value: p.slug,
									onChange: (e) => {
										setPlanSlugEdited(true);
										patchPlan({ slug: e.target.value });
									}
								})]
							}),
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: [STRINGS.plans.description, /* @__PURE__ */ jsx("input", {
									placeholder: "Optional short description",
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
									value: p.description,
									onChange: (e) => patchPlan({ description: e.target.value })
								})]
							})
						]
					}), planSlugCollision && /* @__PURE__ */ jsxs("div", {
						role: "alert",
						className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900",
						children: [/* @__PURE__ */ jsxs("span", { children: [
							"Plan slug ",
							/* @__PURE__ */ jsxs("strong", {
								className: "font-mono",
								children: [
									"“",
									resolvedPlanSlug,
									"”"
								]
							}),
							" already exists. Choose a different slug or switch to “Reuse existing plan”."
						] }), /* @__PURE__ */ jsxs(Button, {
							type: "button",
							size: "sm",
							variant: "secondary",
							onClick: () => {
								const unique = makeUniquePlanSlug(resolvedPlanSlug, existingPlanSlugs);
								setPlanSlugEdited(true);
								patchPlan({ slug: unique });
							},
							children: [
								"Use “",
								makeUniquePlanSlug(resolvedPlanSlug, existingPlanSlugs),
								"”"
							]
						})]
					})]
				}),
				p.mode === "skip" && /* @__PURE__ */ jsx("p", {
					className: "rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600",
					children: STRINGS.wizard.skipPlanNotice
				})
			] }),
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.credits.pegTitle }),
				/* @__PURE__ */ jsxs("p", {
					className: "mb-3 text-sm text-zinc-700",
					children: [activePegMicroCents ? `Current: ${microCentsToUsdDisplay(activePegMicroCents)} / credit` : STRINGS.credits.noPegConfigured, activePegMicroCents && hasSubCentMicroRemainder(activePegMicroCents) && /* @__PURE__ */ jsx("span", {
						className: "ml-2 text-xs text-amber-700",
						children: STRINGS.credits.subCentPegNote
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap gap-4 text-sm",
					children: [/* @__PURE__ */ jsxs("label", {
						className: "inline-flex items-center gap-2",
						children: [/* @__PURE__ */ jsx("input", {
							type: "radio",
							name: `${uid}-peg-mode`,
							checked: draft.pegMode === "keep",
							onChange: () => onChange({ pegMode: "keep" })
						}), "Keep current"]
					}), /* @__PURE__ */ jsxs("label", {
						className: "inline-flex items-center gap-2",
						children: [/* @__PURE__ */ jsx("input", {
							type: "radio",
							name: `${uid}-peg-mode`,
							checked: draft.pegMode === "set",
							onChange: () => onChange({ pegMode: "set" })
						}), "Set new ($ / credit)"]
					})]
				}),
				draft.pegMode === "set" && /* @__PURE__ */ jsxs("div", {
					className: "mt-3 space-y-2",
					children: [cards.length > 0 && /* @__PURE__ */ jsx("p", {
						role: "status",
						className: "rounded-md bg-amber-50 p-2 text-xs text-amber-800",
						children: STRINGS.wizard.pegBlastRadiusWarning
					}), /* @__PURE__ */ jsxs("div", {
						className: "w-56 text-sm",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: pegId,
							className: "block",
							children: STRINGS.credits.pegMicroCents
						}), /* @__PURE__ */ jsx(UsdInput, {
							id: pegId,
							minCents: 1n,
							className: "mt-1",
							placeholder: "0.01",
							value: draft.pendingPegUsd,
							onChange: (v) => onChange({ pendingPegUsd: v })
						})]
					})]
				})
			] }),
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsxs("div", {
					className: "mb-2 flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.wizard.providersTitle }), /* @__PURE__ */ jsx("p", {
						className: "mt-1 text-xs text-zinc-600",
						children: STRINGS.wizard.providersSubtitle
					})] }), /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "sm",
						variant: "secondary",
						onClick: () => setShowAddProvider((v) => !v),
						children: showAddProvider ? STRINGS.cta.cancel : "+ Add provider"
					})]
				}),
				allProviderOptions.length === 0 ? /* @__PURE__ */ jsx("p", {
					className: "text-xs text-zinc-500",
					children: "No providers yet. Click “+ Add provider” to add Anthropic, OpenAI, AWS Bedrock, Google Vertex, etc."
				}) : /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [allProviderOptions.map((prov) => {
						const checked = selectedProviderSlugs.includes(prov.slug);
						return /* @__PURE__ */ jsxs("div", {
							className: `inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${checked ? "border-blue-500 bg-blue-50 text-blue-900" : "border-zinc-300 bg-white text-zinc-700"}`,
							children: [/* @__PURE__ */ jsxs("label", {
								className: "inline-flex cursor-pointer items-center gap-1.5",
								children: [/* @__PURE__ */ jsx("input", {
									type: "checkbox",
									checked,
									onChange: () => toggleProviderFilter(prov.slug)
								}), /* @__PURE__ */ jsx("span", {
									className: "font-medium",
									children: prov.displayName
								})]
							}), prov.isNew && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
								className: "rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-800",
								children: STRINGS.wizard.badgeWillCreate
							}), /* @__PURE__ */ jsx("button", {
								type: "button",
								"aria-label": `Remove provider ${prov.displayName}`,
								className: "ml-0.5 cursor-pointer text-zinc-500 hover:text-red-600",
								onClick: () => handleRemoveStagedProvider(prov.slug),
								children: "×"
							})] })]
						}, prov.slug);
					}), selectedProviderSlugs.length > 0 && /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "sm",
						variant: "ghost",
						onClick: () => onChange({ selectedProviderSlugs: [] }),
						children: "Show all providers"
					})]
				}),
				showAddProvider && /* @__PURE__ */ jsxs("div", {
					className: "mt-3 space-y-2 rounded-md border border-blue-200 bg-blue-50/40 p-3",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "grid grid-cols-1 gap-2 sm:grid-cols-2",
							children: [/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: ["New provider name", /* @__PURE__ */ jsx("input", {
									placeholder: "e.g. AWS Bedrock",
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm",
									value: providerNameInput,
									onChange: (e) => {
										const name = e.target.value;
										setProviderNameInput(name);
										if (!providerSlugEdited) setProviderSlugInput(slugify(name));
									}
								})]
							}), /* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: ["New provider slug", /* @__PURE__ */ jsx("input", {
									placeholder: "e.g. aws-bedrock",
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm",
									value: providerSlugInput,
									onChange: (e) => {
										setProviderSlugEdited(true);
										setProviderSlugInput(e.target.value);
									}
								})]
							})]
						}),
						providerFormError && /* @__PURE__ */ jsx("p", {
							role: "alert",
							className: "text-xs text-red-700",
							children: providerFormError
						}),
						/* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "sm",
							onClick: handleAddProvider,
							children: "Add provider"
						})
					]
				})
			] }),
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsxs("div", {
					className: "mb-3 flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ jsx(CardTitle, { children: "AI Models" }), /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "sm",
						variant: "secondary",
						onClick: () => setShowNewModel((v) => !v),
						children: showNewModel ? STRINGS.cta.cancel : "+ Add new model"
					})]
				}),
				modelsByProvider.length === 0 && /* @__PURE__ */ jsx("p", {
					className: "mb-3 text-sm text-zinc-500",
					children: "No models in catalog yet. Add a model below or continue for a meter-only plan."
				}),
				/* @__PURE__ */ jsx("div", {
					className: "space-y-4",
					children: modelsByProvider.map((group) => /* @__PURE__ */ jsxs("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ jsxs("h4", {
									className: "text-xs font-semibold uppercase tracking-wide text-zinc-500",
									children: [group.name, group.isNew && /* @__PURE__ */ jsx("span", {
										className: "ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium normal-case text-blue-800",
										children: STRINGS.wizard.badgeWillCreate
									})]
								}), group.models.length === 0 && /* @__PURE__ */ jsxs(Button, {
									type: "button",
									size: "sm",
									variant: "ghost",
									onClick: () => openNewModelForProvider(group.slug),
									children: ["+ Add model for ", group.name]
								})]
							}),
							group.models.length === 0 && /* @__PURE__ */ jsxs("p", {
								className: "rounded-md border border-dashed border-zinc-200 px-3 py-2 text-xs text-zinc-500",
								children: [
									"No catalog models under ",
									group.name,
									" yet."
								]
							}),
							group.models.map((m) => {
								const sel = draft.selectedModels.find((s) => s.modelId === m.id);
								const isReady = Boolean(m.price && m.card);
								const badgeText = isReady ? STRINGS.wizard.badgeReady : m.price ? STRINGS.wizard.badgeNeedsPricing : STRINGS.wizard.badgeNeedsCost;
								const badgeClass = isReady ? "bg-emerald-100 text-emerald-800" : m.price ? "bg-amber-100 text-amber-800" : "bg-zinc-200 text-zinc-700";
								const costForSel = sel?.providerCostDraft ?? (m.price ? priceToCostDraft(m.price) : void 0);
								return /* @__PURE__ */ jsxs("div", {
									className: "rounded-md border border-zinc-200 p-3",
									children: [
										/* @__PURE__ */ jsxs("div", {
											className: "flex flex-wrap items-center justify-between gap-2",
											children: [/* @__PURE__ */ jsxs("label", {
												className: "inline-flex items-center gap-2 text-sm font-medium",
												children: [/* @__PURE__ */ jsx("input", {
													type: "checkbox",
													checked: Boolean(sel),
													onChange: () => toggleExistingModel(m)
												}), m.displayName]
											}), /* @__PURE__ */ jsx("div", {
												className: "flex items-center gap-2",
												children: /* @__PURE__ */ jsx("span", {
													className: `rounded-full px-2 py-0.5 text-xs font-medium ${badgeClass}`,
													children: badgeText
												})
											})]
										}),
										!sel && (m.price || m.card && effectivePegMicroCents) && /* @__PURE__ */ jsxs("p", {
											className: "mt-1 text-xs text-zinc-500",
											children: [
												m.price && (() => {
													const entries = [
														["in", m.price.inputMicroCentsPerToken],
														["out", m.price.outputMicroCentsPerToken],
														["cr", m.price.cacheReadMicroCentsPerToken],
														["cw", m.price.cacheWriteMicroCentsPerToken]
													];
													const nonZero = entries.filter(([, val]) => !isZeroMicroCents(val));
													const shown = (nonZero.length > 0 ? nonZero : entries).map(([lbl, val]) => `${lbl} ${centsToUsdDisplay(val)}`).join(" · ");
													return /* @__PURE__ */ jsxs("span", { children: [
														"Vendor: ",
														shown,
														" / 1M"
													] });
												})(),
												m.price && m.card && effectivePegMicroCents && " · ",
												m.card && effectivePegMicroCents && /* @__PURE__ */ jsxs("span", { children: [
													"Client: in ",
													centsToUsdDisplay(tokensPerCreditToUsdPer1M(m.card.inPerCredit, effectivePegMicroCents)),
													" · out ",
													centsToUsdDisplay(tokensPerCreditToUsdPer1M(m.card.outPerCredit, effectivePegMicroCents)),
													" / 1M",
													effectivePegMicroCents === activePegMicroCents && m.card.computedBlendedMarginBps !== null ? ` (${formatMarginReadout(m.card.computedBlendedMarginBps)})` : "",
													m.cards.length > 1 && ` · ${m.cards.length} profiles live`
												] })
											]
										}),
										sel && (() => {
											const isCostExpanded = m.price ? Boolean(editingCostModelIds[m.id]) : editingCostModelIds[m.id] !== false;
											const displayCost = sel.providerCostDraft ?? (m.price ? priceToCostDraft(m.price) : void 0);
											const hasStagedCost = Boolean(sel.providerCostDraft);
											const costErrMsg = costEditErrors[m.id];
											const formatCostPart = (raw) => {
												if (!raw?.trim()) return "—";
												const parsed = parseUsdToCents(raw);
												return "error" in parsed ? raw : centsToUsdDisplay(parsed.cents);
											};
											return /* @__PURE__ */ jsxs("div", {
												className: "mt-3 space-y-3 border-t border-zinc-200 pt-3",
												children: [
													/* @__PURE__ */ jsxs("div", {
														className: "space-y-2 rounded-md border border-zinc-200 bg-zinc-50 p-3",
														children: [/* @__PURE__ */ jsxs("div", {
															className: "flex flex-wrap items-center justify-between gap-2",
															children: [/* @__PURE__ */ jsxs("div", {
																className: "flex flex-wrap items-center gap-2",
																children: [/* @__PURE__ */ jsxs("span", {
																	className: "text-xs font-semibold text-zinc-800",
																	children: [
																		"1. Vendor cost (what ",
																		group.name,
																		" charges you — $ / 1M tokens)"
																	]
																}), !isCostExpanded && hasStagedCost && /* @__PURE__ */ jsx("span", {
																	className: "rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-800",
																	children: "Will update (on Step 5)"
																})]
															}), /* @__PURE__ */ jsxs("div", {
																className: "flex items-center gap-2",
																children: [!isCostExpanded && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Button, {
																	type: "button",
																	size: "sm",
																	variant: "secondary",
																	onClick: () => {
																		setCostEditErrors((prev) => ({
																			...prev,
																			[m.id]: null
																		}));
																		setEditingCostModelIds((prev) => ({
																			...prev,
																			[m.id]: true
																		}));
																		if (!sel.providerCostDraft) updateSelected(m.id, { providerCostDraft: m.price ? priceToCostDraft(m.price) : {
																			inUsd: "",
																			outUsd: "",
																			cacheReadUsd: "",
																			cacheWriteUsd: ""
																		} });
																	},
																	children: "Edit vendor cost"
																}), m.price && hasStagedCost && /* @__PURE__ */ jsx(Button, {
																	type: "button",
																	size: "sm",
																	variant: "ghost",
																	onClick: () => {
																		const origCost = priceToCostDraft(m.price);
																		const nextRate = sel.clientRateDraft && sel.clientRateDraft.pricingMode !== "custom" ? {
																			...sel.clientRateDraft,
																			...computeRatesFromMarkup(origCost, sel.clientRateDraft.flatMarkupPct ?? "100")
																		} : sel.clientRateDraft;
																		setCostEditErrors((prev) => ({
																			...prev,
																			[m.id]: null
																		}));
																		updateSelected(m.id, {
																			providerCostDraft: void 0,
																			clientRateDraft: nextRate
																		});
																	},
																	children: "Revert"
																})] }), isCostExpanded && /* @__PURE__ */ jsxs(Fragment$1, { children: [
																	!m.price && /* @__PURE__ */ jsx(LazyPriceProbe, {
																		modelId: m.id,
																		onLoaded: (cost) => {
																			const nextRate = sel.clientRateDraft ? sel.clientRateDraft.pricingMode !== "custom" ? {
																				...sel.clientRateDraft,
																				...computeRatesFromMarkup(cost, sel.clientRateDraft.flatMarkupPct ?? "100")
																			} : sel.clientRateDraft : makeDefaultClientRate(cost);
																			setCostEditErrors((prev) => ({
																				...prev,
																				[m.id]: null
																			}));
																			updateSelected(m.id, {
																				providerCostDraft: cost,
																				clientRateDraft: nextRate
																			});
																		}
																	}),
																	m.price && /* @__PURE__ */ jsx(Button, {
																		type: "button",
																		size: "sm",
																		variant: "ghost",
																		onClick: () => {
																			const origCost = priceToCostDraft(m.price);
																			const nextRate = sel.clientRateDraft && sel.clientRateDraft.pricingMode !== "custom" ? {
																				...sel.clientRateDraft,
																				...computeRatesFromMarkup(origCost, sel.clientRateDraft.flatMarkupPct ?? "100")
																			} : sel.clientRateDraft;
																			setCostEditErrors((prev) => ({
																				...prev,
																				[m.id]: null
																			}));
																			setEditingCostModelIds((prev) => ({
																				...prev,
																				[m.id]: false
																			}));
																			updateSelected(m.id, {
																				providerCostDraft: void 0,
																				clientRateDraft: nextRate
																			});
																		},
																		children: "Cancel"
																	}),
																	/* @__PURE__ */ jsx(Button, {
																		type: "button",
																		size: "sm",
																		onClick: () => {
																			const err = validateProviderCostDraft(sel.providerCostDraft, m.displayName);
																			if (err) {
																				setCostEditErrors((prev) => ({
																					...prev,
																					[m.id]: err
																				}));
																				return;
																			}
																			setCostEditErrors((prev) => ({
																				...prev,
																				[m.id]: null
																			}));
																			setEditingCostModelIds((prev) => ({
																				...prev,
																				[m.id]: false
																			}));
																		},
																		children: "Save"
																	})
																] })]
															})]
														}), !isCostExpanded && displayCost ? /* @__PURE__ */ jsxs("p", {
															className: "text-xs text-zinc-700",
															children: [
																activeTokenFieldsForCost(displayCost).map(([k, lbl], idx) => /* @__PURE__ */ jsxs("span", { children: [
																	idx > 0 && " · ",
																	lbl,
																	" ",
																	/* @__PURE__ */ jsx("strong", { children: formatCostPart(displayCost[k]) })
																] }, k)),
																" ",
																/* @__PURE__ */ jsx("span", {
																	className: "text-zinc-500",
																	children: "/ 1M tokens"
																})
															]
														}) : isCostExpanded && sel.providerCostDraft ? /* @__PURE__ */ jsxs(Fragment$1, { children: [
															/* @__PURE__ */ jsx("div", {
																className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
																children: TOKEN_FIELDS.map(([k, lbl]) => /* @__PURE__ */ jsxs("div", {
																	className: "text-xs",
																	children: [/* @__PURE__ */ jsxs("label", {
																		htmlFor: `${uid}-${m.id}-cost-${k}`,
																		className: "block",
																		children: [
																			m.displayName,
																			" Cost ",
																			lbl
																		]
																	}), /* @__PURE__ */ jsx(UsdInput, {
																		id: `${uid}-${m.id}-cost-${k}`,
																		className: "mt-1",
																		value: sel.providerCostDraft[k],
																		onChange: (v) => {
																			const nextCost = {
																				...sel.providerCostDraft,
																				[k]: v
																			};
																			const nextRate = sel.clientRateDraft && sel.clientRateDraft.pricingMode !== "custom" ? {
																				...sel.clientRateDraft,
																				...computeRatesFromMarkup(nextCost, sel.clientRateDraft.flatMarkupPct ?? "100")
																			} : sel.clientRateDraft;
																			setCostEditErrors((prev) => ({
																				...prev,
																				[m.id]: null
																			}));
																			updateSelected(m.id, {
																				providerCostDraft: nextCost,
																				clientRateDraft: nextRate
																			});
																		}
																	})]
																}, k))
															}),
															costErrMsg && /* @__PURE__ */ jsx("p", {
																role: "alert",
																className: "text-xs text-red-700",
																children: costErrMsg
															}),
															/* @__PURE__ */ jsx("p", {
																className: "text-[11px] text-zinc-500",
																children: "Click Save to confirm your vendor cost edit (changes are applied to the server on Step 5)."
															})
														] }) : /* @__PURE__ */ jsx("p", {
															className: "text-xs text-zinc-500",
															children: "No vendor cost recorded yet."
														})]
													}),
													m.cards.length > 0 && !sel.clientRateDraft && /* @__PURE__ */ jsxs("div", {
														className: "space-y-2 rounded-md border border-blue-200 bg-blue-50/30 p-3",
														children: [
															/* @__PURE__ */ jsxs("div", {
																className: "flex flex-wrap items-center justify-between gap-2",
																children: [/* @__PURE__ */ jsx("span", {
																	className: "text-xs font-semibold text-zinc-800",
																	children: "2. Client pricing (what you charge customers — $ / 1M tokens)"
																}), /* @__PURE__ */ jsx(Button, {
																	type: "button",
																	size: "sm",
																	variant: "secondary",
																	onClick: () => setAddingProfileModelIds((prev) => ({
																		...prev,
																		[m.id]: !prev[m.id]
																	})),
																	children: addingProfileModelIds[m.id] ? STRINGS.cta.cancel : STRINGS.wizard.addPricingProfile
																})]
															}),
															/* @__PURE__ */ jsx("p", {
																className: "text-[11px] text-zinc-600",
																children: STRINGS.wizard.pricingProfileHint
															}),
															/* @__PURE__ */ jsx("div", {
																className: "space-y-2",
																children: m.cards.map((c) => /* @__PURE__ */ jsxs("div", {
																	className: "rounded border border-blue-100 bg-white p-2.5",
																	children: [/* @__PURE__ */ jsxs("div", {
																		className: "flex flex-wrap items-center justify-between gap-2",
																		children: [/* @__PURE__ */ jsxs("div", {
																			className: "flex flex-wrap items-center gap-2",
																			children: [/* @__PURE__ */ jsx("code", {
																				className: "text-xs font-semibold text-zinc-900",
																				children: c.slug
																			}), /* @__PURE__ */ jsxs("span", {
																				className: "rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600",
																				children: ["v", c.version]
																			})]
																		}), /* @__PURE__ */ jsx(Button, {
																			type: "button",
																			size: "sm",
																			variant: "secondary",
																			onClick: () => updateSelected(m.id, {
																				mode: "reprice",
																				existingRateCardSlug: c.slug,
																				existingRateCardVersion: c.version,
																				clientRateDraft: {
																					...cardToClientRateDraft(c, effectivePegMicroCents, costForSel),
																					rateCardSlug: c.slug
																				}
																			}),
																			children: "Edit client pricing"
																		})]
																	}), effectivePegMicroCents ? (() => {
																		const entries = [
																			["Input", tokensPerCreditToUsdPer1M(c.inPerCredit, effectivePegMicroCents)],
																			["Output", tokensPerCreditToUsdPer1M(c.outPerCredit, effectivePegMicroCents)],
																			["Cache read", tokensPerCreditToUsdPer1M(c.cacheReadPerCredit, effectivePegMicroCents)],
																			["Cache write", tokensPerCreditToUsdPer1M(c.cacheWritePerCredit, effectivePegMicroCents)]
																		];
																		const nonZero = entries.filter(([, cents]) => cents > 0n);
																		const shown = nonZero.length > 0 ? nonZero : entries;
																		return /* @__PURE__ */ jsxs("p", {
																			className: "mt-1 text-xs text-zinc-700",
																			children: [
																				shown.map(([lbl, cents], idx) => /* @__PURE__ */ jsxs("span", { children: [
																					idx > 0 && " · ",
																					lbl,
																					" ",
																					/* @__PURE__ */ jsx("strong", { children: centsToUsdDisplay(cents) })
																				] }, lbl)),
																				" ",
																				/* @__PURE__ */ jsx("span", {
																					className: "text-zinc-500",
																					children: "/ 1M tokens"
																				}),
																				effectivePegMicroCents !== activePegMicroCents ? /* @__PURE__ */ jsx("span", {
																					className: "ml-2 text-amber-700",
																					children: "· markup shifts after ratio update"
																				}) : c.computedBlendedMarginBps !== null ? /* @__PURE__ */ jsxs("span", {
																					className: "ml-2 font-medium text-emerald-700",
																					children: ["· ", formatMarginReadout(c.computedBlendedMarginBps)]
																				}) : null
																			]
																		});
																	})() : /* @__PURE__ */ jsx("p", {
																		className: "mt-1 text-xs text-zinc-500",
																		children: "Set a credit-to-currency ratio above to preview USD / 1M rates."
																	})]
																}, c.id))
															}),
															(sel.extraRateCards ?? []).length > 0 && /* @__PURE__ */ jsx("div", {
																className: "space-y-1.5 border-t border-blue-200 pt-2",
																children: (sel.extraRateCards ?? []).map((extra) => /* @__PURE__ */ jsxs("div", {
																	className: "flex flex-wrap items-center justify-between gap-2 rounded border border-blue-200 bg-white px-2.5 py-2 text-xs",
																	children: [/* @__PURE__ */ jsxs("div", { children: [
																		/* @__PURE__ */ jsx("code", {
																			className: "font-semibold text-zinc-900",
																			children: extra.slug
																		}),
																		extra.label && /* @__PURE__ */ jsxs("span", {
																			className: "ml-1.5 text-zinc-600",
																			children: [
																				"(",
																				extra.label,
																				")"
																			]
																		}),
																		/* @__PURE__ */ jsx("span", {
																			className: "ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-800",
																			children: "Will publish v1.0"
																		}),
																		/* @__PURE__ */ jsxs("div", {
																			className: "mt-0.5 text-zinc-600",
																			children: [
																				activeTokenFieldsForCost(costForSel).map(([k]) => {
																					return `${k === "inUsd" ? "in" : k === "outUsd" ? "out" : k === "cacheReadUsd" ? "cr" : "cw"} $${extra.rate[k] || "0.00"}`;
																				}).join(" · "),
																				" ",
																				"/ 1M"
																			]
																		})
																	] }), /* @__PURE__ */ jsx(Button, {
																		type: "button",
																		size: "sm",
																		variant: "ghost",
																		onClick: () => updateSelected(m.id, { extraRateCards: (sel.extraRateCards ?? []).filter((x) => x.tempId !== extra.tempId) }),
																		children: STRINGS.targets.remove
																	})]
																}, extra.tempId))
															}),
															addingProfileModelIds[m.id] && /* @__PURE__ */ jsx(PricingProfileEditor, {
																modelDisplayName: m.displayName,
																cost: costForSel,
																pegMicroCents: effectivePegMicroCents,
																existingSlugs: [...m.cards.map((c) => c.slug), ...(sel.extraRateCards ?? []).map((x) => x.slug)],
																onAdd: (profile) => {
																	updateSelected(m.id, { extraRateCards: [...sel.extraRateCards ?? [], profile] });
																	setAddingProfileModelIds((prev) => ({
																		...prev,
																		[m.id]: false
																	}));
																},
																onCancel: () => setAddingProfileModelIds((prev) => ({
																	...prev,
																	[m.id]: false
																}))
															})
														]
													}),
													sel.clientRateDraft && (() => {
														const rate = sel.clientRateDraft;
														const mode = rate.pricingMode ?? "custom";
														const flatPct = rate.flatMarkupPct ?? "100";
														const multText = formatMultiplier(flatPct);
														return /* @__PURE__ */ jsxs("div", {
															className: "space-y-3 rounded-md border border-blue-200 bg-blue-50/30 p-3",
															children: [
																/* @__PURE__ */ jsxs("div", {
																	className: "flex flex-wrap items-center justify-between gap-2",
																	children: [/* @__PURE__ */ jsxs("div", {
																		className: "flex flex-wrap items-center gap-2",
																		children: [
																			/* @__PURE__ */ jsx("span", {
																				className: "text-xs font-semibold text-zinc-800",
																				children: "2. Client pricing (what you charge customers)"
																			}),
																			sel.mode === "reprice" && sel.existingRateCardSlug && /* @__PURE__ */ jsx("code", {
																				className: "rounded bg-white px-1.5 py-0.5 text-[10px] text-zinc-700 ring-1 ring-zinc-200",
																				children: sel.existingRateCardSlug
																			}),
																			sel.mode === "reprice" && sel.existingRateCardVersion && /* @__PURE__ */ jsxs("span", {
																				className: "rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-800",
																				children: ["Will publish as v", bumpVersionString(sel.existingRateCardVersion)]
																			})
																		]
																	}), /* @__PURE__ */ jsxs("div", {
																		className: "flex flex-wrap items-center gap-3 text-xs",
																		children: [
																			/* @__PURE__ */ jsxs("label", {
																				className: "inline-flex items-center gap-1.5",
																				children: [/* @__PURE__ */ jsx("input", {
																					type: "radio",
																					name: `${uid}-${m.id}-pricing-mode`,
																					checked: mode === "flat_markup",
																					onChange: () => updateSelected(m.id, { clientRateDraft: {
																						...rate,
																						pricingMode: "flat_markup",
																						flatMarkupPct: flatPct,
																						...computeRatesFromMarkup(costForSel, flatPct)
																					} })
																				}), STRINGS.wizard.pricingModeFlat]
																			}),
																			/* @__PURE__ */ jsxs("label", {
																				className: "inline-flex items-center gap-1.5",
																				children: [/* @__PURE__ */ jsx("input", {
																					type: "radio",
																					name: `${uid}-${m.id}-pricing-mode`,
																					checked: mode === "custom",
																					onChange: () => updateSelected(m.id, { clientRateDraft: {
																						...rate,
																						pricingMode: "custom"
																					} })
																				}), STRINGS.wizard.pricingModeCustom]
																			}),
																			sel.mode === "reprice" && m.card && /* @__PURE__ */ jsx(Button, {
																				type: "button",
																				size: "sm",
																				variant: "ghost",
																				onClick: () => updateSelected(m.id, {
																					mode: "reuse",
																					clientRateDraft: void 0
																				}),
																				children: "Cancel"
																			})
																		]
																	})]
																}),
																mode === "flat_markup" ? /* @__PURE__ */ jsxs("div", {
																	className: "space-y-2",
																	children: [/* @__PURE__ */ jsxs("div", {
																		className: "flex flex-wrap items-end gap-3",
																		children: [
																			/* @__PURE__ */ jsxs("label", {
																				className: "block text-xs",
																				children: ["Markup over vendor cost (%)", /* @__PURE__ */ jsx("input", {
																					"aria-label": `${m.displayName} flat markup %`,
																					className: "mt-1 box-border block h-9 w-28 rounded-md border border-zinc-300 bg-white px-2 text-sm",
																					value: flatPct,
																					onChange: (e) => {
																						const nextPct = e.target.value;
																						updateSelected(m.id, { clientRateDraft: {
																							...rate,
																							pricingMode: "flat_markup",
																							flatMarkupPct: nextPct,
																							...computeRatesFromMarkup(costForSel, nextPct)
																						} });
																					}
																				})]
																			}),
																			multText && /* @__PURE__ */ jsxs("span", {
																				className: "pb-2 text-xs font-medium text-blue-700",
																				children: ["= ", multText]
																			}),
																			/* @__PURE__ */ jsx("div", {
																				className: "flex flex-wrap gap-1 pb-1",
																				children: MARKUP_PRESETS.map(([lbl, pct]) => /* @__PURE__ */ jsx(Button, {
																					type: "button",
																					size: "sm",
																					variant: flatPct === pct ? "primary" : "secondary",
																					onClick: () => updateSelected(m.id, { clientRateDraft: {
																						...rate,
																						pricingMode: "flat_markup",
																						flatMarkupPct: pct,
																						...computeRatesFromMarkup(costForSel, pct)
																					} }),
																					children: lbl
																				}, lbl))
																			})
																		]
																	}), /* @__PURE__ */ jsx("div", {
																		className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
																		children: activeTokenFieldsForCost(costForSel).map(([k, lbl]) => {
																			const costVal = costForSel?.[k];
																			const clientVal = rate[k];
																			const parsedCost = costVal ? parseUsdToCents(costVal) : null;
																			const parsedClient = clientVal ? parseUsdToCents(clientVal) : null;
																			return /* @__PURE__ */ jsxs("div", {
																				className: "rounded border border-zinc-200 bg-white p-2 text-xs",
																				children: [
																					/* @__PURE__ */ jsx("div", {
																						className: "font-medium text-zinc-700",
																						children: lbl
																					}),
																					/* @__PURE__ */ jsxs("div", {
																						className: "mt-0.5 text-zinc-900",
																						children: [
																							parsedCost && !("error" in parsedCost) ? centsToUsdDisplay(parsedCost.cents) : "—",
																							" → ",
																							/* @__PURE__ */ jsx("strong", { children: parsedClient && !("error" in parsedClient) ? centsToUsdDisplay(parsedClient.cents) : "—" }),
																							/* @__PURE__ */ jsx("span", {
																								className: "text-zinc-500",
																								children: " / 1M"
																							})
																						]
																					}),
																					/* @__PURE__ */ jsx(TokenRateHint, {
																						rawUsd: clientVal,
																						pegMicroCents: effectivePegMicroCents
																					})
																				]
																			}, k);
																		})
																	})]
																}) : /* @__PURE__ */ jsxs("div", {
																	className: "space-y-2",
																	children: [costForSel && /* @__PURE__ */ jsx("div", {
																		className: "flex flex-wrap justify-end gap-1",
																		children: MARKUP_PRESETS.map(([lbl, pct]) => /* @__PURE__ */ jsx(Button, {
																			type: "button",
																			size: "sm",
																			variant: "secondary",
																			onClick: () => updateSelected(m.id, { clientRateDraft: {
																				...rate,
																				pricingMode: "custom",
																				flatMarkupPct: pct,
																				...computeRatesFromMarkup(costForSel, pct)
																			} }),
																			children: lbl
																		}, lbl))
																	}), /* @__PURE__ */ jsx("div", {
																		className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
																		children: activeTokenFieldsForCost(costForSel).map(([k, lbl]) => {
																			const parsedCost = costForSel?.[k] ? parseUsdToCents(costForSel[k]) : null;
																			return /* @__PURE__ */ jsxs("div", {
																				className: "text-xs",
																				children: [
																					/* @__PURE__ */ jsxs("label", {
																						htmlFor: `${uid}-${m.id}-rate-${k}`,
																						className: "block",
																						children: [
																							m.displayName,
																							" ",
																							lbl,
																							" ($ / 1M)"
																						]
																					}),
																					/* @__PURE__ */ jsx(UsdInput, {
																						id: `${uid}-${m.id}-rate-${k}`,
																						className: "mt-1",
																						value: rate[k],
																						onChange: (v) => updateSelected(m.id, { clientRateDraft: {
																							...rate,
																							pricingMode: "custom",
																							[k]: v
																						} })
																					}),
																					parsedCost && !("error" in parsedCost) && /* @__PURE__ */ jsxs("span", {
																						className: "mt-0.5 block text-[11px] text-zinc-500",
																						children: ["Vendor: ", centsToUsdDisplay(parsedCost.cents)]
																					}),
																					/* @__PURE__ */ jsx(TokenRateHint, {
																						rawUsd: rate[k],
																						pegMicroCents: effectivePegMicroCents
																					})
																				]
																			}, k);
																		})
																	})]
																}),
																/* @__PURE__ */ jsxs("div", {
																	className: "space-y-2 border-t border-zinc-200 pt-2",
																	children: [
																		/* @__PURE__ */ jsx("span", {
																			className: "block text-xs font-medium text-zinc-700",
																			children: "Margin guardrails (publish safety checks)"
																		}),
																		/* @__PURE__ */ jsxs("div", {
																			className: "grid grid-cols-2 gap-2 sm:w-96",
																			children: [/* @__PURE__ */ jsxs("label", {
																				className: "block text-xs",
																				children: [STRINGS.credits.marginTargetBps, /* @__PURE__ */ jsx("input", {
																					className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs",
																					value: rate.targetMarkupPct,
																					onChange: (e) => updateSelected(m.id, { clientRateDraft: {
																						...rate,
																						targetMarkupPct: e.target.value
																					} })
																				})]
																			}), /* @__PURE__ */ jsxs("label", {
																				className: "block text-xs",
																				children: [STRINGS.credits.marginFloorBps, /* @__PURE__ */ jsx("input", {
																					className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs",
																					value: rate.floorMarkupPct,
																					onChange: (e) => updateSelected(m.id, { clientRateDraft: {
																						...rate,
																						floorMarkupPct: e.target.value
																					} })
																				})]
																			})]
																		}),
																		/* @__PURE__ */ jsx("p", {
																			className: "text-[11px] text-zinc-500",
																			children: STRINGS.wizard.guardrailsNote
																		})
																	]
																}),
																sel.mode === "configure" && /* @__PURE__ */ jsxs("div", {
																	className: "space-y-2 border-t border-zinc-200 pt-2",
																	children: [
																		/* @__PURE__ */ jsxs("div", {
																			className: "flex flex-wrap items-end justify-between gap-2",
																			children: [/* @__PURE__ */ jsxs("label", {
																				className: "block max-w-xs flex-1 text-xs",
																				children: [STRINGS.credits.rateCardSlugLabel, /* @__PURE__ */ jsx("input", {
																					placeholder: `${m.llmSlug}-${m.slug}-card`,
																					className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 font-mono text-xs",
																					value: rate.rateCardSlug ?? "",
																					onChange: (e) => updateSelected(m.id, { clientRateDraft: {
																						...rate,
																						rateCardSlug: e.target.value
																					} })
																				})]
																			}), /* @__PURE__ */ jsx(Button, {
																				type: "button",
																				size: "sm",
																				variant: "secondary",
																				onClick: () => setAddingProfileModelIds((prev) => ({
																					...prev,
																					[m.id]: !prev[m.id]
																				})),
																				children: addingProfileModelIds[m.id] ? STRINGS.cta.cancel : STRINGS.wizard.addPricingProfile
																			})]
																		}),
																		(sel.extraRateCards ?? []).map((extra) => /* @__PURE__ */ jsxs("div", {
																			className: "flex flex-wrap items-center justify-between gap-2 rounded border border-blue-200 bg-white px-2.5 py-2 text-xs",
																			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("code", {
																				className: "font-semibold text-zinc-900",
																				children: extra.slug
																			}), /* @__PURE__ */ jsx("span", {
																				className: "ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-800",
																				children: "Will publish v1.0"
																			})] }), /* @__PURE__ */ jsx(Button, {
																				type: "button",
																				size: "sm",
																				variant: "ghost",
																				onClick: () => updateSelected(m.id, { extraRateCards: (sel.extraRateCards ?? []).filter((x) => x.tempId !== extra.tempId) }),
																				children: STRINGS.targets.remove
																			})]
																		}, extra.tempId)),
																		addingProfileModelIds[m.id] && /* @__PURE__ */ jsx(PricingProfileEditor, {
																			modelDisplayName: m.displayName,
																			cost: costForSel,
																			pegMicroCents: effectivePegMicroCents,
																			existingSlugs: [rate.rateCardSlug?.trim() || `${m.llmSlug}-${m.slug}-card`, ...(sel.extraRateCards ?? []).map((x) => x.slug)],
																			onAdd: (profile) => {
																				updateSelected(m.id, { extraRateCards: [...sel.extraRateCards ?? [], profile] });
																				setAddingProfileModelIds((prev) => ({
																					...prev,
																					[m.id]: false
																				}));
																			},
																			onCancel: () => setAddingProfileModelIds((prev) => ({
																				...prev,
																				[m.id]: false
																			}))
																		})
																	]
																})
															]
														});
													})()
												]
											});
										})()
									]
								}, m.id);
							})
						]
					}, group.slug))
				}),
				draft.newModels.length > 0 && /* @__PURE__ */ jsxs("div", {
					className: "mt-4 space-y-2 border-t border-zinc-200 pt-3",
					children: [/* @__PURE__ */ jsx("h4", {
						className: "text-xs font-semibold uppercase text-zinc-500",
						children: "New models to create"
					}), draft.newModels.map((nm) => /* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between rounded border border-zinc-200 p-2 text-sm",
						children: [/* @__PURE__ */ jsxs("span", { children: [
							/* @__PURE__ */ jsx("strong", { children: nm.modelDisplayName }),
							" (",
							nm.llmSlug,
							"/",
							nm.modelSlug,
							") — in $",
							nm.clientRate.inUsd,
							" / out $",
							nm.clientRate.outUsd,
							" per 1M"
						] }), /* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "sm",
							variant: "ghost",
							onClick: () => onChange({ newModels: draft.newModels.filter((x) => x.tempId !== nm.tempId) }),
							children: STRINGS.targets.remove
						})]
					}, nm.tempId))]
				}),
				showNewModel && /* @__PURE__ */ jsxs("div", {
					className: "mt-4 space-y-3 rounded-md border border-blue-200 bg-blue-50/40 p-3",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex gap-4 text-xs",
							children: [/* @__PURE__ */ jsxs("label", {
								className: "inline-flex items-center gap-1.5",
								children: [/* @__PURE__ */ jsx("input", {
									type: "radio",
									name: `${uid}-llm-mode`,
									checked: newLlmMode === "existing",
									onChange: () => setNewLlmMode("existing")
								}), "Existing provider"]
							}), /* @__PURE__ */ jsxs("label", {
								className: "inline-flex items-center gap-1.5",
								children: [/* @__PURE__ */ jsx("input", {
									type: "radio",
									name: `${uid}-llm-mode`,
									checked: newLlmMode === "new",
									onChange: () => setNewLlmMode("new")
								}), "New provider"]
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "grid grid-cols-1 gap-2 sm:grid-cols-2",
							children: [
								newLlmMode === "existing" ? /* @__PURE__ */ jsxs("label", {
									className: "block text-xs",
									children: ["Provider", /* @__PURE__ */ jsxs("select", {
										className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm",
										value: newLlmSlug,
										onChange: (e) => setNewLlmSlug(e.target.value),
										children: [/* @__PURE__ */ jsx("option", {
											value: "",
											children: STRINGS.catalog.pickLlm
										}), allProviderOptions.map((l) => /* @__PURE__ */ jsxs("option", {
											value: l.slug,
											children: [l.displayName, l.isNew ? " (new)" : ""]
										}, l.slug))]
									})]
								}) : /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("label", {
									className: "block text-xs",
									children: ["Provider name", /* @__PURE__ */ jsx("input", {
										className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm",
										value: newLlmName,
										onChange: (e) => {
											setNewLlmName(e.target.value);
											if (!newLlmSlugEdited) setNewLlmSlug(slugify(e.target.value));
										}
									})]
								}), /* @__PURE__ */ jsxs("label", {
									className: "block text-xs",
									children: ["Provider slug", /* @__PURE__ */ jsx("input", {
										className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm",
										value: newLlmSlug,
										onChange: (e) => {
											setNewLlmSlugEdited(true);
											setNewLlmSlug(e.target.value);
										}
									})]
								})] }),
								/* @__PURE__ */ jsxs("label", {
									className: "block text-xs",
									children: ["Model name", /* @__PURE__ */ jsx("input", {
										className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm",
										value: newModelName,
										onChange: (e) => {
											setNewModelName(e.target.value);
											if (!newModelSlugEdited) setNewModelSlug(slugify(e.target.value));
										}
									})]
								}),
								/* @__PURE__ */ jsxs("label", {
									className: "block text-xs",
									children: ["Model slug", /* @__PURE__ */ jsx("input", {
										className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm",
										value: newModelSlug,
										onChange: (e) => {
											setNewModelSlugEdited(true);
											setNewModelSlug(e.target.value);
										}
									})]
								})
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2 rounded-md border border-zinc-200 bg-white p-3",
							children: [/* @__PURE__ */ jsx("span", {
								className: "block text-xs font-semibold text-zinc-800",
								children: "1. Vendor cost (what the provider charges you — $ / 1M tokens)"
							}), /* @__PURE__ */ jsx("div", {
								className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
								children: [
									["inUsd", "New model cost input"],
									["outUsd", "New model cost output"],
									["cacheReadUsd", "New model cost cache read"],
									["cacheWriteUsd", "New model cost cache write"]
								].map(([k, lbl]) => /* @__PURE__ */ jsxs("div", {
									className: "text-xs",
									children: [/* @__PURE__ */ jsx("label", {
										htmlFor: `${uid}-new-cost-${k}`,
										className: "block",
										children: lbl
									}), /* @__PURE__ */ jsx(UsdInput, {
										id: `${uid}-new-cost-${k}`,
										className: "mt-1",
										value: newCost[k],
										onChange: (v) => {
											const nextCost = {
												...newCost,
												[k]: v
											};
											setNewCost(nextCost);
											if ((newRate.pricingMode ?? "flat_markup") === "flat_markup") setNewRate((prev) => ({
												...prev,
												...computeRatesFromMarkup(nextCost, prev.flatMarkupPct ?? "100")
											}));
										}
									})]
								}, k))
							})]
						}),
						(() => {
							const mode = newRate.pricingMode ?? "flat_markup";
							const flatPct = newRate.flatMarkupPct ?? "100";
							const multText = formatMultiplier(flatPct);
							return /* @__PURE__ */ jsxs("div", {
								className: "space-y-3 rounded-md border border-blue-200 bg-white p-3",
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs font-semibold text-zinc-800",
											children: "2. Client pricing (what you charge customers)"
										}), /* @__PURE__ */ jsxs("div", {
											className: "flex flex-wrap gap-3 text-xs",
											children: [/* @__PURE__ */ jsxs("label", {
												className: "inline-flex items-center gap-1.5",
												children: [/* @__PURE__ */ jsx("input", {
													type: "radio",
													name: `${uid}-new-pricing-mode`,
													checked: mode === "flat_markup",
													onChange: () => setNewRate((prev) => ({
														...prev,
														pricingMode: "flat_markup",
														flatMarkupPct: flatPct,
														...computeRatesFromMarkup(newCost, flatPct)
													}))
												}), STRINGS.wizard.pricingModeFlat]
											}), /* @__PURE__ */ jsxs("label", {
												className: "inline-flex items-center gap-1.5",
												children: [/* @__PURE__ */ jsx("input", {
													type: "radio",
													name: `${uid}-new-pricing-mode`,
													checked: mode === "custom",
													onChange: () => setNewRate((prev) => ({
														...prev,
														pricingMode: "custom"
													}))
												}), STRINGS.wizard.pricingModeCustom]
											})]
										})]
									}),
									mode === "flat_markup" ? /* @__PURE__ */ jsxs("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ jsxs("div", {
											className: "flex flex-wrap items-end gap-3",
											children: [
												/* @__PURE__ */ jsxs("label", {
													className: "block text-xs",
													children: ["Markup over vendor cost (%)", /* @__PURE__ */ jsx("input", {
														"aria-label": "New model flat markup %",
														className: "mt-1 box-border block h-9 w-28 rounded-md border border-zinc-300 bg-white px-2 text-sm",
														value: flatPct,
														onChange: (e) => {
															const nextPct = e.target.value;
															setNewRate((prev) => ({
																...prev,
																pricingMode: "flat_markup",
																flatMarkupPct: nextPct,
																...computeRatesFromMarkup(newCost, nextPct)
															}));
														}
													})]
												}),
												multText && /* @__PURE__ */ jsxs("span", {
													className: "pb-2 text-xs font-medium text-blue-700",
													children: ["= ", multText]
												}),
												/* @__PURE__ */ jsx("div", {
													className: "flex flex-wrap gap-1 pb-1",
													children: MARKUP_PRESETS.map(([lbl, pct]) => /* @__PURE__ */ jsx(Button, {
														type: "button",
														size: "sm",
														variant: flatPct === pct ? "primary" : "secondary",
														onClick: () => setNewRate((prev) => ({
															...prev,
															pricingMode: "flat_markup",
															flatMarkupPct: pct,
															...computeRatesFromMarkup(newCost, pct)
														})),
														children: lbl
													}, lbl))
												})
											]
										}), /* @__PURE__ */ jsx("div", {
											className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
											children: activeTokenFieldsForCost(newCost).map(([k, lbl]) => {
												const parsedCost = newCost[k] ? parseUsdToCents(newCost[k]) : null;
												const parsedClient = newRate[k] ? parseUsdToCents(newRate[k]) : null;
												return /* @__PURE__ */ jsxs("div", {
													className: "rounded border border-zinc-200 bg-zinc-50 p-2 text-xs",
													children: [
														/* @__PURE__ */ jsx("div", {
															className: "font-medium text-zinc-700",
															children: lbl
														}),
														/* @__PURE__ */ jsxs("div", {
															className: "mt-0.5 text-zinc-900",
															children: [
																parsedCost && !("error" in parsedCost) ? centsToUsdDisplay(parsedCost.cents) : "—",
																" → ",
																/* @__PURE__ */ jsx("strong", { children: parsedClient && !("error" in parsedClient) ? centsToUsdDisplay(parsedClient.cents) : "—" }),
																/* @__PURE__ */ jsx("span", {
																	className: "text-zinc-500",
																	children: " / 1M"
																})
															]
														}),
														/* @__PURE__ */ jsx(TokenRateHint, {
															rawUsd: newRate[k],
															pegMicroCents: effectivePegMicroCents
														})
													]
												}, k);
											})
										})]
									}) : /* @__PURE__ */ jsxs("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ jsx("div", {
											className: "flex flex-wrap justify-end gap-1",
											children: MARKUP_PRESETS.map(([lbl, pct]) => /* @__PURE__ */ jsx(Button, {
												type: "button",
												size: "sm",
												variant: "secondary",
												onClick: () => setNewRate((prev) => ({
													...prev,
													pricingMode: "custom",
													flatMarkupPct: pct,
													...computeRatesFromMarkup(newCost, pct)
												})),
												children: lbl
											}, lbl))
										}), /* @__PURE__ */ jsx("div", {
											className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
											children: [
												["inUsd", "New model client input"],
												["outUsd", "New model client output"],
												["cacheReadUsd", "New model client cache read"],
												["cacheWriteUsd", "New model client cache write"]
											].filter(([k]) => activeTokenFieldsForCost(newCost).some(([ak]) => ak === k)).map(([k, lbl]) => {
												const parsedCost = newCost[k] ? parseUsdToCents(newCost[k]) : null;
												return /* @__PURE__ */ jsxs("div", {
													className: "text-xs",
													children: [
														/* @__PURE__ */ jsx("label", {
															htmlFor: `${uid}-new-rate-${k}`,
															className: "block",
															children: lbl
														}),
														/* @__PURE__ */ jsx(UsdInput, {
															id: `${uid}-new-rate-${k}`,
															className: "mt-1",
															value: newRate[k],
															onChange: (v) => setNewRate((prev) => ({
																...prev,
																pricingMode: "custom",
																[k]: v
															}))
														}),
														parsedCost && !("error" in parsedCost) && /* @__PURE__ */ jsxs("span", {
															className: "mt-0.5 block text-[11px] text-zinc-500",
															children: ["Vendor: ", centsToUsdDisplay(parsedCost.cents)]
														}),
														/* @__PURE__ */ jsx(TokenRateHint, {
															rawUsd: newRate[k],
															pegMicroCents: effectivePegMicroCents
														})
													]
												}, k);
											})
										})]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "space-y-2 border-t border-zinc-200 pt-2",
										children: [/* @__PURE__ */ jsxs("label", {
											className: "block max-w-xs text-xs",
											children: [STRINGS.credits.rateCardSlugLabel, /* @__PURE__ */ jsx("input", {
												placeholder: "Optional (defaults to provider-model-card)",
												className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 font-mono text-xs",
												value: newRate.rateCardSlug ?? "",
												onChange: (e) => setNewRate((prev) => ({
													...prev,
													rateCardSlug: e.target.value
												}))
											})]
										}), /* @__PURE__ */ jsx("p", {
											className: "text-[11px] text-zinc-500",
											children: STRINGS.wizard.pricingProfileHint
										})]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "space-y-2 border-t border-zinc-200 pt-2",
										children: [
											/* @__PURE__ */ jsx("span", {
												className: "block text-xs font-medium text-zinc-700",
												children: "Margin guardrails (publish safety checks)"
											}),
											/* @__PURE__ */ jsxs("div", {
												className: "grid grid-cols-2 gap-2 sm:w-96",
												children: [/* @__PURE__ */ jsxs("label", {
													className: "block text-xs",
													children: [STRINGS.credits.marginTargetBps, /* @__PURE__ */ jsx("input", {
														className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs",
														value: newRate.targetMarkupPct,
														onChange: (e) => setNewRate((prev) => ({
															...prev,
															targetMarkupPct: e.target.value
														}))
													})]
												}), /* @__PURE__ */ jsxs("label", {
													className: "block text-xs",
													children: [STRINGS.credits.marginFloorBps, /* @__PURE__ */ jsx("input", {
														className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs",
														value: newRate.floorMarkupPct,
														onChange: (e) => setNewRate((prev) => ({
															...prev,
															floorMarkupPct: e.target.value
														}))
													})]
												})]
											}),
											/* @__PURE__ */ jsx("p", {
												className: "text-[11px] text-zinc-500",
												children: STRINGS.wizard.guardrailsNote
											})
										]
									})
								]
							});
						})(),
						newModelError && /* @__PURE__ */ jsx("p", {
							role: "alert",
							className: "text-xs text-red-700",
							children: newModelError
						}),
						/* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "sm",
							onClick: handleAddNewModel,
							children: "Add model to setup"
						})
					]
				}),
				p.mode !== "skip" && /* @__PURE__ */ jsxs("label", {
					className: "mt-4 flex items-center gap-2 text-sm",
					children: [/* @__PURE__ */ jsx("input", {
						type: "checkbox",
						checked: draft.saveAllowedModels,
						onChange: (e) => onChange({ saveAllowedModels: e.target.checked })
					}), STRINGS.wizard.saveAllowedModels]
				})
			] }),
			validationError && /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-700",
				children: validationError
			}),
			/* @__PURE__ */ jsx("div", {
				className: "flex justify-end pr-24 pb-2",
				children: /* @__PURE__ */ jsx(Button, {
					type: "button",
					disabled: Boolean(validationError),
					onClick: onNext,
					children: STRINGS.wizard.next
				})
			})
		]
	});
}
// src/components/admin/AdminConsole/SetupWizard/types.ts
function createEmptyDraft() {
	return {
		pegMode: "keep",
		pendingPegUsd: "",
		selectedProviderSlugs: [],
		newProviders: [],
		selectedModels: [],
		newModels: [],
		saveAllowedModels: false,
		selectedMeterSlugs: [],
		newMeters: [],
		plan: {
			mode: "create",
			slug: "",
			name: "",
			description: "",
			includeCreditDefaults: true,
			billingMode: BillingModeENUM.PREPAID,
			billingPeriod: CreditBillingPeriodENUM.MONTHLY,
			allotmentUsd: "50.00",
			overageCapUsd: "",
			rolloverPercent: "0",
			thresholdPercentsRaw: "80,95",
			dailyWarningUsd: "",
			dailyCutoffUsd: "",
			weeklyWarningUsd: "",
			weeklyCutoffUsd: "",
			fees: [],
			entitlements: []
		},
		caps: [],
		clientAssignment: {
			enabled: false,
			mode: "existing",
			existingOrgId: "",
			newOrgName: "",
			billingExportDayOfMonth: "1",
			applyDefaults: true,
			applyAllowedModelsAsClientOverride: false,
			entitlementOverrides: [],
			grantAmountUsd: "",
			grantReason: "",
			issueApiKey: false,
			apiKeyLabel: "production-app"
		}
	};
}
function createEmptyExecutionState() {
	return {
		items: {},
		createdIds: {
			llmIdsBySlug: {},
			modelIdsByKey: {},
			rateCardIdsByKey: {},
			rateCardRevisionsByKey: {},
			meterIdsBySlug: {},
			meterRateCardIdsBySlug: {}
		}
	};
}
function makeDefaultNewMeter(tempId) {
	return {
		tempId,
		slug: "",
		displayName: "",
		unit: "call",
		aggregation: MeterAggregationENUM.SUM,
		pricingModel: PricingModelENUM.PER_UNIT,
		unitPriceUsd: "1.00",
		packageSize: "",
		includedQuantity: "",
		minChargeUsd: "",
		maxChargeUsd: "",
		tiers: [{
			upToUnits: "",
			unitPriceUsd: "1.00",
			flatFeeUsd: ""
		}]
	};
}
function makeDefaultCap(meterSlug) {
	return {
		meterSlug,
		window: MeterCapWindowENUM.MONTH,
		softCap: "",
		hardCap: "",
		dimensionKey: "",
		dimensionValue: "",
		thresholdPercentsRaw: "75,90",
		enforceHardCap: false
	};
}
// src/components/admin/AdminConsole/SetupWizard/steps/Step2Meters.tsx
function ExistingMeterSimulator({ meterId }) {
	const cards = useMeterRateCards(meterId);
	const simulate = useSimulateMeterRateCard();
	const [qty, setQty] = useState("10");
	const published = (cards.data?.items ?? []).find((c) => c.status === MeterRateCardStatusENUM.PUBLISHED);
	if (!published) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "mt-2 flex flex-wrap items-center gap-2 text-xs",
		children: [
			/* @__PURE__ */ jsx("input", {
				"aria-label": `Simulate quantity ${meterId}`,
				className: "h-7 w-20 rounded border border-zinc-300 px-2",
				value: qty,
				onChange: (e) => setQty(e.target.value)
			}),
			/* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "sm",
				variant: "ghost",
				onClick: () => void simulate.mutateAsync({
					id: published.id,
					body: { quantity: qty }
				}),
				children: STRINGS.meters.simulate
			}),
			simulate.data && /* @__PURE__ */ jsxs("span", {
				className: "rounded bg-zinc-100 px-2 py-0.5 font-medium",
				children: [
					simulate.data.quantityDecimal,
					" → ",
					simulate.data.totalUsd
				]
			})
		]
	});
}
function Step2Meters({ draft, onChange, onBack, onNext }) {
	const uid = useId();
	const meters = useMeters();
	const [showCreate, setShowCreate] = useState(false);
	const [meterDraft, setMeterDraft] = useState(() => makeDefaultNewMeter("mtr-draft"));
	const [slugEdited, setSlugEdited] = useState(false);
	const [previewQty, setPreviewQty] = useState("10");
	const [error, setError] = useState(null);
	const meterRows = meters.data?.items ?? [];
	const estimateCents = estimateMeterUsdCents({
		pricingModel: meterDraft.pricingModel,
		quantity: previewQty,
		unitPriceUsd: meterDraft.unitPriceUsd,
		packageSize: meterDraft.packageSize,
		includedQuantity: meterDraft.includedQuantity,
		minChargeUsd: meterDraft.minChargeUsd,
		maxChargeUsd: meterDraft.maxChargeUsd,
		tiers: meterDraft.tiers
	});
	function toggleExisting(slug) {
		onChange({ selectedMeterSlugs: draft.selectedMeterSlugs.includes(slug) ? draft.selectedMeterSlugs.filter((s) => s !== slug) : [...draft.selectedMeterSlugs, slug] });
	}
	function handleAddMeter() {
		setError(null);
		const resolvedSlug = meterDraft.slug.trim() || slugify(meterDraft.displayName);
		if (!resolvedSlug || !meterDraft.displayName.trim()) {
			setError("Enter a meter name and slug.");
			return;
		}
		const unitParsed = parseUsdToCents(meterDraft.unitPriceUsd.trim() === "" ? "0" : meterDraft.unitPriceUsd);
		if ("error" in unitParsed) {
			setError(`Unit price: ${usdParseErrorMessage(unitParsed.error)}`);
			return;
		}
		if (meterDraft.pricingModel === PricingModelENUM.PACKAGE) {
			const pkg = decimalToMicroString(meterDraft.packageSize);
			if (!pkg || BigInt(pkg) <= 0n) {
				setError("Package size must be greater than 0.");
				return;
			}
		}
		if (meterDraft.minChargeUsd.trim()) {
			const p = parseUsdToCents(meterDraft.minChargeUsd);
			if ("error" in p) {
				setError(`Min charge: ${usdParseErrorMessage(p.error)}`);
				return;
			}
		}
		if (meterDraft.maxChargeUsd.trim()) {
			const p = parseUsdToCents(meterDraft.maxChargeUsd);
			if ("error" in p) {
				setError(`Max charge: ${usdParseErrorMessage(p.error)}`);
				return;
			}
		}
		if (meterDraft.pricingModel === PricingModelENUM.GRADUATED || meterDraft.pricingModel === PricingModelENUM.VOLUME) try {
			if (tierRowsToDtos(meterDraft.tiers).length === 0) {
				setError("Add at least one tier bracket.");
				return;
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : STRINGS.money.notANumber);
			return;
		}
		const created = {
			...meterDraft,
			tempId: `mtr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
			slug: resolvedSlug
		};
		onChange({ newMeters: [...draft.newMeters, created] });
		setMeterDraft(makeDefaultNewMeter("mtr-draft"));
		setSlugEdited(false);
		setShowCreate(false);
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ jsxs(Card, { children: [
			/* @__PURE__ */ jsxs("div", {
				className: "mb-3 flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.meters.title }), /* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "sm",
					variant: "secondary",
					onClick: () => setShowCreate((v) => !v),
					children: showCreate ? STRINGS.cta.cancel : "+ Create new meter"
				})]
			}),
			meters.isPending && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-zinc-500",
				children: STRINGS.state.loading
			}),
			!meters.isPending && meterRows.length === 0 && /* @__PURE__ */ jsx("p", {
				className: "mb-3 text-sm text-zinc-500",
				children: "No existing meters yet. Add one below or skip to Step 3."
			}),
			/* @__PURE__ */ jsx("div", {
				className: "space-y-2",
				children: meterRows.map((m) => {
					const checked = draft.selectedMeterSlugs.includes(m.slug);
					return /* @__PURE__ */ jsxs("div", {
						className: "rounded-md border border-zinc-200 p-3",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ jsxs("label", {
								className: "inline-flex items-center gap-2 text-sm font-medium",
								children: [/* @__PURE__ */ jsx("input", {
									type: "checkbox",
									checked,
									onChange: () => toggleExisting(m.slug)
								}), m.displayName]
							}), /* @__PURE__ */ jsxs("span", {
								className: "text-xs text-zinc-500",
								children: [
									m.slug,
									" · ",
									m.unit,
									" · ",
									m.aggregation
								]
							})]
						}), checked && /* @__PURE__ */ jsx(ExistingMeterSimulator, { meterId: m.id })]
					}, m.id);
				})
			}),
			draft.newMeters.length > 0 && /* @__PURE__ */ jsxs("div", {
				className: "mt-4 space-y-2 border-t border-zinc-200 pt-3",
				children: [/* @__PURE__ */ jsx("h4", {
					className: "text-xs font-semibold uppercase text-zinc-500",
					children: "New meters to create & publish"
				}), draft.newMeters.map((nm) => /* @__PURE__ */ jsxs("div", {
					className: "flex items-center justify-between rounded border border-zinc-200 p-2 text-sm",
					children: [/* @__PURE__ */ jsxs("span", { children: [
						/* @__PURE__ */ jsx("strong", { children: nm.displayName }),
						" (",
						nm.slug,
						") · ",
						nm.pricingModel
					] }), /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "sm",
						variant: "ghost",
						onClick: () => onChange({ newMeters: draft.newMeters.filter((x) => x.tempId !== nm.tempId) }),
						children: STRINGS.targets.remove
					})]
				}, nm.tempId))]
			}),
			showCreate && /* @__PURE__ */ jsxs("div", {
				className: "mt-4 space-y-3 rounded-md border border-blue-200 bg-blue-50/40 p-3",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 gap-2 sm:grid-cols-4",
						children: [
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: ["Meter name", /* @__PURE__ */ jsx("input", {
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm",
									value: meterDraft.displayName,
									onChange: (e) => {
										const name = e.target.value;
										setMeterDraft((prev) => ({
											...prev,
											displayName: name,
											...slugEdited ? {} : { slug: slugify(name) }
										}));
									}
								})]
							}),
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: ["Meter slug", /* @__PURE__ */ jsx("input", {
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm",
									value: meterDraft.slug,
									onChange: (e) => {
										setSlugEdited(true);
										setMeterDraft((prev) => ({
											...prev,
											slug: e.target.value
										}));
									}
								})]
							}),
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: [STRINGS.meters.unit, /* @__PURE__ */ jsx("input", {
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm",
									value: meterDraft.unit,
									onChange: (e) => setMeterDraft((prev) => ({
										...prev,
										unit: e.target.value
									}))
								})]
							}),
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: [STRINGS.meters.aggregation, /* @__PURE__ */ jsx("select", {
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm",
									value: meterDraft.aggregation,
									onChange: (e) => setMeterDraft((prev) => ({
										...prev,
										aggregation: e.target.value
									})),
									children: Object.values(MeterAggregationENUM).map((a) => /* @__PURE__ */ jsx("option", {
										value: a,
										children: a
									}, a))
								})]
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
						children: [
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: [STRINGS.meters.pricingModel, /* @__PURE__ */ jsxs("select", {
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm",
									value: meterDraft.pricingModel,
									onChange: (e) => setMeterDraft((prev) => ({
										...prev,
										pricingModel: e.target.value
									})),
									children: [
										/* @__PURE__ */ jsx("option", {
											value: PricingModelENUM.PER_UNIT,
											children: "PER_UNIT"
										}),
										/* @__PURE__ */ jsx("option", {
											value: PricingModelENUM.PACKAGE,
											children: "PACKAGE"
										}),
										/* @__PURE__ */ jsx("option", {
											value: PricingModelENUM.GRADUATED,
											children: "GRADUATED"
										}),
										/* @__PURE__ */ jsx("option", {
											value: PricingModelENUM.VOLUME,
											children: "VOLUME"
										})
									]
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "block text-xs",
								children: [/* @__PURE__ */ jsx("label", {
									htmlFor: `${uid}-price`,
									className: "block",
									children: meterDraft.pricingModel === PricingModelENUM.PACKAGE ? STRINGS.meters.packagePriceUsd : STRINGS.meters.unitPriceMicroCents
								}), /* @__PURE__ */ jsx(UsdInput, {
									id: `${uid}-price`,
									className: "mt-1",
									value: meterDraft.unitPriceUsd,
									onChange: (v) => setMeterDraft((prev) => ({
										...prev,
										unitPriceUsd: v
									}))
								})]
							}),
							meterDraft.pricingModel === PricingModelENUM.PACKAGE && /* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: [STRINGS.meters.packageSizeMicro, /* @__PURE__ */ jsx("input", {
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm",
									placeholder: "e.g. 1000",
									value: meterDraft.packageSize,
									onChange: (e) => setMeterDraft((prev) => ({
										...prev,
										packageSize: e.target.value
									}))
								})]
							}),
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: [STRINGS.meters.includedQuantity, /* @__PURE__ */ jsx("input", {
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm",
									placeholder: "0",
									value: meterDraft.includedQuantity,
									onChange: (e) => setMeterDraft((prev) => ({
										...prev,
										includedQuantity: e.target.value
									}))
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "block text-xs",
								children: [/* @__PURE__ */ jsx("label", {
									htmlFor: `${uid}-min`,
									className: "block",
									children: STRINGS.meters.minChargeCents
								}), /* @__PURE__ */ jsx(UsdInput, {
									id: `${uid}-min`,
									className: "mt-1",
									placeholder: "None",
									value: meterDraft.minChargeUsd,
									onChange: (v) => setMeterDraft((prev) => ({
										...prev,
										minChargeUsd: v
									}))
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "block text-xs",
								children: [/* @__PURE__ */ jsx("label", {
									htmlFor: `${uid}-max`,
									className: "block",
									children: STRINGS.meters.maxChargeCents
								}), /* @__PURE__ */ jsx(UsdInput, {
									id: `${uid}-max`,
									className: "mt-1",
									placeholder: "None",
									value: meterDraft.maxChargeUsd,
									onChange: (v) => setMeterDraft((prev) => ({
										...prev,
										maxChargeUsd: v
									}))
								})]
							})
						]
					}),
					(meterDraft.pricingModel === PricingModelENUM.GRADUATED || meterDraft.pricingModel === PricingModelENUM.VOLUME) && /* @__PURE__ */ jsx("div", {
						className: "grid grid-cols-2 sm:grid-cols-4",
						children: /* @__PURE__ */ jsx(TierBracketsEditor, {
							rows: meterDraft.tiers,
							onChange: (tiers) => setMeterDraft((prev) => ({
								...prev,
								tiers
							}))
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center gap-3 rounded bg-white p-2 text-xs",
						children: [/* @__PURE__ */ jsxs("label", {
							className: "inline-flex items-center gap-2",
							children: ["Preview quantity", /* @__PURE__ */ jsx("input", {
								className: "h-8 w-24 rounded border border-zinc-300 px-2",
								value: previewQty,
								onChange: (e) => setPreviewQty(e.target.value)
							})]
						}), /* @__PURE__ */ jsxs("span", {
							className: "font-semibold text-zinc-900",
							children: ["Estimated: ", estimateCents !== null ? centsToUsdDisplay(estimateCents) : "—"]
						})]
					}),
					error && /* @__PURE__ */ jsx("p", {
						role: "alert",
						className: "text-xs text-red-700",
						children: error
					}),
					/* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "sm",
						onClick: handleAddMeter,
						children: "Add meter to setup"
					})
				]
			})
		] }), /* @__PURE__ */ jsxs("div", {
			className: "flex justify-between pr-24 pb-2",
			children: [/* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "secondary",
				onClick: onBack,
				children: STRINGS.wizard.back
			}), /* @__PURE__ */ jsx(Button, {
				type: "button",
				onClick: onNext,
				children: STRINGS.wizard.next
			})]
		})]
	});
}
// src/components/admin/AdminConsole/SetupWizard/steps/Step3PlanAndFees.tsx
function Step3PlanAndFees({ draft, activePegMicroCents, onChange, onBack, onJumpToStep, onNext }) {
	const uid = useId();
	const plans = usePlans();
	const [slugEdited, setSlugEdited] = useState(false);
	const planList = useMemo(() => plans.data?.items ?? [], [plans.data?.items]);
	const existingPlanSlugs = useMemo(() => new Set(planList.map((item) => item.slug)), [planList]);
	const p = draft.plan;
	function patchPlan(patch) {
		onChange({ plan: {
			...p,
			...patch
		} });
	}
	const selectedSourcePlan = planList.find((item) => item.id === p.sourcePlanId) ?? planList[0];
	const allowedModelsPreview = draft.saveAllowedModels ? buildAllowedModelsValue(draft) : "";
	const resolvedPlanSlug = p.mode === "create" || p.mode === "clone" ? p.slug.trim() || slugify(p.name) : "";
	const planSlugCollision = Boolean(resolvedPlanSlug && existingPlanSlugs.has(resolvedPlanSlug));
	const planValidationError = (() => {
		if (p.mode === "reuse" || p.mode === "skip") return null;
		if (planSlugCollision) return `Plan slug "${resolvedPlanSlug}" already exists. Choose a different slug or switch to "Reuse existing plan".`;
		if (p.includeCreditDefaults && activePegMicroCents) {
			const checks = [
				[
					STRINGS.credits.allotment,
					p.allotmentUsd,
					true
				],
				...p.billingMode === BillingModeENUM.POSTPAID ? [[
					STRINGS.credits.overageCap,
					p.overageCapUsd,
					false
				]] : [],
				[
					STRINGS.credits.dailyWarning,
					p.dailyWarningUsd,
					false
				],
				[
					STRINGS.credits.dailyCutoff,
					p.dailyCutoffUsd,
					false
				],
				[
					STRINGS.credits.weeklyWarning,
					p.weeklyWarningUsd,
					false
				],
				[
					STRINGS.credits.weeklyCutoff,
					p.weeklyCutoffUsd,
					false
				]
			];
			for (const [label, raw, required] of checks) {
				if (!raw.trim()) {
					if (required) return `${label}: ${STRINGS.money.required}`;
					continue;
				}
				const parsed = parseUsdToCents(raw);
				if ("error" in parsed) return `${label}: ${usdParseErrorMessage(parsed.error)}`;
			}
		}
		for (const f of p.fees) {
			if (!f.sku.trim() || !f.name.trim()) continue;
			const parsed = parseUsdToCents(f.amountUsd.trim() === "" ? "0" : f.amountUsd);
			if ("error" in parsed) return `Fee "${f.name}": ${usdParseErrorMessage(parsed.error)}`;
		}
		return null;
	})();
	const canProceed = p.mode === "skip" ? true : p.mode === "reuse" ? Boolean(p.sourcePlanId || selectedSourcePlan?.id) : Boolean(p.name.trim() && (p.slug.trim() || slugify(p.name)) && !planValidationError);
	function handleNextClick() {
		if (p.mode === "reuse" && !p.sourcePlanId && selectedSourcePlan) patchPlan({
			sourcePlanId: selectedSourcePlan.id,
			slug: selectedSourcePlan.slug,
			name: selectedSourcePlan.name
		});
		onNext();
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.wizard.stepPlanFees }),
				/* @__PURE__ */ jsxs("div", {
					className: "mb-4 flex flex-wrap gap-4 text-sm",
					children: [
						/* @__PURE__ */ jsxs("label", {
							className: "inline-flex items-center gap-2",
							children: [/* @__PURE__ */ jsx("input", {
								type: "radio",
								name: `${uid}-plan-mode`,
								checked: p.mode === "create",
								onChange: () => {
									if (p.mode === "reuse" || existingPlanSlugs.has(p.slug)) {
										setSlugEdited(false);
										patchPlan({
											mode: "create",
											sourcePlanId: void 0,
											name: "",
											slug: "",
											description: ""
										});
									} else patchPlan({
										mode: "create",
										sourcePlanId: void 0
									});
								}
							}), "Create new plan"]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "inline-flex items-center gap-2",
							children: [/* @__PURE__ */ jsx("input", {
								type: "radio",
								name: `${uid}-plan-mode`,
								checked: p.mode === "reuse",
								onChange: () => {
									const first = selectedSourcePlan;
									patchPlan({
										mode: "reuse",
										sourcePlanId: first?.id,
										slug: first?.slug ?? "",
										name: first?.name ?? ""
									});
								}
							}), "Reuse existing plan as-is"]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "inline-flex items-center gap-2",
							children: [/* @__PURE__ */ jsx("input", {
								type: "radio",
								name: `${uid}-plan-mode`,
								checked: p.mode === "clone",
								onChange: () => {
									if (selectedSourcePlan) {
										setSlugEdited(true);
										onChange({ plan: planToCloneDraft(selectedSourcePlan, activePegMicroCents, existingPlanSlugs) });
									} else patchPlan({ mode: "clone" });
								}
							}), STRINGS.wizard.modeClonePlan]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "inline-flex items-center gap-2",
							children: [/* @__PURE__ */ jsx("input", {
								type: "radio",
								name: `${uid}-plan-mode`,
								checked: p.mode === "skip",
								onChange: () => onChange({
									plan: {
										...p,
										mode: "skip",
										sourcePlanId: void 0
									},
									saveAllowedModels: false
								})
							}), STRINGS.wizard.modeSkipPlan]
						})
					]
				}),
				p.mode === "skip" && /* @__PURE__ */ jsx("p", {
					className: "rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-600",
					children: STRINGS.wizard.skipPlanNotice
				}),
				(p.mode === "reuse" || p.mode === "clone") && /* @__PURE__ */ jsx("div", {
					className: "mb-4",
					children: /* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: ["Existing plan", /* @__PURE__ */ jsxs("select", {
							className: "mt-1 box-border block h-9 w-full max-w-md rounded-md border border-zinc-300 px-2 text-sm",
							value: p.sourcePlanId ?? selectedSourcePlan?.id ?? "",
							onChange: (e) => {
								const chosen = planList.find((x) => x.id === e.target.value);
								if (!chosen) return;
								if (p.mode === "reuse") patchPlan({
									sourcePlanId: chosen.id,
									slug: chosen.slug,
									name: chosen.name
								});
								else {
									setSlugEdited(true);
									onChange({ plan: planToCloneDraft(chosen, activePegMicroCents, existingPlanSlugs) });
								}
							},
							children: [planList.length === 0 && /* @__PURE__ */ jsx("option", {
								value: "",
								children: "No plans yet"
							}), planList.map((item) => /* @__PURE__ */ jsxs("option", {
								value: item.id,
								children: [
									item.name,
									" (",
									item.slug,
									")"
								]
							}, item.id))]
						})]
					})
				}),
				p.mode === "reuse" && selectedSourcePlan && /* @__PURE__ */ jsxs("div", {
					className: "space-y-3 rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm",
					children: [
						/* @__PURE__ */ jsxs("p", {
							className: "font-medium",
							children: [
								selectedSourcePlan.name,
								" ",
								/* @__PURE__ */ jsxs("span", {
									className: "font-mono text-xs text-zinc-500",
									children: [
										"(",
										selectedSourcePlan.slug,
										")"
									]
								})
							]
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "text-xs text-zinc-600",
							children: [
								selectedSourcePlan.feeDefaults.length,
								" fee default(s) · ",
								selectedSourcePlan.meterCapDefaults.length,
								" cap default(s) · ",
								Object.keys(selectedSourcePlan.entitlements).length,
								" entitlement(s)"
							]
						}),
						draft.saveAllowedModels && /* @__PURE__ */ jsxs("div", {
							className: "space-y-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900",
							children: [/* @__PURE__ */ jsx("p", { children: STRINGS.wizard.allowedModelsReuseNotice }), /* @__PURE__ */ jsx("div", {
								className: "flex flex-wrap items-center gap-3",
								children: /* @__PURE__ */ jsx(Button, {
									type: "button",
									size: "sm",
									variant: "secondary",
									onClick: () => {
										setSlugEdited(true);
										onChange({ plan: planToCloneDraft(selectedSourcePlan, activePegMicroCents, existingPlanSlugs) });
									},
									children: STRINGS.wizard.cloneToCustomize
								})
							})]
						})
					]
				}),
				p.mode !== "reuse" && p.mode !== "skip" && /* @__PURE__ */ jsxs("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "grid grid-cols-1 gap-3 sm:grid-cols-3",
								children: [
									/* @__PURE__ */ jsxs("label", {
										className: "block text-xs",
										children: [STRINGS.plans.name, /* @__PURE__ */ jsx("input", {
											required: true,
											className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
											value: p.name,
											onChange: (e) => {
												const name = e.target.value;
												patchPlan({
													name,
													...!slugEdited || existingPlanSlugs.has(p.slug) ? { slug: slugify(name) } : {}
												});
											}
										})]
									}),
									/* @__PURE__ */ jsxs("label", {
										className: "block text-xs",
										children: [STRINGS.plans.slug, /* @__PURE__ */ jsx("input", {
											required: true,
											className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
											value: p.slug,
											onChange: (e) => {
												setSlugEdited(true);
												patchPlan({ slug: e.target.value });
											}
										})]
									}),
									/* @__PURE__ */ jsxs("label", {
										className: "block text-xs",
										children: [STRINGS.plans.description, /* @__PURE__ */ jsx("input", {
											className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
											value: p.description,
											onChange: (e) => patchPlan({ description: e.target.value })
										})]
									})
								]
							}), planSlugCollision && /* @__PURE__ */ jsxs("div", {
								role: "alert",
								className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900",
								children: [/* @__PURE__ */ jsxs("span", { children: [
									"Plan slug ",
									/* @__PURE__ */ jsxs("strong", {
										className: "font-mono",
										children: [
											"“",
											resolvedPlanSlug,
											"”"
										]
									}),
									" already exists. Choose a different slug or switch to “Reuse existing plan”."
								] }), /* @__PURE__ */ jsxs(Button, {
									type: "button",
									size: "sm",
									variant: "secondary",
									onClick: () => {
										const unique = makeUniquePlanSlug(resolvedPlanSlug, existingPlanSlugs);
										setSlugEdited(true);
										patchPlan({ slug: unique });
									},
									children: [
										"Use “",
										makeUniquePlanSlug(resolvedPlanSlug, existingPlanSlugs),
										"”"
									]
								})]
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-3 rounded-md border border-zinc-200 p-3",
							children: [
								/* @__PURE__ */ jsxs("label", {
									className: "flex items-center gap-2 text-sm font-medium",
									children: [/* @__PURE__ */ jsx("input", {
										type: "checkbox",
										checked: p.includeCreditDefaults,
										onChange: (e) => patchPlan({ includeCreditDefaults: e.target.checked })
									}), "Include monthly credit budget"]
								}),
								p.includeCreditDefaults && !activePegMicroCents && /* @__PURE__ */ jsxs("div", {
									className: "flex flex-wrap items-center justify-between gap-2 rounded-md bg-amber-50 p-2 text-xs text-amber-800",
									children: [/* @__PURE__ */ jsx("span", { children: STRINGS.wizard.noPegCreditBudgetPrompt }), /* @__PURE__ */ jsx(Button, {
										type: "button",
										size: "sm",
										variant: "secondary",
										onClick: () => onJumpToStep(1),
										children: STRINGS.wizard.goToStep1
									})]
								}),
								p.includeCreditDefaults && activePegMicroCents && /* @__PURE__ */ jsxs("div", {
									className: "grid grid-cols-2 gap-3 sm:grid-cols-3",
									children: [
										/* @__PURE__ */ jsxs("label", {
											className: "block text-xs",
											children: [STRINGS.credits.billingMode, /* @__PURE__ */ jsxs("select", {
												className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
												value: p.billingMode,
												onChange: (e) => patchPlan({ billingMode: e.target.value }),
												children: [/* @__PURE__ */ jsx("option", {
													value: BillingModeENUM.PREPAID,
													children: "PREPAID"
												}), /* @__PURE__ */ jsx("option", {
													value: BillingModeENUM.POSTPAID,
													children: "POSTPAID"
												})]
											})]
										}),
										/* @__PURE__ */ jsxs("label", {
											className: "block text-xs",
											children: [STRINGS.credits.billingPeriod, /* @__PURE__ */ jsxs("select", {
												className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
												value: p.billingPeriod,
												onChange: (e) => patchPlan({ billingPeriod: e.target.value }),
												children: [
													/* @__PURE__ */ jsx("option", {
														value: CreditBillingPeriodENUM.MONTHLY,
														children: "MONTHLY"
													}),
													/* @__PURE__ */ jsx("option", {
														value: CreditBillingPeriodENUM.QUARTERLY,
														children: "QUARTERLY"
													}),
													/* @__PURE__ */ jsx("option", {
														value: CreditBillingPeriodENUM.ANNUALLY,
														children: "ANNUALLY"
													})
												]
											})]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "block text-xs",
											children: [
												/* @__PURE__ */ jsx("label", {
													htmlFor: `${uid}-allot`,
													className: "block",
													children: STRINGS.credits.allotment
												}),
												/* @__PURE__ */ jsx(UsdInput, {
													id: `${uid}-allot`,
													className: "mt-1",
													value: p.allotmentUsd,
													onChange: (v) => patchPlan({ allotmentUsd: v })
												}),
												usdToCreditsString(p.allotmentUsd || "0", activePegMicroCents) !== null && /* @__PURE__ */ jsxs("span", {
													className: "mt-0.5 block text-zinc-500",
													children: [
														"= ",
														BigInt(usdToCreditsString(p.allotmentUsd || "0", activePegMicroCents)).toLocaleString("en-US"),
														" credits"
													]
												})
											]
										}),
										p.billingMode === BillingModeENUM.POSTPAID && /* @__PURE__ */ jsxs("div", {
											className: "block text-xs",
											children: [/* @__PURE__ */ jsx("label", {
												htmlFor: `${uid}-overage`,
												className: "block",
												children: STRINGS.credits.overageCap
											}), /* @__PURE__ */ jsx(UsdInput, {
												id: `${uid}-overage`,
												className: "mt-1",
												placeholder: "Unlimited",
												value: p.overageCapUsd,
												onChange: (v) => patchPlan({ overageCapUsd: v })
											})]
										}),
										/* @__PURE__ */ jsxs("label", {
											className: "block text-xs",
											children: [STRINGS.credits.rolloverPercent, /* @__PURE__ */ jsx("input", {
												type: "number",
												min: 0,
												max: 100,
												className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
												value: p.rolloverPercent,
												onChange: (e) => patchPlan({ rolloverPercent: e.target.value })
											})]
										}),
										/* @__PURE__ */ jsxs("label", {
											className: "block text-xs",
											children: [STRINGS.credits.thresholdPercents, /* @__PURE__ */ jsx("input", {
												className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
												value: p.thresholdPercentsRaw,
												onChange: (e) => patchPlan({ thresholdPercentsRaw: e.target.value })
											})]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "block text-xs",
											children: [/* @__PURE__ */ jsx("label", {
												htmlFor: `${uid}-dw`,
												className: "block",
												children: STRINGS.credits.dailyWarning
											}), /* @__PURE__ */ jsx(UsdInput, {
												id: `${uid}-dw`,
												className: "mt-1",
												placeholder: "None",
												value: p.dailyWarningUsd,
												onChange: (v) => patchPlan({ dailyWarningUsd: v })
											})]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "block text-xs",
											children: [/* @__PURE__ */ jsx("label", {
												htmlFor: `${uid}-dc`,
												className: "block",
												children: STRINGS.credits.dailyCutoff
											}), /* @__PURE__ */ jsx(UsdInput, {
												id: `${uid}-dc`,
												className: "mt-1",
												placeholder: "None",
												value: p.dailyCutoffUsd,
												onChange: (v) => patchPlan({ dailyCutoffUsd: v })
											})]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "block text-xs",
											children: [/* @__PURE__ */ jsx("label", {
												htmlFor: `${uid}-ww`,
												className: "block",
												children: STRINGS.credits.weeklyWarning
											}), /* @__PURE__ */ jsx(UsdInput, {
												id: `${uid}-ww`,
												className: "mt-1",
												placeholder: "None",
												value: p.weeklyWarningUsd,
												onChange: (v) => patchPlan({ weeklyWarningUsd: v })
											})]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "block text-xs",
											children: [/* @__PURE__ */ jsx("label", {
												htmlFor: `${uid}-wc`,
												className: "block",
												children: STRINGS.credits.weeklyCutoff
											}), /* @__PURE__ */ jsx(UsdInput, {
												id: `${uid}-wc`,
												className: "mt-1",
												placeholder: "None",
												value: p.weeklyCutoffUsd,
												onChange: (v) => patchPlan({ weeklyCutoffUsd: v })
											})]
										})
									]
								})
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2 rounded-md border border-zinc-200 p-3",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ jsx("span", {
									className: "text-sm font-medium",
									children: STRINGS.plans.feeDefaultsTitle
								}), /* @__PURE__ */ jsx(Button, {
									type: "button",
									size: "sm",
									variant: "secondary",
									onClick: () => patchPlan({ fees: [...p.fees, {
										kind: ChargeKindENUM.BASE_FEE,
										cadence: ChargeCadenceENUM.MONTHLY,
										sku: "",
										name: "",
										amountUsd: ""
									}] }),
									children: STRINGS.plans.addFeeDefault
								})]
							}), p.fees.map((f, idx) => /* @__PURE__ */ jsxs("div", {
								className: "grid grid-cols-2 items-end gap-2 sm:grid-cols-6",
								children: [
									/* @__PURE__ */ jsxs("select", {
										"aria-label": `Wizard fee kind ${idx + 1}`,
										className: "box-border h-9 rounded-md border border-zinc-300 px-2 text-xs",
										value: f.kind,
										onChange: (e) => patchPlan({ fees: p.fees.map((row, i) => i === idx ? {
											...row,
											kind: e.target.value
										} : row) }),
										children: [/* @__PURE__ */ jsx("option", {
											value: ChargeKindENUM.BASE_FEE,
											children: "BASE_FEE"
										}), /* @__PURE__ */ jsx("option", {
											value: ChargeKindENUM.FLAT_FEE,
											children: "FLAT_FEE"
										})]
									}),
									/* @__PURE__ */ jsx("select", {
										"aria-label": `Wizard fee cadence ${idx + 1}`,
										className: "box-border h-9 rounded-md border border-zinc-300 px-2 text-xs",
										value: f.cadence,
										onChange: (e) => patchPlan({ fees: p.fees.map((row, i) => i === idx ? {
											...row,
											cadence: e.target.value
										} : row) }),
										children: Object.values(ChargeCadenceENUM).map((c) => /* @__PURE__ */ jsx("option", {
											value: c,
											children: c
										}, c))
									}),
									/* @__PURE__ */ jsx("input", {
										"aria-label": `Wizard fee SKU ${idx + 1}`,
										placeholder: "SKU",
										className: "box-border h-9 rounded-md border border-zinc-300 px-2 text-xs",
										value: f.sku,
										onChange: (e) => patchPlan({ fees: p.fees.map((row, i) => i === idx ? {
											...row,
											sku: e.target.value
										} : row) })
									}),
									/* @__PURE__ */ jsx("input", {
										"aria-label": `Wizard fee name ${idx + 1}`,
										placeholder: "Name",
										className: "box-border h-9 rounded-md border border-zinc-300 px-2 text-xs",
										value: f.name,
										onChange: (e) => patchPlan({ fees: p.fees.map((row, i) => i === idx ? {
											...row,
											name: e.target.value
										} : row) })
									}),
									/* @__PURE__ */ jsx(UsdInput, {
										ariaLabel: `Wizard fee amount ${idx + 1}`,
										value: f.amountUsd,
										onChange: (v) => patchPlan({ fees: p.fees.map((row, i) => i === idx ? {
											...row,
											amountUsd: v
										} : row) })
									}),
									/* @__PURE__ */ jsx(Button, {
										type: "button",
										size: "sm",
										variant: "ghost",
										onClick: () => patchPlan({ fees: p.fees.filter((_, i) => i !== idx) }),
										children: STRINGS.targets.remove
									})
								]
							}, idx))]
						}),
						/* @__PURE__ */ jsx(FeatureEntitlementsEditor, {
							idPrefix: "wizard-plan",
							value: p.entitlements,
							onChange: (next) => patchPlan({ entitlements: next }),
							allowedModelsPreview
						})
					]
				})
			] }),
			planValidationError && /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-700",
				children: planValidationError
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex justify-between pr-24 pb-2",
				children: [/* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "secondary",
					onClick: onBack,
					children: STRINGS.wizard.back
				}), /* @__PURE__ */ jsx(Button, {
					type: "button",
					disabled: !canProceed || p.mode !== "reuse" && p.mode !== "skip" && p.includeCreditDefaults && !activePegMicroCents,
					onClick: handleNextClick,
					children: STRINGS.wizard.next
				})]
			})
		]
	});
}
// src/components/admin/AdminConsole/SetupWizard/steps/Step4Caps.tsx
function Step4Caps({ draft, onChange, onBack, onNext }) {
	const meters = useMeters();
	const plans = usePlans();
	const availableMeterSlugs = useMemo(() => {
		const slugs = /* @__PURE__ */ new Set([
			...draft.selectedMeterSlugs,
			...draft.newMeters.map((m) => m.slug.trim()).filter(Boolean),
			...(meters.data?.items ?? []).map((m) => m.slug)
		]);
		return Array.from(slugs);
	}, [
		draft.selectedMeterSlugs,
		draft.newMeters,
		meters.data?.items
	]);
	useEffect(() => {
		if (draft.plan.mode === "reuse" || draft.plan.mode === "skip") return;
		if (draft.capsInitialized) return;
		const step2Slugs = Array.from(/* @__PURE__ */ new Set([...draft.selectedMeterSlugs, ...draft.newMeters.map((m) => m.slug.trim()).filter(Boolean)]));
		if (draft.caps.length === 0 && step2Slugs.length > 0) onChange({
			caps: step2Slugs.map((slug) => makeDefaultCap(slug)),
			capsInitialized: true
		});
		else onChange({ capsInitialized: true });
	}, []);
	const reusedPlan = draft.plan.mode === "reuse" ? (plans.data?.items ?? []).find((p) => p.id === draft.plan.sourcePlanId) : void 0;
	function updateCap(idx, patch) {
		onChange({ caps: draft.caps.map((c, i) => i === idx ? {
			...c,
			...patch
		} : c) });
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs("div", {
			className: "mb-3 flex flex-wrap items-center justify-between gap-2",
			children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.meters.meterCapsTitle }), draft.plan.mode !== "reuse" && draft.plan.mode !== "skip" && /* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "sm",
				variant: "secondary",
				onClick: () => onChange({ caps: [...draft.caps, makeDefaultCap(availableMeterSlugs[0] ?? "")] }),
				children: STRINGS.meters.addCap
			})]
		}), draft.plan.mode === "skip" ? /* @__PURE__ */ jsx("p", {
			className: "rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-600",
			children: "Meter caps attach to a plan. Skipping plan creation — continue to Step 5 to review and apply your catalog & pricing changes."
		}) : draft.plan.mode === "reuse" ? /* @__PURE__ */ jsxs("div", {
			className: "space-y-2 text-sm",
			children: [/* @__PURE__ */ jsxs("p", {
				className: "text-xs text-zinc-600",
				children: [
					"Reusing existing plan ",
					/* @__PURE__ */ jsx("strong", { children: reusedPlan?.name ?? draft.plan.name }),
					" as-is. Its caps below will remain unchanged."
				]
			}), (reusedPlan?.meterCapDefaults ?? []).length === 0 ? /* @__PURE__ */ jsx("p", {
				className: "text-zinc-500",
				children: "No meter caps configured on this plan."
			}) : /* @__PURE__ */ jsx("ul", {
				className: "divide-y divide-zinc-200",
				children: (reusedPlan?.meterCapDefaults ?? []).map((c, idx) => /* @__PURE__ */ jsxs("li", {
					className: "py-1.5 text-xs",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "font-mono",
							children: c.meterSlug
						}),
						" · ",
						c.window,
						" · soft ",
						c.softCap ?? "—",
						" / hard ",
						c.hardCap ?? "—",
						c.enforceHardCap ? " · 429" : ""
					]
				}, idx))
			})]
		}) : draft.caps.length === 0 ? /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: "No meter caps added. Add a cap above or continue to Step 5."
		}) : /* @__PURE__ */ jsx("div", {
			className: "space-y-3",
			children: draft.caps.map((cap, idx) => /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-2 items-end gap-2 rounded-md border border-zinc-200 p-3 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.meters.meterSlug, availableMeterSlugs.length > 0 ? /* @__PURE__ */ jsxs("select", {
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs",
							value: cap.meterSlug,
							onChange: (e) => updateCap(idx, { meterSlug: e.target.value }),
							children: [/* @__PURE__ */ jsx("option", {
								value: "",
								children: "Select meter…"
							}), availableMeterSlugs.map((slug) => /* @__PURE__ */ jsx("option", {
								value: slug,
								children: slug
							}, slug))]
						}) : /* @__PURE__ */ jsx("input", {
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs",
							value: cap.meterSlug,
							onChange: (e) => updateCap(idx, { meterSlug: e.target.value })
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.meters.window, /* @__PURE__ */ jsx("select", {
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs",
							value: cap.window,
							onChange: (e) => updateCap(idx, { window: e.target.value }),
							children: Object.values(MeterCapWindowENUM).map((w) => /* @__PURE__ */ jsx("option", {
								value: w,
								children: w
							}, w))
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.meters.softCap, /* @__PURE__ */ jsx("input", {
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs",
							value: cap.softCap,
							onChange: (e) => updateCap(idx, { softCap: e.target.value })
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.meters.hardCap, /* @__PURE__ */ jsx("input", {
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs",
							value: cap.hardCap,
							onChange: (e) => updateCap(idx, { hardCap: e.target.value })
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.meters.dimensionKey, /* @__PURE__ */ jsx("input", {
							placeholder: "e.g. region",
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs",
							value: cap.dimensionKey,
							onChange: (e) => updateCap(idx, { dimensionKey: e.target.value })
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.meters.dimensionValue, /* @__PURE__ */ jsx("input", {
							placeholder: "e.g. eu-west",
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs",
							value: cap.dimensionValue,
							onChange: (e) => updateCap(idx, { dimensionValue: e.target.value })
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.meters.thresholdPercents, /* @__PURE__ */ jsx("input", {
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs",
							value: cap.thresholdPercentsRaw,
							onChange: (e) => updateCap(idx, { thresholdPercentsRaw: e.target.value })
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ jsxs("label", {
							className: "inline-flex items-center gap-1.5 text-xs",
							children: [/* @__PURE__ */ jsx("input", {
								type: "checkbox",
								checked: cap.enforceHardCap,
								onChange: (e) => updateCap(idx, { enforceHardCap: e.target.checked })
							}), "429"]
						}), /* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "sm",
							variant: "ghost",
							onClick: () => onChange({ caps: draft.caps.filter((_, i) => i !== idx) }),
							children: STRINGS.targets.remove
						})]
					})
				]
			}, idx))
		})] }), /* @__PURE__ */ jsxs("div", {
			className: "flex justify-between pr-24 pb-2",
			children: [/* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "secondary",
				onClick: onBack,
				children: STRINGS.wizard.back
			}), /* @__PURE__ */ jsx(Button, {
				type: "button",
				onClick: onNext,
				children: STRINGS.wizard.next
			})]
		})]
	});
}
// src/components/admin/AdminConsole/SetupWizard/steps/Step5ReviewAndAssign.tsx
function Badge({ label, tone }) {
	return /* @__PURE__ */ jsx("span", {
		className: `rounded-full px-2 py-0.5 text-xs font-medium ${tone === "emerald" ? "bg-emerald-100 text-emerald-800" : tone === "blue" ? "bg-blue-100 text-blue-800" : tone === "amber" ? "bg-amber-100 text-amber-800" : "bg-zinc-200 text-zinc-700"}`,
		children: label
	});
}
function Step5ReviewAndAssign({ draft, execution, isApplying, noOpCompleted, onBack, onJumpToStep, onApply, onReset, basePath }) {
	const execItems = Object.values(execution.items);
	const failedItem = execItems.find((i) => i.status === "failed");
	const isComplete = execItems.some((i) => i.status === "done") && !failedItem && !isApplying && execItems.every((i) => i.status === "done");
	const allowedMode = effectivePlanAllowedModelsMode(draft);
	const allowedModelsPreview = draft.saveAllowedModels ? buildAllowedModelsValue(draft) : "";
	if (isComplete) return /* @__PURE__ */ jsx("div", {
		className: "space-y-4",
		children: /* @__PURE__ */ jsxs(Card, { children: [
			/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.wizard.completeTitle }),
			/* @__PURE__ */ jsx("p", {
				className: "mb-3 text-sm text-zinc-600",
				children: STRINGS.wizard.completeSubtitle
			}),
			/* @__PURE__ */ jsx("ul", {
				className: "divide-y divide-zinc-200 text-sm",
				children: execItems.map((item) => /* @__PURE__ */ jsxs("li", {
					className: "flex items-center justify-between py-1.5",
					children: [/* @__PURE__ */ jsx("span", { children: item.label }), /* @__PURE__ */ jsx(Badge, {
						label: "Done",
						tone: "emerald"
					})]
				}, item.key))
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-4 text-xs text-zinc-600",
				children: "Assign this plan to clients and configure per-client budgets under Organizations."
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [basePath && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(NavLink, {
					to: `${basePath}/plans`,
					className: "inline-flex h-9 items-center rounded-md border border-zinc-300 px-3 text-sm font-medium text-zinc-800 no-underline hover:bg-zinc-50",
					children: "Open Plans"
				}), /* @__PURE__ */ jsx(NavLink, {
					to: `${basePath}/orgs`,
					className: "inline-flex h-9 items-center rounded-md border border-zinc-300 px-3 text-sm font-medium text-zinc-800 no-underline hover:bg-zinc-50",
					children: "Open Organizations"
				})] }), /* @__PURE__ */ jsx(Button, {
					type: "button",
					onClick: onReset,
					children: STRINGS.wizard.startAnother
				})]
			})
		] })
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardTitle, { children: "Review Summary" }), /* @__PURE__ */ jsxs("div", {
				className: "space-y-3 text-sm",
				children: [
					draft.pegMode === "set" && draft.pendingPegUsd.trim() && /* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between border-b border-zinc-100 pb-2",
						children: [/* @__PURE__ */ jsxs("span", { children: ["Credit value: ", /* @__PURE__ */ jsxs("strong", { children: [
							"$",
							draft.pendingPegUsd,
							" / credit"
						] })] }), /* @__PURE__ */ jsx(Badge, {
							label: STRINGS.wizard.badgeWillCreate,
							tone: "blue"
						})]
					}),
					(draft.newProviders ?? []).map((np) => /* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between border-b border-zinc-100 pb-2",
						children: [/* @__PURE__ */ jsxs("span", { children: [
							"Provider: ",
							/* @__PURE__ */ jsx("strong", { children: np.displayName }),
							" (",
							np.slug,
							")"
						] }), /* @__PURE__ */ jsx(Badge, {
							label: STRINGS.wizard.badgeWillCreate,
							tone: "blue"
						})]
					}, np.slug)),
					draft.selectedModels.map((m) => /* @__PURE__ */ jsxs("div", {
						className: "space-y-1 border-b border-zinc-100 pb-2",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ jsxs("span", { children: [
								"Model: ",
								/* @__PURE__ */ jsx("strong", { children: m.displayName }),
								" (",
								m.llmSlug,
								"/",
								m.modelSlug,
								")",
								m.providerCostDraft && /* @__PURE__ */ jsx("span", {
									className: "ml-1 text-xs text-zinc-500",
									children: "· updating vendor cost"
								})
							] }), /* @__PURE__ */ jsx(Badge, {
								label: m.mode === "reuse" ? m.providerCostDraft ? "Will update cost" : (m.extraRateCards?.length ?? 0) > 0 ? "Will add profile" : STRINGS.wizard.badgeReusing : m.mode === "reprice" ? STRINGS.wizard.badgeWillReprice : STRINGS.wizard.badgeWillPublish,
								tone: m.mode === "reuse" ? m.providerCostDraft || (m.extraRateCards?.length ?? 0) > 0 ? "blue" : "gray" : m.mode === "reprice" ? "amber" : "blue"
							})]
						}), (m.extraRateCards ?? []).map((extra) => /* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between pl-4 text-xs text-zinc-700",
							children: [/* @__PURE__ */ jsxs("span", { children: [
								"Pricing profile: ",
								/* @__PURE__ */ jsx("span", {
									className: "font-mono font-medium",
									children: extra.slug
								}),
								" (",
								m.llmSlug,
								"/",
								m.modelSlug,
								")"
							] }), /* @__PURE__ */ jsx(Badge, {
								label: STRINGS.wizard.badgeWillPublish,
								tone: "blue"
							})]
						}, extra.tempId))]
					}, m.modelId)),
					draft.newModels.map((m) => /* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between border-b border-zinc-100 pb-2",
						children: [/* @__PURE__ */ jsxs("span", { children: [
							"Model: ",
							/* @__PURE__ */ jsx("strong", { children: m.modelDisplayName }),
							" (",
							m.llmSlug,
							"/",
							m.modelSlug,
							")"
						] }), /* @__PURE__ */ jsx(Badge, {
							label: STRINGS.wizard.badgeWillPublish,
							tone: "blue"
						})]
					}, m.tempId)),
					draft.selectedMeterSlugs.map((slug) => /* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between border-b border-zinc-100 pb-2",
						children: [/* @__PURE__ */ jsxs("span", { children: ["Meter: ", /* @__PURE__ */ jsx("span", {
							className: "font-mono",
							children: slug
						})] }), /* @__PURE__ */ jsx(Badge, {
							label: STRINGS.wizard.badgeReusing,
							tone: "gray"
						})]
					}, slug)),
					draft.newMeters.map((m) => /* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between border-b border-zinc-100 pb-2",
						children: [/* @__PURE__ */ jsxs("span", { children: [
							"Meter: ",
							/* @__PURE__ */ jsx("strong", { children: m.displayName }),
							" (",
							m.slug,
							" · ",
							m.pricingModel,
							")"
						] }), /* @__PURE__ */ jsx(Badge, {
							label: STRINGS.wizard.badgeWillPublish,
							tone: "blue"
						})]
					}, m.tempId)),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between border-b border-zinc-100 pb-2",
						children: [/* @__PURE__ */ jsx("span", { children: draft.plan.mode === "skip" ? /* @__PURE__ */ jsxs(Fragment$1, { children: [
							"Plan: ",
							/* @__PURE__ */ jsx("strong", { children: "None" }),
							" (catalog & pricing only)"
						] }) : /* @__PURE__ */ jsxs(Fragment$1, { children: [
							"Plan: ",
							/* @__PURE__ */ jsx("strong", { children: draft.plan.name || draft.plan.slug }),
							draft.plan.mode !== "reuse" && draft.plan.includeCreditDefaults ? ` · $${draft.plan.allotmentUsd} ${draft.plan.billingMode.toLowerCase()}` : ""
						] }) }), /* @__PURE__ */ jsx(Badge, {
							label: draft.plan.mode === "skip" ? STRINGS.wizard.badgeSkipped : draft.plan.mode === "reuse" ? STRINGS.wizard.badgeReusing : STRINGS.wizard.badgeWillCreate,
							tone: draft.plan.mode === "reuse" || draft.plan.mode === "skip" ? "gray" : "blue"
						})]
					}),
					draft.plan.mode !== "reuse" && draft.plan.mode !== "skip" && draft.caps.length > 0 && /* @__PURE__ */ jsxs("p", {
						className: "text-xs text-zinc-600",
						children: [draft.caps.length, " meter cap default(s) included on this plan."]
					}),
					draft.plan.mode !== "reuse" && draft.plan.mode !== "skip" && draft.caps.length === 0 && /* @__PURE__ */ jsx("p", {
						className: "text-xs text-zinc-500",
						children: "No meter caps attached."
					}),
					draft.plan.mode !== "reuse" && draft.plan.mode !== "skip" && draft.plan.fees.length > 0 && /* @__PURE__ */ jsxs("p", {
						className: "text-xs text-zinc-600",
						children: ["Fees: ", draft.plan.fees.map((f) => `${f.name || f.sku} ($${f.amountUsd || "0.00"} ${f.cadence.toLowerCase()})`).join(", ")]
					}),
					draft.plan.mode !== "reuse" && draft.plan.mode !== "skip" && draft.plan.entitlements.length > 0 && /* @__PURE__ */ jsxs("p", {
						className: "text-xs text-zinc-600",
						children: [
							"Entitlements:",
							" ",
							draft.plan.entitlements.map((e) => `${e.key}=${e.kind === "multi_select" ? formatEntitlementValue(e.selectedValues ?? []) : e.value}`).join(", ")
						]
					}),
					allowedModelsPreview && /* @__PURE__ */ jsxs("p", {
						className: "font-mono text-xs text-zinc-600",
						children: ["allowedModels: ", allowedModelsPreview]
					}),
					allowedMode === "needs_choice" && /* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900",
						children: [/* @__PURE__ */ jsx("span", { children: STRINGS.wizard.allowedModelsReuseNotice }), /* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "sm",
							variant: "secondary",
							onClick: () => onJumpToStep(3),
							children: "Go to Step 3"
						})]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-xs text-zinc-500",
						children: "Client onboarding, plan assignment, per-client budgets, promo grants, and API keys are managed in Organizations."
					})
				]
			})] }),
			execItems.length > 0 && /* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsx(CardTitle, { children: "Execution Progress" }),
				/* @__PURE__ */ jsx("ul", {
					className: "divide-y divide-zinc-200 text-sm",
					children: execItems.map((item) => /* @__PURE__ */ jsxs("li", {
						className: "flex items-center justify-between py-1.5",
						children: [/* @__PURE__ */ jsx("span", { children: item.label }), /* @__PURE__ */ jsx(Badge, {
							label: item.status,
							tone: item.status === "done" ? "emerald" : item.status === "failed" ? "amber" : "blue"
						})]
					}, item.key))
				}),
				failedItem && /* @__PURE__ */ jsxs("p", {
					role: "alert",
					className: "mt-3 rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-700",
					children: [
						"Failed at ",
						/* @__PURE__ */ jsx("strong", { children: failedItem.label }),
						": ",
						failedItem.error
					]
				})
			] }),
			noOpCompleted && execItems.length === 0 && /* @__PURE__ */ jsx("p", {
				role: "status",
				className: "rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800",
				children: "Nothing to change — all selected items are already configured."
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex justify-between pr-24 pb-2",
				children: [/* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "secondary",
					disabled: isApplying,
					onClick: onBack,
					children: STRINGS.wizard.back
				}), /* @__PURE__ */ jsx(Button, {
					type: "button",
					disabled: isApplying,
					onClick: onApply,
					children: isApplying ? STRINGS.wizard.applying : failedItem ? STRINGS.wizard.retryRemaining : STRINGS.wizard.apply
				})]
			})
		]
	});
}
// src/components/admin/AdminConsole/SetupWizard/index.tsx
var DEFAULT_ACTOR_ID = "00000000-0000-4000-8000-000000000001";
function SetupWizard({ basePath, actorUserId: actorUserIdProp = DEFAULT_ACTOR_ID, className }) {
	const { config, http, routes } = useTokenSvc();
	const queryClient = useQueryClient();
	const peg = useCreditPeg();
	const initialPersisted = useMemo(() => loadWizardState(config.baseUrl), [config.baseUrl]);
	const [step, setStep] = useState(initialPersisted?.step ?? 1);
	const [draft, setDraft] = useState(() => initialPersisted?.draft ?? createEmptyDraft());
	const [execution, setExecution] = useState(() => initialPersisted?.execution ?? createEmptyExecutionState());
	const [isApplying, setIsApplying] = useState(false);
	const [noOpCompleted, setNoOpCompleted] = useState(false);
	const [savedSetups, setSavedSetups] = useState(() => loadSavedSetups(config.baseUrl));
	const [showSavedSetups, setShowSavedSetups] = useState(false);
	const [savedNotice, setSavedNotice] = useState(null);
	const activePegMicroCents = draft.pegMode === "set" ? usdToMicroCentsString(draft.pendingPegUsd) : peg.data?.creditValueMicroCents ?? null;
	function persist(nextStep, nextDraft, nextExec) {
		saveWizardState(config.baseUrl, {
			step: nextStep,
			draft: nextDraft,
			execution: nextExec
		});
	}
	function updateDraft(patch) {
		const next = {
			...draft,
			...patch
		};
		let nextExec = execution;
		if (patch.plan && execution.items.plan?.status === "failed") {
			const nextItems = { ...execution.items };
			delete nextItems.plan;
			nextExec = {
				...execution,
				items: nextItems
			};
			setExecution(nextExec);
		}
		setDraft(next);
		persist(step, next, nextExec);
	}
	function goToStep(nextStep) {
		setStep(nextStep);
		persist(nextStep, draft, execution);
	}
	function handleReset() {
		clearWizardState(config.baseUrl);
		setDraft(createEmptyDraft());
		setExecution(createEmptyExecutionState());
		setNoOpCompleted(false);
		setSavedNotice(null);
		setStep(1);
	}
	function handleSaveDraft() {
		const title = deriveSetupTitle(draft);
		const next = saveSetupSnapshot(config.baseUrl, {
			title,
			status: "draft",
			draft,
			appliedLabels: []
		});
		setSavedSetups(next);
		setShowSavedSetups(true);
		setSavedNotice(`Saved draft "${title}".`);
	}
	function handleLoadSavedSetup(setup) {
		const nextExec = createEmptyExecutionState();
		setDraft(setup.draft);
		setExecution(nextExec);
		setNoOpCompleted(false);
		setSavedNotice(null);
		setShowSavedSetups(false);
		setStep(1);
		persist(1, setup.draft, nextExec);
	}
	function handleDeleteSavedSetup(id) {
		setSavedSetups(deleteSavedSetup(config.baseUrl, id));
	}
	async function handleApply() {
		setIsApplying(true);
		const normalizedDraft = {
			...draft,
			clientAssignment: {
				...draft.clientAssignment,
				enabled: false
			}
		};
		const api = {
			setPeg: async (body) => (await http.post(routes.adminCreditPeg(), body)).data,
			createLlm: async (body) => (await http.post(routes.adminCatalogLlms(), body)).data,
			createModel: async (body) => (await http.post(routes.adminCatalogModels(), body)).data,
			setModelPrice: async (modelId, body) => (await http.post(routes.adminModelPrices(modelId), body)).data,
			createCreditRateCard: async (body) => (await http.post(routes.adminCreditRateCards(), body)).data,
			publishCreditRateCard: async (id, body) => (await http.post(routes.adminCreditRateCardPublish(id), body)).data,
			createMeter: async (body) => (await http.post(routes.adminMeters(), body)).data,
			createMeterRateCard: async (meterId, body) => (await http.post(routes.adminMeterRateCards(meterId), body)).data,
			publishMeterRateCard: async (id) => (await http.post(routes.adminMeterRateCardPublish(id))).data,
			createPlan: async (body) => (await http.post(routes.adminPlans(), body)).data,
			createOrg: async (body) => (await http.post(routes.adminOrgs(), body)).data,
			updateOrg: async (orgId, body) => (await http.patch(routes.adminOrg(orgId), body)).data,
			assignOrgPlan: async (orgId, body) => (await http.put(routes.adminOrgPlan(orgId), body)).data,
			createCreditGrant: async (orgId, body) => (await http.post(routes.adminOrgCreditGrants(orgId), body)).data,
			createOrgApiKey: async (orgId, body) => (await http.post(routes.adminOrgApiKeys(orgId), body)).data
		};
		try {
			const result = await applyWizardPlan({
				draft: normalizedDraft,
				execution,
				activePegMicroCents: peg.data?.creditValueMicroCents ?? null,
				actorUserId: actorUserIdProp,
				api,
				onProgress: (nextExec) => {
					setExecution(nextExec);
					persist(step, normalizedDraft, nextExec);
				}
			});
			setExecution(result.execution);
			persist(step, normalizedDraft, result.execution);
			const itemList = Object.values(result.execution.items);
			setNoOpCompleted(!result.failedItem && itemList.length === 0);
			if (!result.failedItem && itemList.length > 0) {
				const nextSaved = saveSetupSnapshot(config.baseUrl, {
					title: deriveSetupTitle(normalizedDraft),
					status: "applied",
					draft: normalizedDraft,
					appliedLabels: itemList.map((i) => i.label)
				});
				setSavedSetups(nextSaved);
			}
			queryClient.invalidateQueries({ queryKey: cacheKeys.admin.creditPeg });
			queryClient.invalidateQueries({ queryKey: cacheKeys.admin.creditRateCardsPrefix });
			queryClient.invalidateQueries({ queryKey: cacheKeys.admin.catalog.llms });
			queryClient.invalidateQueries({ queryKey: cacheKeys.admin.catalog.modelsPrefix });
			queryClient.invalidateQueries({ queryKey: cacheKeys.catalog.publicModelsPrefix });
			queryClient.invalidateQueries({ queryKey: cacheKeys.admin.meters });
			queryClient.invalidateQueries({ queryKey: cacheKeys.admin.plans });
			queryClient.invalidateQueries({ queryKey: cacheKeys.admin.orgs });
		} finally {
			setIsApplying(false);
		}
	}
	const steps = [
		{
			num: 1,
			label: STRINGS.wizard.stepCreditModels
		},
		{
			num: 2,
			label: STRINGS.wizard.stepMeters
		},
		{
			num: 3,
			label: STRINGS.wizard.stepPlanFees
		},
		{
			num: 4,
			label: STRINGS.wizard.stepCaps
		},
		{
			num: 5,
			label: STRINGS.wizard.stepReviewAssign
		}
	];
	return /* @__PURE__ */ jsxs("div", {
		className: className ? `space-y-4 pb-20 ${className}` : "space-y-4 pb-20",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
					className: "text-lg font-semibold text-zinc-900",
					children: STRINGS.wizard.title
				}), /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-600",
					children: STRINGS.wizard.subtitle
				})] }), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "sm",
							variant: "secondary",
							disabled: isApplying,
							onClick: handleSaveDraft,
							children: "Save draft"
						}),
						/* @__PURE__ */ jsxs(Button, {
							type: "button",
							size: "sm",
							variant: showSavedSetups ? "primary" : "secondary",
							onClick: () => {
								setShowSavedSetups((v) => !v);
								setSavedNotice(null);
							},
							children: [
								"Saved setups (",
								savedSetups.length,
								")"
							]
						}),
						/* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "sm",
							variant: "ghost",
							disabled: isApplying,
							onClick: handleReset,
							children: STRINGS.wizard.reset
						})
					]
				})]
			}),
			savedNotice && /* @__PURE__ */ jsx("p", {
				role: "status",
				className: "rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800",
				children: savedNotice
			}),
			showSavedSetups && /* @__PURE__ */ jsx(SavedSetupsPanel, {
				setups: savedSetups,
				onLoad: handleLoadSavedSetup,
				onDelete: handleDeleteSavedSetup,
				onClose: () => setShowSavedSetups(false)
			}),
			/* @__PURE__ */ jsx("nav", {
				"aria-label": STRINGS.wizard.stepsNavLabel,
				className: "flex flex-wrap gap-2",
				children: steps.map((s) => {
					const isActive = step === s.num;
					const isDone = step > s.num;
					return /* @__PURE__ */ jsxs("button", {
						type: "button",
						"aria-current": isActive ? "step" : void 0,
						disabled: isApplying || !isDone && !isActive,
						onClick: () => goToStep(s.num),
						className: `inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-default ${isActive ? "border-blue-600 bg-blue-50 text-blue-800" : isDone ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100" : "border-zinc-200 bg-white text-zinc-500"}`,
						children: [/* @__PURE__ */ jsx("span", {
							className: "font-semibold",
							children: s.num
						}), /* @__PURE__ */ jsx("span", { children: s.label })]
					}, s.num);
				})
			}),
			step === 1 && /* @__PURE__ */ jsx(Step1CreditAndModels, {
				draft,
				onChange: updateDraft,
				onNext: () => goToStep(2)
			}),
			step === 2 && /* @__PURE__ */ jsx(Step2Meters, {
				draft,
				onChange: updateDraft,
				onBack: () => goToStep(1),
				onNext: () => goToStep(3)
			}),
			step === 3 && /* @__PURE__ */ jsx(Step3PlanAndFees, {
				draft,
				activePegMicroCents,
				onChange: updateDraft,
				onBack: () => goToStep(2),
				onJumpToStep: goToStep,
				onNext: () => goToStep(4)
			}),
			step === 4 && /* @__PURE__ */ jsx(Step4Caps, {
				draft,
				onChange: updateDraft,
				onBack: () => goToStep(3),
				onNext: () => goToStep(5)
			}),
			step === 5 && /* @__PURE__ */ jsx(Step5ReviewAndAssign, {
				draft,
				execution,
				isApplying,
				noOpCompleted,
				onBack: () => goToStep(4),
				onJumpToStep: goToStep,
				onApply: () => void handleApply(),
				onReset: handleReset,
				basePath
			})
		]
	});
}
// src/components/admin/AdminConsole/CatalogTab/LlmsView.tsx
function LlmsView() {
	const llms = useCatalogLlms();
	const create = useCreateLlm();
	const [slug, setSlug] = useState("");
	const [displayName, setDisplayName] = useState("");
	const [submitError, setSubmitError] = useState(null);
	const rows = llms.data?.items ?? [];
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!slug.trim() || !displayName.trim()) return;
		setSubmitError(null);
		try {
			await create.mutateAsync({
				slug: slug.trim(),
				displayName: displayName.trim()
			});
			setSlug("");
			setDisplayName("");
		} catch (err) {
			setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	};
	return /* @__PURE__ */ jsxs(Card, { children: [
		/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.catalog.llmsTitle }),
		/* @__PURE__ */ jsxs("form", {
			className: "mb-4 flex gap-2",
			onSubmit: handleSubmit,
			children: [
				/* @__PURE__ */ jsx("input", {
					className: "h-9 w-32 rounded-md border border-zinc-300 px-3 text-sm",
					placeholder: STRINGS.placeholders.slug,
					"aria-label": STRINGS.fields.slug,
					value: slug,
					onChange: (e) => setSlug(e.target.value)
				}),
				/* @__PURE__ */ jsx("input", {
					className: "h-9 flex-1 rounded-md border border-zinc-300 px-3 text-sm",
					placeholder: STRINGS.placeholders.displayName,
					"aria-label": STRINGS.fields.displayName,
					value: displayName,
					onChange: (e) => setDisplayName(e.target.value)
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "submit",
					disabled: create.isPending || !slug.trim() || !displayName.trim(),
					children: STRINGS.cta.addLlm
				})
			]
		}),
		submitError && /* @__PURE__ */ jsx("p", {
			role: "alert",
			className: "mb-2 text-sm text-red-700",
			children: submitError
		}),
		llms.isPending && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.loading
		}),
		llms.isError && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-red-700",
			role: "alert",
			children: STRINGS.state.networkError
		}),
		!llms.isPending && !llms.isError && rows.length === 0 && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.empty
		}),
		!llms.isPending && !llms.isError && rows.length > 0 && /* @__PURE__ */ jsx("ul", {
			className: "divide-y divide-zinc-200",
			children: rows.map((l) => /* @__PURE__ */ jsxs("li", {
				className: "py-2 text-sm",
				children: [
					/* @__PURE__ */ jsx("code", {
						className: "text-xs",
						children: l.slug
					}),
					" · ",
					l.displayName
				]
			}, l.id))
		})
	] });
}
// src/components/admin/AdminConsole/CatalogTab/ModelsView.tsx
function ModelsView({ basePath }) {
	const llms = useCatalogLlms();
	const [filter, setFilter] = useState(void 0);
	const models = useCatalogModels({
		llm: filter,
		enabled: true
	});
	const create = useCreateModel();
	const [llmSlug, setLlmSlug] = useState("");
	const [slug, setSlug] = useState("");
	const [displayName, setDisplayName] = useState("");
	const [submitError, setSubmitError] = useState(null);
	const handleSubmit = async (e) => {
		e.preventDefault();
		setSubmitError(null);
		try {
			await create.mutateAsync({
				llmSlug,
				slug,
				displayName
			});
			setLlmSlug(filter ?? "");
			setSlug("");
			setDisplayName("");
		} catch (err) {
			setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	};
	const modelRows = models.data?.items ?? [];
	const llmById = new Map((llms.data?.items ?? []).map((l) => [l.id, l]));
	function formatVendorPrice(price) {
		const tokenEntries = [
			["in", price.inputMicroCentsPerToken],
			["out", price.outputMicroCentsPerToken],
			["cr", price.cacheReadMicroCentsPerToken],
			["cw", price.cacheWriteMicroCentsPerToken]
		];
		const nonZero = tokenEntries.filter(([, val]) => !isZeroMicroCents(val));
		let summary = `${(nonZero.length > 0 ? nonZero : tokenEntries).map(([lbl, val]) => `${lbl} ${centsToUsdDisplay(val)}`).join(" · ")} / 1M`;
		const extras = [];
		if (price.audioSecondMicroCents && price.audioSecondMicroCents !== "0") extras.push(`audio ${microCentsToUsdDisplay(price.audioSecondMicroCents)}/s`);
		if (price.charMicroCents && price.charMicroCents !== "0") extras.push(`chars ${centsToUsdDisplay(price.charMicroCents)}/1M`);
		if (extras.length > 0) summary += ` · ${extras.join(" · ")}`;
		return summary;
	}
	return /* @__PURE__ */ jsxs(Card, { children: [
		/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.catalog.modelsTitle }),
		/* @__PURE__ */ jsxs("div", {
			className: "mb-3 flex flex-wrap gap-2",
			children: [/* @__PURE__ */ jsx(Button, {
				size: "sm",
				variant: !filter ? "primary" : "ghost",
				onClick: () => {
					setFilter(void 0);
					setLlmSlug("");
				},
				children: STRINGS.cta.all
			}), llms.data?.items.map((l) => /* @__PURE__ */ jsx(Button, {
				size: "sm",
				variant: filter === l.slug ? "primary" : "ghost",
				onClick: () => {
					setFilter(l.slug);
					setLlmSlug(l.slug);
				},
				children: l.displayName
			}, l.id))]
		}),
		/* @__PURE__ */ jsxs("form", {
			className: "mb-4 grid grid-cols-4 gap-2",
			onSubmit: handleSubmit,
			children: [
				/* @__PURE__ */ jsxs("select", {
					className: "h-9 rounded-md border border-zinc-300 px-3 text-sm",
					"aria-label": STRINGS.fields.model,
					value: llmSlug,
					onChange: (e) => setLlmSlug(e.target.value),
					children: [/* @__PURE__ */ jsx("option", {
						value: "",
						children: STRINGS.catalog.pickLlm
					}), llms.data?.items.map((l) => /* @__PURE__ */ jsx("option", {
						value: l.slug,
						children: l.displayName
					}, l.id))]
				}),
				/* @__PURE__ */ jsx("input", {
					className: "h-9 rounded-md border border-zinc-300 px-3 text-sm",
					placeholder: STRINGS.placeholders.slug,
					"aria-label": STRINGS.fields.slug,
					value: slug,
					onChange: (e) => setSlug(e.target.value)
				}),
				/* @__PURE__ */ jsx("input", {
					className: "h-9 rounded-md border border-zinc-300 px-3 text-sm",
					placeholder: STRINGS.placeholders.displayName,
					"aria-label": STRINGS.fields.displayName,
					value: displayName,
					onChange: (e) => setDisplayName(e.target.value)
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "submit",
					disabled: create.isPending || !llmSlug || !slug || !displayName,
					children: STRINGS.cta.addModel
				})
			]
		}),
		submitError && /* @__PURE__ */ jsx("p", {
			role: "alert",
			className: "mb-2 text-sm text-red-700",
			children: submitError
		}),
		models.isPending && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.loading
		}),
		models.isError && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-red-700",
			role: "alert",
			children: STRINGS.state.networkError
		}),
		!models.isPending && !models.isError && modelRows.length === 0 && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.empty
		}),
		!models.isPending && !models.isError && modelRows.length > 0 && /* @__PURE__ */ jsx("ul", {
			className: "divide-y divide-zinc-200",
			children: modelRows.map((m) => {
				const providerLabel = m.llm?.displayName ?? llmById.get(m.llmId ?? "")?.displayName;
				return /* @__PURE__ */ jsxs("li", {
					className: "flex flex-wrap items-center justify-between gap-2 py-2",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							providerLabel && /* @__PURE__ */ jsx("span", {
								className: "rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600",
								children: providerLabel
							}),
							/* @__PURE__ */ jsxs(NavLink, {
								to: `${basePath}/models/${m.id}`,
								className: "text-sm hover:underline",
								children: [
									/* @__PURE__ */ jsx("code", {
										className: "text-xs",
										children: m.slug
									}),
									" · ",
									m.displayName
								]
							}),
							!m.isActive && /* @__PURE__ */ jsx("span", {
								className: "text-xs text-zinc-500",
								children: STRINGS.state.retired
							})
						]
					}), /* @__PURE__ */ jsx("span", {
						className: "text-xs text-zinc-600",
						children: m.currentPrice ? formatVendorPrice(m.currentPrice) : /* @__PURE__ */ jsx("span", {
							className: "text-zinc-400",
							children: "No vendor cost"
						})
					})]
				}, m.id);
			})
		})
	] });
}
// src/components/admin/AdminConsole/CatalogTab/ModelDetailView.tsx
function formatDate(iso) {
	const datePart = iso.slice(0, 10);
	return /^\d{4}-\d{2}-\d{2}$/.test(datePart) ? datePart : iso;
}
function historyErrorMessage(err) {
	const parsed = parseTokenSvcError(err);
	if (parsed.status === null) return STRINGS.state.networkError;
	return parsed.message || STRINGS.state.networkError;
}
function validateUsdField(value, required) {
	const raw = value ?? "";
	if (raw.trim() === "") return required ? STRINGS.money.required : true;
	const parsed = parseUsdToCents(raw);
	if ("error" in parsed) {
		if (parsed.error === "TOO_MANY_DECIMALS") return STRINGS.money.tooManyDecimals;
		if (parsed.error === "NEGATIVE") return STRINGS.money.nonNegative;
		return STRINGS.money.notANumber;
	}
	return true;
}
function formatAudioRate(raw) {
	const val = raw ?? "0";
	return `${hasSubCentMicroRemainder(val) ? "≈ " : ""}${microCentsToUsdDisplay(val)} / sec`;
}
function ModelDetailView() {
	const { modelId } = useParams();
	if (!modelId) return /* @__PURE__ */ jsx("p", {
		className: "text-sm text-zinc-500",
		children: STRINGS.state.empty
	});
	return /* @__PURE__ */ jsx(ModelDetailViewInner, { modelId });
}
function ModelDetailViewInner({ modelId }) {
	const priceFields = [
		{
			field: "inputMicroCentsPerToken",
			label: STRINGS.fields.priceIn
		},
		{
			field: "outputMicroCentsPerToken",
			label: STRINGS.fields.priceOut
		},
		{
			field: "cacheWriteMicroCentsPerToken",
			label: STRINGS.fields.priceCacheWrite
		},
		{
			field: "cacheReadMicroCentsPerToken",
			label: STRINGS.fields.priceCacheRead
		}
	];
	const speechPriceFields = [{
		field: "audioSecondMicroCents",
		label: STRINGS.fields.priceAudioSecond
	}, {
		field: "charMicroCents",
		label: STRINGS.fields.priceChar
	}];
	const history = useModelPriceHistory(modelId);
	const setPrice = useSetModelPrice(modelId);
	const [submitError, setSubmitError] = useState(null);
	const form = useForm({
		mode: "onChange",
		defaultValues: {
			inputMicroCentsPerToken: "",
			outputMicroCentsPerToken: "",
			cacheWriteMicroCentsPerToken: "",
			cacheReadMicroCentsPerToken: "",
			audioSecondMicroCents: "",
			charMicroCents: ""
		}
	});
	const priceRows = history.data?.items ?? [];
	const currentPrice = priceRows.find((p) => p.effectiveTo === null);
	const currentSpeechRates = {
		audioSecondMicroCents: currentPrice?.audioSecondMicroCents ?? "0",
		charMicroCents: currentPrice?.charMicroCents ?? "0"
	};
	const onSubmit = form.handleSubmit(async (vals) => {
		setSubmitError(null);
		const inMicro = usdPer1MToMicroCentsPerToken(vals.inputMicroCentsPerToken);
		const outMicro = usdPer1MToMicroCentsPerToken(vals.outputMicroCentsPerToken);
		const cwMicro = usdPer1MToMicroCentsPerToken(vals.cacheWriteMicroCentsPerToken);
		const crMicro = usdPer1MToMicroCentsPerToken(vals.cacheReadMicroCentsPerToken);
		if (!inMicro || !outMicro || !cwMicro || !crMicro) {
			setSubmitError(STRINGS.money.notANumber);
			return;
		}
		const audioMicro = vals.audioSecondMicroCents?.trim() ? usdToMicroCentsString(vals.audioSecondMicroCents) : currentSpeechRates.audioSecondMicroCents;
		const charMicro = vals.charMicroCents?.trim() ? usdPer1MToMicroCentsPerToken(vals.charMicroCents) : currentSpeechRates.charMicroCents;
		if (audioMicro === null || charMicro === null) {
			setSubmitError(STRINGS.money.notANumber);
			return;
		}
		try {
			await setPrice.mutateAsync({
				inputMicroCentsPerToken: inMicro,
				outputMicroCentsPerToken: outMicro,
				cacheWriteMicroCentsPerToken: cwMicro,
				cacheReadMicroCentsPerToken: crMicro,
				audioSecondMicroCents: audioMicro,
				charMicroCents: charMicro
			});
			form.reset();
		} catch (err) {
			setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ jsxs(Card, { children: [
			/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.catalog.priceHistory }),
			history.isPending && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-zinc-500",
				children: STRINGS.state.loading
			}),
			history.isError && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-red-700",
				role: "alert",
				children: historyErrorMessage(history.error)
			}),
			!history.isPending && !history.isError && priceRows.length === 0 && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-zinc-500",
				children: STRINGS.state.empty
			}),
			!history.isPending && !history.isError && priceRows.length > 0 && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("p", {
				className: "mb-1 text-xs text-zinc-500",
				children: [
					STRINGS.fields.in,
					" = ",
					STRINGS.fields.priceIn,
					",\xA0",
					STRINGS.fields.out,
					" = ",
					STRINGS.fields.priceOut,
					",\xA0",
					STRINGS.fields.cw,
					" = ",
					STRINGS.fields.priceCacheWrite,
					",\xA0",
					STRINGS.fields.cr,
					" = ",
					STRINGS.fields.priceCacheRead,
					",\xA0",
					STRINGS.fields.as,
					" = ",
					STRINGS.fields.priceAudioSecond,
					",\xA0",
					STRINGS.fields.ch,
					" = ",
					STRINGS.fields.priceChar
				]
			}), /* @__PURE__ */ jsxs("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ jsx("thead", {
					className: "text-left text-xs uppercase text-zinc-500",
					children: /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.from
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.to
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							title: STRINGS.fields.priceIn,
							children: STRINGS.fields.in
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							title: STRINGS.fields.priceOut,
							children: STRINGS.fields.out
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							title: STRINGS.fields.priceCacheWrite,
							children: STRINGS.fields.cw
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							title: STRINGS.fields.priceCacheRead,
							children: STRINGS.fields.cr
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							title: STRINGS.fields.priceAudioSecond,
							children: STRINGS.fields.as
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							title: STRINGS.fields.priceChar,
							children: STRINGS.fields.ch
						})
					] })
				}), /* @__PURE__ */ jsx("tbody", { children: priceRows.map((p) => /* @__PURE__ */ jsxs("tr", {
					className: "border-t border-zinc-200",
					children: [
						/* @__PURE__ */ jsx("td", {
							className: "py-1",
							children: formatDate(p.effectiveFrom)
						}),
						/* @__PURE__ */ jsx("td", { children: p.effectiveTo ? formatDate(p.effectiveTo) : STRINGS.catalog.current }),
						/* @__PURE__ */ jsx("td", {
							className: "text-right",
							children: microCentsPerTokenToUsdPer1MDisplay(p.inputMicroCentsPerToken)
						}),
						/* @__PURE__ */ jsx("td", {
							className: "text-right",
							children: microCentsPerTokenToUsdPer1MDisplay(p.outputMicroCentsPerToken)
						}),
						/* @__PURE__ */ jsx("td", {
							className: "text-right",
							children: microCentsPerTokenToUsdPer1MDisplay(p.cacheWriteMicroCentsPerToken)
						}),
						/* @__PURE__ */ jsx("td", {
							className: "text-right",
							children: microCentsPerTokenToUsdPer1MDisplay(p.cacheReadMicroCentsPerToken)
						}),
						/* @__PURE__ */ jsx("td", {
							className: "text-right",
							children: formatAudioRate(p.audioSecondMicroCents)
						}),
						/* @__PURE__ */ jsx("td", {
							className: "text-right",
							children: microCentsPerTokenToUsdPer1MDisplay(p.charMicroCents ?? "0")
						})
					]
				}, p.id)) })]
			})] })
		] }), /* @__PURE__ */ jsxs(Card, { children: [
			/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.cta.newPrice }),
			/* @__PURE__ */ jsxs("form", {
				className: "grid grid-cols-2 gap-3",
				onSubmit,
				children: [
					priceFields.map(({ field, label }) => /* @__PURE__ */ jsxs("label", {
						className: "block text-sm",
						children: [
							label,
							/* @__PURE__ */ jsxs("div", {
								className: "relative mt-1 flex items-center",
								children: [/* @__PURE__ */ jsx("span", {
									"aria-hidden": "true",
									className: "pointer-events-none absolute left-2.5 select-none text-sm text-zinc-500",
									children: "$"
								}), /* @__PURE__ */ jsx("input", {
									id: field,
									className: "box-border block h-9 w-full rounded-md border border-zinc-300 pl-6 pr-3",
									inputMode: "decimal",
									placeholder: "0.00",
									"aria-label": label,
									...form.register(field, { validate: (v) => validateUsdField(v, true) })
								})]
							}),
							form.formState.errors[field] && /* @__PURE__ */ jsx("span", {
								className: "mt-1 block text-xs text-red-700",
								role: "alert",
								children: form.formState.errors[field]?.message
							})
						]
					}, field)),
					speechPriceFields.map(({ field, label }) => /* @__PURE__ */ jsxs("label", {
						className: "block text-sm",
						children: [
							label,
							/* @__PURE__ */ jsxs("div", {
								className: "relative mt-1 flex items-center",
								children: [/* @__PURE__ */ jsx("span", {
									"aria-hidden": "true",
									className: "pointer-events-none absolute left-2.5 select-none text-sm text-zinc-500",
									children: "$"
								}), /* @__PURE__ */ jsx("input", {
									id: field,
									className: "box-border block h-9 w-full rounded-md border border-zinc-300 pl-6 pr-3",
									inputMode: "decimal",
									"aria-label": label,
									placeholder: history.isSuccess ? STRINGS.catalog.keepsCurrentRate(field === "audioSecondMicroCents" ? formatAudioRate(currentSpeechRates[field]) : microCentsPerTokenToUsdPer1MDisplay(currentSpeechRates[field])) : void 0,
									...form.register(field, { validate: (v) => validateUsdField(v, false) })
								})]
							}),
							form.formState.errors[field] && /* @__PURE__ */ jsx("span", {
								className: "mt-1 block text-xs text-red-700",
								role: "alert",
								children: form.formState.errors[field]?.message
							})
						]
					}, field)),
					/* @__PURE__ */ jsx("div", {
						className: "col-span-2",
						children: /* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: setPrice.isPending || !form.formState.isValid || !history.isSuccess || history.isFetching,
							children: STRINGS.cta.setPrice
						})
					})
				]
			}),
			submitError && /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "mt-2 text-sm text-red-700",
				children: submitError
			})
		] })]
	});
}
// src/components/admin/AdminConsole/CatalogTab/FeaturesView.tsx
function parseOptionsInput(raw) {
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const part of raw.split(",")) {
		const trimmed = part.trim();
		if (!trimmed || seen.has(trimmed)) continue;
		seen.add(trimmed);
		out.push(trimmed);
	}
	return out;
}
function toCamelKey(name) {
	const parts = slugify(name).split("-").filter(Boolean);
	if (parts.length === 0) return "";
	return parts.map((p, i) => i === 0 ? p : `${p[0].toUpperCase()}${p.slice(1)}`).join("");
}
function FeaturesView() {
	const features = useFeatures();
	const createFeature = useCreateFeature();
	const updateFeature = useUpdateFeature();
	const deleteFeature = useDeleteFeature();
	const [editingId, setEditingId] = useState(null);
	const [name, setName] = useState("");
	const [key, setKey] = useState("");
	const [keyEdited, setKeyEdited] = useState(false);
	const [description, setDescription] = useState("");
	const [valueType, setValueType] = useState("boolean");
	const [optionsRaw, setOptionsRaw] = useState("");
	const [hasDefault, setHasDefault] = useState(false);
	const [defaultBool, setDefaultBool] = useState("false");
	const [defaultStr, setDefaultStr] = useState("");
	const [defaultMulti, setDefaultMulti] = useState([]);
	const [error, setError] = useState(null);
	const parsedOptions = parseOptionsInput(optionsRaw);
	const rows = features.data?.items ?? [];
	function resetForm() {
		setEditingId(null);
		setName("");
		setKey("");
		setKeyEdited(false);
		setDescription("");
		setValueType("boolean");
		setOptionsRaw("");
		setHasDefault(false);
		setDefaultBool("false");
		setDefaultStr("");
		setDefaultMulti([]);
		setError(null);
	}
	function startEdit(f) {
		setEditingId(f.id);
		setName(f.name);
		setKey(f.key);
		setKeyEdited(true);
		setDescription(f.description ?? "");
		setValueType(f.valueType);
		setOptionsRaw((f.options ?? []).join(", "));
		if (f.defaultValue === null || f.defaultValue === void 0) {
			setHasDefault(false);
			setDefaultBool("false");
			setDefaultStr("");
			setDefaultMulti([]);
		} else {
			setHasDefault(true);
			if (f.valueType === "boolean") setDefaultBool(f.defaultValue === true ? "true" : "false");
			else if (f.valueType === "multi_select") setDefaultMulti(Array.isArray(f.defaultValue) ? f.defaultValue.map(String) : []);
			else setDefaultStr(String(f.defaultValue));
		}
		setError(null);
	}
	function buildDefaultValue() {
		if (!hasDefault) return null;
		if (valueType === "boolean") return defaultBool === "true";
		if (valueType === "number") {
			const n = Number(defaultStr);
			if (!Number.isFinite(n)) throw new Error("Default value must be a valid number.");
			return n;
		}
		if (valueType === "single_select") {
			const chosen = defaultStr || parsedOptions[0] || "";
			if (!parsedOptions.includes(chosen)) throw new Error("Default value must match one of the allowed options.");
			return chosen;
		}
		if (valueType === "multi_select") return defaultMulti.filter((v) => parsedOptions.includes(v));
		return defaultStr;
	}
	async function handleSubmit(e) {
		e.preventDefault();
		setError(null);
		const trimmedName = name.trim();
		const trimmedKey = key.trim() || toCamelKey(trimmedName);
		if (!trimmedName || !trimmedKey) {
			setError("Feature name and key are required.");
			return;
		}
		if (!editingId && rows.some((r) => r.key === trimmedKey)) {
			setError(`Feature key "${trimmedKey}" already exists.`);
			return;
		}
		if (isSelectFeatureType(valueType) && parsedOptions.length === 0) {
			setError("Enter at least one option (comma-separated) for select features.");
			return;
		}
		let defaultValue;
		try {
			defaultValue = buildDefaultValue();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Invalid default value.");
			return;
		}
		try {
			if (editingId) await updateFeature.mutateAsync({
				id: editingId,
				body: {
					name: trimmedName,
					description: description.trim() || null,
					...isSelectFeatureType(valueType) ? { options: parsedOptions } : {},
					defaultValue
				}
			});
			else await createFeature.mutateAsync({
				key: trimmedKey,
				name: trimmedName,
				description: description.trim() || null,
				valueType,
				...isSelectFeatureType(valueType) ? { options: parsedOptions } : {},
				defaultValue
			});
			resetForm();
		} catch (err) {
			setError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	async function handleDelete(id) {
		setError(null);
		try {
			await deleteFeature.mutateAsync(id);
		} catch (err) {
			setError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ jsxs(Card, { children: [
			/* @__PURE__ */ jsx(CardTitle, { children: editingId ? "Edit feature" : "Configure feature" }),
			/* @__PURE__ */ jsx("p", {
				className: "mb-3 text-xs text-zinc-600",
				children: "Define reusable plan features before assigning them to plans or overriding them per organization."
			}),
			/* @__PURE__ */ jsxs("form", {
				className: "space-y-3",
				onSubmit: (e) => void handleSubmit(e),
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: ["Name", /* @__PURE__ */ jsx("input", {
									required: true,
									placeholder: "e.g. Support tier",
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
									value: name,
									onChange: (e) => {
										const next = e.target.value;
										setName(next);
										if (!keyEdited && !editingId) setKey(toCamelKey(next));
									}
								})]
							}),
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: ["Key", /* @__PURE__ */ jsx("input", {
									required: true,
									disabled: Boolean(editingId),
									placeholder: "e.g. supportTier",
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 font-mono text-sm disabled:bg-zinc-100",
									value: key,
									onChange: (e) => {
										setKeyEdited(true);
										setKey(e.target.value);
									}
								})]
							}),
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: ["Type", /* @__PURE__ */ jsxs("select", {
									disabled: Boolean(editingId),
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm disabled:bg-zinc-100",
									value: valueType,
									onChange: (e) => {
										const next = e.target.value;
										setValueType(next);
										setDefaultStr("");
										setDefaultMulti([]);
									},
									children: [
										/* @__PURE__ */ jsx("option", {
											value: "boolean",
											children: "Boolean (on/off)"
										}),
										/* @__PURE__ */ jsx("option", {
											value: "number",
											children: "Number"
										}),
										/* @__PURE__ */ jsx("option", {
											value: "string",
											children: "Text (string)"
										}),
										/* @__PURE__ */ jsx("option", {
											value: "single_select",
											children: "Single-select (enum)"
										}),
										/* @__PURE__ */ jsx("option", {
											value: "multi_select",
											children: "Multi-select (enum)"
										})
									]
								})]
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: ["Description (optional)", /* @__PURE__ */ jsx("input", {
								placeholder: "Short description shown to admins",
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: description,
								onChange: (e) => setDescription(e.target.value)
							})]
						}), isSelectFeatureType(valueType) && /* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: ["Allowed options (comma-separated)", /* @__PURE__ */ jsx("input", {
								required: true,
								placeholder: "e.g. email, priority, dedicated",
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: optionsRaw,
								onChange: (e) => setOptionsRaw(e.target.value)
							})]
						})]
					}),
					isSelectFeatureType(valueType) && parsedOptions.length > 0 && /* @__PURE__ */ jsx("div", {
						className: "flex flex-wrap gap-1.5",
						children: parsedOptions.map((opt) => /* @__PURE__ */ jsx("span", {
							className: "rounded-full bg-blue-50 px-2 py-0.5 font-mono text-xs text-blue-800",
							children: opt
						}, opt))
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-2 rounded-md border border-zinc-200 p-2.5",
						children: [/* @__PURE__ */ jsxs("label", {
							className: "inline-flex items-center gap-2 text-xs font-medium",
							children: [/* @__PURE__ */ jsx("input", {
								type: "checkbox",
								checked: hasDefault,
								onChange: (e) => {
									setHasDefault(e.target.checked);
									if (e.target.checked && valueType === "single_select" && !defaultStr && parsedOptions[0]) setDefaultStr(parsedOptions[0]);
								}
							}), "Set default value (optional)"]
						}), hasDefault && /* @__PURE__ */ jsxs("div", { children: [
							valueType === "boolean" && /* @__PURE__ */ jsxs("select", {
								"aria-label": "Default value",
								className: "box-border h-8 rounded-md border border-zinc-300 px-2 text-xs",
								value: defaultBool,
								onChange: (e) => setDefaultBool(e.target.value),
								children: [/* @__PURE__ */ jsx("option", {
									value: "true",
									children: "true"
								}), /* @__PURE__ */ jsx("option", {
									value: "false",
									children: "false"
								})]
							}),
							valueType === "number" && /* @__PURE__ */ jsx("input", {
								"aria-label": "Default value",
								type: "number",
								className: "box-border h-8 w-40 rounded-md border border-zinc-300 px-2 text-xs",
								value: defaultStr,
								onChange: (e) => setDefaultStr(e.target.value)
							}),
							valueType === "string" && /* @__PURE__ */ jsx("input", {
								"aria-label": "Default value",
								type: "text",
								className: "box-border h-8 w-64 rounded-md border border-zinc-300 px-2 text-xs",
								value: defaultStr,
								onChange: (e) => setDefaultStr(e.target.value)
							}),
							valueType === "single_select" && /* @__PURE__ */ jsxs("select", {
								"aria-label": "Default value",
								className: "box-border h-8 rounded-md border border-zinc-300 px-2 text-xs",
								value: defaultStr || parsedOptions[0] || "",
								onChange: (e) => setDefaultStr(e.target.value),
								children: [parsedOptions.length === 0 && /* @__PURE__ */ jsx("option", {
									value: "",
									children: "Add options first"
								}), parsedOptions.map((opt) => /* @__PURE__ */ jsx("option", {
									value: opt,
									children: opt
								}, opt))]
							}),
							valueType === "multi_select" && /* @__PURE__ */ jsx("div", {
								className: "flex flex-wrap gap-2",
								children: parsedOptions.length === 0 ? /* @__PURE__ */ jsx("span", {
									className: "text-xs text-zinc-500",
									children: "Add options above first."
								}) : parsedOptions.map((opt) => {
									const checked = defaultMulti.includes(opt);
									return /* @__PURE__ */ jsxs("label", {
										className: "inline-flex items-center gap-1.5 rounded border border-zinc-300 px-2 py-1 text-xs",
										children: [/* @__PURE__ */ jsx("input", {
											type: "checkbox",
											checked,
											onChange: () => setDefaultMulti((prev) => checked ? prev.filter((x) => x !== opt) : [...prev, opt])
										}), opt]
									}, opt);
								})
							})
						] })]
					}),
					error && /* @__PURE__ */ jsx("p", {
						role: "alert",
						className: "text-sm text-red-700",
						children: error
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: createFeature.isPending || updateFeature.isPending,
							children: editingId ? STRINGS.targets.saveChanges : "Create feature"
						}), editingId && /* @__PURE__ */ jsx(Button, {
							type: "button",
							variant: "secondary",
							onClick: resetForm,
							children: STRINGS.targets.cancelEdit
						})]
					})
				]
			})
		] }), /* @__PURE__ */ jsxs(Card, { children: [
			/* @__PURE__ */ jsx(CardTitle, { children: "Configured features" }),
			features.isPending && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-zinc-500",
				children: STRINGS.state.loading
			}),
			features.isError && /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "text-sm text-red-700",
				children: STRINGS.state.networkError
			}),
			!features.isPending && !features.isError && rows.length === 0 && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-zinc-500",
				children: "No features configured yet. Create features above before assigning them to plans."
			}),
			rows.length > 0 && /* @__PURE__ */ jsxs("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ jsx("thead", {
					className: "text-left text-xs uppercase text-zinc-500",
					children: /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: "Key"
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: "Name"
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: "Type"
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: "Options / Default"
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.status
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: "Actions"
						})
					] })
				}), /* @__PURE__ */ jsx("tbody", { children: rows.map((f) => /* @__PURE__ */ jsxs("tr", {
					className: "border-t border-zinc-200",
					children: [
						/* @__PURE__ */ jsx("td", {
							className: "py-1.5 font-mono text-xs",
							children: f.key
						}),
						/* @__PURE__ */ jsx("td", { children: f.name }),
						/* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("span", {
							className: "rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700",
							children: featureValueTypeLabel(f.valueType)
						}) }),
						/* @__PURE__ */ jsxs("td", {
							className: "text-xs text-zinc-600",
							children: [
								isSelectFeatureType(f.valueType) && f.options.length > 0 && /* @__PURE__ */ jsxs("span", { children: ["Options: ", f.options.join(", ")] }),
								f.defaultValue !== null && f.defaultValue !== void 0 && /* @__PURE__ */ jsxs("span", {
									className: isSelectFeatureType(f.valueType) ? "ml-2 text-zinc-500" : "",
									children: ["Default: ", formatEntitlementValue(f.defaultValue)]
								}),
								!isSelectFeatureType(f.valueType) && f.defaultValue === null && "—"
							]
						}),
						/* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("span", {
							className: `rounded-full px-2 py-0.5 text-xs font-medium ${f.isActive ? "bg-emerald-100 text-emerald-800" : "bg-zinc-200 text-zinc-700"}`,
							children: f.isActive ? STRINGS.fields.active : STRINGS.fields.inactive
						}) }),
						/* @__PURE__ */ jsx("td", {
							className: "py-1.5 text-right",
							children: /* @__PURE__ */ jsxs("div", {
								className: "inline-flex gap-1",
								children: [
									/* @__PURE__ */ jsx(Button, {
										size: "sm",
										variant: "ghost",
										type: "button",
										onClick: () => startEdit(f),
										children: STRINGS.targets.editTarget
									}),
									/* @__PURE__ */ jsx(Button, {
										size: "sm",
										variant: "ghost",
										type: "button",
										onClick: () => void updateFeature.mutateAsync({
											id: f.id,
											body: { isActive: !f.isActive }
										}),
										children: f.isActive ? STRINGS.targets.deactivate : STRINGS.targets.activate
									}),
									/* @__PURE__ */ jsx(Button, {
										size: "sm",
										variant: "ghost",
										type: "button",
										onClick: () => void handleDelete(f.id),
										children: STRINGS.cta.delete
									})
								]
							})
						})
					]
				}, f.id)) })]
			})
		] })]
	});
}
// src/components/admin/AdminConsole/CatalogTab/index.tsx
function CatalogTab({ basePath }) {
	return /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("nav", {
		className: "mb-4 flex gap-2 border-b border-zinc-200",
		"aria-label": STRINGS.nav.catalogSectionsLabel,
		children: [
			/* @__PURE__ */ jsx(NavLink, {
				to: `${basePath}/llms`,
				className: ({ isActive }) => `px-3 py-2 text-sm ${isActive ? "border-b-2 border-blue-600" : ""}`,
				children: STRINGS.catalog.llmsTitle
			}),
			/* @__PURE__ */ jsx(NavLink, {
				to: `${basePath}/models`,
				className: ({ isActive }) => `px-3 py-2 text-sm ${isActive ? "border-b-2 border-blue-600" : ""}`,
				children: STRINGS.catalog.modelsTitle
			}),
			/* @__PURE__ */ jsx(NavLink, {
				to: `${basePath}/features`,
				className: ({ isActive }) => `px-3 py-2 text-sm ${isActive ? "border-b-2 border-blue-600" : ""}`,
				children: "Features"
			})
		]
	}), /* @__PURE__ */ jsxs(Routes, { children: [
		/* @__PURE__ */ jsx(Route, {
			index: true,
			element: /* @__PURE__ */ jsx(Navigate, {
				to: "models",
				replace: true
			})
		}),
		/* @__PURE__ */ jsx(Route, {
			path: "llms",
			element: /* @__PURE__ */ jsx(LlmsView, {})
		}),
		/* @__PURE__ */ jsx(Route, {
			path: "models",
			element: /* @__PURE__ */ jsx(ModelsView, { basePath })
		}),
		/* @__PURE__ */ jsx(Route, {
			path: "models/:modelId",
			element: /* @__PURE__ */ jsx(ModelDetailView, {})
		}),
		/* @__PURE__ */ jsx(Route, {
			path: "features",
			element: /* @__PURE__ */ jsx(FeaturesView, {})
		})
	] })] });
}
// src/components/admin/AdminConsole/MetersTab/index.tsx
function MeterRateCardsPanel({ meterId }) {
	const cards = useMeterRateCards(meterId);
	const createCard = useCreateMeterRateCard(meterId);
	const publishCard = usePublishMeterRateCard(meterId);
	const retireCard = useRetireMeterRateCard(meterId);
	const simulate = useSimulateMeterRateCard();
	const [version, setVersion] = useState("1.0");
	const [pricingModel, setPricingModel] = useState(PricingModelENUM.PER_UNIT);
	const [unitPriceUsd, setUnitPriceUsd] = useState("1.00");
	const [packageSize, setPackageSize] = useState("");
	const [includedQuantity, setIncludedQuantity] = useState("");
	const [minimumChargeUsd, setMinimumChargeUsd] = useState("");
	const [maximumChargeUsd, setMaximumChargeUsd] = useState("");
	const [tierRows, setTierRows] = useState([{
		upToUnits: "",
		unitPriceUsd: "1.00",
		flatFeeUsd: ""
	}]);
	const [simQty, setSimQty] = useState("10");
	const [error, setError] = useState(null);
	async function handleCreate(e) {
		e.preventDefault();
		setError(null);
		let tiers = null;
		if (pricingModel === PricingModelENUM.GRADUATED || pricingModel === PricingModelENUM.VOLUME) {
			try {
				tiers = tierRowsToDtos(tierRows);
			} catch (err) {
				setError(err instanceof Error ? err.message : STRINGS.money.notANumber);
				return;
			}
			if (tiers.length === 0) {
				setError("Add at least one tier bracket");
				return;
			}
		}
		const unitParsed = parseUsdToCents(unitPriceUsd.trim() === "" ? "0" : unitPriceUsd);
		if ("error" in unitParsed) {
			setError(`Unit price: ${usdParseErrorMessage(unitParsed.error)}`);
			return;
		}
		let minCents = null;
		if (minimumChargeUsd.trim()) {
			const parsed = parseUsdToCents(minimumChargeUsd);
			if ("error" in parsed) {
				setError(`Min charge: ${usdParseErrorMessage(parsed.error)}`);
				return;
			}
			minCents = parsed.cents.toString();
		}
		let maxCents = null;
		if (maximumChargeUsd.trim()) {
			const parsed = parseUsdToCents(maximumChargeUsd);
			if ("error" in parsed) {
				setError(`Max charge: ${usdParseErrorMessage(parsed.error)}`);
				return;
			}
			maxCents = parsed.cents.toString();
		}
		let pkgMicro = null;
		if (pricingModel === PricingModelENUM.PACKAGE) {
			const parsedPkg = decimalToMicroString(packageSize);
			if (!parsedPkg || BigInt(parsedPkg) <= 0n) {
				setError("Package size must be greater than 0.");
				return;
			}
			pkgMicro = parsedPkg;
		}
		try {
			await createCard.mutateAsync({
				version: version.trim(),
				pricingModel,
				unitPriceMicroCents: (unitParsed.cents * MICROS_PER_CENT).toString(),
				packageSizeMicro: pkgMicro,
				...includedQuantity.trim() ? { includedQuantity: includedQuantity.trim() } : {},
				minimumChargeCents: minCents,
				maximumChargeCents: maxCents,
				tiers
			});
		} catch (err) {
			setError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	const rows = cards.data?.items ?? [];
	return /* @__PURE__ */ jsxs(Card, { children: [
		/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.meters.rateCardsTitle }),
		/* @__PURE__ */ jsxs("form", {
			className: "mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4",
			onSubmit: (e) => void handleCreate(e),
			children: [
				/* @__PURE__ */ jsxs("label", {
					className: "block text-xs",
					children: [STRINGS.credits.version, /* @__PURE__ */ jsx("input", {
						required: true,
						className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
						value: version,
						onChange: (e) => setVersion(e.target.value)
					})]
				}),
				/* @__PURE__ */ jsxs("label", {
					className: "block text-xs",
					children: [STRINGS.meters.pricingModel, /* @__PURE__ */ jsxs("select", {
						className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
						value: pricingModel,
						onChange: (e) => setPricingModel(e.target.value),
						children: [
							/* @__PURE__ */ jsx("option", {
								value: PricingModelENUM.PER_UNIT,
								children: "PER_UNIT"
							}),
							/* @__PURE__ */ jsx("option", {
								value: PricingModelENUM.PACKAGE,
								children: "PACKAGE"
							}),
							/* @__PURE__ */ jsx("option", {
								value: PricingModelENUM.GRADUATED,
								children: "GRADUATED"
							}),
							/* @__PURE__ */ jsx("option", {
								value: PricingModelENUM.VOLUME,
								children: "VOLUME"
							})
						]
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "block text-xs",
					children: [/* @__PURE__ */ jsx("label", {
						htmlFor: `meter-unit-${meterId}`,
						className: "block",
						children: pricingModel === PricingModelENUM.PACKAGE ? STRINGS.meters.packagePriceUsd : STRINGS.meters.unitPriceMicroCents
					}), /* @__PURE__ */ jsx(UsdInput, {
						id: `meter-unit-${meterId}`,
						className: "mt-1",
						value: unitPriceUsd,
						onChange: setUnitPriceUsd
					})]
				}),
				pricingModel === PricingModelENUM.PACKAGE && /* @__PURE__ */ jsxs("label", {
					className: "block text-xs",
					children: [STRINGS.meters.packageSizeMicro, /* @__PURE__ */ jsx("input", {
						className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
						placeholder: "e.g. 1000",
						value: packageSize,
						onChange: (e) => setPackageSize(e.target.value)
					})]
				}),
				/* @__PURE__ */ jsxs("label", {
					className: "block text-xs",
					children: [STRINGS.meters.includedQuantity, /* @__PURE__ */ jsx("input", {
						placeholder: "0",
						className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
						value: includedQuantity,
						onChange: (e) => setIncludedQuantity(e.target.value)
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "block text-xs",
					children: [/* @__PURE__ */ jsx("label", {
						htmlFor: `meter-min-${meterId}`,
						className: "block",
						children: STRINGS.meters.minChargeCents
					}), /* @__PURE__ */ jsx(UsdInput, {
						id: `meter-min-${meterId}`,
						className: "mt-1",
						placeholder: "None",
						value: minimumChargeUsd,
						onChange: setMinimumChargeUsd
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "block text-xs",
					children: [/* @__PURE__ */ jsx("label", {
						htmlFor: `meter-max-${meterId}`,
						className: "block",
						children: STRINGS.meters.maxChargeCents
					}), /* @__PURE__ */ jsx(UsdInput, {
						id: `meter-max-${meterId}`,
						className: "mt-1",
						placeholder: "None",
						value: maximumChargeUsd,
						onChange: setMaximumChargeUsd
					})]
				}),
				(pricingModel === PricingModelENUM.GRADUATED || pricingModel === PricingModelENUM.VOLUME) && /* @__PURE__ */ jsx(TierBracketsEditor, {
					rows: tierRows,
					onChange: setTierRows
				}),
				/* @__PURE__ */ jsx("div", {
					className: "col-span-2 sm:col-span-4",
					children: /* @__PURE__ */ jsx(Button, {
						type: "submit",
						disabled: createCard.isPending,
						children: STRINGS.credits.createDraft
					})
				})
			]
		}),
		error && /* @__PURE__ */ jsx("p", {
			role: "alert",
			className: "mb-2 text-sm text-red-700",
			children: error
		}),
		/* @__PURE__ */ jsxs("div", {
			className: "mb-3 flex items-center gap-2 text-xs",
			children: [/* @__PURE__ */ jsxs("label", { children: [
				STRINGS.meters.quantity,
				":",
				/* @__PURE__ */ jsx("input", {
					className: "ml-2 h-8 w-24 rounded-md border border-zinc-300 px-2",
					value: simQty,
					onChange: (e) => setSimQty(e.target.value)
				})
			] }), simulate.data && /* @__PURE__ */ jsxs("span", {
				className: "rounded bg-zinc-100 px-2 py-1 font-medium",
				children: [
					simulate.data.quantityDecimal,
					" → ",
					simulate.data.totalUsd,
					simulate.data.includedQuantityDecimal && simulate.data.includedQuantityDecimal !== "0" ? ` (incl. ${simulate.data.includedQuantityDecimal}, billable ${simulate.data.billableQuantityDecimal})` : ""
				]
			})]
		}),
		rows.length === 0 ? /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.empty
		}) : /* @__PURE__ */ jsxs("table", {
			className: "w-full text-sm",
			children: [/* @__PURE__ */ jsx("thead", {
				className: "text-left text-xs uppercase text-zinc-500",
				children: /* @__PURE__ */ jsxs("tr", { children: [
					/* @__PURE__ */ jsx("th", {
						scope: "col",
						children: STRINGS.credits.version
					}),
					/* @__PURE__ */ jsx("th", {
						scope: "col",
						children: STRINGS.meters.pricingModel
					}),
					/* @__PURE__ */ jsx("th", {
						scope: "col",
						children: "Terms"
					}),
					/* @__PURE__ */ jsx("th", {
						scope: "col",
						children: STRINGS.fields.status
					}),
					/* @__PURE__ */ jsx("th", {
						scope: "col",
						className: "text-right",
						children: "Actions"
					})
				] })
			}), /* @__PURE__ */ jsx("tbody", { children: rows.map((c) => /* @__PURE__ */ jsxs("tr", {
				className: "border-t border-zinc-200",
				children: [
					/* @__PURE__ */ jsx("td", {
						className: "py-1 font-medium",
						children: c.version
					}),
					/* @__PURE__ */ jsx("td", { children: c.pricingModel }),
					/* @__PURE__ */ jsx("td", {
						className: "text-xs text-zinc-600",
						children: [
							c.pricingModel === PricingModelENUM.PACKAGE ? `${microCentsToUsdDisplay(c.unitPriceMicroCents)}${c.packageSizeMicro ? ` / ${microToDecimalString(c.packageSizeMicro)}` : ""}` : c.pricingModel === PricingModelENUM.PER_UNIT ? microCentsToUsdDisplay(c.unitPriceMicroCents) : null,
							c.includedQuantityDecimal && c.includedQuantityDecimal !== "0" ? `incl ${c.includedQuantityDecimal}` : null,
							c.minimumChargeCents ? `min ${centsToUsdDisplay(c.minimumChargeCents)}` : null,
							c.maximumChargeCents ? `max ${centsToUsdDisplay(c.maximumChargeCents)}` : null
						].filter(Boolean).join(" · ") || "—"
					}),
					/* @__PURE__ */ jsx("td", { children: c.status }),
					/* @__PURE__ */ jsx("td", {
						className: "py-1 text-right",
						children: /* @__PURE__ */ jsxs("div", {
							className: "inline-flex gap-1",
							children: [
								/* @__PURE__ */ jsx(Button, {
									size: "sm",
									variant: "ghost",
									type: "button",
									onClick: () => void simulate.mutateAsync({
										id: c.id,
										body: { quantity: simQty }
									}),
									children: STRINGS.meters.simulate
								}),
								c.status === MeterRateCardStatusENUM.DRAFT && /* @__PURE__ */ jsx(Button, {
									size: "sm",
									type: "button",
									onClick: () => void publishCard.mutateAsync(c.id),
									children: STRINGS.credits.publish
								}),
								c.status === MeterRateCardStatusENUM.PUBLISHED && /* @__PURE__ */ jsx(Button, {
									size: "sm",
									variant: "secondary",
									type: "button",
									onClick: () => void retireCard.mutateAsync(c.id),
									children: STRINGS.credits.retire
								})
							]
						})
					})
				]
			}, c.id)) })]
		})
	] });
}
function MetersTab() {
	const meters = useMeters();
	const createMeter = useCreateMeter();
	const [slug, setSlug] = useState("");
	const [displayName, setDisplayName] = useState("");
	const [unit, setUnit] = useState("");
	const [aggregation, setAggregation] = useState(MeterAggregationENUM.SUM);
	const [selectedMeterId, setSelectedMeterId] = useState(null);
	const [error, setError] = useState(null);
	async function handleCreate(e) {
		e.preventDefault();
		setError(null);
		try {
			const created = await createMeter.mutateAsync({
				slug: slug.trim(),
				displayName: displayName.trim(),
				unit: unit.trim(),
				aggregation
			});
			setSlug("");
			setDisplayName("");
			setUnit("");
			setSelectedMeterId(created.id);
		} catch (err) {
			setError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	const rows = meters.data?.items ?? [];
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ jsxs(Card, { children: [
			/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.meters.title }),
			/* @__PURE__ */ jsxs("form", {
				className: "mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4",
				onSubmit: (e) => void handleCreate(e),
				children: [
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.fields.slug, /* @__PURE__ */ jsx("input", {
							required: true,
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
							value: slug,
							onChange: (e) => setSlug(e.target.value)
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.fields.displayName, /* @__PURE__ */ jsx("input", {
							required: true,
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
							value: displayName,
							onChange: (e) => setDisplayName(e.target.value)
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.meters.unit, /* @__PURE__ */ jsx("input", {
							required: true,
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
							value: unit,
							onChange: (e) => setUnit(e.target.value)
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.meters.aggregation, /* @__PURE__ */ jsx("select", {
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
							value: aggregation,
							onChange: (e) => setAggregation(e.target.value),
							children: Object.values(MeterAggregationENUM).map((a) => /* @__PURE__ */ jsx("option", {
								value: a,
								children: a
							}, a))
						})]
					}),
					/* @__PURE__ */ jsx("div", {
						className: "col-span-2 sm:col-span-4",
						children: /* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: createMeter.isPending,
							children: STRINGS.meters.createMeter
						})
					})
				]
			}),
			error && /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "mb-2 text-sm text-red-700",
				children: error
			}),
			meters.isPending && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-zinc-500",
				children: STRINGS.state.loading
			}),
			!meters.isPending && rows.length === 0 && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-zinc-500",
				children: STRINGS.state.empty
			}),
			rows.length > 0 && /* @__PURE__ */ jsxs("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ jsx("thead", {
					className: "text-left text-xs uppercase text-zinc-500",
					children: /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.slug
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.displayName
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.meters.unit
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.meters.aggregation
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: "Rate cards"
						})
					] })
				}), /* @__PURE__ */ jsx("tbody", { children: rows.map((m) => /* @__PURE__ */ jsxs("tr", {
					className: "border-t border-zinc-200",
					children: [
						/* @__PURE__ */ jsx("td", {
							className: "py-1 font-medium",
							children: m.slug
						}),
						/* @__PURE__ */ jsx("td", { children: m.displayName }),
						/* @__PURE__ */ jsx("td", { children: m.unit }),
						/* @__PURE__ */ jsx("td", { children: m.aggregation }),
						/* @__PURE__ */ jsx("td", {
							className: "py-1 text-right",
							children: /* @__PURE__ */ jsx(Button, {
								size: "sm",
								variant: selectedMeterId === m.id ? "primary" : "ghost",
								type: "button",
								onClick: () => setSelectedMeterId(selectedMeterId === m.id ? null : m.id),
								children: STRINGS.cta.select
							})
						})
					]
				}, m.id)) })]
			})
		] }), selectedMeterId && /* @__PURE__ */ jsx(MeterRateCardsPanel, { meterId: selectedMeterId })]
	});
}
// src/components/admin/AdminConsole/PlansTab/PlanFullSetupView.tsx
function PlanFullSetupView({ plan, activePeg }) {
	const publicModels = usePublicCatalogModels();
	const publishedCards = useCreditRateCards({ status: CreditRateCardStatusENUM.PUBLISHED });
	const allowedKeys = useMemo(() => {
		const raw = plan.entitlements?.allowedModels;
		if (typeof raw !== "string" || !raw.trim()) return null;
		return new Set(raw.split(",").map((s) => s.trim()).filter(Boolean));
	}, [plan.entitlements]);
	const priceByKey = useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		for (const m of publicModels.data?.items ?? []) if (m.currentPrice && m.llm?.slug) map.set(`${m.llm.slug}/${m.slug}`, m.currentPrice);
		return map;
	}, [publicModels.data?.items]);
	const resolvedCards = useMemo(() => {
		const all = publishedCards.data?.items ?? [];
		if (!allowedKeys) return all;
		return all.filter((c) => allowedKeys.has(`${c.llmSlug}/${c.modelSlug}`));
	}, [publishedCards.data?.items, allowedKeys]);
	const cpd = plan.creditPolicyDefaults;
	const entEntries = Object.entries(plan.entitlements ?? {});
	const fmtCredits = (raw) => {
		if (!raw) return "—";
		return activePeg ? centsToUsdDisplay(creditsToUsdCents(raw, activePeg)) : `${raw} credits`;
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-3 rounded-md border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-700",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-start justify-between gap-2",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("h4", {
					className: "text-sm font-semibold text-zinc-900",
					children: [
						plan.name,
						" ",
						/* @__PURE__ */ jsxs("span", {
							className: "font-mono text-xs font-normal text-zinc-500",
							children: [
								"(",
								plan.slug,
								")"
							]
						})
					]
				}), plan.description && /* @__PURE__ */ jsx("p", {
					className: "mt-0.5 text-zinc-600",
					children: plan.description
				})] }), /* @__PURE__ */ jsxs("div", {
					className: "rounded bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 ring-1 ring-zinc-200",
					children: [
						STRINGS.credits.pegTitle,
						":",
						" ",
						/* @__PURE__ */ jsx("strong", { children: activePeg ? `${microCentsToUsdDisplay(activePeg)} / credit` : "Not set" })
					]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 gap-3 md:grid-cols-3",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "rounded border border-zinc-200 bg-white p-2.5",
						children: [/* @__PURE__ */ jsx("div", {
							className: "font-semibold text-zinc-800",
							children: "Credit Budget Defaults"
						}), !cpd ? /* @__PURE__ */ jsx("p", {
							className: "mt-1 text-zinc-500",
							children: "No credit budget defaults configured."
						}) : /* @__PURE__ */ jsxs("ul", {
							className: "mt-1 space-y-0.5",
							children: [
								/* @__PURE__ */ jsxs("li", { children: [
									"Mode: ",
									/* @__PURE__ */ jsx("strong", { children: cpd.billingMode }),
									" / ",
									cpd.billingPeriod
								] }),
								/* @__PURE__ */ jsxs("li", { children: ["Allotment: ", /* @__PURE__ */ jsx("strong", { children: fmtCredits(cpd.allotmentCredits) })] }),
								/* @__PURE__ */ jsxs("li", { children: ["Overage cap: ", /* @__PURE__ */ jsx("strong", { children: cpd.overageCapCredits ? fmtCredits(cpd.overageCapCredits) : "Unlimited" })] }),
								/* @__PURE__ */ jsxs("li", { children: [
									"Rollover: ",
									cpd.rolloverPercent,
									"%"
								] }),
								cpd.thresholdPercents && cpd.thresholdPercents.length > 0 && /* @__PURE__ */ jsxs("li", { children: [
									"Thresholds: ",
									cpd.thresholdPercents.join("%, "),
									"%"
								] }),
								(cpd.dailyWarningCredits || cpd.dailyCutoffCredits) && /* @__PURE__ */ jsxs("li", { children: [
									"Daily: warn ",
									fmtCredits(cpd.dailyWarningCredits),
									" / stop ",
									fmtCredits(cpd.dailyCutoffCredits)
								] }),
								(cpd.weeklyWarningCredits || cpd.weeklyCutoffCredits) && /* @__PURE__ */ jsxs("li", { children: [
									"Weekly: warn ",
									fmtCredits(cpd.weeklyWarningCredits),
									" / stop ",
									fmtCredits(cpd.weeklyCutoffCredits)
								] })
							]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "rounded border border-zinc-200 bg-white p-2.5",
						children: [/* @__PURE__ */ jsx("div", {
							className: "font-semibold text-zinc-800",
							children: "Fees & Meter Caps"
						}), plan.feeDefaults.length === 0 && plan.meterCapDefaults.length === 0 ? /* @__PURE__ */ jsx("p", {
							className: "mt-1 text-zinc-500",
							children: "No fee or meter cap defaults."
						}) : /* @__PURE__ */ jsxs("ul", {
							className: "mt-1 space-y-0.5",
							children: [plan.feeDefaults.map((f, idx) => /* @__PURE__ */ jsxs("li", { children: [
								"Fee: ",
								/* @__PURE__ */ jsx("strong", { children: f.name }),
								" (",
								centsToUsdDisplay(BigInt(f.amountCents)),
								" · ",
								f.cadence,
								")"
							] }, `fee-${idx}`)), plan.meterCapDefaults.map((c, idx) => /* @__PURE__ */ jsxs("li", { children: [
								"Cap: ",
								/* @__PURE__ */ jsx("span", {
									className: "font-mono",
									children: c.meterSlug
								}),
								" (",
								c.window,
								" · soft ",
								c.softCap ?? "—",
								" / hard ",
								c.hardCap ?? "—",
								c.enforceHardCap ? " · 429" : "",
								")"
							] }, `cap-${idx}`))]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "rounded border border-zinc-200 bg-white p-2.5",
						children: [/* @__PURE__ */ jsx("div", {
							className: "font-semibold text-zinc-800",
							children: "Entitlements"
						}), entEntries.length === 0 ? /* @__PURE__ */ jsx("p", {
							className: "mt-1 text-zinc-500",
							children: "No feature entitlements configured."
						}) : /* @__PURE__ */ jsx("ul", {
							className: "mt-1 space-y-0.5",
							children: entEntries.map(([k, v]) => /* @__PURE__ */ jsxs("li", { children: [
								/* @__PURE__ */ jsx("span", {
									className: "font-mono",
									children: k
								}),
								": ",
								/* @__PURE__ */ jsx("strong", { children: formatEntitlementValue(v) })
							] }, k))
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "rounded border border-zinc-200 bg-white p-2.5",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "mb-1.5 flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ jsx("span", {
							className: "font-semibold text-zinc-800",
							children: "Models & Pricing"
						}), /* @__PURE__ */ jsx("span", {
							className: "text-[11px] text-zinc-500",
							children: allowedKeys ? `Restricted to ${allowedKeys.size} allowed model(s)` : "All published models (unrestricted)"
						})]
					}),
					(publicModels.isPending || publishedCards.isPending) && /* @__PURE__ */ jsx("p", {
						className: "text-zinc-500",
						children: STRINGS.state.loading
					}),
					!publishedCards.isPending && resolvedCards.length === 0 && /* @__PURE__ */ jsx("p", {
						className: "text-zinc-500",
						children: "No matching published model rate cards."
					}),
					resolvedCards.length > 0 && /* @__PURE__ */ jsx("ul", {
						className: "divide-y divide-zinc-100",
						children: resolvedCards.map((c) => {
							const key = `${c.llmSlug}/${c.modelSlug}`;
							const cost = priceByKey.get(key);
							return /* @__PURE__ */ jsxs("li", {
								className: "flex flex-wrap items-center justify-between gap-2 py-1.5",
								children: [/* @__PURE__ */ jsxs("div", { children: [
									/* @__PURE__ */ jsx("span", {
										className: "font-mono font-medium text-zinc-900",
										children: key
									}),
									" ",
									/* @__PURE__ */ jsxs("span", {
										className: "text-[11px] text-zinc-500",
										children: ["v", c.version]
									})
								] }), /* @__PURE__ */ jsxs("div", {
									className: "flex flex-wrap gap-3 text-[11px]",
									children: [
										cost && /* @__PURE__ */ jsxs("span", { children: [
											"Vendor: in ",
											centsToUsdDisplay(cost.inputMicroCentsPerToken),
											" · out ",
											centsToUsdDisplay(cost.outputMicroCentsPerToken),
											" / 1M"
										] }),
										activePeg && /* @__PURE__ */ jsxs("span", { children: [
											"Client: in ",
											/* @__PURE__ */ jsx("strong", { children: centsToUsdDisplay(tokensPerCreditToUsdPer1M(c.inPerCredit, activePeg)) }),
											" · out",
											" ",
											/* @__PURE__ */ jsx("strong", { children: centsToUsdDisplay(tokensPerCreditToUsdPer1M(c.outPerCredit, activePeg)) }),
											" / 1M"
										] }),
										c.computedBlendedMarginBps !== null && /* @__PURE__ */ jsx("span", {
											className: "font-medium text-emerald-700",
											children: formatMarginReadout(c.computedBlendedMarginBps)
										})
									]
								})]
							}, c.id);
						})
					})
				]
			})
		]
	});
}
// src/components/admin/AdminConsole/PlansTab/index.tsx
function formatCadenceShort(cadence) {
	if (cadence === "MONTHLY") return "/mo";
	if (cadence === "QUARTERLY") return "/qtr";
	if (cadence === "ANNUAL" || cadence === "ANNUALLY") return "/yr";
	if (cadence === "ONE_TIME") return " once";
	return ` ${cadence.toLowerCase()}`;
}
function PlansTab() {
	const plans = usePlans();
	const meters = useMeters();
	const activePeg = useCreditPeg().data?.creditValueMicroCents ?? null;
	const createPlan = useCreatePlan();
	const updatePlan = useUpdatePlan();
	const deletePlan = useDeletePlan();
	const [editingId, setEditingId] = useState(null);
	const [slug, setSlug] = useState("");
	const [slugEdited, setSlugEdited] = useState(false);
	const [name, setName] = useState("");
	const [description, setDescription] = useState("");
	const [includeCreditDefaults, setIncludeCreditDefaults] = useState(false);
	const [billingMode, setBillingMode] = useState(BillingModeENUM.PREPAID);
	const [billingPeriod, setBillingPeriod] = useState(CreditBillingPeriodENUM.MONTHLY);
	const [allotmentCredits, setAllotmentCredits] = useState("5000");
	const [overageCapCredits, setOverageCapCredits] = useState("");
	const [allotmentUsd, setAllotmentUsd] = useState("50.00");
	const [overageCapUsd, setOverageCapUsd] = useState("");
	const [dirtyUsd, setDirtyUsd] = useState({});
	const [rolloverPercent, setRolloverPercent] = useState("0");
	const [thresholdPercentsRaw, setThresholdPercentsRaw] = useState("80,95");
	const [feeDefaults, setFeeDefaults] = useState([]);
	const [capDefaults, setCapDefaults] = useState([]);
	const [entitlementRows, setEntitlementRows] = useState([]);
	const [expandedPlanId, setExpandedPlanId] = useState(null);
	const [error, setError] = useState(null);
	const meterOptions = meters.data?.items ?? [];
	const displayedAllotmentUsd = editingId && activePeg && !dirtyUsd.allotment ? centsToUsdInput(creditsToUsdCents(allotmentCredits || "0", activePeg)) : allotmentUsd;
	const displayedOverageCapUsd = editingId && activePeg && !dirtyUsd.overage ? overageCapCredits ? centsToUsdInput(creditsToUsdCents(overageCapCredits, activePeg)) : "" : overageCapUsd;
	function resetForm() {
		setEditingId(null);
		setSlug("");
		setSlugEdited(false);
		setName("");
		setDescription("");
		setIncludeCreditDefaults(false);
		setBillingMode(BillingModeENUM.PREPAID);
		setBillingPeriod(CreditBillingPeriodENUM.MONTHLY);
		setAllotmentCredits("5000");
		setOverageCapCredits("");
		setAllotmentUsd("50.00");
		setOverageCapUsd("");
		setDirtyUsd({});
		setRolloverPercent("0");
		setThresholdPercentsRaw("80,95");
		setFeeDefaults([]);
		setCapDefaults([]);
		setEntitlementRows([]);
		setError(null);
	}
	function startEdit(plan) {
		setEditingId(plan.id);
		setSlug(plan.slug);
		setSlugEdited(true);
		setName(plan.name);
		setDescription(plan.description ?? "");
		setDirtyUsd({});
		if (plan.creditPolicyDefaults) {
			setIncludeCreditDefaults(true);
			setBillingMode(plan.creditPolicyDefaults.billingMode ?? BillingModeENUM.PREPAID);
			setBillingPeriod(plan.creditPolicyDefaults.billingPeriod ?? CreditBillingPeriodENUM.MONTHLY);
			const rawAllot = plan.creditPolicyDefaults.allotmentCredits ?? "0";
			const rawOverage = plan.creditPolicyDefaults.overageCapCredits ?? "";
			setAllotmentCredits(rawAllot);
			setOverageCapCredits(rawOverage);
			if (activePeg) {
				setAllotmentUsd(centsToUsdInput(creditsToUsdCents(rawAllot, activePeg)));
				setOverageCapUsd(rawOverage ? centsToUsdInput(creditsToUsdCents(rawOverage, activePeg)) : "");
			}
			setRolloverPercent(String(plan.creditPolicyDefaults.rolloverPercent ?? 0));
			setThresholdPercentsRaw((plan.creditPolicyDefaults.thresholdPercents ?? [80, 95]).join(","));
		} else setIncludeCreditDefaults(false);
		setFeeDefaults((plan.feeDefaults ?? []).map((f) => ({
			kind: f.kind,
			cadence: f.cadence,
			sku: f.sku,
			name: f.name,
			...f.currency ? { currency: f.currency } : {},
			amountUsd: centsToUsdInput(f.amountCents)
		})));
		setCapDefaults(plan.meterCapDefaults ?? []);
		setEntitlementRows(recordToEntitlementEntries(plan.entitlements ?? {}));
		setError(null);
	}
	async function handleSubmit(e) {
		e.preventDefault();
		setError(null);
		const rowsList = plans.data?.items ?? [];
		const trimmedSlug = slug.trim() || slugify(name);
		if (!editingId && rowsList.some((p) => p.slug === trimmedSlug)) {
			setError(`Plan slug "${trimmedSlug}" already exists. Choose a different slug.`);
			return;
		}
		const parsedThresholds = thresholdPercentsRaw.split(",").map((s) => Number(s.trim())).filter((n) => Number.isInteger(n) && n >= 1 && n <= 100);
		let resolvedAllotment = allotmentCredits.trim() || "0";
		let resolvedOverage = overageCapCredits.trim() ? overageCapCredits.trim() : null;
		if (includeCreditDefaults && activePeg) {
			if (!editingId || dirtyUsd.allotment) {
				const parsedAllot = parseUsdToCents(allotmentUsd.trim() === "" ? "0" : allotmentUsd);
				if ("error" in parsedAllot) {
					setError(`Allotment: ${usdParseErrorMessage(parsedAllot.error)}`);
					return;
				}
				resolvedAllotment = roundDivBigInt(parsedAllot.cents * MICROS_PER_CENT, BigInt(activePeg)).toString();
			}
			if (billingMode === BillingModeENUM.PREPAID) resolvedOverage = null;
			else if (!editingId || dirtyUsd.overage) {
				if (overageCapUsd.trim() === "") resolvedOverage = null;
				else {
					const parsedOverage = parseUsdToCents(overageCapUsd);
					if ("error" in parsedOverage) {
						setError(`Overage cap: ${usdParseErrorMessage(parsedOverage.error)}`);
						return;
					}
					resolvedOverage = roundDivBigInt(parsedOverage.cents * MICROS_PER_CENT, BigInt(activePeg)).toString();
				}
			}
		}
		const creditPolicyDefaults = includeCreditDefaults ? {
			billingMode,
			billingPeriod,
			allotmentCredits: resolvedAllotment,
			overageCapCredits: billingMode === BillingModeENUM.PREPAID ? null : resolvedOverage,
			rolloverPercent: Number(rolloverPercent) || 0,
			thresholdPercents: parsedThresholds
		} : null;
		const cleanFees = [];
		for (const f of feeDefaults) {
			if (!f.sku.trim() || !f.name.trim()) continue;
			const parsedFee = parseUsdToCents(f.amountUsd.trim() === "" ? "0" : f.amountUsd);
			if ("error" in parsedFee) {
				setError(`Fee "${f.name}": ${usdParseErrorMessage(parsedFee.error)}`);
				return;
			}
			cleanFees.push({
				kind: f.kind,
				cadence: f.cadence,
				sku: f.sku.trim(),
				name: f.name.trim(),
				amountCents: parsedFee.cents.toString(),
				...f.currency ? { currency: f.currency } : {}
			});
		}
		const cleanCaps = capDefaults.filter((c) => c.meterSlug.trim());
		const entitlements = entitlementEntriesToRecord(entitlementRows);
		try {
			if (editingId) await updatePlan.mutateAsync({
				id: editingId,
				body: {
					name: name.trim(),
					description: description.trim() || null,
					creditPolicyDefaults,
					feeDefaults: cleanFees,
					meterCapDefaults: cleanCaps,
					entitlements
				}
			});
			else await createPlan.mutateAsync({
				slug: trimmedSlug,
				name: name.trim(),
				description: description.trim() || null,
				creditPolicyDefaults,
				feeDefaults: cleanFees,
				meterCapDefaults: cleanCaps,
				entitlements
			});
			resetForm();
		} catch (err) {
			setError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	async function handleDelete(id) {
		setError(null);
		try {
			await deletePlan.mutateAsync(id);
		} catch (err) {
			setError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	const rows = plans.data?.items ?? [];
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardTitle, { children: editingId ? STRINGS.plans.editPlan : STRINGS.plans.createPlan }), /* @__PURE__ */ jsxs("form", {
			className: "space-y-4",
			onSubmit: (e) => void handleSubmit(e),
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-1 gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.plans.slug, /* @__PURE__ */ jsx("input", {
								required: true,
								disabled: Boolean(editingId),
								placeholder: "pro",
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm disabled:bg-zinc-100",
								value: slug,
								onChange: (e) => {
									setSlugEdited(true);
									setSlug(e.target.value);
								}
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.plans.name, /* @__PURE__ */ jsx("input", {
								required: true,
								placeholder: "Pro Plan",
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: name,
								onChange: (e) => {
									const nextName = e.target.value;
									setName(nextName);
									if (!editingId && !slugEdited) setSlug(slugify(nextName));
								}
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.plans.description, /* @__PURE__ */ jsx("input", {
								placeholder: "Optional description",
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: description,
								onChange: (e) => setDescription(e.target.value)
							})]
						})
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "rounded-md border border-zinc-200 p-3 space-y-3",
					children: [/* @__PURE__ */ jsxs("label", {
						className: "flex items-center gap-2 text-sm font-medium",
						children: [/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							checked: includeCreditDefaults,
							onChange: (e) => setIncludeCreditDefaults(e.target.checked)
						}), STRINGS.plans.creditDefaultsTitle]
					}), includeCreditDefaults && /* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-2 gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: [STRINGS.credits.billingMode, /* @__PURE__ */ jsxs("select", {
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
									value: billingMode,
									onChange: (e) => setBillingMode(e.target.value),
									children: [/* @__PURE__ */ jsx("option", {
										value: BillingModeENUM.PREPAID,
										children: "PREPAID"
									}), /* @__PURE__ */ jsx("option", {
										value: BillingModeENUM.POSTPAID,
										children: "POSTPAID"
									})]
								})]
							}),
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: [STRINGS.credits.billingPeriod, /* @__PURE__ */ jsxs("select", {
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
									value: billingPeriod,
									onChange: (e) => setBillingPeriod(e.target.value),
									children: [
										/* @__PURE__ */ jsx("option", {
											value: CreditBillingPeriodENUM.MONTHLY,
											children: "MONTHLY"
										}),
										/* @__PURE__ */ jsx("option", {
											value: CreditBillingPeriodENUM.QUARTERLY,
											children: "QUARTERLY"
										}),
										/* @__PURE__ */ jsx("option", {
											value: CreditBillingPeriodENUM.ANNUALLY,
											children: "ANNUALLY"
										})
									]
								})]
							}),
							activePeg ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("div", {
								className: "block text-xs",
								children: [
									/* @__PURE__ */ jsx("label", {
										htmlFor: "plan-allotment-usd",
										className: "block",
										children: STRINGS.credits.allotment
									}),
									/* @__PURE__ */ jsx(UsdInput, {
										id: "plan-allotment-usd",
										className: "mt-1",
										value: displayedAllotmentUsd,
										onChange: (v) => {
											setAllotmentUsd(v);
											setDirtyUsd((prev) => ({
												...prev,
												allotment: true
											}));
										}
									}),
									usdToCreditsString(displayedAllotmentUsd || "0", activePeg) !== null && /* @__PURE__ */ jsxs("span", {
										className: "mt-0.5 block text-xs text-zinc-500",
										children: [
											"= ",
											BigInt(usdToCreditsString(displayedAllotmentUsd || "0", activePeg)).toLocaleString("en-US"),
											" credits"
										]
									})
								]
							}), billingMode === BillingModeENUM.POSTPAID && /* @__PURE__ */ jsxs("div", {
								className: "block text-xs",
								children: [
									/* @__PURE__ */ jsx("label", {
										htmlFor: "plan-overage-usd",
										className: "block",
										children: STRINGS.credits.overageCap
									}),
									/* @__PURE__ */ jsx(UsdInput, {
										id: "plan-overage-usd",
										className: "mt-1",
										placeholder: "Unlimited",
										value: displayedOverageCapUsd,
										onChange: (v) => {
											setOverageCapUsd(v);
											setDirtyUsd((prev) => ({
												...prev,
												overage: true
											}));
										}
									}),
									displayedOverageCapUsd.trim() && usdToCreditsString(displayedOverageCapUsd, activePeg) !== null && /* @__PURE__ */ jsxs("span", {
										className: "mt-0.5 block text-xs text-zinc-500",
										children: [
											"= ",
											BigInt(usdToCreditsString(displayedOverageCapUsd, activePeg)).toLocaleString("en-US"),
											" credits"
										]
									})
								]
							})] }) : /* @__PURE__ */ jsxs(Fragment$1, { children: [
								/* @__PURE__ */ jsx("p", {
									className: "col-span-2 text-xs text-amber-700 sm:col-span-3",
									children: STRINGS.credits.noPegConfigured
								}),
								/* @__PURE__ */ jsxs("label", {
									className: "block text-xs",
									children: [STRINGS.credits.allotmentCredits, /* @__PURE__ */ jsx("input", {
										className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
										value: allotmentCredits,
										onChange: (e) => setAllotmentCredits(e.target.value)
									})]
								}),
								billingMode === BillingModeENUM.POSTPAID && /* @__PURE__ */ jsxs("label", {
									className: "block text-xs",
									children: [STRINGS.credits.overageCapCredits, /* @__PURE__ */ jsx("input", {
										className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
										value: overageCapCredits,
										onChange: (e) => setOverageCapCredits(e.target.value)
									})]
								})
							] }),
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: [STRINGS.credits.rolloverPercent, /* @__PURE__ */ jsx("input", {
									type: "number",
									min: 0,
									max: 100,
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
									value: rolloverPercent,
									onChange: (e) => setRolloverPercent(e.target.value)
								})]
							}),
							/* @__PURE__ */ jsxs("label", {
								className: "block text-xs",
								children: [STRINGS.credits.thresholdPercents, /* @__PURE__ */ jsx("input", {
									className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
									value: thresholdPercentsRaw,
									onChange: (e) => setThresholdPercentsRaw(e.target.value)
								})]
							})
						]
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "rounded-md border border-zinc-200 p-3 space-y-2",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ jsx("span", {
							className: "text-sm font-medium",
							children: STRINGS.plans.feeDefaultsTitle
						}), /* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "sm",
							variant: "secondary",
							onClick: () => setFeeDefaults((prev) => [...prev, {
								kind: ChargeKindENUM.BASE_FEE,
								cadence: ChargeCadenceENUM.MONTHLY,
								sku: "",
								name: "",
								amountUsd: ""
							}]),
							children: STRINGS.plans.addFeeDefault
						})]
					}), feeDefaults.map((f, idx) => /* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-2 gap-2 sm:grid-cols-6 items-end",
						children: [
							/* @__PURE__ */ jsxs("select", {
								"aria-label": `Fee kind ${idx + 1}`,
								className: "box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs",
								value: f.kind,
								onChange: (e) => setFeeDefaults((prev) => prev.map((row, i) => i === idx ? {
									...row,
									kind: e.target.value
								} : row)),
								children: [/* @__PURE__ */ jsx("option", {
									value: ChargeKindENUM.BASE_FEE,
									children: "BASE_FEE"
								}), /* @__PURE__ */ jsx("option", {
									value: ChargeKindENUM.FLAT_FEE,
									children: "FLAT_FEE"
								})]
							}),
							/* @__PURE__ */ jsxs("select", {
								"aria-label": `Fee cadence ${idx + 1}`,
								className: "box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs",
								value: f.cadence,
								onChange: (e) => setFeeDefaults((prev) => prev.map((row, i) => i === idx ? {
									...row,
									cadence: e.target.value
								} : row)),
								children: [
									/* @__PURE__ */ jsx("option", {
										value: ChargeCadenceENUM.MONTHLY,
										children: "MONTHLY"
									}),
									/* @__PURE__ */ jsx("option", {
										value: ChargeCadenceENUM.QUARTERLY,
										children: "QUARTERLY"
									}),
									/* @__PURE__ */ jsx("option", {
										value: ChargeCadenceENUM.ANNUALLY,
										children: "ANNUALLY"
									}),
									/* @__PURE__ */ jsx("option", {
										value: ChargeCadenceENUM.ONE_TIME,
										children: "ONE_TIME"
									})
								]
							}),
							/* @__PURE__ */ jsx("input", {
								"aria-label": `Fee SKU ${idx + 1}`,
								placeholder: "SKU",
								className: "box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs",
								value: f.sku,
								onChange: (e) => setFeeDefaults((prev) => prev.map((row, i) => i === idx ? {
									...row,
									sku: e.target.value
								} : row))
							}),
							/* @__PURE__ */ jsx("input", {
								"aria-label": `Fee name ${idx + 1}`,
								placeholder: "Name",
								className: "box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs",
								value: f.name,
								onChange: (e) => setFeeDefaults((prev) => prev.map((row, i) => i === idx ? {
									...row,
									name: e.target.value
								} : row))
							}),
							/* @__PURE__ */ jsx(UsdInput, {
								ariaLabel: `Fee amount ${idx + 1}`,
								placeholder: "0.00",
								value: f.amountUsd,
								onChange: (raw) => {
									setFeeDefaults((prev) => prev.map((row, i) => i === idx ? {
										...row,
										amountUsd: raw
									} : row));
								}
							}),
							/* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "sm",
								variant: "ghost",
								onClick: () => setFeeDefaults((prev) => prev.filter((_, i) => i !== idx)),
								children: STRINGS.targets.remove
							})
						]
					}, idx))]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "rounded-md border border-zinc-200 p-3 space-y-2",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ jsx("span", {
							className: "text-sm font-medium",
							children: STRINGS.plans.capDefaultsTitle
						}), /* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "sm",
							variant: "secondary",
							onClick: () => setCapDefaults((prev) => [...prev, {
								meterSlug: meterOptions[0]?.slug ?? "",
								window: MeterCapWindowENUM.MONTH,
								softCap: "",
								hardCap: "",
								enforceHardCap: false
							}]),
							children: STRINGS.plans.addCapDefault
						})]
					}), capDefaults.map((c, idx) => /* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-2 gap-2 sm:grid-cols-6 items-center",
						children: [
							meterOptions.length > 0 ? /* @__PURE__ */ jsxs("select", {
								"aria-label": `Cap meter ${idx + 1}`,
								className: "box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs",
								value: c.meterSlug,
								onChange: (e) => setCapDefaults((prev) => prev.map((row, i) => i === idx ? {
									...row,
									meterSlug: e.target.value
								} : row)),
								children: [/* @__PURE__ */ jsx("option", {
									value: "",
									children: "Select meter…"
								}), meterOptions.map((m) => /* @__PURE__ */ jsx("option", {
									value: m.slug,
									children: m.slug
								}, m.id))]
							}) : /* @__PURE__ */ jsx("input", {
								"aria-label": `Cap meter ${idx + 1}`,
								placeholder: "meter-slug",
								className: "box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs",
								value: c.meterSlug,
								onChange: (e) => setCapDefaults((prev) => prev.map((row, i) => i === idx ? {
									...row,
									meterSlug: e.target.value
								} : row))
							}),
							/* @__PURE__ */ jsxs("select", {
								"aria-label": `Cap window ${idx + 1}`,
								className: "box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs",
								value: c.window,
								onChange: (e) => setCapDefaults((prev) => prev.map((row, i) => i === idx ? {
									...row,
									window: e.target.value
								} : row)),
								children: [
									/* @__PURE__ */ jsx("option", {
										value: MeterCapWindowENUM.DAY,
										children: "DAY"
									}),
									/* @__PURE__ */ jsx("option", {
										value: MeterCapWindowENUM.WEEK,
										children: "WEEK"
									}),
									/* @__PURE__ */ jsx("option", {
										value: MeterCapWindowENUM.MONTH,
										children: "MONTH"
									}),
									/* @__PURE__ */ jsx("option", {
										value: MeterCapWindowENUM.PERIOD,
										children: "PERIOD"
									})
								]
							}),
							/* @__PURE__ */ jsx("input", {
								"aria-label": `Cap soft ${idx + 1}`,
								placeholder: "Soft cap",
								className: "box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs",
								value: c.softCap ?? "",
								onChange: (e) => setCapDefaults((prev) => prev.map((row, i) => i === idx ? {
									...row,
									softCap: e.target.value
								} : row))
							}),
							/* @__PURE__ */ jsx("input", {
								"aria-label": `Cap hard ${idx + 1}`,
								placeholder: "Hard cap",
								className: "box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs",
								value: c.hardCap ?? "",
								onChange: (e) => setCapDefaults((prev) => prev.map((row, i) => i === idx ? {
									...row,
									hardCap: e.target.value
								} : row))
							}),
							/* @__PURE__ */ jsxs("label", {
								className: "flex items-center gap-1 text-xs",
								children: [/* @__PURE__ */ jsx("input", {
									type: "checkbox",
									checked: Boolean(c.enforceHardCap),
									onChange: (e) => setCapDefaults((prev) => prev.map((row, i) => i === idx ? {
										...row,
										enforceHardCap: e.target.checked
									} : row))
								}), "429"]
							}),
							/* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "sm",
								variant: "ghost",
								onClick: () => setCapDefaults((prev) => prev.filter((_, i) => i !== idx)),
								children: STRINGS.targets.remove
							})
						]
					}, idx))]
				}),
				/* @__PURE__ */ jsx(FeatureEntitlementsEditor, {
					idPrefix: "plans-tab",
					value: entitlementRows,
					onChange: setEntitlementRows
				}),
				error && /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "text-sm text-red-700",
					children: error
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ jsx(Button, {
						type: "submit",
						disabled: createPlan.isPending || updatePlan.isPending,
						children: editingId ? STRINGS.targets.saveChanges : STRINGS.plans.createPlan
					}), editingId && /* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "secondary",
						onClick: resetForm,
						children: STRINGS.targets.cancelEdit
					})]
				})
			]
		})] }), /* @__PURE__ */ jsxs(Card, { children: [
			/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.plans.title }),
			plans.isPending && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-zinc-500",
				children: STRINGS.state.loading
			}),
			plans.isError && /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "text-sm text-red-700",
				children: STRINGS.state.networkError
			}),
			!plans.isPending && !plans.isError && rows.length === 0 && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-zinc-500",
				children: STRINGS.state.empty
			}),
			rows.length > 0 && /* @__PURE__ */ jsxs("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ jsx("thead", {
					className: "text-left text-xs uppercase text-zinc-500",
					children: /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.slug
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.name
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: "Credits"
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: "Fees"
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: "Caps"
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: "Flags"
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.status
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: "Actions"
						})
					] })
				}), /* @__PURE__ */ jsx("tbody", { children: rows.map((p) => {
					const isExpanded = expandedPlanId === p.id;
					return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("tr", {
						className: "border-t border-zinc-200",
						children: [
							/* @__PURE__ */ jsx("td", {
								className: "py-1 font-mono text-xs",
								children: p.slug
							}),
							/* @__PURE__ */ jsx("td", { children: p.name }),
							/* @__PURE__ */ jsx("td", { children: p.creditPolicyDefaults?.allotmentCredits ? /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", { children: activePeg ? centsToUsdDisplay(creditsToUsdCents(p.creditPolicyDefaults.allotmentCredits, activePeg)) : `${p.creditPolicyDefaults.allotmentCredits} credits` }), (p.creditPolicyDefaults.billingMode || p.creditPolicyDefaults.billingPeriod) && /* @__PURE__ */ jsxs("span", {
								className: "ml-1 text-xs text-zinc-500",
								children: [
									"· ",
									p.creditPolicyDefaults.billingMode?.toLowerCase() ?? "",
									p.creditPolicyDefaults.billingPeriod ? formatCadenceShort(p.creditPolicyDefaults.billingPeriod) : ""
								]
							})] }) : "—" }),
							/* @__PURE__ */ jsx("td", {
								className: "text-xs text-zinc-600",
								children: p.feeDefaults.length > 0 ? p.feeDefaults.map((f) => `${centsToUsdDisplay(BigInt(f.amountCents))}${formatCadenceShort(f.cadence)}`).join(", ") : "—"
							}),
							/* @__PURE__ */ jsx("td", { children: p.meterCapDefaults.length }),
							/* @__PURE__ */ jsx("td", { children: Object.keys(p.entitlements).length }),
							/* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("span", {
								className: `rounded-full px-2 py-0.5 text-xs font-medium ${p.isActive ? "bg-emerald-100 text-emerald-800" : "bg-zinc-200 text-zinc-700"}`,
								children: p.isActive ? STRINGS.fields.active : STRINGS.fields.inactive
							}) }),
							/* @__PURE__ */ jsx("td", {
								className: "py-1 text-right",
								children: /* @__PURE__ */ jsxs("div", {
									className: "inline-flex gap-1",
									children: [
										/* @__PURE__ */ jsx(Button, {
											size: "sm",
											variant: "ghost",
											type: "button",
											onClick: () => setExpandedPlanId(isExpanded ? null : p.id),
											children: isExpanded ? "Hide setup" : "View setup"
										}),
										/* @__PURE__ */ jsx(Button, {
											size: "sm",
											variant: "ghost",
											type: "button",
											onClick: () => startEdit(p),
											children: STRINGS.targets.editTarget
										}),
										/* @__PURE__ */ jsx(Button, {
											size: "sm",
											variant: "ghost",
											type: "button",
											onClick: () => void updatePlan.mutateAsync({
												id: p.id,
												body: { isActive: !p.isActive }
											}),
											children: p.isActive ? STRINGS.targets.deactivate : STRINGS.targets.activate
										}),
										/* @__PURE__ */ jsx(Button, {
											size: "sm",
											variant: "ghost",
											type: "button",
											onClick: () => void handleDelete(p.id),
											children: STRINGS.cta.delete
										})
									]
								})
							})
						]
					}), isExpanded && /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", {
						colSpan: 8,
						className: "py-2",
						children: /* @__PURE__ */ jsx(PlanFullSetupView, {
							plan: p,
							activePeg
						})
					}) })] }, p.id);
				}) })]
			})
		] })]
	});
}
// src/components/admin/AdminConsole/CreditPricingTab/index.tsx
function MarginReadoutPanel({ rateCardId }) {
	const readout = useCreditRateCardMarginReadout(rateCardId);
	if (readout.isPending) return /* @__PURE__ */ jsx("p", {
		className: "text-xs text-zinc-500",
		children: STRINGS.state.loading
	});
	if (readout.isError || !readout.data) return /* @__PURE__ */ jsx("p", {
		className: "text-xs text-red-700",
		role: "alert",
		children: parseTokenSvcError(readout.error).message || STRINGS.state.networkError
	});
	const d = readout.data;
	return /* @__PURE__ */ jsxs("div", {
		className: "rounded-md bg-zinc-50 p-3 text-xs",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "mb-2 flex flex-wrap items-center gap-2",
			children: [
				/* @__PURE__ */ jsxs("span", {
					className: "font-semibold",
					children: [
						d.slug,
						"@",
						d.version
					]
				}),
				/* @__PURE__ */ jsx("span", {
					className: `rounded-full px-2 py-0.5 font-medium ${d.admissible ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`,
					children: d.admissible ? STRINGS.credits.admissible : STRINGS.credits.belowFloor
				}),
				/* @__PURE__ */ jsxs("span", { children: [
					STRINGS.credits.blendedMargin,
					": ",
					formatMarginReadout(d.blendedMarginBps)
				] })
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
			children: [
				/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("span", {
						className: "text-zinc-500",
						children: [STRINGS.fields.in, ":"]
					}),
					" ",
					formatMarginReadout(d.perTypeMarginBps.input)
				] }),
				/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("span", {
						className: "text-zinc-500",
						children: [STRINGS.fields.out, ":"]
					}),
					" ",
					formatMarginReadout(d.perTypeMarginBps.output)
				] }),
				/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("span", {
						className: "text-zinc-500",
						children: [STRINGS.fields.cr, ":"]
					}),
					" ",
					formatMarginReadout(d.perTypeMarginBps.cacheRead)
				] }),
				/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("span", {
						className: "text-zinc-500",
						children: [STRINGS.fields.cw, ":"]
					}),
					" ",
					formatMarginReadout(d.perTypeMarginBps.cacheWrite)
				] })
			]
		})]
	});
}
function RatePreviewHint({ rawUsd, pegMicroCents }) {
	if (!rawUsd.trim() || !pegMicroCents || isZeroUsd(rawUsd)) return null;
	const res = usdPer1MToTokensPerCredit(rawUsd, pegMicroCents);
	if ("error" in res) return null;
	const parsed = parseUsdToCents(rawUsd);
	const roundedDiff = !("error" in parsed) && parsed.cents !== res.effectiveCentsPer1M;
	return /* @__PURE__ */ jsxs("span", {
		className: "mt-1 block text-xs text-zinc-500",
		children: [
			"= ",
			res.tokensPerCredit.toLocaleString("en-US"),
			" tok/credit",
			roundedDiff ? ` (≈ ${centsToUsdDisplay(res.effectiveCentsPer1M)} / 1M)` : ""
		]
	});
}
function formatCardClientRates(card, pegMicroCents) {
	const entries = [
		["in", tokensPerCreditToUsdPer1M(card.inPerCredit, pegMicroCents)],
		["out", tokensPerCreditToUsdPer1M(card.outPerCredit, pegMicroCents)],
		["cr", tokensPerCreditToUsdPer1M(card.cacheReadPerCredit, pegMicroCents)],
		["cw", tokensPerCreditToUsdPer1M(card.cacheWritePerCredit, pegMicroCents)]
	];
	const nonZero = entries.filter(([, cents]) => cents > 0n);
	return (nonZero.length > 0 ? nonZero : entries).map(([lbl, cents]) => `${lbl} ${centsToUsdDisplay(cents)}`).join(" · ");
}
function rateFieldError(rawUsd, pegMicroCents, allowZero = false) {
	if (!rawUsd.trim() || !pegMicroCents) return null;
	const parsed = parseUsdToCents(rawUsd);
	if ("error" in parsed) return usdParseErrorMessage(parsed.error);
	const res = usdPer1MToTokensPerCredit(rawUsd, pegMicroCents, { allowZero });
	if (!("error" in res)) return null;
	if (res.error === "EXCEEDS_PEG") return STRINGS.money.exceedsPeg;
	if (res.error === "ZERO_RATE") return "Enter a rate greater than $0.00.";
	return STRINGS.money.notANumber;
}
function CreditPricingTab() {
	const uid = useId();
	const peg = useCreditPeg();
	const setPeg = useSetCreditPeg();
	const [pegValue, setPegValue] = useState("");
	const [pegEffectiveFrom, setPegEffectiveFrom] = useState(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 16));
	const [pegError, setPegError] = useState(null);
	const [statusFilter, setStatusFilter] = useState("");
	const rateCards = useCreditRateCards(statusFilter ? { status: statusFilter } : {});
	const createCard = useCreateCreditRateCard();
	const deleteCard = useDeleteCreditRateCard();
	const publishCard = usePublishCreditRateCard();
	const retireCard = useRetireCreditRateCard();
	const [inspectId, setInspectId] = useState(null);
	const [cardError, setCardError] = useState(null);
	const [slug, setSlug] = useState("");
	const [version, setVersion] = useState("1.0");
	const [llmSlug, setLlmSlug] = useState("");
	const [modelSlug, setModelSlug] = useState("");
	const [inUsd, setInUsd] = useState("");
	const [outUsd, setOutUsd] = useState("");
	const [cacheReadUsd, setCacheReadUsd] = useState("");
	const [cacheWriteUsd, setCacheWriteUsd] = useState("");
	const [targetMarkupPct, setTargetMarkupPct] = useState("50");
	const [floorMarkupPct, setFloorMarkupPct] = useState("20");
	const [rateChangeNote, setRateChangeNote] = useState("");
	const catalogModels = useCatalogModels({ enabled: true });
	const matchedModel = useMemo(() => (catalogModels.data?.items ?? []).find((m) => m.slug === modelSlug.trim() && (!llmSlug.trim() || m.llm?.slug === llmSlug.trim())), [
		catalogModels.data?.items,
		llmSlug,
		modelSlug
	]);
	const matchedPrices = useModelPriceHistory(matchedModel && !matchedModel.currentPrice ? matchedModel.id : "");
	const currentCost = useMemo(() => matchedModel?.currentPrice ?? (matchedPrices.data?.items ?? []).find((p) => p.effectiveTo === null) ?? null, [matchedModel?.currentPrice, matchedPrices.data?.items]);
	const defaultBounds = useMemo(() => periodBoundsUtc("month", /* @__PURE__ */ new Date()), []);
	const [reconFrom, setReconFrom] = useState(defaultBounds.start.toISOString());
	const [reconTo, setReconTo] = useState(defaultBounds.end.toISOString());
	const [groupBy, setGroupBy] = useState("model");
	const recon = useCreditReconciliation({
		from: reconFrom,
		to: reconTo,
		groupBy
	});
	const activePegMicroCents = peg.data?.creditValueMicroCents ?? null;
	const inErr = rateFieldError(inUsd, activePegMicroCents);
	const outErr = rateFieldError(outUsd, activePegMicroCents);
	const crErr = rateFieldError(cacheReadUsd, activePegMicroCents, true);
	const cwErr = rateFieldError(cacheWriteUsd, activePegMicroCents, true);
	const hasRateError = Boolean(inErr || outErr || crErr || cwErr);
	const parsedFloorMarkup = floorMarkupPct.trim() === "" ? NaN : Number(floorMarkupPct);
	const floorBps = Number.isFinite(parsedFloorMarkup) ? markupPctToBps(parsedFloorMarkup) : 12e3;
	const isBelowFloor = useMemo(() => {
		if (!currentCost || !activePegMicroCents) return false;
		const checks = [
			[inUsd, currentCost.inputMicroCentsPerToken],
			[outUsd, currentCost.outputMicroCentsPerToken],
			[cacheReadUsd, currentCost.cacheReadMicroCentsPerToken],
			[cacheWriteUsd, currentCost.cacheWriteMicroCentsPerToken]
		];
		for (const [usd, costMicroStr] of checks) {
			if (!usd.trim()) continue;
			const conv = usdPer1MToTokensPerCredit(usd, activePegMicroCents);
			if ("error" in conv) continue;
			const costCents = BigInt(costMicroStr);
			if (costCents <= 0n) continue;
			if (conv.effectiveCentsPer1M * 10000n < costCents * BigInt(floorBps)) return true;
		}
		return false;
	}, [
		currentCost,
		activePegMicroCents,
		inUsd,
		outUsd,
		cacheReadUsd,
		cacheWriteUsd,
		floorBps
	]);
	async function handleSetPeg(e) {
		e.preventDefault();
		setPegError(null);
		const parsed = parseUsdToCents(pegValue);
		if ("error" in parsed) {
			setPegError(usdParseErrorMessage(parsed.error));
			return;
		}
		if (parsed.cents < 1n) {
			setPegError(STRINGS.money.minAmount("0.01"));
			return;
		}
		try {
			await setPeg.mutateAsync({
				creditValueMicroCents: (parsed.cents * MICROS_PER_CENT).toString(),
				effectiveFrom: new Date(pegEffectiveFrom).toISOString()
			});
			setPegValue("");
		} catch (err) {
			setPegError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	async function handleCreateCard(e) {
		e.preventDefault();
		setCardError(null);
		if (!activePegMicroCents) {
			setCardError(STRINGS.credits.setPegFirst);
			return;
		}
		const rIn = usdPer1MToTokensPerCredit(inUsd, activePegMicroCents);
		const rOut = usdPer1MToTokensPerCredit(outUsd, activePegMicroCents);
		const rCr = usdPer1MToTokensPerCredit(cacheReadUsd.trim() || "0.00", activePegMicroCents, { allowZero: true });
		const rCw = usdPer1MToTokensPerCredit(cacheWriteUsd.trim() || "0.00", activePegMicroCents, { allowZero: true });
		if ("error" in rIn || "error" in rOut || "error" in rCr || "error" in rCw) {
			setCardError("Check client token rates above.");
			return;
		}
		const tMarkup = targetMarkupPct.trim() === "" ? NaN : Number(targetMarkupPct);
		const fMarkup = floorMarkupPct.trim() === "" ? NaN : Number(floorMarkupPct);
		if (!Number.isFinite(tMarkup) || !Number.isFinite(fMarkup)) {
			setCardError("Enter valid markup percentages.");
			return;
		}
		if (tMarkup < fMarkup) {
			setCardError("Target markup % must be greater than or equal to minimum markup %.");
			return;
		}
		try {
			await createCard.mutateAsync({
				slug: slug.trim(),
				version: version.trim(),
				llmSlug: llmSlug.trim(),
				modelSlug: modelSlug.trim(),
				inPerCredit: rIn.tokensPerCredit,
				outPerCredit: rOut.tokensPerCredit,
				cacheReadPerCredit: rCr.tokensPerCredit,
				cacheWritePerCredit: rCw.tokensPerCredit,
				marginTargetBps: markupPctToBps(tMarkup),
				marginFloorBps: markupPctToBps(fMarkup),
				rateChangeNote: rateChangeNote.trim() || void 0
			});
			setSlug("");
			setRateChangeNote("");
		} catch (err) {
			setCardError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	async function handlePublish(id, revision) {
		setCardError(null);
		try {
			await publishCard.mutateAsync({
				id,
				body: { expectedRevision: revision }
			});
		} catch (err) {
			setCardError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	async function handleRetire(id) {
		setCardError(null);
		try {
			await retireCard.mutateAsync(id);
		} catch (err) {
			setCardError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	async function handleDelete(id) {
		setCardError(null);
		try {
			await deleteCard.mutateAsync(id);
			if (inspectId === id) setInspectId(null);
		} catch (err) {
			setCardError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	const cards = rateCards.data?.items ?? [];
	const reconItems = recon.data?.items ?? [];
	const pegInputId = `${uid}-peg`;
	const inInputId = `${uid}-in`;
	const outInputId = `${uid}-out`;
	const crInputId = `${uid}-cr`;
	const cwInputId = `${uid}-cw`;
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.credits.pegTitle }),
				peg.isPending && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.loading
				}),
				peg.isError && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-red-700",
					role: "alert",
					children: STRINGS.state.networkError
				}),
				!peg.isPending && !peg.isError && /* @__PURE__ */ jsxs("div", {
					className: "mb-3 text-sm",
					children: [/* @__PURE__ */ jsx("p", { children: peg.data ? `${microCentsToUsdDisplay(peg.data.creditValueMicroCents)} / credit` : STRINGS.credits.noPegConfigured }), peg.data && hasSubCentMicroRemainder(peg.data.creditValueMicroCents) && /* @__PURE__ */ jsx("p", {
						className: "text-xs text-amber-700",
						children: STRINGS.credits.subCentPegNote
					})]
				}),
				/* @__PURE__ */ jsxs("form", {
					className: "flex flex-wrap items-end gap-3",
					onSubmit: (e) => void handleSetPeg(e),
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "block w-44 text-sm",
							children: [/* @__PURE__ */ jsx("label", {
								htmlFor: pegInputId,
								className: "block",
								children: STRINGS.credits.pegMicroCents
							}), /* @__PURE__ */ jsx(UsdInput, {
								id: pegInputId,
								required: true,
								minCents: 1n,
								className: "mt-1",
								placeholder: "0.01",
								value: pegValue,
								onChange: setPegValue
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-sm",
							children: [STRINGS.credits.effectiveFrom, /* @__PURE__ */ jsx("input", {
								required: true,
								type: "datetime-local",
								className: "mt-1 block h-9 rounded-md border border-zinc-300 px-3",
								value: pegEffectiveFrom,
								onChange: (e) => setPegEffectiveFrom(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: setPeg.isPending || !pegValue.trim(),
							children: STRINGS.credits.setPeg
						})
					]
				}),
				pegError && /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "mt-2 text-sm text-red-700",
					children: pegError
				})
			] }),
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsxs("div", {
					className: "mb-3 flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.credits.rateCardsTitle }), /* @__PURE__ */ jsxs("select", {
						"aria-label": STRINGS.fields.status,
						className: "h-9 rounded-md border border-zinc-300 px-3 text-sm",
						value: statusFilter,
						onChange: (e) => setStatusFilter(e.target.value),
						children: [
							/* @__PURE__ */ jsx("option", {
								value: "",
								children: STRINGS.cta.all
							}),
							/* @__PURE__ */ jsx("option", {
								value: CreditRateCardStatusENUM.DRAFT,
								children: "DRAFT"
							}),
							/* @__PURE__ */ jsx("option", {
								value: CreditRateCardStatusENUM.PUBLISHED,
								children: "PUBLISHED"
							}),
							/* @__PURE__ */ jsx("option", {
								value: CreditRateCardStatusENUM.RETIRED,
								children: "RETIRED"
							})
						]
					})]
				}),
				!peg.isPending && !activePegMicroCents && /* @__PURE__ */ jsx("p", {
					className: "mb-3 rounded-md bg-amber-50 p-2 text-xs text-amber-800",
					role: "status",
					children: STRINGS.credits.setPegFirst
				}),
				/* @__PURE__ */ jsx("p", {
					className: "mb-3 text-xs text-zinc-600",
					children: STRINGS.credits.rateCardSlugHint
				}),
				/* @__PURE__ */ jsxs("form", {
					className: "mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4",
					onSubmit: (e) => void handleCreateCard(e),
					children: [
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.credits.rateCardSlugLabel, /* @__PURE__ */ jsx("input", {
								required: true,
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: slug,
								onChange: (e) => setSlug(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.credits.version, /* @__PURE__ */ jsx("input", {
								required: true,
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: version,
								onChange: (e) => setVersion(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.credits.llmSlug, /* @__PURE__ */ jsx("input", {
								required: true,
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: llmSlug,
								onChange: (e) => setLlmSlug(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.credits.modelSlug, /* @__PURE__ */ jsx("input", {
								required: true,
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: modelSlug,
								onChange: (e) => setModelSlug(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "block text-xs",
							children: [
								/* @__PURE__ */ jsx("label", {
									htmlFor: inInputId,
									className: "block",
									children: STRINGS.credits.inPerCredit
								}),
								/* @__PURE__ */ jsx(UsdInput, {
									id: inInputId,
									required: true,
									className: "mt-1",
									value: inUsd,
									onChange: setInUsd,
									error: inErr
								}),
								/* @__PURE__ */ jsx(RatePreviewHint, {
									rawUsd: inUsd,
									pegMicroCents: activePegMicroCents
								})
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "block text-xs",
							children: [
								/* @__PURE__ */ jsx("label", {
									htmlFor: outInputId,
									className: "block",
									children: STRINGS.credits.outPerCredit
								}),
								/* @__PURE__ */ jsx(UsdInput, {
									id: outInputId,
									required: true,
									className: "mt-1",
									value: outUsd,
									onChange: setOutUsd,
									error: outErr
								}),
								/* @__PURE__ */ jsx(RatePreviewHint, {
									rawUsd: outUsd,
									pegMicroCents: activePegMicroCents
								})
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "block text-xs",
							children: [
								/* @__PURE__ */ jsx("label", {
									htmlFor: crInputId,
									className: "block",
									children: STRINGS.credits.cacheReadPerCredit
								}),
								/* @__PURE__ */ jsx(UsdInput, {
									id: crInputId,
									className: "mt-1",
									value: cacheReadUsd,
									onChange: setCacheReadUsd,
									error: crErr
								}),
								/* @__PURE__ */ jsx(RatePreviewHint, {
									rawUsd: cacheReadUsd,
									pegMicroCents: activePegMicroCents
								})
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "block text-xs",
							children: [
								/* @__PURE__ */ jsx("label", {
									htmlFor: cwInputId,
									className: "block",
									children: STRINGS.credits.cacheWritePerCredit
								}),
								/* @__PURE__ */ jsx(UsdInput, {
									id: cwInputId,
									className: "mt-1",
									value: cacheWriteUsd,
									onChange: setCacheWriteUsd,
									error: cwErr
								}),
								/* @__PURE__ */ jsx(RatePreviewHint, {
									rawUsd: cacheWriteUsd,
									pegMicroCents: activePegMicroCents
								})
							]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.credits.marginTargetBps, /* @__PURE__ */ jsx("input", {
								required: true,
								inputMode: "decimal",
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: targetMarkupPct,
								onChange: (e) => setTargetMarkupPct(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.credits.marginFloorBps, /* @__PURE__ */ jsx("input", {
								required: true,
								inputMode: "decimal",
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: floorMarkupPct,
								onChange: (e) => setFloorMarkupPct(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "col-span-2 block text-xs",
							children: [STRINGS.credits.rateChangeNote, /* @__PURE__ */ jsx("input", {
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: rateChangeNote,
								onChange: (e) => setRateChangeNote(e.target.value)
							})]
						}),
						isBelowFloor && /* @__PURE__ */ jsx("p", {
							role: "status",
							className: "col-span-2 rounded-md bg-amber-50 p-2 text-xs text-amber-800 sm:col-span-4",
							children: STRINGS.credits.belowFloorWarning
						}),
						/* @__PURE__ */ jsx("div", {
							className: "col-span-2 sm:col-span-4",
							children: /* @__PURE__ */ jsx(Button, {
								type: "submit",
								disabled: createCard.isPending || !activePegMicroCents || hasRateError,
								children: STRINGS.credits.createDraft
							})
						})
					]
				}),
				cardError && /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "mb-3 text-sm text-red-700",
					children: cardError
				}),
				rateCards.isPending && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.loading
				}),
				rateCards.isError && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-red-700",
					role: "alert",
					children: STRINGS.state.networkError
				}),
				!rateCards.isPending && !rateCards.isError && cards.length === 0 && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.empty
				}),
				cards.length > 0 && /* @__PURE__ */ jsxs("table", {
					className: "w-full text-sm",
					children: [/* @__PURE__ */ jsx("thead", {
						className: "text-left text-xs uppercase text-zinc-500",
						children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								children: STRINGS.fields.slug
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								children: STRINGS.fields.model
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								children: "Client rates ($ / 1M)"
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								children: STRINGS.fields.status
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "text-right",
								children: STRINGS.credits.blendedMargin
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "text-right",
								children: "Actions"
							})
						] })
					}), /* @__PURE__ */ jsx("tbody", { children: cards.map((c) => /* @__PURE__ */ jsxs("tr", {
						className: "border-t border-zinc-200",
						children: [
							/* @__PURE__ */ jsxs("td", {
								className: "py-1 font-medium",
								children: [
									c.slug,
									"@",
									c.version
								]
							}),
							/* @__PURE__ */ jsxs("td", { children: [
								c.llmSlug,
								"/",
								c.modelSlug
							] }),
							/* @__PURE__ */ jsx("td", {
								className: "text-xs text-zinc-600",
								children: activePegMicroCents ? formatCardClientRates(c, activePegMicroCents) : `in ${c.inPerCredit} · out ${c.outPerCredit} tok/cr`
							}),
							/* @__PURE__ */ jsx("td", { children: c.status }),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: formatMarginReadout(c.computedBlendedMarginBps)
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-1 text-right",
								children: /* @__PURE__ */ jsxs("div", {
									className: "inline-flex gap-1",
									children: [
										/* @__PURE__ */ jsx(Button, {
											size: "sm",
											variant: "ghost",
											type: "button",
											onClick: () => setInspectId(inspectId === c.id ? null : c.id),
											children: inspectId === c.id ? STRINGS.credits.hideMargin : STRINGS.credits.marginReadout
										}),
										c.status === CreditRateCardStatusENUM.DRAFT && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Button, {
											size: "sm",
											type: "button",
											onClick: () => void handlePublish(c.id, c.revision),
											children: STRINGS.credits.publish
										}), /* @__PURE__ */ jsx(Button, {
											size: "sm",
											variant: "danger",
											type: "button",
											onClick: () => void handleDelete(c.id),
											children: STRINGS.cta.delete
										})] }),
										c.status === CreditRateCardStatusENUM.PUBLISHED && /* @__PURE__ */ jsx(Button, {
											size: "sm",
											variant: "secondary",
											type: "button",
											onClick: () => void handleRetire(c.id),
											children: STRINGS.credits.retire
										})
									]
								})
							})
						]
					}, c.id)) })]
				}),
				inspectId && /* @__PURE__ */ jsx("div", {
					className: "mt-3",
					children: /* @__PURE__ */ jsx(MarginReadoutPanel, { rateCardId: inspectId })
				})
			] }),
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.credits.reconciliationTitle }),
				/* @__PURE__ */ jsxs("div", {
					className: "mb-3 flex flex-wrap items-end gap-3",
					children: [
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.fields.from, /* @__PURE__ */ jsx("input", {
								className: "mt-1 block h-9 rounded-md border border-zinc-300 px-2 text-sm",
								value: reconFrom,
								onChange: (e) => setReconFrom(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.fields.to, /* @__PURE__ */ jsx("input", {
								className: "mt-1 block h-9 rounded-md border border-zinc-300 px-2 text-sm",
								value: reconTo,
								onChange: (e) => setReconTo(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.credits.groupBy, /* @__PURE__ */ jsxs("select", {
								className: "mt-1 block h-9 rounded-md border border-zinc-300 px-2 text-sm",
								value: groupBy,
								onChange: (e) => setGroupBy(e.target.value),
								children: [
									/* @__PURE__ */ jsx("option", {
										value: "model",
										children: "model"
									}),
									/* @__PURE__ */ jsx("option", {
										value: "org",
										children: "org"
									}),
									/* @__PURE__ */ jsx("option", {
										value: "period",
										children: "period"
									})
								]
							})]
						})
					]
				}),
				recon.isPending && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.loading
				}),
				recon.isError && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-red-700",
					role: "alert",
					children: STRINGS.state.networkError
				}),
				!recon.isPending && !recon.isError && reconItems.length === 0 && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.empty
				}),
				reconItems.length > 0 && /* @__PURE__ */ jsxs("table", {
					className: "w-full text-sm",
					children: [/* @__PURE__ */ jsx("thead", {
						className: "text-left text-xs uppercase text-zinc-500",
						children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								children: groupBy
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "text-right",
								children: STRINGS.usage.eventCount
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "text-right",
								children: STRINGS.usage.creditsUsed
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "text-right",
								children: STRINGS.credits.revenue
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "text-right",
								children: STRINGS.credits.providerCost
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "text-right",
								children: STRINGS.credits.realizedMargin
							})
						] })
					}), /* @__PURE__ */ jsx("tbody", { children: reconItems.map((r) => /* @__PURE__ */ jsxs("tr", {
						className: "border-t border-zinc-200",
						children: [
							/* @__PURE__ */ jsx("td", {
								className: "py-1 font-medium",
								children: r.key
							}),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: r.eventCount
							}),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: formatCredits({ microCredits: r.totalCreditsMicro })
							}),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: microCentsToUsdDisplay(r.revenueMicroCents)
							}),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: microCentsToUsdDisplay(r.costMicroCents)
							}),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: formatMarginReadout(r.realizedMarginBps)
							})
						]
					}, r.key)) })]
				})
			] })
		]
	});
}
// src/components/admin/AdminConsole/BillingTargetsTab/TargetConfigBuilder.tsx
var LINE_SOURCES = [
	"sku",
	"name",
	"kind",
	"unit",
	"quantityDecimal",
	"quantityMicro",
	"totalCents",
	"totalUsd",
	"creditsMicro",
	"orgId",
	"orgName",
	"currency",
	"from",
	"to"
];
var HEADER_SOURCES = [
	"orgId",
	"orgName",
	"currency",
	"from",
	"to",
	"totalCents",
	"totalUsd",
	"totalCreditsMicro"
];
function TargetConfigBuilder({ config, onChange }) {
	if (config.type === "CSV_TEMPLATE") {
		const updateCol = (idx, patch) => {
			onChange({
				...config,
				columns: config.columns.map((c, i) => i === idx ? {
					...c,
					...patch
				} : c)
			});
		};
		const moveCol = (idx, dir) => {
			const next = [...config.columns];
			const target = idx + dir;
			if (target < 0 || target >= next.length) return;
			[next[idx], next[target]] = [next[target], next[idx]];
			onChange({
				...config,
				columns: next
			});
		};
		return /* @__PURE__ */ jsxs("div", {
			className: "space-y-3",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center gap-4 text-xs",
				children: [
					/* @__PURE__ */ jsxs("label", { children: ["Delimiter", /* @__PURE__ */ jsxs("select", {
						className: "ml-2 h-8 rounded-md border border-zinc-300 px-2",
						value: config.delimiter ?? ",",
						onChange: (e) => onChange({
							...config,
							delimiter: e.target.value
						}),
						children: [
							/* @__PURE__ */ jsx("option", {
								value: ",",
								children: "Comma (,)"
							}),
							/* @__PURE__ */ jsx("option", {
								value: ";",
								children: "Semicolon (;)"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "	",
								children: "Tab"
							})
						]
					})] }),
					/* @__PURE__ */ jsxs("label", {
						className: "inline-flex items-center gap-2",
						children: [/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							checked: config.includeHeader !== false,
							onChange: (e) => onChange({
								...config,
								includeHeader: e.target.checked
							})
						}), "Include header row"]
					}),
					/* @__PURE__ */ jsxs(Button, {
						type: "button",
						size: "sm",
						variant: "secondary",
						onClick: () => onChange({
							...config,
							columns: [...config.columns, {
								header: "Column",
								source: "sku",
								transform: MappingTransformENUM.IDENTITY
							}]
						}),
						children: ["+ ", STRINGS.targets.addColumn]
					})
				]
			}), config.columns.map((col, idx) => /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 gap-2 rounded border border-zinc-200 p-2 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ jsxs("label", {
						className: "text-xs",
						children: ["Header", /* @__PURE__ */ jsx("input", {
							className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2",
							value: col.header,
							onChange: (e) => updateCol(idx, { header: e.target.value })
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "text-xs",
						children: ["Source field", /* @__PURE__ */ jsx("select", {
							className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2",
							value: col.source,
							onChange: (e) => updateCol(idx, { source: e.target.value }),
							children: LINE_SOURCES.map((s) => /* @__PURE__ */ jsx("option", {
								value: s,
								children: s
							}, s))
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "text-xs",
						children: ["Transform", /* @__PURE__ */ jsx("select", {
							className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2",
							value: col.transform ?? MappingTransformENUM.IDENTITY,
							onChange: (e) => updateCol(idx, { transform: e.target.value }),
							children: Object.values(MappingTransformENUM).map((t) => /* @__PURE__ */ jsx("option", {
								value: t,
								children: t
							}, t))
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-end gap-1",
						children: [
							/* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "sm",
								variant: "ghost",
								onClick: () => moveCol(idx, -1),
								"aria-label": "Move up",
								children: "↑"
							}),
							/* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "sm",
								variant: "ghost",
								onClick: () => moveCol(idx, 1),
								"aria-label": "Move down",
								children: "↓"
							}),
							/* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "sm",
								variant: "ghost",
								onClick: () => onChange({
									...config,
									columns: config.columns.filter((_, i) => i !== idx)
								}),
								children: STRINGS.targets.remove
							})
						]
					})
				]
			}, idx))]
		});
	}
	if (config.type === "HTTP_MAPPED") {
		const updateMapping = (listKey, idx, patch) => {
			onChange({
				...config,
				[listKey]: config[listKey].map((m, i) => i === idx ? {
					...m,
					...patch
				} : m)
			});
		};
		return /* @__PURE__ */ jsxs("div", {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-1 gap-2 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ jsxs("label", {
							className: "text-xs sm:col-span-2",
							children: ["Endpoint URL", /* @__PURE__ */ jsx("input", {
								required: true,
								className: "mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2",
								value: config.url,
								onChange: (e) => onChange({
									...config,
									url: e.target.value
								})
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "text-xs",
							children: ["Method", /* @__PURE__ */ jsxs("select", {
								className: "mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2",
								value: config.method ?? "POST",
								onChange: (e) => onChange({
									...config,
									method: e.target.value
								}),
								children: [/* @__PURE__ */ jsx("option", {
									value: "POST",
									children: "POST"
								}), /* @__PURE__ */ jsx("option", {
									value: "PUT",
									children: "PUT"
								})]
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "text-xs",
							children: ["Auth type", /* @__PURE__ */ jsxs("select", {
								className: "mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2",
								value: config.authType ?? "NONE",
								onChange: (e) => onChange({
									...config,
									authType: e.target.value
								}),
								children: [
									/* @__PURE__ */ jsx("option", {
										value: "NONE",
										children: "NONE"
									}),
									/* @__PURE__ */ jsx("option", {
										value: "BEARER",
										children: "BEARER"
									}),
									/* @__PURE__ */ jsx("option", {
										value: "API_KEY_HEADER",
										children: "API_KEY_HEADER"
									}),
									/* @__PURE__ */ jsx("option", {
										value: "HMAC",
										children: "HMAC"
									}),
									/* @__PURE__ */ jsx("option", {
										value: "BASIC",
										children: "BASIC"
									})
								]
							})]
						}),
						config.authType === "API_KEY_HEADER" && /* @__PURE__ */ jsxs("label", {
							className: "text-xs",
							children: ["Auth header name", /* @__PURE__ */ jsx("input", {
								className: "mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2",
								placeholder: "X-Api-Key",
								value: config.authHeaderName ?? "",
								onChange: (e) => onChange({
									...config,
									authHeaderName: e.target.value
								})
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "text-xs",
							children: [
								"Auth secret (write-only)",
								/* @__PURE__ */ jsx("input", {
									type: "password",
									placeholder: config.authSecretConfigured ? STRINGS.targets.secretConfiguredHint : void 0,
									className: "mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2",
									value: config.authSecret ?? "",
									onChange: (e) => onChange({
										...config,
										authSecret: e.target.value
									})
								}),
								config.authSecretConfigured && /* @__PURE__ */ jsx("span", {
									className: "mt-0.5 block text-[11px] text-zinc-500",
									children: STRINGS.targets.secretConfiguredHint
								})
							]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "text-xs",
							children: ["Line items JSON key", /* @__PURE__ */ jsx("input", {
								className: "mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2",
								value: config.lineItemsKey ?? "lines",
								onChange: (e) => onChange({
									...config,
									lineItemsKey: e.target.value
								})
							})]
						})
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between text-xs font-medium",
						children: [/* @__PURE__ */ jsx("span", { children: "Header mappings" }), /* @__PURE__ */ jsxs(Button, {
							type: "button",
							size: "sm",
							variant: "secondary",
							onClick: () => onChange({
								...config,
								headerMappings: [...config.headerMappings, {
									source: "orgId",
									target: "customerId"
								}]
							}),
							children: ["+ ", STRINGS.targets.addMapping]
						})]
					}), config.headerMappings.map((m, idx) => /* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-4 gap-2 text-xs",
						children: [
							/* @__PURE__ */ jsx("select", {
								className: "h-8 rounded border border-zinc-300 px-2",
								value: m.source,
								onChange: (e) => updateMapping("headerMappings", idx, { source: e.target.value }),
								children: HEADER_SOURCES.map((s) => /* @__PURE__ */ jsx("option", {
									value: s,
									children: s
								}, s))
							}),
							/* @__PURE__ */ jsx("input", {
								className: "h-8 rounded border border-zinc-300 px-2",
								placeholder: "target.path",
								value: m.target,
								onChange: (e) => updateMapping("headerMappings", idx, { target: e.target.value })
							}),
							/* @__PURE__ */ jsx("select", {
								className: "h-8 rounded border border-zinc-300 px-2",
								value: m.transform ?? MappingTransformENUM.IDENTITY,
								onChange: (e) => updateMapping("headerMappings", idx, { transform: e.target.value }),
								children: Object.values(MappingTransformENUM).map((t) => /* @__PURE__ */ jsx("option", {
									value: t,
									children: t
								}, t))
							}),
							/* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "sm",
								variant: "ghost",
								onClick: () => onChange({
									...config,
									headerMappings: config.headerMappings.filter((_, i) => i !== idx)
								}),
								children: STRINGS.targets.remove
							})
						]
					}, idx))]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between text-xs font-medium",
						children: [/* @__PURE__ */ jsx("span", { children: "Line item mappings" }), /* @__PURE__ */ jsxs(Button, {
							type: "button",
							size: "sm",
							variant: "secondary",
							onClick: () => onChange({
								...config,
								lineItemMappings: [...config.lineItemMappings, {
									source: "sku",
									target: "sku"
								}]
							}),
							children: ["+ ", STRINGS.targets.addMapping]
						})]
					}), config.lineItemMappings.map((m, idx) => /* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-4 gap-2 text-xs",
						children: [
							/* @__PURE__ */ jsx("select", {
								className: "h-8 rounded border border-zinc-300 px-2",
								value: m.source,
								onChange: (e) => updateMapping("lineItemMappings", idx, { source: e.target.value }),
								children: LINE_SOURCES.map((s) => /* @__PURE__ */ jsx("option", {
									value: s,
									children: s
								}, s))
							}),
							/* @__PURE__ */ jsx("input", {
								className: "h-8 rounded border border-zinc-300 px-2",
								placeholder: "target.field",
								value: m.target,
								onChange: (e) => updateMapping("lineItemMappings", idx, { target: e.target.value })
							}),
							/* @__PURE__ */ jsx("select", {
								className: "h-8 rounded border border-zinc-300 px-2",
								value: m.transform ?? MappingTransformENUM.IDENTITY,
								onChange: (e) => updateMapping("lineItemMappings", idx, { transform: e.target.value }),
								children: Object.values(MappingTransformENUM).map((t) => /* @__PURE__ */ jsx("option", {
									value: t,
									children: t
								}, t))
							}),
							/* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "sm",
								variant: "ghost",
								onClick: () => onChange({
									...config,
									lineItemMappings: config.lineItemMappings.filter((_, i) => i !== idx)
								}),
								children: STRINGS.targets.remove
							})
						]
					}, idx))]
				})
			]
		});
	}
	const mapEntries = Object.entries(config.meterEventMap ?? {});
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "grid grid-cols-1 gap-2 sm:grid-cols-2",
			children: [
				/* @__PURE__ */ jsxs("label", {
					className: "text-xs",
					children: ["Stripe submission mode", /* @__PURE__ */ jsxs("select", {
						className: "mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2",
						value: config.mode,
						onChange: (e) => onChange({
							...config,
							mode: e.target.value
						}),
						children: [
							/* @__PURE__ */ jsx("option", {
								value: "BOTH",
								children: "BOTH"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "METER_EVENTS",
								children: "METER_EVENTS"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "INVOICE_ITEMS",
								children: "INVOICE_ITEMS"
							})
						]
					})]
				}),
				/* @__PURE__ */ jsxs("label", {
					className: "text-xs",
					children: ["Stripe customer ID", /* @__PURE__ */ jsx("input", {
						required: true,
						className: "mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2",
						value: config.stripeCustomerId,
						onChange: (e) => onChange({
							...config,
							stripeCustomerId: e.target.value
						})
					})]
				}),
				/* @__PURE__ */ jsxs("label", {
					className: "text-xs",
					children: [
						"Stripe API key (write-only, optional)",
						/* @__PURE__ */ jsx("input", {
							type: "password",
							placeholder: config.apiKeyConfigured ? STRINGS.targets.secretConfiguredHint : void 0,
							className: "mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2",
							value: config.apiKey ?? "",
							onChange: (e) => onChange({
								...config,
								apiKey: e.target.value
							})
						}),
						config.apiKeyConfigured && /* @__PURE__ */ jsx("span", {
							className: "mt-0.5 block text-[11px] text-zinc-500",
							children: STRINGS.targets.secretConfiguredHint
						})
					]
				}),
				/* @__PURE__ */ jsxs("label", {
					className: "text-xs",
					children: ["Value scale multiplier (optional)", /* @__PURE__ */ jsx("input", {
						inputMode: "numeric",
						placeholder: "blank = exact decimal",
						className: "mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2",
						value: config.valueScale ?? "",
						onChange: (e) => onChange({
							...config,
							valueScale: e.target.value.trim() ? Number(e.target.value) : void 0
						})
					})]
				})
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "space-y-2 text-xs",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between font-medium",
				children: [/* @__PURE__ */ jsx("span", { children: "Meter slug → Stripe event name" }), /* @__PURE__ */ jsxs(Button, {
					type: "button",
					size: "sm",
					variant: "secondary",
					onClick: () => onChange({
						...config,
						meterEventMap: {
							...config.meterEventMap ?? {},
							"": ""
						}
					}),
					children: ["+ ", STRINGS.targets.addMapping]
				})]
			}), mapEntries.map(([k, v], idx) => /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-3 gap-2",
				children: [
					/* @__PURE__ */ jsx("input", {
						className: "h-8 rounded border border-zinc-300 px-2",
						placeholder: "meter slug",
						value: k,
						onChange: (e) => {
							const entries = [...mapEntries];
							entries[idx] = [e.target.value, v];
							onChange({
								...config,
								meterEventMap: Object.fromEntries(entries)
							});
						}
					}),
					/* @__PURE__ */ jsx("input", {
						className: "h-8 rounded border border-zinc-300 px-2",
						placeholder: "stripe_event_name",
						value: v,
						onChange: (e) => {
							const entries = [...mapEntries];
							entries[idx] = [k, e.target.value];
							onChange({
								...config,
								meterEventMap: Object.fromEntries(entries)
							});
						}
					}),
					/* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "sm",
						variant: "ghost",
						onClick: () => {
							const entries = mapEntries.filter((_, i) => i !== idx);
							onChange({
								...config,
								meterEventMap: Object.fromEntries(entries)
							});
						},
						children: STRINGS.targets.remove
					})
				]
			}, idx))]
		})]
	});
}
function defaultConfigForType(type) {
	if (type === BillingTargetTypeENUM.CSV_TEMPLATE) return {
		type: "CSV_TEMPLATE",
		delimiter: ",",
		includeHeader: true,
		columns: [
			{
				header: "SKU",
				source: "sku"
			},
			{
				header: "Name",
				source: "name"
			},
			{
				header: "Qty",
				source: "quantityDecimal"
			},
			{
				header: "Amount",
				source: "totalCents",
				transform: MappingTransformENUM.CENTS_TO_DECIMAL
			}
		]
	};
	if (type === BillingTargetTypeENUM.HTTP_MAPPED) return {
		type: "HTTP_MAPPED",
		url: "https://billing.example.com/ingest",
		method: "POST",
		authType: "BEARER",
		lineItemsKey: "lines",
		headerMappings: [{
			source: "orgId",
			target: "customerId"
		}, {
			source: "totalCents",
			target: "total",
			transform: MappingTransformENUM.CENTS_TO_DECIMAL
		}],
		lineItemMappings: [{
			source: "sku",
			target: "sku"
		}, {
			source: "totalCents",
			target: "amount",
			transform: MappingTransformENUM.CENTS_TO_DECIMAL
		}]
	};
	return {
		type: "STRIPE",
		mode: "BOTH",
		stripeCustomerId: "",
		meterEventMap: {}
	};
}
// src/components/admin/AdminConsole/BillingTargetsTab/index.tsx
function stripBlankSecrets(config) {
	if (config.type === "HTTP_MAPPED") {
		const next = { ...config };
		if (!next.authSecret?.trim()) delete next.authSecret;
		return next;
	}
	if (config.type === "STRIPE") {
		const next = { ...config };
		if (!next.apiKey?.trim()) delete next.apiKey;
		return next;
	}
	return config;
}
function BillingTargetsTab() {
	const targets = useBillingTargets();
	const submissions = useBillingSubmissionsInfinite();
	const createTarget = useCreateBillingTarget();
	const updateTarget = useUpdateBillingTarget();
	const deleteTarget = useDeleteBillingTarget();
	const downloadCsv = useDownloadSubmissionCsv();
	const preview = usePreviewBillingTarget();
	const submit = useSubmitBillingTarget();
	const replay = useReplayBillingSubmission();
	const defaultBounds = useMemo(() => periodBoundsUtc("month", /* @__PURE__ */ new Date()), []);
	const [editingTargetId, setEditingTargetId] = useState(null);
	const [name, setName] = useState("");
	const [type, setType] = useState(BillingTargetTypeENUM.CSV_TEMPLATE);
	const [cadence, setCadence] = useState(BillingTargetCadenceENUM.MONTHLY);
	const [orgId, setOrgId] = useState("");
	const [config, setConfig] = useState(() => defaultConfigForType(BillingTargetTypeENUM.CSV_TEMPLATE));
	const [rawMode, setRawMode] = useState(false);
	const [configJson, setConfigJson] = useState(() => JSON.stringify(defaultConfigForType(BillingTargetTypeENUM.CSV_TEMPLATE), null, 2));
	const [inspectedSubmissionId, setInspectedSubmissionId] = useState(null);
	const [runOrgId, setRunOrgId] = useState("");
	const [runFrom, setRunFrom] = useState(defaultBounds.start.toISOString());
	const [runTo, setRunTo] = useState(defaultBounds.end.toISOString());
	const [error, setError] = useState(null);
	function resetForm() {
		setEditingTargetId(null);
		setName("");
		setType(BillingTargetTypeENUM.CSV_TEMPLATE);
		setCadence(BillingTargetCadenceENUM.MONTHLY);
		setOrgId("");
		const initial = defaultConfigForType(BillingTargetTypeENUM.CSV_TEMPLATE);
		setConfig(initial);
		setConfigJson(JSON.stringify(initial, null, 2));
		setRawMode(false);
		setError(null);
	}
	function startEdit(target) {
		setEditingTargetId(target.id);
		setName(target.name);
		setType(target.type);
		setCadence(target.cadence);
		setOrgId(target.orgId ?? "");
		setConfig(target.config);
		setConfigJson(JSON.stringify(target.config, null, 2));
		setRawMode(false);
		setError(null);
	}
	function handleConfigChange(next) {
		setConfig(next);
		setConfigJson(JSON.stringify(next, null, 2));
	}
	function handleToggleRawMode() {
		setError(null);
		if (!rawMode) {
			setConfigJson(JSON.stringify(config, null, 2));
			setRawMode(true);
			return;
		}
		try {
			const parsed = JSON.parse(configJson);
			setConfig(parsed);
			setRawMode(false);
		} catch {
			setError("Invalid config JSON");
		}
	}
	async function handleSubmit(e) {
		e.preventDefault();
		setError(null);
		let parsed = config;
		if (rawMode) try {
			parsed = JSON.parse(configJson);
		} catch {
			setError("Invalid config JSON");
			return;
		}
		try {
			if (editingTargetId) {
				await updateTarget.mutateAsync({
					id: editingTargetId,
					body: {
						name: name.trim(),
						cadence,
						config: stripBlankSecrets(parsed)
					}
				});
				resetForm();
			} else {
				await createTarget.mutateAsync({
					name: name.trim(),
					type,
					cadence,
					orgId: orgId.trim() || null,
					config: parsed
				});
				setName("");
			}
		} catch (err) {
			setError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	const targetRows = targets.data?.items ?? [];
	const submissionRows = submissions.data?.pages.flatMap((p) => p.items) ?? [];
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ jsxs(Card, { children: [
			/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.targets.title }),
			/* @__PURE__ */ jsxs("form", {
				className: "mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2",
				onSubmit: (e) => void handleSubmit(e),
				children: [
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.fields.name, /* @__PURE__ */ jsx("input", {
							required: true,
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
							value: name,
							onChange: (e) => setName(e.target.value)
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.targets.orgId, /* @__PURE__ */ jsx("input", {
							disabled: editingTargetId !== null,
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm disabled:bg-zinc-100",
							value: orgId,
							onChange: (e) => setOrgId(e.target.value)
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.targets.type, /* @__PURE__ */ jsx("select", {
							disabled: editingTargetId !== null,
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm disabled:bg-zinc-100",
							value: type,
							onChange: (e) => {
								const next = e.target.value;
								setType(next);
								handleConfigChange(defaultConfigForType(next));
							},
							children: Object.values(BillingTargetTypeENUM).map((t) => /* @__PURE__ */ jsx("option", {
								value: t,
								children: t
							}, t))
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block text-xs",
						children: [STRINGS.targets.cadence, /* @__PURE__ */ jsx("select", {
							className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
							value: cadence,
							onChange: (e) => setCadence(e.target.value),
							children: Object.values(BillingTargetCadenceENUM).map((c) => /* @__PURE__ */ jsx("option", {
								value: c,
								children: c
							}, c))
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-2 sm:col-span-2",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ jsx("span", {
								className: "text-xs font-medium text-zinc-700",
								children: STRINGS.targets.configJson
							}), /* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "sm",
								variant: "ghost",
								onClick: handleToggleRawMode,
								children: rawMode ? STRINGS.targets.visualBuilder : STRINGS.targets.rawJson
							})]
						}), rawMode ? /* @__PURE__ */ jsx("textarea", {
							"aria-label": STRINGS.targets.configJson,
							className: "mt-1 block h-32 w-full rounded-md border border-zinc-300 p-2 font-mono text-xs",
							value: configJson,
							onChange: (e) => setConfigJson(e.target.value)
						}) : /* @__PURE__ */ jsx(TargetConfigBuilder, {
							config,
							onChange: handleConfigChange
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2 sm:col-span-2",
						children: [/* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: createTarget.isPending || updateTarget.isPending,
							children: editingTargetId ? STRINGS.targets.saveChanges : STRINGS.targets.createTarget
						}), editingTargetId && /* @__PURE__ */ jsx(Button, {
							type: "button",
							variant: "secondary",
							onClick: resetForm,
							children: STRINGS.targets.cancelEdit
						})]
					})
				]
			}),
			error && /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "mb-2 text-sm text-red-700",
				children: error
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mb-3 flex flex-wrap gap-2 text-xs",
				children: [
					/* @__PURE__ */ jsx("input", {
						"aria-label": STRINGS.targets.orgId,
						placeholder: "Org UUID for preview/submit",
						className: "h-8 rounded-md border border-zinc-300 px-2",
						value: runOrgId,
						onChange: (e) => setRunOrgId(e.target.value)
					}),
					/* @__PURE__ */ jsx("input", {
						"aria-label": STRINGS.fields.from,
						className: "h-8 rounded-md border border-zinc-300 px-2",
						value: runFrom,
						onChange: (e) => setRunFrom(e.target.value)
					}),
					/* @__PURE__ */ jsx("input", {
						"aria-label": STRINGS.fields.to,
						className: "h-8 rounded-md border border-zinc-300 px-2",
						value: runTo,
						onChange: (e) => setRunTo(e.target.value)
					})
				]
			}),
			targetRows.length === 0 ? /* @__PURE__ */ jsx("p", {
				className: "text-sm text-zinc-500",
				children: STRINGS.state.empty
			}) : /* @__PURE__ */ jsxs("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ jsx("thead", {
					className: "text-left text-xs uppercase text-zinc-500",
					children: /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.name
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.targets.type
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.targets.cadence
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.status
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: "Actions"
						})
					] })
				}), /* @__PURE__ */ jsx("tbody", { children: targetRows.map((t) => /* @__PURE__ */ jsxs("tr", {
					className: "border-t border-zinc-200",
					children: [
						/* @__PURE__ */ jsx("td", {
							className: "py-1 font-medium",
							children: t.name
						}),
						/* @__PURE__ */ jsx("td", { children: t.type }),
						/* @__PURE__ */ jsx("td", { children: t.cadence }),
						/* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("span", {
							className: `rounded-full px-2 py-0.5 text-xs font-medium ${t.isActive ? "bg-green-100 text-green-800" : "bg-zinc-200 text-zinc-700"}`,
							children: t.isActive ? STRINGS.fields.active : STRINGS.fields.inactive
						}) }),
						/* @__PURE__ */ jsx("td", {
							className: "py-1 text-right",
							children: /* @__PURE__ */ jsxs("div", {
								className: "inline-flex flex-wrap justify-end gap-1",
								children: [
									/* @__PURE__ */ jsx(Button, {
										size: "sm",
										variant: "ghost",
										type: "button",
										onClick: () => startEdit(t),
										children: STRINGS.targets.editTarget
									}),
									/* @__PURE__ */ jsx(Button, {
										size: "sm",
										variant: "ghost",
										type: "button",
										onClick: () => void updateTarget.mutateAsync({
											id: t.id,
											body: { isActive: !t.isActive }
										}),
										children: t.isActive ? STRINGS.targets.deactivate : STRINGS.targets.activate
									}),
									/* @__PURE__ */ jsx(Button, {
										size: "sm",
										variant: "ghost",
										type: "button",
										disabled: !runOrgId.trim() && !t.orgId,
										onClick: () => void preview.mutateAsync({
											id: t.id,
											body: {
												orgId: runOrgId.trim() || t.orgId || "",
												from: runFrom,
												to: runTo
											}
										}),
										children: STRINGS.targets.preview
									}),
									/* @__PURE__ */ jsx(Button, {
										size: "sm",
										type: "button",
										disabled: !runOrgId.trim() && !t.orgId,
										onClick: () => void submit.mutateAsync({
											id: t.id,
											body: {
												orgId: runOrgId.trim() || t.orgId || "",
												from: runFrom,
												to: runTo
											}
										}),
										children: STRINGS.targets.submit
									}),
									/* @__PURE__ */ jsx(Button, {
										size: "sm",
										variant: "danger",
										type: "button",
										onClick: () => void deleteTarget.mutateAsync(t.id),
										children: STRINGS.cta.delete
									})
								]
							})
						})
					]
				}, t.id)) })]
			}),
			preview.data && /* @__PURE__ */ jsx("pre", {
				className: "mt-3 max-h-60 overflow-auto rounded bg-zinc-900 p-3 text-xs text-zinc-100",
				children: preview.data.output
			})
		] }), /* @__PURE__ */ jsxs(Card, { children: [
			/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.targets.submissionsTitle }),
			submissionRows.length === 0 ? /* @__PURE__ */ jsx("p", {
				className: "text-sm text-zinc-500",
				children: STRINGS.state.empty
			}) : /* @__PURE__ */ jsxs("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ jsx("thead", {
					className: "text-left text-xs uppercase text-zinc-500",
					children: /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.fields.status
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							children: STRINGS.targets.externalRef
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: STRINGS.targets.lines
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: STRINGS.fields.total
						}),
						/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "text-right",
							children: "Actions"
						})
					] })
				}), /* @__PURE__ */ jsx("tbody", { children: submissionRows.map((s) => {
					const isInspected = inspectedSubmissionId === s.id;
					const hasOutput = Boolean(s.outputPreview || s.lastError);
					return /* @__PURE__ */ jsxs("tr", {
						className: "border-t border-zinc-200 align-top",
						children: [
							/* @__PURE__ */ jsx("td", {
								className: "py-1",
								children: s.status
							}),
							/* @__PURE__ */ jsx("td", { children: s.externalRef ?? "—" }),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: s.lineCount
							}),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: centsToUsdDisplay(s.totalCents)
							}),
							/* @__PURE__ */ jsxs("td", {
								className: "py-1 text-right",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "inline-flex flex-wrap justify-end gap-1",
									children: [
										hasOutput && /* @__PURE__ */ jsx(Button, {
											size: "sm",
											variant: "ghost",
											type: "button",
											onClick: () => setInspectedSubmissionId(isInspected ? null : s.id),
											children: isInspected ? STRINGS.targets.hideOutput : STRINGS.targets.inspect
										}),
										/* @__PURE__ */ jsx(Button, {
											size: "sm",
											variant: "ghost",
											type: "button",
											onClick: () => void downloadCsv.mutateAsync({ submissionId: s.id }),
											children: STRINGS.targets.downloadCsv
										}),
										/* @__PURE__ */ jsx(Button, {
											size: "sm",
											variant: "ghost",
											type: "button",
											onClick: () => void replay.mutateAsync(s.id),
											children: STRINGS.targets.replay
										})
									]
								}), isInspected && /* @__PURE__ */ jsxs("div", {
									className: "mt-2 text-left",
									children: [s.lastError && /* @__PURE__ */ jsx("p", {
										role: "alert",
										className: "mb-1 rounded bg-red-50 px-2 py-1 text-xs text-red-700",
										children: s.lastError
									}), s.outputPreview && /* @__PURE__ */ jsx("pre", {
										className: "max-h-48 overflow-auto rounded bg-zinc-900 p-2 text-xs text-zinc-100",
										children: s.outputPreview
									})]
								})]
							})
						]
					}, s.id);
				}) })]
			}),
			/* @__PURE__ */ jsx(LoadMore, { query: submissions })
		] })]
	});
}
// src/components/admin/AdminConsole/BillingExportsTab/index.tsx
/**
* All-orgs billing exports view.
*
* Rerun/trigger is out of scope for this view — no per-row org period input
* is present and triggering a rerun silently for an unknown period risks a
* double-bill. Download-only is intentional.
* See: STRINGS.billing.downloadNote
*/
function BillingExportsTab() {
	const [orgId, setOrgId] = useState("");
	const runs = useBillingExportRuns({ orgId: orgId || void 0 });
	return /* @__PURE__ */ jsxs(Card, { children: [
		/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.billing.tableTitle }),
		/* @__PURE__ */ jsx("div", {
			className: "mb-3 flex gap-2",
			children: /* @__PURE__ */ jsx("input", {
				"aria-label": STRINGS.fields.orgIdFilter,
				className: "h-9 flex-1 rounded-md border border-zinc-300 px-3 text-sm",
				placeholder: STRINGS.placeholders.orgIdFilter,
				value: orgId,
				onChange: (e) => setOrgId(e.target.value)
			})
		}),
		runs.isPending && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: STRINGS.state.loading
		}),
		runs.isError && !runs.data && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-red-700",
			role: "alert",
			children: STRINGS.state.networkError
		}),
		runs.data && runs.data.pages.flatMap((p) => p.items).length === 0 && /* @__PURE__ */ jsx("p", {
			className: "text-sm text-zinc-500",
			children: runs.hasNextPage ? STRINGS.state.noneSoFar : STRINGS.state.empty
		}),
		runs.data && runs.data.pages.flatMap((p) => p.items).length > 0 && /* @__PURE__ */ jsxs("table", {
			className: "w-full text-sm",
			children: [/* @__PURE__ */ jsx("thead", {
				className: "text-left text-xs uppercase text-zinc-500",
				children: /* @__PURE__ */ jsxs("tr", { children: [
					/* @__PURE__ */ jsx("th", { children: STRINGS.fields.org }),
					/* @__PURE__ */ jsx("th", { children: STRINGS.fields.period }),
					/* @__PURE__ */ jsx("th", { children: STRINGS.fields.total }),
					/* @__PURE__ */ jsx("th", { children: STRINGS.fields.status }),
					/* @__PURE__ */ jsx("th", { children: STRINGS.fields.attempts }),
					/* @__PURE__ */ jsx("th", { children: STRINGS.fields.csv })
				] })
			}), /* @__PURE__ */ jsx("tbody", { children: runs.data.pages.flatMap((p) => p.items).map((r) => /* @__PURE__ */ jsx(BillingExportRow, { row: r }, r.id)) })]
		}),
		/* @__PURE__ */ jsx(LoadMore, { query: runs })
	] });
}
function BillingExportRow({ row }) {
	const download = useDownloadExportCsv(row.orgId);
	const [downloadError, setDownloadError] = useState(null);
	async function handleDownload() {
		setDownloadError(null);
		try {
			await download.mutateAsync({
				exportId: row.id,
				fallbackFilename: `billing-export-${row.orgId}-${row.periodStart.slice(0, 7)}.csv`
			});
		} catch (err) {
			setDownloadError(parseTokenSvcError(err).message || STRINGS.state.networkError);
		}
	}
	const isInFlight = row.status === TokenBillingExportStatusENUM.PENDING;
	const statusLabels = {
		[TokenBillingExportStatusENUM.PENDING]: STRINGS.billing.statusPending,
		[TokenBillingExportStatusENUM.DELIVERED]: STRINGS.billing.statusDelivered,
		[TokenBillingExportStatusENUM.FAILED]: STRINGS.billing.statusFailed
	};
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("tr", {
		className: "border-t border-zinc-200",
		children: [
			/* @__PURE__ */ jsx("td", {
				className: "py-1",
				children: /* @__PURE__ */ jsxs("span", {
					title: row.orgId,
					children: [row.orgId.slice(0, 8), "…"]
				})
			}),
			/* @__PURE__ */ jsx("td", { children: row.periodStart.slice(0, 7) }),
			/* @__PURE__ */ jsx("td", { children: formatMoney({
				cents: row.totalCostCents,
				currency: row.currency
			}) }),
			/* @__PURE__ */ jsx("td", { children: statusLabels[row.status] ?? row.status }),
			/* @__PURE__ */ jsx("td", { children: row.attempts }),
			/* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "ghost",
				size: "sm",
				disabled: isInFlight || download.isPending,
				onClick: () => void handleDownload(),
				children: download.isPending ? STRINGS.state.loading : STRINGS.cta.download
			}) })
		]
	}), downloadError && /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", {
		colSpan: 6,
		children: /* @__PURE__ */ jsx("p", {
			role: "alert",
			className: "text-sm text-red-700",
			children: downloadError
		})
	}) })] });
}
// src/components/admin/AdminConsole/SystemTab/index.tsx
function SystemTab() {
	const { http, routes } = useTokenSvc();
	const envUrl = routes.adminSystemEnv();
	const defaultRange = useMemo(() => {
		const { start, end } = periodBoundsUtc("month", /* @__PURE__ */ new Date());
		return {
			from: start.toISOString(),
			to: end.toISOString()
		};
	}, []);
	const [from, setFrom] = useState(defaultRange.from);
	const [to, setTo] = useState(defaultRange.to);
	const crossOrg = useCrossOrgRatingSummary({
		from,
		to,
		onlyActive: true
	});
	const adminKeys = useQuery({
		queryKey: cacheKeys.admin.system.adminKeys,
		queryFn: async () => (await http.get(routes.adminSystemAdminKeys())).data
	});
	const envInfo = useQuery({
		enabled: envUrl !== null,
		queryKey: cacheKeys.admin.system.env,
		queryFn: async () => (await http.get(envUrl)).data
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [
			envUrl !== null && /* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.system.envTitle }),
				envInfo.isPending && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.loading
				}),
				envInfo.isError && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-red-700",
					role: "alert",
					children: STRINGS.state.networkError
				}),
				!envInfo.isError && envInfo.data && /* @__PURE__ */ jsxs("dl", {
					className: "grid grid-cols-2 gap-2 text-sm",
					children: [
						/* @__PURE__ */ jsx("dt", {
							className: "text-zinc-500",
							children: STRINGS.system.tokenSvcBaseUrl
						}),
						/* @__PURE__ */ jsx("dd", { children: envInfo.data.baseUrl }),
						/* @__PURE__ */ jsx("dt", {
							className: "text-zinc-500",
							children: STRINGS.system.timeout
						}),
						/* @__PURE__ */ jsxs("dd", { children: [envInfo.data.timeoutMs, STRINGS.system.msUnit] })
					]
				})
			] }),
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.system.adminKeysTitle }),
				adminKeys.isPending && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.loading
				}),
				adminKeys.isError && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-red-700",
					role: "alert",
					children: STRINGS.state.networkError
				}),
				!adminKeys.isError && adminKeys.data && adminKeys.data.items.length === 0 && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.empty
				}),
				!adminKeys.isError && adminKeys.data && adminKeys.data.items.length > 0 && /* @__PURE__ */ jsx("ul", {
					className: "divide-y divide-zinc-200",
					children: adminKeys.data.items.map((k) => /* @__PURE__ */ jsxs("li", {
						className: "py-2 text-sm",
						children: [
							/* @__PURE__ */ jsx("code", {
								className: "text-xs",
								children: k.keyPrefix
							}),
							" · ",
							k.name,
							k.lastUsedAt && /* @__PURE__ */ jsxs("span", {
								className: "ml-2 text-xs text-zinc-500",
								children: [
									STRINGS.system.lastUsed,
									" ",
									k.lastUsedAt
								]
							}),
							k.revokedAt && /* @__PURE__ */ jsx("span", {
								className: "ml-2 text-xs text-zinc-500",
								children: STRINGS.system.revoked
							})
						]
					}, k.id))
				})
			] }),
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsxs("div", {
					className: "mb-3 flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.system.crossOrgRatingTitle }), /* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center gap-2 text-xs",
						children: [/* @__PURE__ */ jsxs("label", { children: [STRINGS.fields.from, /* @__PURE__ */ jsx("input", {
							"aria-label": "Cross-org from",
							className: "ml-1 box-border h-8 rounded-md border border-zinc-300 px-2",
							value: from,
							onChange: (e) => setFrom(e.target.value)
						})] }), /* @__PURE__ */ jsxs("label", { children: [STRINGS.fields.to, /* @__PURE__ */ jsx("input", {
							"aria-label": "Cross-org to",
							className: "ml-1 box-border h-8 rounded-md border border-zinc-300 px-2",
							value: to,
							onChange: (e) => setTo(e.target.value)
						})] })]
					})]
				}),
				crossOrg.isPending && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-zinc-500",
					children: STRINGS.state.loading
				}),
				crossOrg.isError && /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "text-sm text-red-700",
					children: STRINGS.state.networkError
				}),
				!crossOrg.isPending && !crossOrg.isError && crossOrg.data && /* @__PURE__ */ jsxs("div", {
					className: "space-y-3",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap gap-4 text-xs text-zinc-600",
						children: [
							/* @__PURE__ */ jsxs("span", { children: [
								STRINGS.fields.total,
								": ",
								/* @__PURE__ */ jsx("strong", {
									className: "text-zinc-900",
									children: crossOrg.data.totalUsd
								})
							] }),
							/* @__PURE__ */ jsxs("span", { children: ["Orgs: ", crossOrg.data.orgCount] }),
							/* @__PURE__ */ jsxs("span", { children: ["LLM: ", centsToUsdDisplay(crossOrg.data.llmTotalCents)] }),
							/* @__PURE__ */ jsxs("span", { children: ["Meters: ", centsToUsdDisplay(crossOrg.data.meterTotalCents)] }),
							/* @__PURE__ */ jsxs("span", { children: ["Fees: ", centsToUsdDisplay(crossOrg.data.feeTotalCents)] })
						]
					}), crossOrg.data.orgs.length === 0 ? /* @__PURE__ */ jsx("p", {
						className: "text-sm text-zinc-500",
						children: "No organizations in this period."
					}) : /* @__PURE__ */ jsxs("table", {
						className: "w-full text-sm",
						children: [/* @__PURE__ */ jsx("thead", {
							className: "text-left text-xs uppercase text-zinc-500",
							children: /* @__PURE__ */ jsxs("tr", { children: [
								/* @__PURE__ */ jsx("th", {
									scope: "col",
									children: STRINGS.fields.org
								}),
								/* @__PURE__ */ jsx("th", {
									scope: "col",
									className: "text-right",
									children: "LLM"
								}),
								/* @__PURE__ */ jsx("th", {
									scope: "col",
									className: "text-right",
									children: "Meters"
								}),
								/* @__PURE__ */ jsx("th", {
									scope: "col",
									className: "text-right",
									children: "Fees"
								}),
								/* @__PURE__ */ jsx("th", {
									scope: "col",
									className: "text-right",
									children: STRINGS.fields.total
								})
							] })
						}), /* @__PURE__ */ jsx("tbody", { children: crossOrg.data.orgs.map((row) => /* @__PURE__ */ jsxs("tr", {
							className: "border-t border-zinc-200",
							children: [
								/* @__PURE__ */ jsx("td", {
									className: "py-1 font-medium",
									children: row.orgName
								}),
								/* @__PURE__ */ jsx("td", {
									className: "text-right",
									children: centsToUsdDisplay(row.llmTotalCents)
								}),
								/* @__PURE__ */ jsx("td", {
									className: "text-right",
									children: centsToUsdDisplay(row.meterTotalCents)
								}),
								/* @__PURE__ */ jsx("td", {
									className: "text-right",
									children: centsToUsdDisplay(row.feeTotalCents)
								}),
								/* @__PURE__ */ jsx("td", {
									className: "text-right font-medium",
									children: row.totalUsd
								})
							]
						}, row.orgId)) })]
					})]
				})
			] })
		]
	});
}
// src/components/admin/AdminConsole/index.tsx
function AdminConsole({ basePath, className }) {
	const { config } = useTokenSvc();
	const topTabs = [
		{
			id: "wizard",
			label: STRINGS.nav.wizard
		},
		{
			id: "orgs",
			label: STRINGS.nav.organizations
		},
		{
			id: "catalog",
			label: STRINGS.nav.catalog
		},
		{
			id: "meters",
			label: STRINGS.nav.meters
		},
		{
			id: "plans",
			label: STRINGS.nav.plans
		},
		{
			id: "credit-pricing",
			label: STRINGS.nav.creditPricing
		},
		{
			id: "billing-targets",
			label: STRINGS.nav.billingTargets
		},
		{
			id: "billing-exports",
			label: STRINGS.nav.billingExports
		},
		{
			id: "system",
			label: STRINGS.nav.system
		}
	];
	return /* @__PURE__ */ jsx(TokenSvcErrorBoundary, {
		onError: config.onError,
		children: /* @__PURE__ */ jsxs("div", {
			className: className ? `pb-20 ${className}` : "pb-20",
			children: [/* @__PURE__ */ jsx("nav", {
				"aria-label": STRINGS.nav.adminNavLabel,
				className: "mb-4 flex border-b border-zinc-200",
				children: topTabs.map((t) => /* @__PURE__ */ jsx(NavLink, {
					to: `${basePath}/${t.id}`,
					className: ({ isActive }) => `px-4 py-2 text-sm font-medium no-underline ${isActive ? "border-b-2 border-blue-600 text-blue-700" : "text-zinc-700"}`,
					children: t.label
				}, t.id))
			}), /* @__PURE__ */ jsxs(Routes, { children: [
				/* @__PURE__ */ jsx(Route, {
					index: true,
					element: /* @__PURE__ */ jsx(Navigate, {
						to: "orgs",
						replace: true
					})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "wizard",
					element: /* @__PURE__ */ jsx(SetupWizard, { basePath })
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "orgs/*",
					element: /* @__PURE__ */ jsx(OrganizationsTab, { basePath: `${basePath}/orgs` })
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "catalog/*",
					element: /* @__PURE__ */ jsx(CatalogTab, { basePath: `${basePath}/catalog` })
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "meters",
					element: /* @__PURE__ */ jsx(MetersTab, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "plans",
					element: /* @__PURE__ */ jsx(PlansTab, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "credit-pricing",
					element: /* @__PURE__ */ jsx(CreditPricingTab, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "billing-targets",
					element: /* @__PURE__ */ jsx(BillingTargetsTab, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "billing-exports",
					element: /* @__PURE__ */ jsx(BillingExportsTab, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "system",
					element: /* @__PURE__ */ jsx(SystemTab, {})
				})
			] })]
		})
	});
}
// src/components/widgets/shared/UtilizationBar.tsx
var HEIGHT_CLASS = {
	pill: "h-1.5 w-16 shrink-0",
	sm: "h-1.5 w-full",
	md: "h-2.5 w-full",
	lg: "h-3 w-full"
};
/**
* BYOS-native multi-slice progress bar supporting:
* - Solid actual usage
* - Optional pulsing reserved / in-flight hold slice
* - Optional hatched projected usage (rescaled >100% overage vs 100% hard-stop clamp)
* - Unlimited (`∞`) and insufficient Day-1 projection edge states
* - Full `role="progressbar"` + descriptive `aria-valuetext`
*/
function UtilizationBar(props) {
	const { actualPercent, reservedPercent = 0, projectedPercent = null, showProjection = false, capMode = "overage", unlimited = false, unlimitedLabel = "Unlimited (no cap)", insufficientProjectionData = false, insufficientProjectionLabel = "Projection available after 24h of usage", softCapPercent, size = "md", compact = false, hideCaption = false, limitLabel = "100%", shortfallLabel, overageLabel, hitDateLabel, ctaLabel, onCtaClick, label } = props;
	const { unstyled, rootProps, slotProps } = useWidgetStyling("utilization-bar", props);
	if (unlimited) return /* @__PURE__ */ jsxs("div", {
		...rootProps("w-full relative", { "data-tsui-state": "unlimited" }),
		children: [/* @__PURE__ */ jsx("div", {
			...slotProps("track", `relative ${HEIGHT_CLASS[size]}`),
			role: "progressbar",
			"aria-label": label ?? unlimitedLabel,
			"aria-valuetext": unlimitedLabel,
			children: /* @__PURE__ */ jsx("div", {
				...slotProps("trackInner", "relative h-full w-full overflow-hidden rounded-full bg-zinc-200"),
				children: /* @__PURE__ */ jsx("div", {
					...slotProps("actual", "tsui-unlimited-bar h-full w-full rounded-full"),
					style: {
						width: "100%",
						...props.styles?.actual
					}
				})
			})
		}), !hideCaption && /* @__PURE__ */ jsxs("div", {
			...slotProps("caption", "mt-1 flex items-center justify-between text-[11px] text-[var(--tsui-text-soft,#71717a)]"),
			children: [/* @__PURE__ */ jsx("span", { children: unlimitedLabel }), /* @__PURE__ */ jsx("span", { children: "∞" })]
		})]
	});
	const effectiveShowProjection = showProjection && !insufficientProjectionData;
	const geom = computeBarGeometry({
		actualPercent,
		reservedPercent,
		projectedPercent,
		showProjection: effectiveShowProjection,
		capMode,
		hitDateLabel
	});
	const stateAttr = geom.isHardStopClamped ? "hard-stop" : geom.isPastLimit ? "overage" : geom.actualClamped >= 80 ? "warning" : "healthy";
	const actualTone = geom.actualClamped >= 100 ? "bg-red-600" : geom.actualClamped >= 80 ? "bg-amber-500" : "bg-emerald-600";
	const showLimitBadge = !hideCaption && !compact && (effectiveShowProjection && geom.isPastLimit || !geom.isHardStop && geom.actualClamped > 100);
	const withinHatchClass = (projectedPercent ?? actualPercent) > 100 ? geom.isHardStop ? "tsui-hatched-overage" : "tsui-hatched-warn" : (projectedPercent ?? actualPercent) >= 80 ? "tsui-hatched-warn" : "tsui-hatched";
	const captionClass = geom.isHardStopClamped ? "text-red-700 font-semibold" : geom.isPastLimit ? "text-red-700 font-medium" : (projectedPercent ?? actualPercent) >= 80 && effectiveShowProjection ? "text-amber-800 font-medium" : "text-[var(--tsui-text-soft,#71717a)]";
	let captionText = null;
	if (showProjection && insufficientProjectionData && !hideCaption && !compact) captionText = insufficientProjectionLabel;
	else if (effectiveShowProjection && !hideCaption) {
		if ((projectedPercent ?? actualPercent) > 100) {
			if (geom.isHardStop) captionText = compact ? `Proj. ${geom.effectiveProjectedPercent}% · hits cap${hitDateLabel ? ` ${hitDateLabel}` : ""}` : `Projected ${geom.effectiveProjectedPercent}% — hits 100% hard stop${hitDateLabel ? ` ~${hitDateLabel}` : ""}${shortfallLabel ? ` (shortfall: ${shortfallLabel})` : ""}`;
			else captionText = compact ? `Proj. ${geom.effectiveProjectedPercent}% (+${geom.overagePercent}% ovg)` : `Projected: ${geom.effectiveProjectedPercent}% (+${geom.overagePercent}% overage${overageLabel ? ` · ${overageLabel}` : ""})`;
		} else captionText = compact ? `Proj. ${geom.effectiveProjectedPercent}%` : `Projected: ~${geom.effectiveProjectedPercent}% by period end (within limit)`;
	} else if (!showProjection && !hideCaption && !geom.isHardStop && geom.actualClamped > 100) captionText = `Actual: ${Math.round(geom.actualClamped)}% (+${Math.round(geom.actualClamped - 100)}% overage)`;
	return /* @__PURE__ */ jsxs("div", {
		...rootProps(showLimitBadge ? "w-full relative pt-3.5" : "w-full relative", {
			"data-tsui-cap-mode": capMode,
			"data-tsui-state": stateAttr
		}),
		children: [/* @__PURE__ */ jsxs("div", {
			...slotProps("track", `relative ${HEIGHT_CLASS[size]}`),
			role: "progressbar",
			"aria-label": label,
			"aria-valuemin": 0,
			"aria-valuemax": 100,
			"aria-valuenow": geom.ariaValueNow,
			"aria-valuetext": geom.ariaValueText,
			children: [/* @__PURE__ */ jsxs("div", {
				...slotProps("trackInner", "relative h-full w-full overflow-hidden rounded-full bg-zinc-200"),
				children: [
					/* @__PURE__ */ jsx("div", {
						...slotProps("actual", `absolute top-0 bottom-0 transition-all ${actualTone}`),
						style: {
							position: "absolute",
							top: 0,
							bottom: 0,
							left: "0%",
							width: `${geom.actualWidth.toFixed(2)}%`,
							...props.styles?.actual
						}
					}),
					geom.overageActualWidth > 0 && /* @__PURE__ */ jsx("div", {
						...slotProps("overage", "absolute top-0 bottom-0 bg-red-600 transition-all"),
						style: {
							position: "absolute",
							top: 0,
							bottom: 0,
							left: `${geom.overageActualLeft.toFixed(2)}%`,
							width: `${geom.overageActualWidth.toFixed(2)}%`,
							...props.styles?.overage
						}
					}),
					geom.reservedWidth > 0 && /* @__PURE__ */ jsx("div", {
						...slotProps("reserved", unstyled ? "" : "tsui-reserved-slice absolute top-0 bottom-0"),
						style: {
							position: "absolute",
							top: 0,
							bottom: 0,
							left: `${geom.reservedLeft.toFixed(2)}%`,
							width: `${geom.reservedWidth.toFixed(2)}%`,
							...props.styles?.reserved
						},
						title: reservedPercent > 0 ? `Reserved in flight (+${Math.round(reservedPercent)}%)` : void 0
					}),
					geom.projectedWithinWidth > 0 && /* @__PURE__ */ jsx("div", {
						...slotProps("projected", unstyled ? "" : `${withinHatchClass} absolute top-0 bottom-0`),
						style: {
							position: "absolute",
							top: 0,
							bottom: 0,
							left: `${geom.projectedWithinLeft.toFixed(2)}%`,
							width: `${geom.projectedWithinWidth.toFixed(2)}%`,
							...props.styles?.projected
						}
					}),
					geom.projectedOverageWidth > 0 && /* @__PURE__ */ jsx("div", {
						...slotProps("overage", unstyled ? "" : "tsui-hatched-overage absolute top-0 bottom-0"),
						style: {
							position: "absolute",
							top: 0,
							bottom: 0,
							left: `${geom.projectedOverageLeft.toFixed(2)}%`,
							width: `${geom.projectedOverageWidth.toFixed(2)}%`,
							...props.styles?.overage
						}
					}),
					softCapPercent !== void 0 && !compact && /* @__PURE__ */ jsx("span", {
						...slotProps("softTick", "pointer-events-none absolute -top-px -bottom-px w-0.5 bg-zinc-600/70"),
						style: {
							left: `${Math.max(0, Math.min(100, softCapPercent / geom.scale * 100)).toFixed(2)}%`,
							...props.styles?.softTick
						},
						title: `Soft cap (${softCapPercent}%)`
					})
				]
			}), effectiveShowProjection && geom.isPastLimit && (geom.isHardStop ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
				...slotProps("limitLine", "pointer-events-none absolute -top-0.5 -bottom-0.5 right-0 w-[3px] rounded-xs bg-red-600"),
				style: {
					right: 0,
					...props.styles?.limitLine
				},
				title: "Hard stop at 100%"
			}), showLimitBadge && /* @__PURE__ */ jsx("span", {
				...slotProps("limitTag", "pointer-events-none absolute -top-4 right-0 rounded bg-red-600 px-1 py-0.5 font-mono text-[9.5px] font-bold leading-none text-white whitespace-nowrap"),
				children: "Hard stop · 100%"
			})] }) : /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
				...slotProps("limitLine", "pointer-events-none absolute -top-0.5 -bottom-0.5 w-0.5 rounded-xs bg-zinc-900"),
				style: {
					left: `${geom.limitPos.toFixed(2)}%`,
					...props.styles?.limitLine
				},
				title: "100% allocated limit"
			}), showLimitBadge && /* @__PURE__ */ jsx("span", {
				...slotProps("limitTag", "pointer-events-none absolute -top-4 -translate-x-1/2 rounded bg-zinc-900 px-1 py-0.5 font-mono text-[9.5px] font-bold leading-none text-white whitespace-nowrap"),
				style: {
					left: `${geom.limitPos.toFixed(2)}%`,
					...props.styles?.limitTag
				},
				children: limitLabel
			})] }))]
		}), captionText && /* @__PURE__ */ jsxs("div", {
			...slotProps("caption", `mt-1 flex flex-wrap items-center justify-between gap-2 ${compact ? "text-[10.5px]" : "text-[11px]"} ${captionClass}`),
			children: [/* @__PURE__ */ jsx("span", { children: captionText }), ctaLabel && onCtaClick && /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onCtaClick,
				...slotProps("cta", `cursor-pointer border-0 bg-transparent p-0 text-[11px] font-bold underline underline-offset-2 ${geom.isHardStopClamped ? "text-red-600" : "text-[var(--tsui-accent,#2563eb)]"}`),
				children: ctaLabel
			})]
		})]
	});
}
// src/components/widgets/shared/formatDisplayValue.ts
function parseNumeric(value, fallback = 0) {
	if (value === null || value === void 0) return fallback;
	if (typeof value === "bigint") return Number(value);
	if (typeof value === "number") return Number.isFinite(value) ? value : fallback;
	const n = Number(value);
	return Number.isFinite(n) ? n : fallback;
}
function formatCompactNumber(value) {
	return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);
}
function formatUsd(amount) {
	return new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	}).format(amount);
}
/**
* Formats credit / USD amounts honoring `displayMode: 'credits' | 'usd' | 'both'`.
* When `creditsPerUsd` is absent, falls back gracefully to credits only.
*/
function formatDisplayValue(args) {
	const suffix = args.unitSuffix ?? "cr";
	const crText = `${formatCompactNumber(args.credits)} ${suffix}`;
	const usdText = args.usd !== void 0 && args.usd !== null ? formatUsd(args.usd) : null;
	if (args.displayMode === "usd" && usdText) return usdText;
	if (args.displayMode === "both" && usdText) return `${crText} (${usdText})`;
	return crText;
}
function formatRatioDisplayValue(args) {
	const suffix = args.unitSuffix ?? "cr";
	const crPart = args.limit === null ? `${formatCompactNumber(args.used)} ${suffix} / ∞` : `${formatCompactNumber(args.used)} / ${formatCompactNumber(args.limit)} ${suffix}`;
	const usdPart = args.usdUsed !== void 0 && args.usdUsed !== null ? args.usdLimit !== void 0 && args.usdLimit !== null ? `${formatUsd(args.usdUsed)} / ${formatUsd(args.usdLimit)}` : formatUsd(args.usdUsed) : null;
	if (args.displayMode === "usd" && usdPart) return usdPart;
	if (args.displayMode === "both" && usdPart) return `${crPart} (${usdPart})`;
	return crPart;
}
// src/components/widgets/user/QuotaPill.tsx
function QuotaPillView(props) {
	const { orgId, subjectId, metric = "credits", showProjection = false, capMode = "overage", reservedPercent = 0, projectedPercent, variant = "light", creditsPerUsd, onTopUp, data } = props;
	const { displayMode, rootProps, slotProps } = useWidgetStyling("quota-pill", props, { displayMode: props.displayMode });
	const used = parseNumeric(data.spentCredits);
	const limitRaw = parseNumeric(data.effectiveLimitCredits);
	const unlimited = limitRaw <= 0;
	const actualPercent = unlimited ? 0 : used / limitRaw * 100;
	const bounds = periodBoundsUtc("month", /* @__PURE__ */ new Date());
	const autoProj = showProjection && projectedPercent === void 0 && !unlimited ? computeLinearProjection({
		used,
		limit: limitRaw,
		periodStart: bounds.start,
		periodEnd: bounds.end
	}) : null;
	const effectiveProjectedPercent = projectedPercent ?? autoProj?.projectedPercent ?? void 0;
	const isBlocked = !data.canProceed || capMode === "hard_stop" && actualPercent >= 100;
	const isWarning = !isBlocked && (data.softCapExceeded || actualPercent >= 80 || showProjection && (effectiveProjectedPercent ?? 0) > 100);
	const stateAttr = isBlocked ? "blocked" : isWarning ? "warning" : "healthy";
	const dotTone = isBlocked ? "bg-red-600" : isWarning ? "bg-amber-500" : "bg-emerald-600";
	const surfaceTone = variant === "dark" ? "border-zinc-700 bg-zinc-800 text-zinc-100" : "border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] text-[var(--tsui-text,#18181b)]";
	const label = formatRatioDisplayValue({
		used,
		limit: unlimited ? null : limitRaw,
		usdUsed: creditsPerUsd ? used / creditsPerUsd : null,
		usdLimit: creditsPerUsd && !unlimited ? limitRaw / creditsPerUsd : null,
		displayMode,
		unitSuffix: metric === "credits" ? "cr" : metric
	});
	return /* @__PURE__ */ jsxs("div", {
		...rootProps(`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-semibold ${surfaceTone}`, {
			"data-tsui-state": stateAttr,
			"data-tsui-variant": variant
		}),
		children: [
			/* @__PURE__ */ jsx("span", {
				...slotProps("badge", `h-2 w-2 shrink-0 rounded-full ${dotTone}`),
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ jsx("span", {
				...slotProps("title", "font-mono whitespace-nowrap"),
				children: label
			}),
			/* @__PURE__ */ jsx(UtilizationBar, {
				actualPercent,
				reservedPercent,
				projectedPercent: effectiveProjectedPercent,
				showProjection,
				capMode,
				unlimited,
				insufficientProjectionData: autoProj?.insufficientData ?? false,
				size: "pill",
				compact: true,
				hideCaption: true,
				label,
				unstyled: props.unstyled
			}),
			showProjection && effectiveProjectedPercent !== void 0 && effectiveProjectedPercent > 100 && /* @__PURE__ */ jsx("span", {
				...slotProps("badge", `rounded-full px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${capMode === "hard_stop" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-900"}`),
				children: capMode === "hard_stop" ? "Hard stop" : `Proj. ${Math.round(effectiveProjectedPercent)}%`
			}),
			onTopUp && /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: () => onTopUp({
					orgId,
					subjectId,
					metric
				}),
				"aria-label": "Top up credits",
				...slotProps("cta", "grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[var(--tsui-accent,#2563eb)] text-xs font-bold leading-none text-white hover:opacity-90"),
				children: "+"
			})
		]
	});
}
function QuotaPillConnected(props) {
	const query = useOrgCreditBalance(props.orgId);
	const { rootProps, slotProps } = useWidgetStyling("quota-pill", props);
	if (query.isPending) return /* @__PURE__ */ jsx("div", {
		...rootProps("inline-flex items-center gap-2 rounded-full border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1 text-xs text-zinc-500", { "data-tsui-state": "loading" }),
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("loading"),
			children: "Loading…"
		})
	});
	if (query.isError || !query.data) return /* @__PURE__ */ jsx("div", {
		...rootProps("inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs text-red-700", { "data-tsui-state": "error" }),
		role: "alert",
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("error"),
			children: "Balance unavailable"
		})
	});
	return /* @__PURE__ */ jsx(QuotaPillView, {
		...props,
		data: query.data
	});
}
function QuotaPill(props) {
	if (props.balance) return /* @__PURE__ */ jsx(QuotaPillView, {
		...props,
		data: props.balance
	});
	return /* @__PURE__ */ jsx(QuotaPillConnected, { ...props });
}
// src/components/widgets/user/ResourceQuotaBar.tsx
function ResourceQuotaBarView(props) {
	const { meterSlug, subjectId, showProjection = false, capMode, showResetDate = false, resetDateLabel, reservedPercent = 0, projectedPercent, softCapPercent, shortfallLabel, overageLabel, hitDateLabel, insufficientProjectionData = false, onPurchase, onRequestMore, resolvedCap } = props;
	const { rootProps, slotProps } = useWidgetStyling("resource-quota-bar", props);
	const effectiveCapMode = capMode ?? (resolvedCap.enforceHardCap ? "hard_stop" : "overage");
	const limitNum = resolvedCap.hardCapDecimal ? parseNumeric(resolvedCap.hardCapDecimal) : resolvedCap.softCapDecimal ? parseNumeric(resolvedCap.softCapDecimal) : null;
	const usedNum = parseNumeric(resolvedCap.usedDecimal);
	const unlimited = limitNum === null || limitNum <= 0;
	const actualPercent = resolvedCap.utilizationPercent ?? (unlimited ? 0 : usedNum / limitNum * 100);
	const bounds = periodBoundsUtc("month", /* @__PURE__ */ new Date());
	const autoProj = showProjection && projectedPercent === void 0 && !unlimited ? computeLinearProjection({
		used: usedNum,
		limit: limitNum,
		periodStart: bounds.start,
		periodEnd: bounds.end
	}) : null;
	const effectiveProjectedPercent = projectedPercent ?? autoProj?.projectedPercent ?? void 0;
	const effectiveInsufficient = insufficientProjectionData || (autoProj?.insufficientData ?? false);
	const effectiveShortfall = shortfallLabel ?? (autoProj && autoProj.shortfall > 0 ? `${Math.round(autoProj.shortfall)} ${resolvedCap.unit}` : void 0);
	const effectiveHitDate = hitDateLabel ?? (autoProj?.hitDate ? autoProj.hitDate.toLocaleDateString() : void 0);
	const softPct = softCapPercent ?? (resolvedCap.softCapDecimal && resolvedCap.hardCapDecimal && parseNumeric(resolvedCap.hardCapDecimal) > 0 ? Math.round(parseNumeric(resolvedCap.softCapDecimal) / parseNumeric(resolvedCap.hardCapDecimal) * 100) : void 0);
	const statusTone = resolvedCap.hardCapExceeded ? "bg-red-100 text-red-800" : resolvedCap.softCapExceeded || actualPercent >= 80 ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-800";
	const statusText = resolvedCap.hardCapExceeded ? "Blocked" : resolvedCap.softCapExceeded || actualPercent >= 80 ? "Warning" : "Healthy";
	const limitDisplay = resolvedCap.hardCapDecimal ?? resolvedCap.softCapDecimal ?? "∞";
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm", { "data-tsui-state": statusText.toLowerCase() }),
		children: [
			/* @__PURE__ */ jsxs("div", {
				...slotProps("header", "flex items-start justify-between gap-2"),
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h4", {
					...slotProps("title", "m-0 text-sm font-semibold text-[var(--tsui-text,#18181b)]"),
					children: resolvedCap.meterDisplayName
				}), /* @__PURE__ */ jsxs("p", {
					...slotProps("subtitle", "m-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]"),
					children: [
						subjectId ? `${subjectId} · ` : "",
						/* @__PURE__ */ jsx("span", {
							className: "font-mono",
							children: meterSlug
						}),
						showResetDate && resetDateLabel ? ` · ${resetDateLabel}` : ""
					]
				})] }), /* @__PURE__ */ jsx("span", {
					...slotProps("badge", `rounded-full px-2 py-0.5 text-xs font-semibold ${statusTone}`),
					children: statusText
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				...slotProps("body", "mt-3 space-y-2"),
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-center justify-between gap-2 text-xs",
					children: [/* @__PURE__ */ jsxs("span", {
						className: "font-mono font-semibold text-[var(--tsui-text,#18181b)]",
						children: [
							resolvedCap.usedDecimal,
							" / ",
							limitDisplay,
							" ",
							resolvedCap.unit
						]
					}), /* @__PURE__ */ jsx("span", {
						className: "text-[var(--tsui-text-soft,#71717a)]",
						children: unlimited ? "No cap" : `${Math.round(actualPercent)}% used`
					})]
				}), /* @__PURE__ */ jsx(UtilizationBar, {
					actualPercent,
					reservedPercent,
					projectedPercent: effectiveProjectedPercent,
					showProjection,
					capMode: effectiveCapMode,
					unlimited,
					insufficientProjectionData: effectiveInsufficient,
					softCapPercent: softPct,
					size: "lg",
					shortfallLabel: effectiveShortfall,
					overageLabel,
					hitDateLabel: effectiveHitDate,
					ctaLabel: onRequestMore ? "Request more" : onPurchase ? "Buy more" : void 0,
					onCtaClick: () => {
						if (onRequestMore) onRequestMore(meterSlug);
						else if (onPurchase) onPurchase(meterSlug);
					},
					label: resolvedCap.meterDisplayName,
					unstyled: props.unstyled
				})]
			}),
			(onPurchase || onRequestMore) && /* @__PURE__ */ jsxs("div", {
				...slotProps("footer", "mt-3 flex items-center justify-end gap-2"),
				children: [onRequestMore && /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => onRequestMore(meterSlug),
					...slotProps("button", "cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-transparent px-2.5 py-1 text-xs font-medium text-[var(--tsui-text,#18181b)] hover:bg-zinc-100"),
					children: "Request increase"
				}), onPurchase && /* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: () => onPurchase(meterSlug),
					...slotProps("cta", "cursor-pointer rounded-md border-0 bg-transparent px-2 py-1 text-xs font-semibold text-[var(--tsui-accent,#2563eb)] hover:underline"),
					children: [
						"Buy more ",
						resolvedCap.unit,
						" →"
					]
				})]
			})
		]
	});
}
function ResourceQuotaBarConnected(props) {
	const query = useOrgEntitlements(props.orgId);
	const { rootProps, slotProps } = useWidgetStyling("resource-quota-bar", props);
	if (query.isPending) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 text-sm text-zinc-500", { "data-tsui-state": "loading" }),
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("loading"),
			children: "Loading…"
		})
	});
	if (query.isError) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700", { "data-tsui-state": "error" }),
		role: "alert",
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("error"),
			children: "Couldn't load meter quota."
		})
	});
	const caps = query.data?.meterCaps ?? [];
	const targetDimKey = props.dimensionKey ?? (props.subjectId ? "subjectId" : void 0);
	const targetDimVal = props.dimensionValue ?? props.subjectId;
	const matched = caps.find((c) => c.meterSlug === props.meterSlug && (!targetDimKey || c.dimensionKey === targetDimKey) && (!targetDimVal || c.dimensionValue === targetDimVal)) ?? caps.find((c) => c.meterSlug === props.meterSlug);
	if (!matched) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 text-sm text-zinc-500", { "data-tsui-state": "empty" }),
		children: /* @__PURE__ */ jsxs("span", {
			...slotProps("empty"),
			children: [
				"No cap configured for ",
				props.meterSlug,
				"."
			]
		})
	});
	return /* @__PURE__ */ jsx(ResourceQuotaBarView, {
		...props,
		resolvedCap: matched
	});
}
function ResourceQuotaBar(props) {
	if (props.cap) return /* @__PURE__ */ jsx(ResourceQuotaBarView, {
		...props,
		resolvedCap: props.cap
	});
	return /* @__PURE__ */ jsx(ResourceQuotaBarConnected, { ...props });
}
// src/components/widgets/user/UserAllocationCard.tsx
function UserAllocationCardView(props) {
	const { orgId, subjectId, userName = "My Allocations", subtitle, showProjection = false, capMode = "overage", velocitySummary, onRequestMore, onPurchase, items } = props;
	const { displayMode, rootProps, slotProps } = useWidgetStyling("user-allocation-card", props, { displayMode: props.displayMode });
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [
			/* @__PURE__ */ jsxs("div", {
				...slotProps("header", "flex items-start justify-between gap-2"),
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
					...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
					children: userName
				}), subtitle && /* @__PURE__ */ jsx("p", {
					...slotProps("subtitle", "m-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]"),
					children: subtitle
				})] }), onRequestMore && /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => onRequestMore({
						orgId,
						subjectId
					}),
					...slotProps("cta", "cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1 text-xs font-medium text-[var(--tsui-text,#18181b)] hover:bg-zinc-100"),
					children: "Request more"
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				...slotProps("body", "mt-3 space-y-3"),
				children: items.length === 0 ? /* @__PURE__ */ jsx("p", {
					...slotProps("empty", "text-xs text-[var(--tsui-text-soft,#71717a)]"),
					children: "No allocations configured."
				}) : items.map((item) => {
					const unlimited = item.limit === null || item.limit <= 0;
					const actualPercent = unlimited ? 0 : item.used / item.limit * 100;
					const bounds = periodBoundsUtc("month", /* @__PURE__ */ new Date());
					const autoProj = showProjection && item.projectedPercent === void 0 && !unlimited ? computeLinearProjection({
						used: item.used,
						limit: item.limit,
						periodStart: bounds.start,
						periodEnd: bounds.end
					}) : null;
					const effectiveProjected = item.projectedPercent ?? autoProj?.projectedPercent ?? void 0;
					const effectiveShortfall = item.shortfallLabel ?? (autoProj && autoProj.shortfall > 0 ? `${Math.round(autoProj.shortfall)} ${item.unit}` : void 0);
					const effectiveHitDate = item.hitDateLabel ?? (autoProj?.hitDate ? autoProj.hitDate.toLocaleDateString() : void 0);
					const itemCapMode = item.capMode ?? capMode;
					const readout = item.slug === "credits" ? formatRatioDisplayValue({
						used: item.used,
						limit: unlimited ? null : item.limit,
						usdUsed: item.usdUsed,
						usdLimit: item.usdLimit,
						displayMode,
						unitSuffix: item.unit
					}) : unlimited ? `${item.used} ${item.unit} / ∞` : `${item.used} / ${item.limit} ${item.unit} (${Math.round(actualPercent)}%)`;
					return /* @__PURE__ */ jsxs("div", {
						...slotProps("row", "space-y-1"),
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between gap-2 text-xs",
							children: [/* @__PURE__ */ jsxs("span", {
								className: "flex items-center gap-1.5 font-medium text-[var(--tsui-text,#18181b)]",
								children: [item.label, /* @__PURE__ */ jsx("span", {
									...slotProps("badge", `rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${itemCapMode === "hard_stop" ? "border-red-200 bg-red-50 text-red-800" : "border-amber-200 bg-amber-50 text-amber-900"}`),
									children: itemCapMode === "hard_stop" ? "Hard stop" : "Overage billed"
								})]
							}), /* @__PURE__ */ jsx("span", {
								className: "font-mono text-[var(--tsui-text-muted,#52525b)]",
								children: readout
							})]
						}), /* @__PURE__ */ jsx(UtilizationBar, {
							actualPercent,
							reservedPercent: item.reservedPercent,
							projectedPercent: effectiveProjected,
							showProjection,
							capMode: itemCapMode,
							unlimited,
							insufficientProjectionData: autoProj?.insufficientData ?? false,
							size: "sm",
							shortfallLabel: effectiveShortfall,
							overageLabel: item.overageLabel,
							hitDateLabel: effectiveHitDate,
							ctaLabel: onPurchase ? "Add" : void 0,
							onCtaClick: onPurchase ? () => onPurchase(item.slug) : void 0,
							label: item.label,
							unstyled: props.unstyled
						})]
					}, item.slug);
				})
			}),
			velocitySummary && /* @__PURE__ */ jsxs("div", {
				...slotProps("footer", "mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--tsui-border,#e4e4e7)] pt-2 text-[11.5px] text-[var(--tsui-text-muted,#52525b)]"),
				children: [/* @__PURE__ */ jsxs("span", { children: ["Today's velocity: ", /* @__PURE__ */ jsx("strong", {
					className: "font-mono",
					children: velocitySummary.today
				})] }), /* @__PURE__ */ jsxs("span", { children: ["7-day avg: ", /* @__PURE__ */ jsx("strong", {
					className: "font-mono",
					children: velocitySummary.avg7d
				})] })]
			})
		]
	});
}
function UserAllocationCardConnected(props) {
	const balance = useOrgCreditBalance(props.orgId);
	const entitlements = useOrgEntitlements(props.orgId);
	const { rootProps, slotProps } = useWidgetStyling("user-allocation-card", props);
	if (balance.isPending || entitlements.isPending) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 text-sm text-zinc-500", { "data-tsui-state": "loading" }),
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("loading"),
			children: "Loading…"
		})
	});
	if (balance.isError && entitlements.isError) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700", { "data-tsui-state": "error" }),
		role: "alert",
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("error"),
			children: "Couldn't load allocations."
		})
	});
	const allowed = props.meters ? new Set(props.meters) : null;
	const items = [];
	if (balance.data && (!allowed || allowed.has("credits"))) {
		const limitNum = parseNumeric(balance.data.effectiveLimitCredits);
		items.push({
			slug: "credits",
			label: "LLM Credits",
			used: parseNumeric(balance.data.spentCredits),
			limit: limitNum > 0 ? limitNum : null,
			unit: "cr",
			capMode: props.capMode ?? "hard_stop"
		});
	}
	for (const cap of entitlements.data?.meterCaps ?? []) {
		if (allowed && !allowed.has(cap.meterSlug)) continue;
		if (props.subjectId && cap.dimensionKey === "subjectId" && cap.dimensionValue !== props.subjectId) continue;
		const rawLimit = cap.hardCapDecimal ?? cap.softCapDecimal;
		items.push({
			slug: cap.meterSlug,
			label: cap.meterDisplayName,
			used: parseNumeric(cap.usedDecimal),
			limit: rawLimit !== null ? parseNumeric(rawLimit) : null,
			unit: cap.unit,
			capMode: cap.enforceHardCap ? "hard_stop" : "overage"
		});
	}
	return /* @__PURE__ */ jsx(UserAllocationCardView, {
		...props,
		items
	});
}
function UserAllocationCard(props) {
	if (props.allocations) return /* @__PURE__ */ jsx(UserAllocationCardView, {
		...props,
		items: props.allocations
	});
	return /* @__PURE__ */ jsx(UserAllocationCardConnected, { ...props });
}
// src/components/widgets/user/PreFlightCostEstimate.tsx
function PreFlightCostEstimateView(props) {
	const { llm, model, creditsPerUsd, onVerdict, onTopUp, creditsMicro, verdict, modelKnown = true } = props;
	const { displayMode, rootProps, slotProps } = useWidgetStyling("preflight-cost-estimate", props, { displayMode: props.displayMode });
	const onVerdictRef = useRef(onVerdict);
	useEffect(() => {
		onVerdictRef.current = onVerdict;
	});
	useEffect(() => {
		if (verdict) onVerdictRef.current?.(verdict);
	}, [verdict]);
	const estimatedCreditsNum = creditsMicro !== null ? Number(BigInt(creditsMicro)) / 1e6 : null;
	const remainingNum = verdict ? parseNumeric(verdict.remainingCredits) : null;
	const postRun = remainingNum !== null && estimatedCreditsNum !== null ? Math.max(0, remainingNum - estimatedCreditsNum) : remainingNum;
	const canProceed = verdict ? verdict.canProceed : true;
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-3 py-2 text-xs", { "data-tsui-state": canProceed ? "allowed" : "blocked" }),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex flex-wrap items-center gap-2",
			children: [
				/* @__PURE__ */ jsxs("span", {
					...slotProps("badge", "rounded-full border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] px-2 py-0.5 font-mono text-[11px] font-medium"),
					children: [
						llm,
						" / ",
						model
					]
				}),
				creditsMicro !== null && estimatedCreditsNum !== null ? /* @__PURE__ */ jsxs("span", {
					...slotProps("title", "font-medium text-[var(--tsui-text,#18181b)]"),
					children: [
						"Est.",
						" ",
						/* @__PURE__ */ jsx("strong", {
							className: "font-mono",
							children: displayMode === "credits" ? formatCredits(creditsMicro) : formatDisplayValue({
								credits: estimatedCreditsNum,
								usd: creditsPerUsd ? estimatedCreditsNum / creditsPerUsd : null,
								displayMode,
								unitSuffix: "cr"
							})
						})
					]
				}) : /* @__PURE__ */ jsx("span", {
					...slotProps("subtitle", "text-[var(--tsui-text-soft,#71717a)]"),
					children: modelKnown === false ? "Unknown model" : "Estimate unavailable"
				}),
				postRun !== null && /* @__PURE__ */ jsxs("span", {
					...slotProps("subtitle", "text-[var(--tsui-text-soft,#71717a)]"),
					children: ["· Post-run: ", /* @__PURE__ */ jsxs("span", {
						className: "font-mono",
						children: [Math.round(postRun).toLocaleString(), " cr"]
					})]
				})
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ jsx("span", {
				...slotProps("badge", `rounded-full px-2 py-0.5 text-[11px] font-semibold ${canProceed ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`),
				children: canProceed ? "Can proceed" : "Blocked"
			}), !canProceed && onTopUp && /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onTopUp,
				...slotProps("cta", "cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-[var(--tsui-accent,#2563eb)] underline"),
				children: "Add credits"
			})]
		})]
	});
}
function PreFlightCostEstimateConnected(props) {
	const priced = useOrgCreditEstimate(props.orgId, {
		llm: props.llm,
		model: props.model,
		estimate: props.estimate
	});
	const balance = useOrgCreditBalance(props.orgId);
	return /* @__PURE__ */ jsx(PreFlightCostEstimateView, {
		...props,
		creditsMicro: priced.data?.estimatedCreditsMicro ?? null,
		verdict: balance.data,
		modelKnown: priced.data?.modelKnown
	});
}
function PreFlightCostEstimate(props) {
	if (props.estimatedCreditsMicro !== void 0 && props.balance !== void 0) return /* @__PURE__ */ jsx(PreFlightCostEstimateView, {
		...props,
		creditsMicro: props.estimatedCreditsMicro,
		verdict: props.balance
	});
	return /* @__PURE__ */ jsx(PreFlightCostEstimateConnected, { ...props });
}
// src/components/widgets/user/QuotaStatusBanner.tsx
function QuotaStatusBannerView(props) {
	const { showProjection = false, capMode = "overage", projectedPercent, shortfallLabel, overageEstimateLabel, hitDateLabel, showWhenHealthy = false, dismissible = false, onDismiss, onPurchase, onRequestIncrease, data } = props;
	const [dismissed, setDismissed] = useState(false);
	const { rootProps, slotProps } = useWidgetStyling("quota-status-banner", props);
	const used = parseNumeric(data.spentCredits);
	const limit = parseNumeric(data.effectiveLimitCredits);
	const actualPct = limit > 0 ? Math.round(used / limit * 100) : 0;
	const bounds = periodBoundsUtc("month", /* @__PURE__ */ new Date());
	const autoProj = showProjection && projectedPercent === void 0 && limit > 0 ? computeLinearProjection({
		used,
		limit,
		periodStart: bounds.start,
		periodEnd: bounds.end
	}) : null;
	const effectiveProjectedPercent = projectedPercent ?? autoProj?.projectedPercent ?? void 0;
	const effectiveShortfall = shortfallLabel ?? (autoProj && autoProj.shortfall > 0 ? `${Math.round(autoProj.shortfall)} cr` : void 0);
	const effectiveHitDate = hitDateLabel ?? (autoProj?.hitDate ? autoProj.hitDate.toLocaleDateString() : void 0);
	const isBlocked = !data.canProceed;
	const isProjectedOver = showProjection && (effectiveProjectedPercent ?? 0) > 100;
	const isWarn = !isBlocked && (data.softCapExceeded || actualPct >= 80 || isProjectedOver);
	if (dismissed) return null;
	if (!isBlocked && !isWarn && !showWhenHealthy) return null;
	let tone = "border-emerald-300 bg-emerald-50 text-emerald-900";
	let stateAttr = "healthy";
	let title = `Healthy capacity — ${actualPct}% of allocation used`;
	let subtitle = "You are within your allocated budget for this period.";
	let ctaText = "Buy credits";
	if (isBlocked) {
		tone = "border-red-300 bg-red-50 text-red-900";
		stateAttr = "blocked";
		title = capMode === "hard_stop" ? "Hard cap reached — requests are blocked (HTTP 429)" : `Over limit (${actualPct}% actual) — accruing overages`;
		subtitle = capMode === "hard_stop" ? "Request more capacity or add credits to resume workflows immediately." : "You have exceeded 100% of your base allotment.";
		ctaText = capMode === "hard_stop" ? "Add credits" : "Top up / Upgrade";
	} else if (isProjectedOver) {
		tone = "border-amber-300 bg-amber-50 text-amber-900";
		stateAttr = "warning";
		if (capMode === "hard_stop") {
			title = `Projected to hit 100% hard stop${effectiveHitDate ? ` ~${effectiveHitDate}` : ""}${effectiveShortfall ? ` (${effectiveShortfall} shortfall)` : ""}`;
			subtitle = `Actual usage is ${actualPct}%. Request more capacity or top up before workflows pause.`;
			ctaText = "Request / Top up";
		} else {
			title = `Projected to reach ${Math.round(effectiveProjectedPercent)}% (+${Math.round(effectiveProjectedPercent - 100)}% overage)`;
			subtitle = `Actual usage is ${actualPct}%.${overageEstimateLabel ? ` Est. overage: ${overageEstimateLabel}.` : ""}`;
			ctaText = "Top up now";
		}
	} else if (isWarn) {
		tone = "border-amber-300 bg-amber-50 text-amber-900";
		stateAttr = "warning";
		title = `Soft-cap warning — ${actualPct}% of allocation consumed`;
		subtitle = "Consider adding credits or raising your cap to prevent interruptions.";
		ctaText = "Top up now";
	}
	return /* @__PURE__ */ jsxs("div", {
		...rootProps(`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-xs ${tone}`, { "data-tsui-state": stateAttr }),
		role: isBlocked ? "alert" : "status",
		children: [/* @__PURE__ */ jsxs("div", {
			...slotProps("body"),
			children: [/* @__PURE__ */ jsx("strong", {
				...slotProps("title", "block text-xs font-semibold"),
				children: title
			}), /* @__PURE__ */ jsx("span", {
				...slotProps("subtitle", "block text-[11.5px] opacity-90"),
				children: subtitle
			})]
		}), /* @__PURE__ */ jsxs("div", {
			...slotProps("footer", "flex flex-wrap items-center gap-2"),
			children: [
				onRequestIncrease && /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: onRequestIncrease,
					...slotProps("button", "cursor-pointer rounded-md border border-current/20 bg-white/70 px-2.5 py-1 text-xs font-medium"),
					children: "Request increase"
				}),
				onPurchase && /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: onPurchase,
					...slotProps("cta", "cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-2.5 py-1 text-xs font-semibold text-white"),
					children: ctaText
				}),
				dismissible && /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => {
						setDismissed(true);
						onDismiss?.();
					},
					"aria-label": "Dismiss banner",
					...slotProps("button", "cursor-pointer border-0 bg-transparent px-1.5 py-1 text-xs font-medium opacity-75 hover:opacity-100"),
					children: "✕"
				})
			]
		})]
	});
}
function QuotaStatusBannerConnected(props) {
	const query = useOrgCreditBalance(props.orgId);
	if (query.isPending || query.isError || !query.data) return null;
	return /* @__PURE__ */ jsx(QuotaStatusBannerView, {
		...props,
		data: query.data
	});
}
function QuotaStatusBanner(props) {
	if (props.balance) return /* @__PURE__ */ jsx(QuotaStatusBannerView, {
		...props,
		data: props.balance
	});
	return /* @__PURE__ */ jsx(QuotaStatusBannerConnected, { ...props });
}
// src/components/widgets/user/UserActivityLedger.tsx
function UserActivityLedgerView(props) {
	const { resourceFilters, rows } = props;
	const { rootProps, slotProps } = useWidgetStyling("user-activity-ledger", props);
	const [activeFilter, setActiveFilter] = useState("all");
	const filters = useMemo(() => {
		if (resourceFilters && resourceFilters.length > 0) return resourceFilters;
		return Array.from(new Set(rows.map((r) => r.resourceKind)));
	}, [resourceFilters, rows]);
	const visible = useMemo(() => activeFilter === "all" ? rows : rows.filter((r) => r.resourceKind === activeFilter), [activeFilter, rows]);
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [/* @__PURE__ */ jsxs("div", {
			...slotProps("header", "flex flex-wrap items-center justify-between gap-2"),
			children: [/* @__PURE__ */ jsx("h3", {
				...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
				children: "My Activity"
			}), filters.length > 0 && /* @__PURE__ */ jsxs("div", {
				...slotProps("tabs", "flex flex-wrap gap-1.5"),
				role: "tablist",
				children: [/* @__PURE__ */ jsx("button", {
					type: "button",
					role: "tab",
					"aria-selected": activeFilter === "all",
					onClick: () => setActiveFilter("all"),
					...slotProps("tab", `cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium ${activeFilter === "all" ? "border-blue-300 bg-blue-50 text-blue-800" : "border-[var(--tsui-border,#e4e4e7)] bg-transparent text-[var(--tsui-text-muted,#52525b)]"}`),
					children: "All"
				}), filters.map((f) => /* @__PURE__ */ jsx("button", {
					type: "button",
					role: "tab",
					"aria-selected": activeFilter === f,
					onClick: () => setActiveFilter(f),
					...slotProps("tab", `cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium ${activeFilter === f ? "border-blue-300 bg-blue-50 text-blue-800" : "border-[var(--tsui-border,#e4e4e7)] bg-transparent text-[var(--tsui-text-muted,#52525b)]"}`),
					children: f
				}, f))]
			})]
		}), /* @__PURE__ */ jsx("div", {
			...slotProps("body", "mt-3 overflow-x-auto"),
			children: visible.length === 0 ? /* @__PURE__ */ jsx("p", {
				...slotProps("empty", "text-sm text-[var(--tsui-text-soft,#71717a)]"),
				children: "No activity recorded for this filter."
			}) : /* @__PURE__ */ jsxs("table", {
				...slotProps("table", "w-full border-collapse text-xs"),
				children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
					className: "text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]",
					children: [
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "When"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Resource"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Action / Model"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right",
							children: "Quantity"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right",
							children: "Consumed"
						})
					]
				}) }), /* @__PURE__ */ jsx("tbody", { children: visible.map((item) => /* @__PURE__ */ jsxs("tr", {
					...slotProps("row", "border-b border-zinc-100 last:border-b-0"),
					children: [
						/* @__PURE__ */ jsx("td", {
							className: "py-2 pr-2 text-[var(--tsui-text-soft,#71717a)] whitespace-nowrap",
							children: /* @__PURE__ */ jsx("time", {
								dateTime: item.occurredAt,
								children: new Date(item.occurredAt).toLocaleString()
							})
						}),
						/* @__PURE__ */ jsx("td", {
							className: "py-2 pr-2",
							children: /* @__PURE__ */ jsx("span", {
								...slotProps("badge", "rounded-full border border-[var(--tsui-border,#e4e4e7)] px-2 py-0.5 text-[10.5px] font-medium"),
								children: item.resourceKind
							})
						}),
						/* @__PURE__ */ jsx("td", {
							className: "py-2 pr-2 font-medium text-[var(--tsui-text,#18181b)]",
							children: item.label
						}),
						/* @__PURE__ */ jsx("td", {
							className: "py-2 pr-2 text-right font-mono",
							children: item.quantityLabel
						}),
						/* @__PURE__ */ jsx("td", {
							className: "py-2 text-right font-mono font-semibold",
							children: item.consumedLabel
						})
					]
				}, item.id)) })]
			})
		})]
	});
}
function UserActivityLedgerConnected(props) {
	const bounds = useMemo(() => periodBoundsUtc(props.period ?? "month", /* @__PURE__ */ new Date()), [props.period]);
	const from = props.from ?? bounds.start.toISOString();
	const to = props.to ?? bounds.end.toISOString();
	const usage = useOrgUsage({
		orgId: props.orgId,
		from,
		to,
		pageSize: props.pageSize ?? 20
	});
	const { rootProps, slotProps } = useWidgetStyling("user-activity-ledger", props);
	if (usage.isPending) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 text-sm text-zinc-500"),
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("loading"),
			children: "Loading…"
		})
	});
	if (usage.isError || !usage.data) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"),
		role: "alert",
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("error"),
			children: "Couldn't load activity."
		})
	});
	const rows = usage.data.pages.flatMap((p) => p.items.map((r) => {
		const totalTokens = BigInt(r.inputTokens) + BigInt(r.outputTokens);
		return {
			id: r.id,
			occurredAt: r.occurredAt,
			resourceKind: "LLM Tokens",
			label: `${r.llm} / ${r.model} · ${r.name}`,
			quantityLabel: `${totalTokens.toLocaleString()} tok`,
			consumedLabel: formatCost({
				cents: r.costCents,
				currency: r.currency
			})
		};
	}));
	return /* @__PURE__ */ jsx(UserActivityLedgerView, {
		...props,
		rows
	});
}
function UserActivityLedger(props) {
	if (props.items) return /* @__PURE__ */ jsx(UserActivityLedgerView, {
		...props,
		rows: props.items
	});
	return /* @__PURE__ */ jsx(UserActivityLedgerConnected, { ...props });
}
// src/components/widgets/user/EntitlementGuard.tsx
function evaluateGuard(snap, opts) {
	if (opts.feature) {
		const val = snap.entitlements?.[opts.feature];
		if (val === false || val === void 0) return {
			allowed: false,
			reason: "feature",
			detail: `Feature "${opts.feature}" is not included in your current plan.`
		};
	}
	if (opts.meterSlug) {
		const cap = snap.meterCaps.find((c) => c.meterSlug === opts.meterSlug);
		if (cap?.hardCapExceeded && cap.enforceHardCap) return {
			allowed: false,
			reason: "meter",
			detail: `${cap.meterDisplayName} hard cap reached (${cap.usedDecimal} / ${cap.hardCapDecimal ?? "cap"} ${cap.unit}).`
		};
	}
	if (opts.requireCredits && snap.credits && !snap.credits.canProceed) return {
		allowed: false,
		reason: "credits",
		detail: "Credit allotment exhausted for this period."
	};
	return {
		allowed: true,
		reason: null,
		detail: ""
	};
}
function EntitlementGuardView(props) {
	const { feature, meterSlug, requireCredits, blockedMode = "overlay", fallback = null, blockedTitle, blockedDescription, upgradeLabel, onUpgrade, onRequestMore, snapshot, children } = props;
	const { rootProps, slotProps } = useWidgetStyling("entitlement-guard", props);
	const verdict = evaluateGuard(snapshot, {
		feature,
		meterSlug,
		requireCredits
	});
	if (verdict.allowed) return /* @__PURE__ */ jsx("div", {
		...rootProps("relative", { "data-tsui-state": "allowed" }),
		children
	});
	if (blockedMode === "hide") return /* @__PURE__ */ jsx(Fragment$1, { children: fallback });
	const title = blockedTitle ?? (verdict.reason === "feature" ? `Feature locked (${feature})` : verdict.reason === "meter" ? "Meter hard cap reached (429)" : "Credit limit reached");
	const desc = blockedDescription ?? verdict.detail;
	const actionLabel = upgradeLabel ?? (verdict.reason === "feature" ? "Upgrade plan" : "Request more / Top up");
	const handleAction = verdict.reason === "feature" ? onUpgrade : onRequestMore ?? onUpgrade;
	if (blockedMode === "disable") return /* @__PURE__ */ jsxs("div", {
		...rootProps("space-y-2", { "data-tsui-state": "blocked" }),
		children: [/* @__PURE__ */ jsx("div", {
			"aria-disabled": "true",
			className: "pointer-events-none opacity-50",
			children
		}), /* @__PURE__ */ jsxs("div", {
			...slotProps("banner", "flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900"),
			role: "status",
			children: [/* @__PURE__ */ jsxs("span", { children: [
				/* @__PURE__ */ jsx("strong", { children: title }),
				" — ",
				desc
			] }), handleAction && /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: handleAction,
				...slotProps("cta", "cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-2.5 py-1 text-xs font-semibold text-white"),
				children: actionLabel
			})]
		})]
	});
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("relative overflow-hidden rounded-lg", { "data-tsui-state": "blocked" }),
		children: [/* @__PURE__ */ jsx("div", {
			"aria-hidden": "true",
			className: "pointer-events-none opacity-40 select-none",
			children
		}), /* @__PURE__ */ jsxs("div", {
			...slotProps("overlay", "absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/85 p-4 text-center backdrop-blur-[2px]"),
			role: "status",
			children: [
				/* @__PURE__ */ jsx("strong", {
					...slotProps("title", "text-xs font-semibold text-[var(--tsui-text,#18181b)]"),
					children: title
				}),
				/* @__PURE__ */ jsx("p", {
					...slotProps("subtitle", "m-0 max-w-xs text-xs text-[var(--tsui-text-muted,#52525b)]"),
					children: desc
				}),
				handleAction && /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: handleAction,
					...slotProps("cta", "cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-3 py-1.5 text-xs font-semibold text-white"),
					children: actionLabel
				})
			]
		})]
	});
}
function EntitlementGuardConnected(props) {
	const query = useOrgEntitlements(props.orgId);
	if (query.isPending || query.isError || !query.data) return /* @__PURE__ */ jsx("div", {
		"aria-busy": query.isPending,
		children: props.children
	});
	return /* @__PURE__ */ jsx(EntitlementGuardView, {
		...props,
		snapshot: query.data
	});
}
function EntitlementGuard(props) {
	if (props.entitlements) return /* @__PURE__ */ jsx(EntitlementGuardView, {
		...props,
		snapshot: props.entitlements
	});
	return /* @__PURE__ */ jsx(EntitlementGuardConnected, { ...props });
}
// src/components/widgets/user/LiveReservationBadge.tsx
function formatTtl(seconds) {
	const clamped = Math.max(0, Math.floor(seconds));
	return `TTL ${String(Math.floor(clamped / 60)).padStart(2, "0")}:${String(clamped % 60).padStart(2, "0")}`;
}
function LiveReservationBadgeView(props) {
	const { reservationId, heldCredits, settledCredits, ttlSeconds, showBar = true, showTtl = true, actualPercent = 58, projectedPercent, handleExtend, handleSettle, localTtl, statusMessage, busy = false } = props;
	const { rootProps, slotProps } = useWidgetStyling("live-reservation-badge", props);
	const held = parseNumeric(heldCredits);
	const settled = parseNumeric(settledCredits);
	const release = Math.max(0, held - settled);
	const reservedPercent = held > 0 ? Math.min(25, release / held * 12) : 0;
	const effectiveTtl = localTtl ?? ttlSeconds;
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm", { "data-tsui-state": release > 0 ? "held" : "settled" }),
		children: [
			/* @__PURE__ */ jsxs("div", {
				...slotProps("header", "flex flex-wrap items-center justify-between gap-2"),
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ jsx("h4", {
						...slotProps("title", "m-0 text-sm font-semibold text-[var(--tsui-text,#18181b)]"),
						children: "In-Flight Hold"
					}), /* @__PURE__ */ jsx("span", {
						...slotProps("badge", "rounded-full border border-[var(--tsui-border,#e4e4e7)] px-2 py-0.5 font-mono text-[11px]"),
						children: reservationId
					})]
				}), showTtl && effectiveTtl !== void 0 && /* @__PURE__ */ jsx("span", {
					...slotProps("badge", "rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-900"),
					children: formatTtl(effectiveTtl)
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				...slotProps("kpiGrid", "mt-3 grid grid-cols-3 gap-2"),
				children: [
					/* @__PURE__ */ jsxs("div", {
						...slotProps("kpiTile", "rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2"),
						children: [/* @__PURE__ */ jsx("div", {
							className: "text-[11px] text-[var(--tsui-text-soft,#71717a)]",
							children: "Held"
						}), /* @__PURE__ */ jsxs("div", {
							className: "font-mono text-sm font-bold",
							children: [formatCompactNumber(held), " cr"]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						...slotProps("kpiTile", "rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2"),
						children: [/* @__PURE__ */ jsx("div", {
							className: "text-[11px] text-[var(--tsui-text-soft,#71717a)]",
							children: "Settled"
						}), /* @__PURE__ */ jsxs("div", {
							className: "font-mono text-sm font-bold",
							children: [formatCompactNumber(settled), " cr"]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						...slotProps("kpiTile", "rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2"),
						children: [/* @__PURE__ */ jsx("div", {
							className: "text-[11px] text-[var(--tsui-text-soft,#71717a)]",
							children: "Est. Release"
						}), /* @__PURE__ */ jsxs("div", {
							className: "font-mono text-sm font-bold text-emerald-700",
							children: [formatCompactNumber(release), " cr"]
						})]
					})
				]
			}),
			showBar && /* @__PURE__ */ jsx("div", {
				...slotProps("body", "mt-3"),
				children: /* @__PURE__ */ jsx(UtilizationBar, {
					actualPercent,
					reservedPercent,
					projectedPercent,
					showProjection: projectedPercent !== void 0,
					size: "md",
					label: `Reservation ${reservationId}`,
					unstyled: props.unstyled
				})
			}),
			statusMessage && /* @__PURE__ */ jsx("p", {
				...slotProps("caption", "mt-2 m-0 text-xs text-emerald-700"),
				role: "status",
				children: statusMessage
			}),
			(handleExtend || handleSettle) && /* @__PURE__ */ jsxs("div", {
				...slotProps("footer", "mt-3 flex flex-wrap justify-end gap-2"),
				children: [handleExtend && /* @__PURE__ */ jsx("button", {
					type: "button",
					disabled: busy,
					onClick: handleExtend,
					...slotProps("button", "cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1 text-xs font-medium disabled:opacity-50"),
					children: "Extend TTL"
				}), handleSettle && /* @__PURE__ */ jsx("button", {
					type: "button",
					disabled: busy,
					onClick: handleSettle,
					...slotProps("cta", "cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-50"),
					children: "Settle & Release"
				})]
			})
		]
	});
}
function LiveReservationBadgeConnected(props) {
	const extend = useExtendCreditReservation(props.orgId);
	const consume = useConsumeCreditReservation(props.orgId);
	const release = useReleaseCreditReservation(props.orgId);
	const [localTtl, setLocalTtl] = useState(props.ttlSeconds);
	const [statusMessage, setStatusMessage] = useState(null);
	const ttlMs = props.extendTtlMs ?? 3e5;
	const settledNum = parseNumeric(props.settledCredits);
	const busy = extend.isPending || consume.isPending || release.isPending;
	async function onExtend() {
		const res = await extend.mutateAsync({
			reservationId: props.reservationId,
			ttlMs
		});
		if (res.extended) {
			setLocalTtl((prev) => (prev ?? props.ttlSeconds ?? 0) + Math.round(ttlMs / 1e3));
			setStatusMessage("Reservation TTL extended.");
		} else setStatusMessage(`Hold status: ${res.status}`);
		props.onExtendTtl?.(props.reservationId);
	}
	async function onSettle() {
		if (settledNum <= 0) {
			const res = await release.mutateAsync({ reservationId: props.reservationId });
			setStatusMessage(res.released ? "Reservation released." : `Hold status: ${res.status}`);
		} else {
			const actualCreditsMicro = (BigInt(Math.round(settledNum)) * 1000000n).toString();
			const res = await consume.mutateAsync({
				reservationId: props.reservationId,
				actualCreditsMicro
			});
			setStatusMessage(res.consumed ? "Reservation settled." : `Hold status: ${res.status}`);
		}
		props.onSettle?.(props.reservationId);
	}
	return /* @__PURE__ */ jsx(LiveReservationBadgeView, {
		...props,
		localTtl,
		statusMessage,
		busy,
		handleExtend: () => void onExtend(),
		handleSettle: () => void onSettle()
	});
}
function LiveReservationBadge(props) {
	if (useOptionalTokenSvc()) return /* @__PURE__ */ jsx(LiveReservationBadgeConnected, { ...props });
	return /* @__PURE__ */ jsx(LiveReservationBadgeView, {
		...props,
		handleExtend: props.onExtendTtl ? () => props.onExtendTtl?.(props.reservationId) : void 0,
		handleSettle: props.onSettle ? () => props.onSettle?.(props.reservationId) : void 0
	});
}
// src/components/widgets/purchase/CreditTopUpPicker.tsx
function CreditTopUpPickerView(props) {
	const { packs, allowCustomAmount = false, customRateUsdPerCredit = .0018, baseBalance, handleProceed } = props;
	const { rootProps, slotProps } = useWidgetStyling("credit-top-up-picker", props);
	const initialIndex = packs.length > 1 ? 1 : 0;
	const [selectedIndex, setSelectedIndex] = useState(packs.length > 0 ? initialIndex : null);
	const [customInput, setCustomInput] = useState("");
	const selectedPack = selectedIndex !== null ? packs[selectedIndex] : void 0;
	const parsedCustom = customInput.trim() ? Math.max(0, Math.round(Number(customInput))) : 0;
	const activeCredits = selectedPack ? selectedPack.credits : Number.isFinite(parsedCustom) ? parsedCustom : 0;
	const activePrice = selectedPack ? selectedPack.priceUsd : Math.round(activeCredits * customRateUsdPerCredit * 100) / 100;
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [
			/* @__PURE__ */ jsxs("div", {
				...slotProps("header", "flex flex-wrap items-center justify-between gap-2"),
				children: [/* @__PURE__ */ jsx("h3", {
					...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
					children: "Add Credits"
				}), /* @__PURE__ */ jsxs("span", {
					...slotProps("subtitle", "text-xs text-[var(--tsui-text-soft,#71717a)]"),
					children: ["Current remaining: ", /* @__PURE__ */ jsxs("strong", {
						className: "font-mono",
						children: [formatCompactNumber(baseBalance), " cr"]
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				...slotProps("body", "mt-3 space-y-3"),
				children: [/* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-1 gap-2.5 sm:grid-cols-3",
					children: packs.map((pack, idx) => {
						const selected = selectedIndex === idx;
						return /* @__PURE__ */ jsxs("button", {
							type: "button",
							"aria-pressed": selected,
							onClick: () => {
								setSelectedIndex(idx);
								setCustomInput("");
							},
							...slotProps("button", `relative cursor-pointer rounded-lg border p-3 text-left transition-colors ${selected ? "border-blue-600 bg-blue-50" : "border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] hover:border-blue-300"}`),
							children: [
								pack.badge && /* @__PURE__ */ jsx("span", {
									...slotProps("badge", "absolute -top-2 right-2 rounded-full bg-[var(--tsui-accent,#2563eb)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white"),
									children: pack.badge
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "font-mono text-base font-bold text-[var(--tsui-text,#18181b)]",
									children: [formatCompactNumber(pack.credits), " cr"]
								}),
								/* @__PURE__ */ jsx("div", {
									className: "text-xs font-semibold text-[var(--tsui-text-muted,#52525b)]",
									children: formatUsd(pack.priceUsd)
								}),
								pack.description && /* @__PURE__ */ jsx("div", {
									className: "mt-0.5 text-[11px] text-[var(--tsui-text-soft,#71717a)]",
									children: pack.description
								})
							]
						}, pack.id ?? `${pack.credits}-${idx}`);
					})
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-2 text-xs",
					children: [allowCustomAmount ? /* @__PURE__ */ jsxs("label", {
						className: "flex items-center gap-2 text-[var(--tsui-text-muted,#52525b)]",
						children: [/* @__PURE__ */ jsx("span", { children: "Custom credits:" }), /* @__PURE__ */ jsx("input", {
							type: "number",
							min: 1e3,
							step: 1e3,
							value: customInput,
							placeholder: "e.g. 25000",
							onChange: (e) => {
								setCustomInput(e.target.value);
								if (e.target.value.trim()) setSelectedIndex(null);
							},
							...slotProps("input", "w-28 rounded-md border border-[var(--tsui-border-strong,#d4d4d8)] bg-[var(--tsui-surface,#ffffff)] px-2 py-1 font-mono text-xs")
						})]
					}) : /* @__PURE__ */ jsx("span", {}), /* @__PURE__ */ jsxs("span", { children: [
						"New balance:",
						" ",
						/* @__PURE__ */ jsxs("strong", {
							className: "font-mono",
							children: [formatCompactNumber(baseBalance + activeCredits), " cr"]
						})
					] })]
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				...slotProps("footer", "mt-3"),
				children: /* @__PURE__ */ jsxs("button", {
					type: "button",
					disabled: activeCredits <= 0,
					onClick: () => handleProceed({
						credits: activeCredits,
						priceUsd: activePrice,
						...selectedPack?.id ? { packId: selectedPack.id } : {}
					}),
					...slotProps("cta", "w-full cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"),
					children: ["Continue to Checkout · ", formatUsd(activePrice)]
				})
			})
		]
	});
}
function CreditTopUpPickerConnected(props) {
	const balance = useOrgCreditBalance(props.orgId);
	const createGrant = useCreateOrgCreditGrant(props.orgId);
	const baseBalance = props.currentBalanceCredits ?? (balance.data ? parseNumeric(balance.data.remainingCredits) : 0);
	const shouldGrant = props.applyGrantDirectly || !props.onCheckout;
	return /* @__PURE__ */ jsx(CreditTopUpPickerView, {
		...props,
		baseBalance,
		handleProceed: (selection) => {
			if (shouldGrant) createGrant.mutateAsync({
				amountCredits: String(selection.credits),
				reason: selection.packId ? `Top-up pack ${selection.packId}` : "Self-service top-up",
				actorUserId: props.actorUserId ?? "org-self-service",
				idempotencyKey: `topup-${props.orgId}-${selection.credits}-${selection.packId ?? "custom"}`
			});
			props.onCheckout?.(selection);
		}
	});
}
function CreditTopUpPicker(props) {
	if (useOptionalTokenSvc()) return /* @__PURE__ */ jsx(CreditTopUpPickerConnected, { ...props });
	return /* @__PURE__ */ jsx(CreditTopUpPickerView, {
		...props,
		baseBalance: props.currentBalanceCredits ?? 0,
		handleProceed: (selection) => props.onCheckout?.(selection)
	});
}
// src/components/widgets/purchase/ResourceCapacityOrderer.tsx
function ResourceCapacityOrdererView(props) {
	const { showPricingPreview = true, onOrder, resolvedItems, onPersist } = props;
	const { rootProps, slotProps } = useWidgetStyling("resource-capacity-orderer", props);
	const [quantities, setQuantities] = useState(() => {
		const init = {};
		for (const item of resolvedItems) init[item.meterSlug] = item.initialQty ?? 0;
		return init;
	});
	const [statusMsg, setStatusMsg] = useState(null);
	const orderLines = resolvedItems.map((item) => {
		const qty = quantities[item.meterSlug] ?? 0;
		return {
			item,
			meterSlug: item.meterSlug,
			quantity: qty,
			subtotalUsd: qty * item.unitPriceUsd
		};
	});
	const totalUsd = orderLines.reduce((acc, line) => acc + line.subtotalUsd, 0);
	async function handleSubmit() {
		const active = orderLines.filter((l) => l.quantity > 0);
		if (onPersist) {
			await onPersist(active.map((a) => ({
				item: a.item,
				quantity: a.quantity
			})));
			setStatusMsg("Capacity updated.");
		}
		onOrder?.({
			items: active.map(({ meterSlug, quantity, subtotalUsd }) => ({
				meterSlug,
				quantity,
				subtotalUsd
			})),
			totalUsd
		});
	}
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [
			/* @__PURE__ */ jsx("div", {
				...slotProps("header", "mb-2"),
				children: /* @__PURE__ */ jsx("h3", {
					...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
					children: "Order Additional Capacity"
				})
			}),
			/* @__PURE__ */ jsx("div", {
				...slotProps("body", "divide-y divide-zinc-100"),
				children: resolvedItems.length === 0 ? /* @__PURE__ */ jsx("p", {
					...slotProps("empty", "py-2 text-xs text-[var(--tsui-text-soft,#71717a)]"),
					children: "No meters available."
				}) : resolvedItems.map((item) => {
					const qty = quantities[item.meterSlug] ?? 0;
					const step = item.stepSize ?? 1;
					return /* @__PURE__ */ jsxs("div", {
						...slotProps("row", "flex items-center justify-between gap-3 py-2.5"),
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("div", {
							className: "text-sm font-medium text-[var(--tsui-text,#18181b)]",
							children: item.label
						}), /* @__PURE__ */ jsxs("div", {
							className: "text-xs text-[var(--tsui-text-soft,#71717a)]",
							children: [
								formatUsd(item.unitPriceUsd),
								" / ",
								item.unitLabel,
								item.currentLabel ? ` · Current: ${item.currentLabel}` : ""
							]
						})] }), /* @__PURE__ */ jsxs("div", {
							className: "inline-flex items-center overflow-hidden rounded-md border border-[var(--tsui-border-strong,#d4d4d8)]",
							children: [
								/* @__PURE__ */ jsx("button", {
									type: "button",
									"aria-label": `Decrease ${item.label}`,
									onClick: () => setQuantities((prev) => ({
										...prev,
										[item.meterSlug]: Math.max(0, (prev[item.meterSlug] ?? 0) - step)
									})),
									...slotProps("button", "h-7 w-7 cursor-pointer border-0 bg-[var(--tsui-surface-subtle,#fafafa)] text-sm font-bold hover:bg-zinc-200"),
									children: "−"
								}),
								/* @__PURE__ */ jsx("span", {
									className: "min-w-8 text-center font-mono text-xs font-semibold",
									children: qty
								}),
								/* @__PURE__ */ jsx("button", {
									type: "button",
									"aria-label": `Increase ${item.label}`,
									onClick: () => setQuantities((prev) => ({
										...prev,
										[item.meterSlug]: (prev[item.meterSlug] ?? 0) + step
									})),
									...slotProps("button", "h-7 w-7 cursor-pointer border-0 bg-[var(--tsui-surface-subtle,#fafafa)] text-sm font-bold hover:bg-zinc-200"),
									children: "+"
								})
							]
						})]
					}, item.meterSlug);
				})
			}),
			showPricingPreview && /* @__PURE__ */ jsxs("div", {
				...slotProps("kpiTile", "mt-3 flex items-center justify-between rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-3 py-2 text-xs"),
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-[var(--tsui-text-muted,#52525b)]",
					children: "Estimated delta"
				}), /* @__PURE__ */ jsxs("strong", {
					className: "font-mono text-base",
					children: ["+", formatUsd(totalUsd)]
				})]
			}),
			statusMsg && /* @__PURE__ */ jsx("p", {
				...slotProps("caption", "mt-2 m-0 text-xs text-emerald-700"),
				role: "status",
				children: statusMsg
			}),
			/* @__PURE__ */ jsx("div", {
				...slotProps("footer", "mt-3"),
				children: /* @__PURE__ */ jsxs("button", {
					type: "button",
					disabled: orderLines.every((l) => l.quantity <= 0),
					onClick: () => void handleSubmit(),
					...slotProps("cta", "w-full cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"),
					children: ["Order Capacity · +", formatUsd(totalUsd)]
				})
			})
		]
	});
}
function ResourceCapacityOrdererConnected(props) {
	const meters = useMeters();
	const caps = useOrgMeterCaps(props.orgId);
	const createCap = useCreateOrgMeterCap(props.orgId);
	const updateCap = useUpdateOrgMeterCap(props.orgId);
	const resolvedItems = props.items ?? (meters.data?.items ?? []).map((m) => {
		const cap = (caps.data?.items ?? []).find((c) => c.meterSlug === m.slug && !c.dimensionKey);
		const existingHard = cap?.hardCapMicro ? Number(BigInt(cap.hardCapMicro)) / 1e6 : 0;
		return {
			meterSlug: m.slug,
			label: m.displayName,
			unitPriceUsd: 0,
			unitLabel: m.unit,
			currentLabel: cap?.hardCapMicro ? `${existingHard} ${m.unit}` : "Unlimited",
			existingCapId: cap?.id,
			existingHardCap: existingHard
		};
	});
	const shouldPersist = props.applyCapsDirectly || !props.onOrder;
	return /* @__PURE__ */ jsx(ResourceCapacityOrdererView, {
		...props,
		resolvedItems,
		onPersist: shouldPersist ? async (lines) => {
			for (const { item, quantity } of lines) {
				const nextCap = String((item.existingHardCap ?? 0) + quantity);
				if (item.existingCapId) await updateCap.mutateAsync({
					capId: item.existingCapId,
					body: { hardCap: nextCap }
				});
				else await createCap.mutateAsync({
					meterSlug: item.meterSlug,
					window: MeterCapWindowENUM.MONTH,
					hardCap: nextCap
				});
			}
		} : void 0
	});
}
function ResourceCapacityOrderer(props) {
	if (useOptionalTokenSvc()) return /* @__PURE__ */ jsx(ResourceCapacityOrdererConnected, { ...props });
	return /* @__PURE__ */ jsx(ResourceCapacityOrdererView, {
		...props,
		resolvedItems: props.items ?? []
	});
}
// src/components/widgets/purchase/PlanUpgradeSwitcher.tsx
function PlanUpgradeSwitcherView(props) {
	const { defaultBillingInterval = "monthly", items, resolvedCurrentSlug, onChoose } = props;
	const { rootProps, slotProps } = useWidgetStyling("plan-upgrade-switcher", props);
	const [interval, setInterval] = useState(defaultBillingInterval);
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [/* @__PURE__ */ jsxs("div", {
			...slotProps("header", "flex flex-wrap items-center justify-between gap-2"),
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
				...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
				children: "Choose Your Plan"
			}), /* @__PURE__ */ jsx("p", {
				...slotProps("subtitle", "m-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]"),
				children: "Save with annual billing"
			})] }), /* @__PURE__ */ jsx("div", {
				...slotProps("tabs", "inline-flex rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-zinc-100 p-0.5"),
				role: "tablist",
				children: ["monthly", "annual"].map((mode) => /* @__PURE__ */ jsx("button", {
					type: "button",
					role: "tab",
					"aria-selected": interval === mode,
					onClick: () => setInterval(mode),
					...slotProps("tab", `cursor-pointer rounded px-2.5 py-1 text-xs font-semibold ${interval === mode ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600"}`),
					children: mode === "monthly" ? "Monthly" : "Annual (−20%)"
				}, mode))
			})]
		}), /* @__PURE__ */ jsx("div", {
			...slotProps("body", "mt-3 grid grid-cols-1 gap-3 md:grid-cols-3"),
			children: items.length === 0 ? /* @__PURE__ */ jsx("p", {
				...slotProps("empty", "text-sm text-[var(--tsui-text-soft,#71717a)]"),
				children: "No plans available."
			}) : items.map((plan) => {
				const isCurrent = plan.slug === resolvedCurrentSlug;
				const discount = plan.annualDiscountPercent ?? 20;
				const price = interval === "annual" ? Math.round(plan.monthlyPriceUsd * (1 - discount / 100)) : plan.monthlyPriceUsd;
				return /* @__PURE__ */ jsxs("div", {
					...slotProps("kpiTile", `flex flex-col gap-2 rounded-lg border p-3.5 ${isCurrent ? "border-blue-600 bg-blue-50/40" : "border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)]"}`),
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ jsx("strong", {
								className: "text-sm",
								children: plan.name
							}), isCurrent ? /* @__PURE__ */ jsx("span", {
								...slotProps("badge", "rounded-full bg-blue-100 px-2 py-0.5 text-[10.5px] font-semibold text-blue-800"),
								children: "Current"
							}) : plan.badge ? /* @__PURE__ */ jsx("span", {
								...slotProps("badge", "rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-800"),
								children: plan.badge
							}) : null]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "font-mono text-xl font-bold",
							children: [
								"$",
								price,
								/* @__PURE__ */ jsx("span", {
									className: "text-xs font-normal text-[var(--tsui-text-soft,#71717a)]",
									children: "/mo"
								})
							]
						}),
						/* @__PURE__ */ jsx("ul", {
							className: "m-0 flex-1 list-disc space-y-1 pl-4 text-xs text-[var(--tsui-text-muted,#52525b)]",
							children: plan.features.map((feat) => /* @__PURE__ */ jsx("li", { children: feat }, feat))
						}),
						/* @__PURE__ */ jsx("button", {
							type: "button",
							disabled: isCurrent,
							onClick: () => onChoose?.(plan, interval),
							...slotProps(isCurrent ? "button" : "cta", `mt-2 cursor-pointer rounded-md border-0 px-3 py-1.5 text-xs font-semibold disabled:cursor-default disabled:opacity-60 ${isCurrent ? "bg-zinc-200 text-zinc-700" : "bg-[var(--tsui-accent,#2563eb)] text-white"}`),
							children: isCurrent ? "Active Plan" : plan.ctaLabel ?? `Select ${plan.name}`
						})
					]
				}, plan.slug);
			})
		})]
	});
}
function PlanUpgradeSwitcherConnected(props) {
	const query = usePlans();
	const orgPlan = useOrgPlan(props.orgId);
	const assignPlan = useAssignOrgPlan(props.orgId);
	const { rootProps, slotProps } = useWidgetStyling("plan-upgrade-switcher", props);
	if (query.isPending && !props.plans) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500"),
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("loading"),
			children: "Loading…"
		})
	});
	const mapped = props.plans ?? (query.data?.items ?? []).map((p) => {
		const baseFeeCents = p.feeDefaults.reduce((sum, f) => sum + Number(f.amountCents ?? 0), 0);
		const features = [];
		if (p.creditPolicyDefaults?.allotmentCredits) features.push(`${Number(p.creditPolicyDefaults.allotmentCredits).toLocaleString()} credits / period`);
		for (const [k, v] of Object.entries(p.entitlements ?? {})) features.push(`${k}: ${String(v)}`);
		return {
			id: p.id,
			slug: p.slug,
			name: p.name,
			monthlyPriceUsd: Math.round(baseFeeCents / 100),
			features
		};
	});
	const resolvedCurrentSlug = props.currentPlanSlug ?? orgPlan.data?.plan?.slug;
	const shouldAssign = props.applyPlanDirectly || !props.onSelectPlan;
	return /* @__PURE__ */ jsx(PlanUpgradeSwitcherView, {
		...props,
		items: mapped,
		resolvedCurrentSlug,
		onChoose: (plan, billingInterval) => {
			if (shouldAssign && plan.id) assignPlan.mutateAsync({
				planId: plan.id,
				applyDefaults: true
			});
			props.onSelectPlan?.({
				planSlug: plan.slug,
				billingInterval
			});
		}
	});
}
function PlanUpgradeSwitcher(props) {
	if (useOptionalTokenSvc()) return /* @__PURE__ */ jsx(PlanUpgradeSwitcherConnected, { ...props });
	return /* @__PURE__ */ jsx(PlanUpgradeSwitcherView, {
		...props,
		items: props.plans ?? [],
		resolvedCurrentSlug: props.currentPlanSlug,
		onChoose: (plan, billingInterval) => props.onSelectPlan?.({
			planSlug: plan.slug,
			billingInterval
		})
	});
}
// src/components/widgets/purchase/AutoTopUpSettingsCard.tsx
var DEFAULT_PACKS = [
	{
		credits: 1e4,
		priceUsd: 20
	},
	{
		credits: 5e4,
		priceUsd: 85
	},
	{
		credits: 2e5,
		priceUsd: 290
	}
];
function AutoTopUpSettingsCardView(props) {
	const { defaultEnabled = true, defaultPackCredits = 5e4, defaultMonthlyCapUsd = 500, packOptions = DEFAULT_PACKS, spentThisMonthUsd = 0, onSave, initThreshold, initOverageMode, onPersist } = props;
	const { rootProps, slotProps } = useWidgetStyling("auto-top-up-settings-card", props);
	const [enabled, setEnabled] = useState(defaultEnabled);
	const [thresholdPercent, setThresholdPercent] = useState(initThreshold);
	const [packCredits, setPackCredits] = useState(defaultPackCredits);
	const [monthlyCapUsd, setMonthlyCapUsd] = useState(String(defaultMonthlyCapUsd));
	const [overageMode, setOverageMode] = useState(initOverageMode);
	const [savedMsg, setSavedMsg] = useState(null);
	async function handleSave() {
		const rule = {
			enabled,
			thresholdPercent,
			packCredits,
			monthlyCapUsd: Number(monthlyCapUsd) || 0,
			overageMode
		};
		if (onPersist) {
			await onPersist(rule);
			setSavedMsg("Policy updated.");
		}
		onSave?.(rule);
	}
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm", { "data-tsui-state": enabled ? "enabled" : "disabled" }),
		children: [
			/* @__PURE__ */ jsxs("div", {
				...slotProps("header", "flex items-center justify-between gap-3"),
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
					...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
					children: "Auto Top-Up & Overages"
				}), /* @__PURE__ */ jsx("p", {
					...slotProps("subtitle", "m-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]"),
					children: "Prevent workflow interruptions automatically"
				})] }), /* @__PURE__ */ jsx("button", {
					type: "button",
					role: "switch",
					"aria-checked": enabled,
					"aria-label": "Enable auto top-up",
					onClick: () => setEnabled((prev) => !prev),
					...slotProps("button", `relative h-5 w-9 cursor-pointer rounded-full border-0 p-0 transition-colors ${enabled ? "bg-[var(--tsui-accent,#2563eb)]" : "bg-zinc-300"}`),
					children: /* @__PURE__ */ jsx("span", { className: `block h-4 w-4 rounded-full bg-white shadow transition-transform ${enabled ? "translate-x-4.5" : "translate-x-0.5"}` })
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				...slotProps("body", `mt-3 space-y-2 rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-3 text-xs ${enabled ? "" : "opacity-50"}`),
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ jsx("span", { children: "When balance drops below" }),
						/* @__PURE__ */ jsxs("select", {
							"aria-label": "Trigger threshold percent",
							disabled: !enabled,
							value: thresholdPercent,
							onChange: (e) => setThresholdPercent(Number(e.target.value)),
							...slotProps("input", "rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 text-xs"),
							children: [
								/* @__PURE__ */ jsx("option", {
									value: 10,
									children: "10%"
								}),
								/* @__PURE__ */ jsx("option", {
									value: 20,
									children: "20%"
								}),
								/* @__PURE__ */ jsx("option", {
									value: 30,
									children: "30%"
								})
							]
						}),
						/* @__PURE__ */ jsx("span", { children: "buy" }),
						/* @__PURE__ */ jsx("select", {
							"aria-label": "Auto top-up pack",
							disabled: !enabled,
							value: packCredits,
							onChange: (e) => setPackCredits(Number(e.target.value)),
							...slotProps("input", "rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 text-xs"),
							children: packOptions.map((opt) => /* @__PURE__ */ jsxs("option", {
								value: opt.credits,
								children: [
									formatCompactNumber(opt.credits),
									" cr (",
									formatUsd(opt.priceUsd),
									")"
								]
							}, opt.credits))
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ jsx("span", { children: "Monthly safety limit ($):" }),
						/* @__PURE__ */ jsx("input", {
							type: "number",
							min: 0,
							"aria-label": "Monthly safety limit USD",
							disabled: !enabled,
							value: monthlyCapUsd,
							onChange: (e) => setMonthlyCapUsd(e.target.value),
							...slotProps("input", "w-24 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 font-mono text-xs")
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "text-[var(--tsui-text-soft,#71717a)]",
							children: ["· Spent this month: ", /* @__PURE__ */ jsx("span", {
								className: "font-mono",
								children: formatUsd(spentThisMonthUsd)
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-3 flex flex-wrap items-center justify-between gap-2 text-xs",
				children: [/* @__PURE__ */ jsx("span", { children: "Overage behavior:" }), /* @__PURE__ */ jsxs("div", {
					...slotProps("tabs", "inline-flex rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-zinc-100 p-0.5"),
					role: "tablist",
					children: [/* @__PURE__ */ jsx("button", {
						type: "button",
						role: "tab",
						"aria-selected": overageMode === "overage",
						onClick: () => setOverageMode("overage"),
						...slotProps("tab", `cursor-pointer rounded px-2.5 py-1 text-xs font-medium ${overageMode === "overage" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600"}`),
						children: "Allow overages up to cap"
					}), /* @__PURE__ */ jsx("button", {
						type: "button",
						role: "tab",
						"aria-selected": overageMode === "hard_stop",
						onClick: () => setOverageMode("hard_stop"),
						...slotProps("tab", `cursor-pointer rounded px-2.5 py-1 text-xs font-medium ${overageMode === "hard_stop" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600"}`),
						children: "Hard stop (429)"
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				...slotProps("footer", "mt-3 flex items-center justify-between gap-2"),
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-xs text-emerald-700",
					role: "status",
					children: savedMsg ?? ""
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => void handleSave(),
					...slotProps("cta", "cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-3.5 py-1.5 text-xs font-semibold text-white"),
					children: "Save Rule"
				})]
			})
		]
	});
}
function AutoTopUpSettingsCardConnected(props) {
	const policy = useOrgCreditPolicy(props.orgId);
	const update = useUpdateOrgCreditPolicy(props.orgId);
	const serverMode = policy.data?.billingMode === BillingModeENUM.PREPAID ? "hard_stop" : "overage";
	const serverThreshold = policy.data?.thresholdPercents?.[0] !== void 0 ? Math.max(10, Math.min(30, 100 - policy.data.thresholdPercents[0])) : 20;
	return /* @__PURE__ */ jsx(AutoTopUpSettingsCardView, {
		...props,
		initThreshold: props.defaultThresholdPercent ?? serverThreshold,
		initOverageMode: props.defaultOverageMode ?? serverMode,
		onPersist: async (rule) => {
			const triggerAtUsedPct = Math.max(1, Math.min(99, 100 - rule.thresholdPercent));
			await update.mutateAsync({
				billingMode: rule.overageMode === "hard_stop" ? BillingModeENUM.PREPAID : BillingModeENUM.POSTPAID,
				thresholdPercents: [triggerAtUsedPct, 95]
			});
		}
	});
}
function AutoTopUpSettingsCard(props) {
	if (useOptionalTokenSvc()) return /* @__PURE__ */ jsx(AutoTopUpSettingsCardConnected, { ...props });
	return /* @__PURE__ */ jsx(AutoTopUpSettingsCardView, {
		...props,
		initThreshold: props.defaultThresholdPercent ?? 20,
		initOverageMode: props.defaultOverageMode ?? "overage"
	});
}
// src/components/widgets/purchase/CapacityRequestForm.tsx
var DEFAULT_METERS = [
	{
		slug: "credits",
		label: "LLM Credits"
	},
	{
		slug: "outcomes",
		label: "Document Outcomes"
	},
	{
		slug: "storage_gb",
		label: "Storage (GB)"
	}
];
function CapacityRequestFormView(props) {
	const { orgId, subjectId, defaultMeter = "credits", options, approverName = "your manager", onSubmitRequest } = props;
	const { rootProps, slotProps } = useWidgetStyling("capacity-request-form", props);
	const [meterSlug, setMeterSlug] = useState(defaultMeter);
	const [amount, setAmount] = useState("5000");
	const [justification, setJustification] = useState("");
	const [submitted, setSubmitted] = useState(false);
	async function handleSubmit(e) {
		e.preventDefault();
		if (!amount.trim()) return;
		await onSubmitRequest({
			orgId,
			subjectId,
			meterSlug,
			amount: amount.trim(),
			justification: justification.trim()
		});
		setSubmitted(true);
	}
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: (e) => void handleSubmit(e),
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm", { "data-tsui-state": submitted ? "submitted" : "editing" }),
		children: [
			/* @__PURE__ */ jsx("div", {
				...slotProps("header", "mb-3"),
				children: /* @__PURE__ */ jsx("h3", {
					...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
					children: "Request More Capacity"
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				...slotProps("body", "space-y-3 text-xs"),
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ jsxs("label", {
							className: "block",
							children: [/* @__PURE__ */ jsx("span", {
								className: "mb-1 block font-semibold text-[var(--tsui-text-muted,#52525b)]",
								children: "Resource"
							}), /* @__PURE__ */ jsx("select", {
								value: meterSlug,
								onChange: (e) => setMeterSlug(e.target.value),
								...slotProps("input", "w-full rounded-md border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2.5 py-1.5 text-xs"),
								children: options.map((opt) => /* @__PURE__ */ jsx("option", {
									value: opt.slug,
									children: opt.label
								}, opt.slug))
							})]
						}), /* @__PURE__ */ jsxs("label", {
							className: "block",
							children: [/* @__PURE__ */ jsx("span", {
								className: "mb-1 block font-semibold text-[var(--tsui-text-muted,#52525b)]",
								children: "Additional Amount"
							}), /* @__PURE__ */ jsx("input", {
								type: "text",
								value: amount,
								onChange: (e) => setAmount(e.target.value),
								...slotProps("input", "w-full rounded-md border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2.5 py-1.5 font-mono text-xs")
							})]
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "block",
						children: [/* @__PURE__ */ jsx("span", {
							className: "mb-1 block font-semibold text-[var(--tsui-text-muted,#52525b)]",
							children: "Justification"
						}), /* @__PURE__ */ jsx("textarea", {
							rows: 2,
							value: justification,
							onChange: (e) => setJustification(e.target.value),
							placeholder: "Explain why additional capacity is needed…",
							...slotProps("input", "w-full rounded-md border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2.5 py-1.5 text-xs")
						})]
					}),
					submitted && /* @__PURE__ */ jsxs("div", {
						...slotProps("banner", "flex items-center justify-between gap-2 rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-emerald-900"),
						role: "status",
						children: [/* @__PURE__ */ jsxs("span", { children: [
							"Request sent to ",
							approverName,
							"."
						] }), /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setSubmitted(false),
							...slotProps("button", "cursor-pointer border-0 bg-transparent text-xs font-semibold text-emerald-800 underline"),
							children: "New request"
						})]
					})
				]
			}),
			/* @__PURE__ */ jsx("div", {
				...slotProps("footer", "mt-3"),
				children: /* @__PURE__ */ jsx("button", {
					type: "submit",
					disabled: submitted || !amount.trim(),
					...slotProps("cta", "w-full cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"),
					children: submitted ? "Request Sent ✓" : "Send Request to Manager"
				})
			})
		]
	});
}
function CapacityRequestFormConnected(props) {
	const meters = useMeters();
	const options = meters.data && meters.data.items.length > 0 ? [{
		slug: "credits",
		label: "LLM Credits"
	}, ...meters.data.items.map((m) => ({
		slug: m.slug,
		label: m.displayName
	}))] : DEFAULT_METERS;
	return /* @__PURE__ */ jsx(CapacityRequestFormView, {
		...props,
		options
	});
}
function CapacityRequestForm(props) {
	const ctx = useOptionalTokenSvc();
	if (props.meterOptions) return /* @__PURE__ */ jsx(CapacityRequestFormView, {
		...props,
		options: props.meterOptions
	});
	if (ctx) return /* @__PURE__ */ jsx(CapacityRequestFormConnected, { ...props });
	return /* @__PURE__ */ jsx(CapacityRequestFormView, {
		...props,
		options: DEFAULT_METERS
	});
}
// src/components/widgets/purchase/PricingCalculatorWidget.tsx
var DEFAULT_SLIDERS = [
	{
		key: "seats",
		label: "Seats",
		min: 5,
		max: 100,
		step: 5,
		defaultValue: 25,
		unitLabel: "seats",
		overagePricePerUnitUsd: 15
	},
	{
		key: "outcomes",
		label: "Monthly Outcomes",
		min: 0,
		max: 5e3,
		step: 250,
		defaultValue: 1e3,
		unitLabel: "outcomes",
		overagePricePerUnitUsd: .4
	},
	{
		key: "credits",
		label: "LLM Credits",
		min: 1e4,
		max: 1e6,
		step: 15e3,
		defaultValue: 125e3,
		unitLabel: "cr",
		overagePricePerUnitUsd: .0017
	}
];
var DEFAULT_PLANS = [
	{
		slug: "starter",
		name: "Starter",
		basePriceUsd: 49,
		included: {
			seats: 5,
			outcomes: 250,
			credits: 25e3
		},
		savingsNote: "Saves ~10% vs PAYG"
	},
	{
		slug: "growth",
		name: "Growth",
		basePriceUsd: 199,
		included: {
			seats: 25,
			outcomes: 1e3,
			credits: 125e3
		},
		savingsNote: "Saves ~18% vs Starter + overage"
	},
	{
		slug: "scale",
		name: "Scale",
		basePriceUsd: 599,
		included: {
			seats: 999,
			outcomes: 5e3,
			credits: 5e5
		},
		savingsNote: "Saves ~28% vs Growth + overage"
	}
];
function PricingCalculatorWidgetView(props) {
	const { resolvedSliders, resolvedPlans, onSelectPlan } = props;
	const { rootProps, slotProps } = useWidgetStyling("pricing-calculator-widget", props);
	const [values, setValues] = useState(() => {
		const init = {};
		for (const s of resolvedSliders) init[s.key] = s.defaultValue;
		return init;
	});
	const pricedPlans = resolvedPlans.map((plan) => {
		let total = plan.basePriceUsd;
		for (const slider of resolvedSliders) {
			const val = values[slider.key] ?? slider.defaultValue;
			const included = plan.included[slider.key] ?? 0;
			total += Math.max(0, val - included) * slider.overagePricePerUnitUsd;
		}
		return {
			plan,
			totalUsd: Math.round(total)
		};
	});
	const fallbackPlan = pricedPlans[0] ?? {
		plan: DEFAULT_PLANS[0],
		totalUsd: 0
	};
	const recommended = pricedPlans.reduce((best, cur) => cur.totalUsd < best.totalUsd ? cur : best, fallbackPlan);
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [
			/* @__PURE__ */ jsx("div", {
				...slotProps("header", "mb-3"),
				children: /* @__PURE__ */ jsx("h3", {
					...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
					children: "Estimate Monthly Cost"
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				...slotProps("body", "space-y-3"),
				children: [resolvedSliders.map((s) => {
					const val = values[s.key] ?? s.defaultValue;
					return /* @__PURE__ */ jsxs("label", {
						className: "block space-y-1 text-xs",
						children: [/* @__PURE__ */ jsxs("span", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ jsx("span", { children: s.label }), /* @__PURE__ */ jsxs("strong", {
								className: "font-mono",
								children: [
									formatCompactNumber(val),
									" ",
									s.unitLabel
								]
							})]
						}), /* @__PURE__ */ jsx("input", {
							type: "range",
							min: s.min,
							max: s.max,
							step: s.step,
							value: val,
							"aria-label": s.label,
							onChange: (e) => setValues((prev) => ({
								...prev,
								[s.key]: Number(e.target.value)
							})),
							...slotProps("input", "w-full cursor-pointer accent-blue-600")
						})]
					}, s.key);
				}), /* @__PURE__ */ jsxs("div", {
					...slotProps("banner", "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-emerald-950"),
					children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("div", {
						className: "text-[11px] opacity-80",
						children: "Estimated Monthly Total"
					}), /* @__PURE__ */ jsxs("strong", {
						className: "font-mono text-lg",
						children: [
							"$",
							recommended.totalUsd.toLocaleString(),
							" / mo"
						]
					})] }), /* @__PURE__ */ jsxs("div", {
						className: "text-right",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "text-xs",
							children: ["Recommended: ", /* @__PURE__ */ jsx("strong", { children: recommended.plan.name })]
						}), recommended.plan.savingsNote && /* @__PURE__ */ jsx("span", {
							...slotProps("badge", "rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-800"),
							children: recommended.plan.savingsNote
						})]
					})]
				})]
			}),
			onSelectPlan && /* @__PURE__ */ jsx("div", {
				...slotProps("footer", "mt-3"),
				children: /* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: () => onSelectPlan({
						planSlug: recommended.plan.slug,
						estimatedMonthlyUsd: recommended.totalUsd,
						inputs: values
					}),
					...slotProps("cta", "w-full cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-4 py-2 text-sm font-semibold text-white"),
					children: [
						"Choose ",
						recommended.plan.name,
						" Plan"
					]
				})
			})
		]
	});
}
function PricingCalculatorWidgetConnected(props) {
	const plansQuery = usePlans();
	const metersQuery = useMeters();
	const resolvedPlans = props.plans ?? (plansQuery.data && plansQuery.data.items.length > 0 ? plansQuery.data.items.map((p) => {
		const basePriceUsd = Math.round(p.feeDefaults.reduce((sum, f) => sum + parseNumeric(f.amountCents), 0) / 100);
		const included = {};
		if (p.creditPolicyDefaults?.allotmentCredits) included.credits = parseNumeric(p.creditPolicyDefaults.allotmentCredits);
		for (const cap of p.meterCapDefaults ?? []) {
			const val = cap.hardCap ?? cap.softCap;
			if (val) included[cap.meterSlug] = parseNumeric(val);
		}
		return {
			slug: p.slug,
			name: p.name,
			basePriceUsd,
			included
		};
	}) : DEFAULT_PLANS);
	const resolvedSliders = props.sliders ?? (metersQuery.data && metersQuery.data.items.length > 0 ? metersQuery.data.items.map((m) => ({
		key: m.slug,
		label: m.displayName,
		min: 0,
		max: 1e3,
		step: 10,
		defaultValue: 100,
		unitLabel: m.unit,
		overagePricePerUnitUsd: 1
	})) : DEFAULT_SLIDERS);
	return /* @__PURE__ */ jsx(PricingCalculatorWidgetView, {
		...props,
		resolvedSliders,
		resolvedPlans
	});
}
function PricingCalculatorWidget(props) {
	if (useOptionalTokenSvc() && (!props.plans || !props.sliders)) return /* @__PURE__ */ jsx(PricingCalculatorWidgetConnected, { ...props });
	return /* @__PURE__ */ jsx(PricingCalculatorWidgetView, {
		...props,
		resolvedSliders: props.sliders ?? DEFAULT_SLIDERS,
		resolvedPlans: props.plans ?? DEFAULT_PLANS
	});
}
// src/components/widgets/purchase/CreditGrantLedger.tsx
function CreditGrantLedgerView(props) {
	const { showBurnOrder = true, burnOrderLabel = "Burn order: FIFO (expiring soonest)", showExpiringSoon = true, buckets, grantRows } = props;
	const { rootProps, slotProps } = useWidgetStyling("credit-grant-ledger", props);
	const [nowMs] = useState(() => Date.now());
	const derivedBuckets = buckets ?? grantRows.filter((g) => parseNumeric(g.amountCredits) > 0).slice(0, 5).map((g) => {
		const amt = parseNumeric(g.amountCredits);
		const daysLeft = g.expiresAt ? Math.ceil((new Date(g.expiresAt).getTime() - nowMs) / 864e5) : null;
		return {
			id: g.id,
			label: `${g.source}`,
			remainingCredits: amt,
			totalCredits: amt,
			expiresLabel: g.expiresAt ? `Expires ${new Date(g.expiresAt).toLocaleDateString()}` : "No expiration",
			expiringSoon: daysLeft !== null && daysLeft <= 14
		};
	});
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [/* @__PURE__ */ jsxs("div", {
			...slotProps("header", "flex flex-wrap items-center justify-between gap-2"),
			children: [/* @__PURE__ */ jsx("h3", {
				...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
				children: "Credit Buckets & Expirations"
			}), showBurnOrder && /* @__PURE__ */ jsx("span", {
				...slotProps("badge", "rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-800"),
				children: burnOrderLabel
			})]
		}), /* @__PURE__ */ jsxs("div", {
			...slotProps("body", "mt-3 space-y-3"),
			children: [derivedBuckets.length > 0 && /* @__PURE__ */ jsx("div", {
				className: "space-y-2",
				children: derivedBuckets.map((bucket) => {
					const pct = bucket.totalCredits > 0 ? bucket.remainingCredits / bucket.totalCredits * 100 : 0;
					return /* @__PURE__ */ jsxs("div", {
						...slotProps("kpiTile", "rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2.5"),
						children: [/* @__PURE__ */ jsxs("div", {
							className: "mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs",
							children: [/* @__PURE__ */ jsxs("span", {
								className: "flex items-center gap-1.5 font-medium",
								children: [bucket.label, showExpiringSoon && bucket.expiresLabel && /* @__PURE__ */ jsx("span", {
									...slotProps("badge", `rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${bucket.expiringSoon ? "bg-amber-100 text-amber-900" : "bg-zinc-100 text-zinc-700"}`),
									children: bucket.expiresLabel
								})]
							}), /* @__PURE__ */ jsxs("span", {
								className: "font-mono",
								children: [
									/* @__PURE__ */ jsx("strong", { children: formatCompactNumber(bucket.remainingCredits) }),
									" /",
									" ",
									formatCompactNumber(bucket.totalCredits),
									" cr"
								]
							})]
						}), /* @__PURE__ */ jsx(UtilizationBar, {
							actualPercent: pct,
							size: "sm",
							hideCaption: true,
							label: `${bucket.label} remaining`,
							unstyled: props.unstyled
						})]
					}, bucket.id);
				})
			}), /* @__PURE__ */ jsx("div", {
				className: "overflow-x-auto",
				children: grantRows.length === 0 ? /* @__PURE__ */ jsx("p", {
					...slotProps("empty", "text-xs text-[var(--tsui-text-soft,#71717a)]"),
					children: "No grants recorded yet."
				}) : /* @__PURE__ */ jsxs("table", {
					...slotProps("table", "w-full border-collapse text-xs"),
					children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
						className: "text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]",
						children: [
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
								children: "Date"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
								children: "Source"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
								children: "Reason"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right",
								children: "Amount"
							})
						]
					}) }), /* @__PURE__ */ jsx("tbody", { children: grantRows.map((g) => {
						const amt = parseNumeric(g.amountCredits);
						const reason = typeof g.metadata?.reason === "string" ? g.metadata.reason : g.periodKey ?? "—";
						return /* @__PURE__ */ jsxs("tr", {
							...slotProps("row", "border-b border-zinc-100 last:border-b-0"),
							children: [
								/* @__PURE__ */ jsx("td", {
									className: "py-1.5 pr-2 text-[var(--tsui-text-soft,#71717a)] whitespace-nowrap",
									children: new Date(g.grantedAt).toLocaleDateString()
								}),
								/* @__PURE__ */ jsx("td", {
									className: "py-1.5 pr-2",
									children: /* @__PURE__ */ jsx("span", {
										...slotProps("badge", "rounded-full bg-zinc-100 px-2 py-0.5 text-[10.5px] font-medium"),
										children: g.source
									})
								}),
								/* @__PURE__ */ jsx("td", {
									className: "py-1.5 pr-2",
									children: reason
								}),
								/* @__PURE__ */ jsxs("td", {
									className: `py-1.5 text-right font-mono font-semibold ${amt < 0 ? "text-red-700" : "text-emerald-700"}`,
									children: [
										amt >= 0 ? "+" : "",
										formatCompactNumber(amt),
										" cr"
									]
								})
							]
						}, g.id);
					}) })]
				})
			})]
		})]
	});
}
function CreditGrantLedgerConnected(props) {
	const query = useOrgCreditGrants(props.orgId);
	const { rootProps, slotProps } = useWidgetStyling("credit-grant-ledger", props);
	if (query.isPending) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500"),
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("loading"),
			children: "Loading…"
		})
	});
	if (query.isError) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"),
		role: "alert",
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("error"),
			children: "Couldn't load credit grants."
		})
	});
	const rows = query.data?.pages.flatMap((p) => p.items) ?? [];
	return /* @__PURE__ */ jsx(CreditGrantLedgerView, {
		...props,
		grantRows: rows
	});
}
function CreditGrantLedger(props) {
	if (props.grants) return /* @__PURE__ */ jsx(CreditGrantLedgerView, {
		...props,
		grantRows: props.grants
	});
	return /* @__PURE__ */ jsx(CreditGrantLedgerConnected, { ...props });
}
// src/components/widgets/manager/TeamUsageRollupCard.tsx
function TeamUsageRollupCardView(props) {
	const { teamName = "Team Usage Rollup", dimensionKey, dimensionValue, showProjection = false, capMode = "overage", showBurnRate = true, creditsPerUsd, resolvedSummary } = props;
	const { displayMode, rootProps, slotProps } = useWidgetStyling("team-usage-rollup-card", props, { displayMode: props.displayMode });
	if (!resolvedSummary) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 text-sm text-zinc-500 shadow-sm", { "data-tsui-state": "empty" }),
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("empty"),
			children: "No team rollup data available."
		})
	});
	const remaining = Math.max(0, resolvedSummary.allocatedCredits - resolvedSummary.consumedCredits);
	const pct = resolvedSummary.allocatedCredits > 0 ? Math.round(resolvedSummary.consumedCredits / resolvedSummary.allocatedCredits * 100) : 0;
	const maxBurn = resolvedSummary.dailyBurn && resolvedSummary.dailyBurn.length > 0 ? Math.max(1, ...resolvedSummary.dailyBurn) : 1;
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm", { "data-tsui-state": pct >= 100 ? "blocked" : pct >= 80 ? "warning" : "healthy" }),
		children: [
			/* @__PURE__ */ jsxs("div", {
				...slotProps("header", "flex flex-wrap items-start justify-between gap-2"),
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
					...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
					children: teamName
				}), /* @__PURE__ */ jsxs("p", {
					...slotProps("subtitle", "m-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]"),
					children: [
						resolvedSummary.activeUsers,
						" active users",
						dimensionKey && dimensionValue ? ` · ${dimensionKey}=${dimensionValue}` : ""
					]
				})] }), /* @__PURE__ */ jsx("span", {
					...slotProps("badge", `rounded-full px-2 py-0.5 text-xs font-semibold ${pct >= 100 ? "bg-red-100 text-red-800" : pct >= 80 ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-800"}`),
					children: pct >= 100 ? "Blocked" : pct >= 80 ? "Warning" : "On track"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				...slotProps("kpiGrid", "mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"),
				children: [
					/* @__PURE__ */ jsxs("div", {
						...slotProps("kpiTile", "rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2"),
						children: [/* @__PURE__ */ jsx("div", {
							className: "text-[11px] text-[var(--tsui-text-soft,#71717a)]",
							children: "Allocated"
						}), /* @__PURE__ */ jsx("div", {
							className: "font-mono text-sm font-bold",
							children: formatCompactNumber(resolvedSummary.allocatedCredits)
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						...slotProps("kpiTile", "rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2"),
						children: [/* @__PURE__ */ jsx("div", {
							className: "text-[11px] text-[var(--tsui-text-soft,#71717a)]",
							children: "Consumed"
						}), /* @__PURE__ */ jsx("div", {
							className: "font-mono text-sm font-bold",
							children: formatCompactNumber(resolvedSummary.consumedCredits)
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						...slotProps("kpiTile", "rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2"),
						children: [/* @__PURE__ */ jsx("div", {
							className: "text-[11px] text-[var(--tsui-text-soft,#71717a)]",
							children: "Remaining"
						}), /* @__PURE__ */ jsx("div", {
							className: "font-mono text-sm font-bold",
							children: formatCompactNumber(remaining)
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						...slotProps("kpiTile", "rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2"),
						children: [/* @__PURE__ */ jsx("div", {
							className: "text-[11px] text-[var(--tsui-text-soft,#71717a)]",
							children: "Run-Out Est."
						}), /* @__PURE__ */ jsx("div", {
							className: "text-sm font-bold",
							children: resolvedSummary.runOutEstimate ?? "—"
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				...slotProps("body", "mt-3 space-y-2.5"),
				children: [resolvedSummary.meters.map((m) => {
					const unlimited = m.limit === null || m.limit <= 0;
					const actualPct = unlimited ? 0 : m.used / m.limit * 100;
					const readout = m.slug === "credits" ? formatRatioDisplayValue({
						used: m.used,
						limit: unlimited ? null : m.limit,
						usdUsed: m.usdUsed ?? (creditsPerUsd ? m.used / creditsPerUsd : null),
						usdLimit: m.usdLimit ?? (creditsPerUsd && !unlimited ? m.limit / creditsPerUsd : null),
						displayMode,
						unitSuffix: m.unit
					}) : unlimited ? `${formatCompactNumber(m.used)} ${m.unit} / ∞` : `${formatCompactNumber(m.used)} / ${formatCompactNumber(m.limit)} ${m.unit} (${Math.round(actualPct)}%)`;
					return /* @__PURE__ */ jsxs("div", {
						...slotProps("row", "space-y-1"),
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between gap-2 text-xs",
							children: [/* @__PURE__ */ jsx("span", {
								className: "font-medium",
								children: m.label
							}), /* @__PURE__ */ jsx("span", {
								className: "font-mono text-[var(--tsui-text-muted,#52525b)]",
								children: readout
							})]
						}), /* @__PURE__ */ jsx(UtilizationBar, {
							actualPercent: actualPct,
							reservedPercent: m.reservedPercent,
							projectedPercent: m.projectedPercent,
							insufficientProjectionData: m.insufficientProjectionData,
							showProjection,
							capMode,
							unlimited,
							size: "sm",
							shortfallLabel: m.shortfallLabel,
							overageLabel: m.overageLabel,
							hitDateLabel: m.hitDateLabel,
							label: m.label,
							unstyled: props.unstyled
						})]
					}, m.slug);
				}), showBurnRate && resolvedSummary.dailyBurn && resolvedSummary.dailyBurn.length > 0 && /* @__PURE__ */ jsxs("div", {
					...slotProps("chart", "pt-1"),
					children: [/* @__PURE__ */ jsxs("div", {
						className: "mb-1 text-[11px] text-[var(--tsui-text-soft,#71717a)]",
						children: [resolvedSummary.dailyBurn.length, "-day burn rate"]
					}), /* @__PURE__ */ jsx("div", {
						className: "flex h-11 items-end gap-1",
						"aria-label": "Daily burn sparkline",
						children: resolvedSummary.dailyBurn.map((val, idx) => /* @__PURE__ */ jsx("div", {
							className: "flex-1 rounded-t-xs bg-[var(--tsui-accent,#2563eb)] opacity-80",
							style: { height: `${Math.max(8, Math.round(val / maxBurn * 100))}%` }
						}, idx))
					})]
				})]
			})
		]
	});
}
function TeamUsageRollupCardConnected(props) {
	const bounds = useMemo(() => periodBoundsUtc(props.period ?? "month", /* @__PURE__ */ new Date()), [props.period]);
	const entitlements = useOrgEntitlements(props.orgId);
	const breakdown = useOrgMeterUsageBreakdown(props.orgId, {
		meterSlug: props.meterSlug ?? "outcomes",
		from: bounds.start.toISOString(),
		to: bounds.end.toISOString(),
		granularity: "day",
		groupBy: props.dimensionKey
	}, Boolean(props.meterSlug ?? "outcomes"));
	const { rootProps, slotProps } = useWidgetStyling("team-usage-rollup-card", props);
	if (entitlements.isPending && breakdown.isPending) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500"),
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("loading"),
			children: "Loading…"
		})
	});
	const credits = entitlements.data?.credits;
	const allocatedCredits = parseNumeric(credits?.effectiveLimitCredits);
	const consumedCredits = parseNumeric(credits?.spentCredits);
	const creditProj = computeLinearProjection({
		used: consumedCredits,
		limit: allocatedCredits > 0 ? allocatedCredits : null,
		periodStart: bounds.start,
		periodEnd: bounds.end
	});
	const meters = [];
	if (credits) meters.push({
		slug: "credits",
		label: "Credits",
		used: consumedCredits,
		limit: allocatedCredits > 0 ? allocatedCredits : null,
		unit: "cr",
		projectedPercent: creditProj.projectedPercent,
		insufficientProjectionData: creditProj.insufficientData,
		shortfallLabel: creditProj.shortfall > 0 ? `${Math.round(creditProj.shortfall)} cr` : void 0,
		hitDateLabel: creditProj.hitDate ? creditProj.hitDate.toLocaleDateString() : void 0
	});
	for (const cap of entitlements.data?.meterCaps ?? []) {
		if (props.dimensionKey && props.dimensionValue && cap.dimensionKey === props.dimensionKey && cap.dimensionValue !== props.dimensionValue) continue;
		const rawLimit = cap.hardCapDecimal ?? cap.softCapDecimal;
		const limNum = rawLimit !== null ? parseNumeric(rawLimit) : null;
		const usedNum = parseNumeric(cap.usedDecimal);
		const mp = computeLinearProjection({
			used: usedNum,
			limit: limNum,
			periodStart: bounds.start,
			periodEnd: bounds.end
		});
		meters.push({
			slug: cap.meterSlug,
			label: cap.meterDisplayName,
			used: usedNum,
			limit: limNum,
			unit: cap.unit,
			projectedPercent: mp.projectedPercent,
			insufficientProjectionData: mp.insufficientData,
			shortfallLabel: mp.shortfall > 0 ? `${Math.round(mp.shortfall)} ${cap.unit}` : void 0,
			hitDateLabel: mp.hitDate ? mp.hitDate.toLocaleDateString() : void 0
		});
	}
	const dailyBurn = (breakdown.data?.buckets ?? []).map((b) => parseNumeric(b.quantityDecimal));
	const activeUsers = breakdown.data?.groups?.length ?? 0;
	return /* @__PURE__ */ jsx(TeamUsageRollupCardView, {
		...props,
		resolvedSummary: {
			activeUsers,
			allocatedCredits,
			consumedCredits,
			runOutEstimate: creditProj.hitDate ? creditProj.hitDate.toLocaleDateString() : void 0,
			meters,
			dailyBurn
		}
	});
}
function TeamUsageRollupCard(props) {
	const ctx = useOptionalTokenSvc();
	if (props.summary) return /* @__PURE__ */ jsx(TeamUsageRollupCardView, {
		...props,
		resolvedSummary: props.summary
	});
	if (ctx) return /* @__PURE__ */ jsx(TeamUsageRollupCardConnected, { ...props });
	return /* @__PURE__ */ jsx(TeamUsageRollupCardView, {
		...props,
		resolvedSummary: void 0
	});
}
// src/components/widgets/manager/TeamMemberUsageTable.tsx
function TeamMemberUsageTableView(props) {
	const { showProjection = false, capMode = "overage", rows, onEditUserCap, onClickUser } = props;
	const { rootProps, slotProps } = useWidgetStyling("team-member-usage-table", props);
	const [search, setSearch] = useState("");
	const filtered = useMemo(() => {
		const q = search.trim().toLowerCase();
		if (!q) return rows;
		return rows.filter((r) => r.name.toLowerCase().includes(q) || r.subjectId.toLowerCase().includes(q));
	}, [rows, search]);
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [/* @__PURE__ */ jsxs("div", {
			...slotProps("header", "flex flex-wrap items-center justify-between gap-2"),
			children: [/* @__PURE__ */ jsx("h3", {
				...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
				children: "Team Members"
			}), /* @__PURE__ */ jsx("input", {
				type: "search",
				value: search,
				placeholder: "Search member…",
				"aria-label": "Search team member",
				onChange: (e) => setSearch(e.target.value),
				...slotProps("input", "w-44 rounded-md border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2.5 py-1 text-xs")
			})]
		}), /* @__PURE__ */ jsx("div", {
			...slotProps("body", "mt-3 overflow-x-auto"),
			children: filtered.length === 0 ? /* @__PURE__ */ jsx("p", {
				...slotProps("empty", "text-sm text-[var(--tsui-text-soft,#71717a)]"),
				children: "No matching members."
			}) : /* @__PURE__ */ jsxs("table", {
				...slotProps("table", "w-full border-collapse text-xs"),
				children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
					className: "text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]",
					children: [
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Member"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "w-40 border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Utilization"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right",
							children: "Usage"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right",
							children: "Share"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Status"
						}),
						onEditUserCap && /* @__PURE__ */ jsx("th", { className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right" })
					]
				}) }), /* @__PURE__ */ jsx("tbody", { children: filtered.map((m) => {
					const badgeTone = m.status === "blocked" ? "bg-red-100 text-red-800" : m.status === "warning" ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-800";
					return /* @__PURE__ */ jsxs("tr", {
						...slotProps("row", "border-b border-zinc-100 last:border-b-0"),
						children: [
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2 font-medium",
								children: onClickUser ? /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => onClickUser(m.subjectId),
									className: "cursor-pointer border-0 bg-transparent p-0 font-semibold text-[var(--tsui-text,#18181b)] hover:underline",
									children: m.name
								}) : /* @__PURE__ */ jsx("strong", { children: m.name })
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ jsx(UtilizationBar, {
									actualPercent: m.utilizationPercent,
									projectedPercent: m.projectedPercent,
									showProjection,
									capMode,
									size: "sm",
									compact: true,
									shortfallLabel: m.shortfallLabel,
									hitDateLabel: m.hitDateLabel,
									label: `${m.name} utilization`,
									unstyled: props.unstyled
								})
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2 text-right font-mono",
								children: m.creditsUsed !== void 0 ? `${formatCompactNumber(m.creditsUsed)} cr` : m.meterUsed ?? "—"
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2 text-right font-mono",
								children: m.sharePercent !== void 0 ? `${m.sharePercent}%` : "—"
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ jsx("span", {
									...slotProps("badge", `rounded-full px-2 py-0.5 text-[10.5px] font-semibold capitalize ${badgeTone}`),
									children: m.status
								})
							}),
							onEditUserCap && /* @__PURE__ */ jsx("td", {
								className: "py-2 text-right",
								children: /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => onEditUserCap(m.subjectId),
									...slotProps("button", "cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2 py-1 text-[11px] font-medium hover:bg-zinc-100"),
									children: "Adjust Cap"
								})
							})
						]
					}, m.subjectId);
				}) })]
			})
		})]
	});
}
function TeamMemberUsageTableConnected(props) {
	const bounds = useMemo(() => periodBoundsUtc("month", /* @__PURE__ */ new Date()), []);
	const query = useOrgMeterUsageBreakdown(props.orgId, {
		meterSlug: props.meterSlug ?? "outcomes",
		from: bounds.start.toISOString(),
		to: bounds.end.toISOString(),
		granularity: "day",
		groupBy: props.groupBy ?? "subjectId"
	}, Boolean(props.meterSlug));
	const groups = query.data?.groups ?? [];
	const total = groups.reduce((acc, g) => acc + parseNumeric(g.quantityDecimal), 0);
	const maxVal = groups.length > 0 ? Math.max(1, ...groups.map((g) => parseNumeric(g.quantityDecimal))) : 1;
	const rows = groups.map((g) => {
		const qty = parseNumeric(g.quantityDecimal);
		const pct = Math.round(qty / maxVal * 100);
		return {
			subjectId: g.key,
			name: g.key,
			utilizationPercent: pct,
			meterUsed: `${g.quantityDecimal} ${query.data?.unit ?? ""}`.trim(),
			sharePercent: total > 0 ? Math.round(qty / total * 100) : 0,
			status: pct >= 100 ? "blocked" : pct >= 80 ? "warning" : "healthy"
		};
	});
	return /* @__PURE__ */ jsx(TeamMemberUsageTableView, {
		...props,
		rows
	});
}
function TeamMemberUsageTable(props) {
	if (props.members) return /* @__PURE__ */ jsx(TeamMemberUsageTableView, {
		...props,
		rows: props.members
	});
	return /* @__PURE__ */ jsx(TeamMemberUsageTableConnected, { ...props });
}
// src/components/widgets/manager/UserCapManagerPanel.tsx
function UserCapManagerPanelView(props) {
	const { subjectId, userName, poolAvailableSummary, seedCaps, onSaved, onPersist } = props;
	const { rootProps, slotProps } = useWidgetStyling("user-cap-manager-panel", props);
	const [caps, setCaps] = useState(seedCaps);
	const [savedMsg, setSavedMsg] = useState(null);
	function updateRow(idx, patch) {
		setCaps((prev) => prev.map((row, i) => i === idx ? {
			...row,
			...patch
		} : row));
		setSavedMsg(null);
	}
	async function handleSave() {
		if (onPersist) await onPersist(caps);
		onSaved?.(caps);
		setSavedMsg(`Saved ${caps.length} subject-scoped caps.`);
	}
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [
			/* @__PURE__ */ jsxs("div", {
				...slotProps("header", "flex flex-wrap items-center justify-between gap-2"),
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("h3", {
					...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
					children: ["Edit Caps — ", userName ?? subjectId]
				}), poolAvailableSummary && /* @__PURE__ */ jsxs("p", {
					...slotProps("subtitle", "m-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]"),
					children: ["Pool available: ", /* @__PURE__ */ jsx("strong", {
						className: "font-mono",
						children: poolAvailableSummary
					})]
				})] }), /* @__PURE__ */ jsxs("span", {
					...slotProps("badge", "rounded-full border border-[var(--tsui-border,#e4e4e7)] px-2 py-0.5 font-mono text-[11px]"),
					children: ["subjectId=", subjectId]
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				...slotProps("body", "mt-3 overflow-x-auto"),
				children: /* @__PURE__ */ jsxs("table", {
					...slotProps("table", "w-full border-collapse text-xs"),
					children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
						className: "text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]",
						children: [
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
								children: "Meter"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
								children: "Window"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
								children: "Soft cap"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
								children: "Hard cap"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
								children: "Thresholds %"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5",
								children: "429"
							})
						]
					}) }), /* @__PURE__ */ jsx("tbody", { children: caps.map((cap, idx) => /* @__PURE__ */ jsxs("tr", {
						...slotProps("row", "border-b border-zinc-100 last:border-b-0"),
						children: [
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2 font-mono font-semibold",
								children: cap.meterSlug
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ jsxs("select", {
									"aria-label": `${cap.meterSlug} window`,
									value: cap.window,
									onChange: (e) => updateRow(idx, { window: e.target.value }),
									...slotProps("input", "rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-1.5 py-1 text-xs"),
									children: [
										/* @__PURE__ */ jsx("option", {
											value: MeterCapWindowENUM.DAY,
											children: "DAY"
										}),
										/* @__PURE__ */ jsx("option", {
											value: MeterCapWindowENUM.WEEK,
											children: "WEEK"
										}),
										/* @__PURE__ */ jsx("option", {
											value: MeterCapWindowENUM.MONTH,
											children: "MONTH"
										})
									]
								})
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ jsx("input", {
									"aria-label": `${cap.meterSlug} soft cap`,
									value: cap.softCap,
									onChange: (e) => updateRow(idx, { softCap: e.target.value }),
									...slotProps("input", "w-16 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-1.5 py-1 font-mono text-xs")
								})
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ jsx("input", {
									"aria-label": `${cap.meterSlug} hard cap`,
									value: cap.hardCap,
									onChange: (e) => updateRow(idx, { hardCap: e.target.value }),
									...slotProps("input", "w-16 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-1.5 py-1 font-mono text-xs")
								})
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ jsx("input", {
									"aria-label": `${cap.meterSlug} thresholds`,
									value: cap.thresholds,
									onChange: (e) => updateRow(idx, { thresholds: e.target.value }),
									...slotProps("input", "w-20 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-1.5 py-1 font-mono text-xs")
								})
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2",
								children: /* @__PURE__ */ jsx("button", {
									type: "button",
									role: "switch",
									"aria-checked": cap.enforceHardCap,
									"aria-label": `Enforce hard cap for ${cap.meterSlug}`,
									onClick: () => updateRow(idx, { enforceHardCap: !cap.enforceHardCap }),
									...slotProps("button", `relative h-5 w-9 cursor-pointer rounded-full border-0 p-0 transition-colors ${cap.enforceHardCap ? "bg-[var(--tsui-accent,#2563eb)]" : "bg-zinc-300"}`),
									children: /* @__PURE__ */ jsx("span", { className: `block h-4 w-4 rounded-full bg-white shadow transition-transform ${cap.enforceHardCap ? "translate-x-4.5" : "translate-x-0.5"}` })
								})
							})
						]
					}, cap.meterSlug)) })]
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				...slotProps("footer", "mt-3 flex flex-wrap items-center justify-between gap-2"),
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-xs text-emerald-700",
					role: "status",
					children: savedMsg ?? ""
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => void handleSave(),
					...slotProps("cta", "cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-3.5 py-1.5 text-xs font-semibold text-white"),
					children: "Save User Caps"
				})]
			})
		]
	});
}
function UserCapManagerPanelConnected(props) {
	const query = useOrgMeterCaps(props.orgId);
	const createCap = useCreateOrgMeterCap(props.orgId);
	const updateCap = useUpdateOrgMeterCap(props.orgId);
	const { rootProps, slotProps } = useWidgetStyling("user-cap-manager-panel", props);
	if (query.isPending) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500"),
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("loading"),
			children: "Loading…"
		})
	});
	const existing = (query.data?.items ?? []).filter((c) => c.dimensionKey === "subjectId" && c.dimensionValue === props.subjectId);
	const seedCaps = (props.meters ?? existing.map((c) => c.meterSlug)).map((slug) => {
		const match = existing.find((c) => c.meterSlug === slug);
		return {
			capId: match?.id,
			meterSlug: slug,
			window: match?.window ?? MeterCapWindowENUM.MONTH,
			softCap: match?.softCapMicro ? String(Number(BigInt(match.softCapMicro)) / 1e6) : "",
			hardCap: match?.hardCapMicro ? String(Number(BigInt(match.hardCapMicro)) / 1e6) : "",
			thresholds: match?.thresholdPercents?.join(", ") ?? "75, 90",
			enforceHardCap: match?.enforceHardCap ?? true
		};
	});
	return /* @__PURE__ */ jsx(UserCapManagerPanelView, {
		...props,
		seedCaps,
		onPersist: async (rows) => {
			for (const row of rows) {
				const thresholdPercents = row.thresholds.split(",").map((s) => Number(s.trim())).filter((n) => Number.isFinite(n) && n > 0 && n <= 100);
				if (row.capId) await updateCap.mutateAsync({
					capId: row.capId,
					body: {
						softCap: row.softCap.trim() || null,
						hardCap: row.hardCap.trim() || null,
						thresholdPercents,
						enforceHardCap: row.enforceHardCap
					}
				});
				else await createCap.mutateAsync({
					meterSlug: row.meterSlug,
					window: row.window,
					dimensionKey: "subjectId",
					dimensionValue: props.subjectId,
					softCap: row.softCap.trim() || null,
					hardCap: row.hardCap.trim() || null,
					thresholdPercents,
					enforceHardCap: row.enforceHardCap
				});
			}
		}
	});
}
function UserCapManagerPanel(props) {
	const ctx = useOptionalTokenSvc();
	if (props.initialCaps) return /* @__PURE__ */ jsx(UserCapManagerPanelView, {
		...props,
		seedCaps: props.initialCaps
	});
	if (ctx) return /* @__PURE__ */ jsx(UserCapManagerPanelConnected, { ...props });
	return /* @__PURE__ */ jsx(UserCapManagerPanelView, {
		...props,
		seedCaps: []
	});
}
// src/components/widgets/manager/TopConsumersLeaderboard.tsx
var DEFAULT_DIMENSIONS = [
	{
		key: "subjectId",
		label: "Users"
	},
	{
		key: "teamId",
		label: "Teams"
	},
	{
		key: "model",
		label: "Models"
	},
	{
		key: "vendor",
		label: "Vendors"
	}
];
function TopConsumersLeaderboardView(props) {
	const { limit = 5, activeDim, onDimChange, dimensions, items } = props;
	const { rootProps, slotProps } = useWidgetStyling("top-consumers-leaderboard", props);
	const visible = items.slice(0, limit);
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [/* @__PURE__ */ jsxs("div", {
			...slotProps("header", "flex flex-wrap items-center justify-between gap-2"),
			children: [/* @__PURE__ */ jsx("h3", {
				...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
				children: "Top Consumers"
			}), dimensions.length > 1 && /* @__PURE__ */ jsx("div", {
				...slotProps("tabs", "inline-flex rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-zinc-100 p-0.5"),
				role: "tablist",
				children: dimensions.map((dim) => /* @__PURE__ */ jsx("button", {
					type: "button",
					role: "tab",
					"aria-selected": activeDim === dim.key,
					onClick: () => onDimChange(dim.key),
					...slotProps("tab", `cursor-pointer rounded px-2.5 py-1 text-xs font-medium capitalize ${activeDim === dim.key ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600"}`),
					children: dim.label
				}, dim.key))
			})]
		}), /* @__PURE__ */ jsx("div", {
			...slotProps("body", "mt-3 space-y-2"),
			children: visible.length === 0 ? /* @__PURE__ */ jsx("p", {
				...slotProps("empty", "text-xs text-[var(--tsui-text-soft,#71717a)]"),
				children: "No consumption data for this dimension."
			}) : visible.map((item, idx) => {
				const barTone = item.tone === "blocked" ? "bg-red-600" : item.tone === "warning" ? "bg-amber-500" : "bg-[var(--tsui-accent,#2563eb)]";
				return /* @__PURE__ */ jsxs("div", {
					...slotProps("row", "grid grid-cols-[24px_130px_1fr_84px] items-center gap-2.5 text-xs"),
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "grid h-5 w-5 place-items-center rounded-full bg-zinc-100 text-[11px] font-bold text-zinc-600",
							children: idx + 1
						}),
						/* @__PURE__ */ jsx("strong", {
							className: "truncate",
							children: item.label
						}),
						/* @__PURE__ */ jsx("div", {
							...slotProps("trackInner", "h-1.5 w-full overflow-hidden rounded-full bg-zinc-200"),
							children: /* @__PURE__ */ jsx("div", {
								...slotProps("actual", `h-full rounded-full ${barTone}`),
								style: { width: `${Math.max(0, Math.min(100, item.percent))}%` }
							})
						}),
						/* @__PURE__ */ jsx("span", {
							className: "text-right font-mono",
							children: item.valueLabel
						})
					]
				}, `${activeDim}-${item.label}`);
			})
		})]
	});
}
function TopConsumersLeaderboardConnected(props) {
	const dimensions = props.switchableDimensions ?? DEFAULT_DIMENSIONS;
	const [activeDim, setActiveDim] = useState(props.groupBy ?? dimensions[0]?.key ?? "subjectId");
	const bounds = useMemo(() => periodBoundsUtc("month", /* @__PURE__ */ new Date()), []);
	const from = props.from ?? bounds.start.toISOString();
	const to = props.to ?? bounds.end.toISOString();
	const isLlmDim = activeDim === "model" || activeDim === "vendor";
	const meterQuery = useOrgMeterUsageBreakdown(props.orgId, {
		meterSlug: props.meterSlug ?? "outcomes",
		from,
		to,
		granularity: "day",
		groupBy: activeDim
	}, !isLlmDim);
	const llmQuery = useAdminUsageBreakdown({
		orgId: props.orgId,
		from,
		to,
		by: activeDim === "vendor" ? "VENDOR" : "MODEL",
		enabled: isLlmDim
	});
	let items;
	if (isLlmDim) {
		const raw = llmQuery.data?.items ?? [];
		const maxCr = raw.length > 0 ? Math.max(1, ...raw.map((i) => Number(BigInt(i.totalCreditsMicro) / 1000000n))) : 1;
		items = raw.map((i) => {
			const cr = Number(BigInt(i.totalCreditsMicro) / 1000000n);
			const pct = Math.round(cr / maxCr * 100);
			return {
				label: i.key,
				valueLabel: `${formatCompactNumber(cr)} cr`,
				percent: pct,
				tone: pct >= 90 ? "warning" : "healthy"
			};
		});
	} else {
		const raw = meterQuery.data?.groups ?? [];
		const maxQty = raw.length > 0 ? Math.max(1, ...raw.map((g) => parseNumeric(g.quantityDecimal))) : 1;
		const unit = meterQuery.data?.unit ?? "";
		items = raw.map((g) => {
			const qty = parseNumeric(g.quantityDecimal);
			const pct = Math.round(qty / maxQty * 100);
			return {
				label: g.key,
				valueLabel: `${g.quantityDecimal} ${unit}`.trim(),
				percent: pct,
				tone: pct >= 90 ? "warning" : "healthy"
			};
		});
	}
	return /* @__PURE__ */ jsx(TopConsumersLeaderboardView, {
		...props,
		activeDim,
		onDimChange: setActiveDim,
		dimensions,
		items
	});
}
function TopConsumersLeaderboard(props) {
	const ctx = useOptionalTokenSvc();
	const dimensions = props.switchableDimensions ?? (props.dataByDimension ? Object.keys(props.dataByDimension).map((k) => ({
		key: k,
		label: k
	})) : DEFAULT_DIMENSIONS);
	const [activeDim, setActiveDim] = useState(props.groupBy ?? dimensions[0]?.key ?? "");
	if (props.dataByDimension) return /* @__PURE__ */ jsx(TopConsumersLeaderboardView, {
		...props,
		activeDim,
		onDimChange: setActiveDim,
		dimensions,
		items: props.dataByDimension[activeDim] ?? []
	});
	if (ctx) return /* @__PURE__ */ jsx(TopConsumersLeaderboardConnected, { ...props });
	return /* @__PURE__ */ jsx(TopConsumersLeaderboardView, {
		...props,
		activeDim,
		onDimChange: setActiveDim,
		dimensions,
		items: []
	});
}
// src/components/widgets/manager/CapacityApprovalQueue.tsx
function CapacityApprovalQueueView(props) {
	const { dimensionValue, requests, handleApprove, handleDeny } = props;
	const { rootProps, slotProps } = useWidgetStyling("capacity-approval-queue", props);
	const [amounts, setAmounts] = useState(() => {
		const init = {};
		for (const r of requests) init[r.id] = r.requestedAmount;
		return init;
	});
	const [decisions, setDecisions] = useState({});
	const pendingCount = requests.filter((r) => !decisions[r.id]).length;
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [/* @__PURE__ */ jsx("div", {
			...slotProps("header", "flex flex-wrap items-center justify-between gap-2"),
			children: /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
				...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
				children: "Pending Capacity Requests"
			}), /* @__PURE__ */ jsxs("p", {
				...slotProps("subtitle", "m-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]"),
				children: [
					pendingCount,
					" pending",
					dimensionValue ? ` · ${dimensionValue}` : ""
				]
			})] })
		}), /* @__PURE__ */ jsx("div", {
			...slotProps("body", "mt-3 overflow-x-auto"),
			children: requests.length === 0 ? /* @__PURE__ */ jsx("p", {
				...slotProps("empty", "text-sm text-[var(--tsui-text-soft,#71717a)]"),
				children: "No pending requests."
			}) : /* @__PURE__ */ jsxs("table", {
				...slotProps("table", "w-full border-collapse text-xs"),
				children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
					className: "text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]",
					children: [
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Requester"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Current / Proj."
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Request"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Approve Amt"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right",
							children: "Decision"
						})
					]
				}) }), /* @__PURE__ */ jsx("tbody", { children: requests.map((req) => {
					const dec = decisions[req.id];
					const amt = amounts[req.id] ?? req.requestedAmount;
					const badgeTone = (req.projectedPercent ?? req.currentPercent) > 100 ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-800";
					return /* @__PURE__ */ jsxs("tr", {
						...slotProps("row", "border-b border-zinc-100 last:border-b-0"),
						children: [
							/* @__PURE__ */ jsxs("td", {
								className: "py-2 pr-2",
								children: [/* @__PURE__ */ jsx("strong", { children: req.requesterName }), req.teamName && /* @__PURE__ */ jsx("div", {
									className: "text-[10.5px] text-[var(--tsui-text-soft,#71717a)]",
									children: req.teamName
								})]
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ jsxs("span", {
									...slotProps("badge", `rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${badgeTone}`),
									children: [
										req.currentPercent,
										"%",
										req.projectedPercent !== void 0 ? ` → ${req.projectedPercent}%` : ""
									]
								})
							}),
							/* @__PURE__ */ jsxs("td", {
								className: "py-2 pr-2",
								children: [/* @__PURE__ */ jsxs("strong", {
									className: "font-mono",
									children: [
										"+",
										req.requestedAmount,
										" ",
										req.resourceLabel
									]
								}), /* @__PURE__ */ jsx("div", {
									className: "text-[11px] text-[var(--tsui-text-soft,#71717a)]",
									children: req.justification
								})]
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ jsx("input", {
									"aria-label": `Approve amount for ${req.requesterName}`,
									value: amt,
									disabled: Boolean(dec),
									onChange: (e) => setAmounts((prev) => ({
										...prev,
										[req.id]: e.target.value
									})),
									...slotProps("input", "w-20 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 font-mono text-xs disabled:opacity-50")
								})
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 text-right whitespace-nowrap",
								children: dec ? /* @__PURE__ */ jsx("span", {
									...slotProps("badge", `rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${dec.status === "approved" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`),
									children: dec.status === "approved" ? `Approved (+${dec.amount})` : "Denied"
								}) : /* @__PURE__ */ jsxs("div", {
									className: "inline-flex gap-1.5",
									children: [/* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: () => {
											handleApprove(req, amt);
											setDecisions((prev) => ({
												...prev,
												[req.id]: {
													status: "approved",
													amount: amt
												}
											}));
										},
										...slotProps("cta", "cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-2.5 py-1 text-xs font-semibold text-white"),
										children: "Approve"
									}), /* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: () => {
											handleDeny(req);
											setDecisions((prev) => ({
												...prev,
												[req.id]: { status: "denied" }
											}));
										},
										...slotProps("button", "cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-transparent px-2.5 py-1 text-xs font-medium"),
										children: "Deny"
									})]
								})
							})
						]
					}, req.id);
				}) })]
			})
		})]
	});
}
function CapacityApprovalQueueConnected(props) {
	const createGrant = useCreateOrgCreditGrant(props.orgId);
	const caps = useOrgMeterCaps(props.orgId);
	const createCap = useCreateOrgMeterCap(props.orgId);
	const updateCap = useUpdateOrgMeterCap(props.orgId);
	const shouldApply = props.applyOnApprove || !props.onApprove;
	return /* @__PURE__ */ jsx(CapacityApprovalQueueView, {
		...props,
		handleApprove: async (req, amt) => {
			if (shouldApply) {
				if (req.meterSlug === "credits" || req.resourceLabel === "cr") await createGrant.mutateAsync({
					amountCredits: amt,
					reason: req.justification || `Approved capacity request ${req.id}`,
					actorUserId: props.actorUserId ?? "admin",
					idempotencyKey: `approval-${req.id}`
				});
				else {
					const slug = req.meterSlug ?? req.resourceLabel;
					const match = (caps.data?.items ?? []).find((c) => c.meterSlug === slug && (req.subjectId ? c.dimensionKey === "subjectId" && c.dimensionValue === req.subjectId : !c.dimensionKey));
					if (match) {
						const cur = match.hardCapMicro ? Number(BigInt(match.hardCapMicro)) / 1e6 : 0;
						await updateCap.mutateAsync({
							capId: match.id,
							body: { hardCap: String(cur + Number(amt)) }
						});
					} else await createCap.mutateAsync({
						meterSlug: slug,
						window: MeterCapWindowENUM.MONTH,
						...req.subjectId ? {
							dimensionKey: "subjectId",
							dimensionValue: req.subjectId
						} : {},
						hardCap: amt
					});
				}
			}
			await props.onApprove?.(req, amt);
		},
		handleDeny: async (req) => {
			await props.onDeny?.(req);
		}
	});
}
function CapacityApprovalQueue(props) {
	if (useOptionalTokenSvc()) return /* @__PURE__ */ jsx(CapacityApprovalQueueConnected, { ...props });
	return /* @__PURE__ */ jsx(CapacityApprovalQueueView, {
		...props,
		handleApprove: async (req, amt) => {
			await props.onApprove?.(req, amt);
		},
		handleDeny: async (req) => {
			await props.onDeny?.(req);
		}
	});
}
// src/components/widgets/manager/OrgPoolAllocator.tsx
function OrgPoolAllocatorView(props) {
	const { unitLabel = "cr", step = 1e3, defaultSharedCeiling = true, onSaveAllocations, resolvedTotalPool, resolvedTargets, onPersist } = props;
	const { rootProps, slotProps } = useWidgetStyling("org-pool-allocator", props);
	const [allocations, setAllocations] = useState(() => {
		const init = {};
		for (const t of resolvedTargets) init[t.id] = t.allocated;
		return init;
	});
	const [sharedCeiling, setSharedCeiling] = useState(defaultSharedCeiling);
	const [savedMsg, setSavedMsg] = useState(null);
	const sum = resolvedTargets.reduce((acc, t) => acc + (allocations[t.id] ?? t.allocated), 0);
	const unallocated = resolvedTotalPool - sum;
	const overAllocated = unallocated < 0;
	const pct = resolvedTotalPool > 0 ? Math.min(100, Math.round(sum / resolvedTotalPool * 100)) : 0;
	function splitEvenly() {
		if (resolvedTargets.length === 0) return;
		const share = Math.floor(resolvedTotalPool / resolvedTargets.length / step) * step;
		const next = {};
		for (const t of resolvedTargets) next[t.id] = share;
		setAllocations(next);
		setSavedMsg(null);
	}
	async function handleSave() {
		const payload = {
			allocations,
			sharedCeiling,
			unallocated
		};
		if (onPersist) {
			await onPersist(payload);
			setSavedMsg("Allocations saved.");
		}
		onSaveAllocations?.(payload);
	}
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm", { "data-tsui-state": overAllocated ? "over-allocated" : "balanced" }),
		children: [
			/* @__PURE__ */ jsxs("div", {
				...slotProps("header", "flex flex-wrap items-start justify-between gap-2"),
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("h3", {
					...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
					children: [
						"Allocate Org Pool — ",
						formatCompactNumber(resolvedTotalPool),
						" ",
						unitLabel
					]
				}), /* @__PURE__ */ jsx("p", {
					...slotProps("subtitle", "m-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]"),
					children: "Distribute capacity across teams while maintaining a reserve buffer"
				})] }), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: splitEvenly,
						...slotProps("button", "cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1 text-xs font-medium"),
						children: "Split Evenly"
					}), /* @__PURE__ */ jsxs("label", {
						className: "flex cursor-pointer items-center gap-1.5 text-xs",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							role: "switch",
							"aria-checked": sharedCeiling,
							"aria-label": "Shared pool with team ceiling",
							onClick: () => setSharedCeiling((prev) => !prev),
							...slotProps("button", `relative h-5 w-9 cursor-pointer rounded-full border-0 p-0 transition-colors ${sharedCeiling ? "bg-[var(--tsui-accent,#2563eb)]" : "bg-zinc-300"}`),
							children: /* @__PURE__ */ jsx("span", { className: `block h-4 w-4 rounded-full bg-white shadow transition-transform ${sharedCeiling ? "translate-x-4.5" : "translate-x-0.5"}` })
						}), /* @__PURE__ */ jsx("span", { children: "Shared pool ceiling" })]
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				...slotProps("body", "mt-3 space-y-3"),
				children: [/* @__PURE__ */ jsxs("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-2 text-xs",
						children: [/* @__PURE__ */ jsx("strong", {
							className: overAllocated ? "text-red-700" : "",
							children: overAllocated ? `Over-allocated by ${formatCompactNumber(Math.abs(unallocated))} ${unitLabel}!` : `Unallocated buffer: ${formatCompactNumber(unallocated)} ${unitLabel} (${resolvedTotalPool > 0 ? Math.round(unallocated / resolvedTotalPool * 100) : 0}%)`
						}), /* @__PURE__ */ jsxs("span", {
							className: "font-mono text-[var(--tsui-text-muted,#52525b)]",
							children: [
								"Allocated: ",
								formatCompactNumber(sum),
								" / ",
								formatCompactNumber(resolvedTotalPool),
								" ",
								unitLabel
							]
						})]
					}), /* @__PURE__ */ jsx("div", {
						...slotProps("trackInner", "h-2.5 w-full overflow-hidden rounded-full bg-zinc-200"),
						role: "progressbar",
						"aria-valuemin": 0,
						"aria-valuemax": 100,
						"aria-valuenow": pct,
						children: /* @__PURE__ */ jsx("div", {
							...slotProps("actual", `h-full rounded-full transition-all ${overAllocated ? "bg-red-600" : unallocated === 0 ? "bg-amber-500" : "bg-emerald-600"}`),
							style: { width: `${pct}%` }
						})
					})]
				}), /* @__PURE__ */ jsx("div", {
					className: "space-y-2.5",
					children: resolvedTargets.length === 0 ? /* @__PURE__ */ jsx("p", {
						...slotProps("empty", "text-xs text-[var(--tsui-text-soft,#71717a)]"),
						children: "No dimension-scoped caps configured yet."
					}) : resolvedTargets.map((target) => {
						const val = allocations[target.id] ?? target.allocated;
						return /* @__PURE__ */ jsxs("div", {
							...slotProps("row", "grid grid-cols-1 items-center gap-2 text-xs sm:grid-cols-[150px_1fr_95px]"),
							children: [
								/* @__PURE__ */ jsx("strong", { children: target.label }),
								/* @__PURE__ */ jsx("input", {
									type: "range",
									min: 0,
									max: Math.max(step, resolvedTotalPool),
									step,
									value: val,
									"aria-label": `${target.label} allocation`,
									onChange: (e) => {
										setAllocations((prev) => ({
											...prev,
											[target.id]: Number(e.target.value)
										}));
										setSavedMsg(null);
									},
									...slotProps("input", "w-full cursor-pointer accent-blue-600")
								}),
								/* @__PURE__ */ jsxs("span", {
									className: "text-right font-mono",
									children: [
										formatCompactNumber(val),
										" ",
										unitLabel
									]
								})
							]
						}, target.id);
					})
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				...slotProps("footer", "mt-3 flex items-center justify-between gap-2"),
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-xs text-emerald-700",
					role: "status",
					children: savedMsg ?? ""
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					disabled: overAllocated,
					onClick: () => void handleSave(),
					...slotProps("cta", "cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-3.5 py-1.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"),
					children: "Save Allocations"
				})]
			})
		]
	});
}
function OrgPoolAllocatorConnected(props) {
	const meterSlug = props.meterSlug ?? "outcomes";
	const dimKey = props.targetDimension ?? "teamId";
	const caps = useOrgMeterCaps(props.orgId);
	const balance = useOrgCreditBalance(meterSlug === "credits" ? props.orgId : void 0);
	const createCap = useCreateOrgMeterCap(props.orgId);
	const updateCap = useUpdateOrgMeterCap(props.orgId);
	const allCaps = caps.data?.items ?? [];
	const orgCap = allCaps.find((c) => c.meterSlug === meterSlug && !c.dimensionKey);
	const resolvedTargets = props.targets ?? allCaps.filter((c) => c.meterSlug === meterSlug && c.dimensionKey === dimKey && c.dimensionValue).map((c) => ({
		id: c.dimensionValue,
		label: c.dimensionValue,
		allocated: c.hardCapMicro ? Number(BigInt(c.hardCapMicro)) / 1e6 : 0,
		capId: c.id
	}));
	const resolvedTotalPool = props.totalPool ?? (meterSlug === "credits" ? parseNumeric(balance.data?.effectiveLimitCredits) : orgCap?.hardCapMicro ? Number(BigInt(orgCap.hardCapMicro)) / 1e6 : resolvedTargets.reduce((sum, t) => sum + t.allocated, 0));
	return /* @__PURE__ */ jsx(OrgPoolAllocatorView, {
		...props,
		resolvedTotalPool,
		resolvedTargets,
		onPersist: async ({ allocations, sharedCeiling }) => {
			for (const t of resolvedTargets) {
				const val = allocations[t.id] ?? t.allocated;
				if (t.capId) await updateCap.mutateAsync({
					capId: t.capId,
					body: {
						hardCap: String(val),
						enforceHardCap: sharedCeiling
					}
				});
				else await createCap.mutateAsync({
					meterSlug,
					window: MeterCapWindowENUM.MONTH,
					dimensionKey: dimKey,
					dimensionValue: t.id,
					hardCap: String(val),
					enforceHardCap: sharedCeiling
				});
			}
		}
	});
}
function OrgPoolAllocator(props) {
	const ctx = useOptionalTokenSvc();
	if (props.targets && props.totalPool !== void 0 && props.onSaveAllocations && !ctx) return /* @__PURE__ */ jsx(OrgPoolAllocatorView, {
		...props,
		resolvedTotalPool: props.totalPool,
		resolvedTargets: props.targets
	});
	if (ctx) return /* @__PURE__ */ jsx(OrgPoolAllocatorConnected, { ...props });
	return /* @__PURE__ */ jsx(OrgPoolAllocatorView, {
		...props,
		resolvedTotalPool: props.totalPool ?? 0,
		resolvedTargets: props.targets ?? []
	});
}
// src/components/widgets/org/OrgOverviewDashboard.tsx
function OrgOverviewDashboardView(props) {
	const { orgName = "Organization Overview", showProjection = false, capMode = "overage", reservedPercent = 0, projectedPercent, runOutEstimate, creditsPerUsd, onTopUp, onManagePlan, balData, entData } = props;
	const { displayMode, rootProps, slotProps } = useWidgetStyling("org-overview-dashboard", props, { displayMode: props.displayMode });
	const used = parseNumeric(balData?.spentCredits);
	const limitRaw = parseNumeric(balData?.effectiveLimitCredits);
	const unlimited = limitRaw <= 0;
	const actualPercent = unlimited ? 0 : used / limitRaw * 100;
	const bounds = periodBoundsUtc("month", /* @__PURE__ */ new Date());
	const autoCreditProj = showProjection && projectedPercent === void 0 && !unlimited ? computeLinearProjection({
		used,
		limit: limitRaw,
		periodStart: bounds.start,
		periodEnd: bounds.end
	}) : null;
	const effectiveProjectedPercent = projectedPercent ?? autoCreditProj?.projectedPercent ?? void 0;
	const effectiveRunOut = runOutEstimate ?? (autoCreditProj?.hitDate ? autoCreditProj.hitDate.toLocaleDateString() : void 0);
	const featureEntries = Object.entries(entData?.entitlements ?? {});
	const caps = entData?.meterCaps ?? [];
	const stateAttr = balData && !balData.canProceed ? "blocked" : balData?.softCapExceeded || actualPercent >= 80 ? "warning" : "healthy";
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm", { "data-tsui-state": stateAttr }),
		children: [/* @__PURE__ */ jsxs("div", {
			...slotProps("header", "flex flex-wrap items-center justify-between gap-2"),
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ jsx("h3", {
					...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
					children: orgName
				}), /* @__PURE__ */ jsx("span", {
					...slotProps("badge", "rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800"),
					children: entData?.plan ? entData.plan.name : "No plan"
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [onManagePlan && /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: onManagePlan,
					...slotProps("button", "cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1 text-xs font-medium"),
					children: "Upgrade Plan"
				}), onTopUp && /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: onTopUp,
					...slotProps("cta", "cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-2.5 py-1 text-xs font-semibold text-white"),
					children: "Buy Credits"
				})]
			})]
		}), /* @__PURE__ */ jsxs("div", {
			...slotProps("body", "mt-3 grid grid-cols-1 gap-4 md:grid-cols-2"),
			children: [/* @__PURE__ */ jsxs("div", {
				...slotProps("kpiTile", "space-y-2 rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-3"),
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between gap-2 text-xs",
						children: [/* @__PURE__ */ jsx("strong", { children: "Primary Credit Pool" }), /* @__PURE__ */ jsx("span", {
							className: "font-mono",
							children: formatRatioDisplayValue({
								used,
								limit: unlimited ? null : limitRaw,
								usdUsed: creditsPerUsd ? used / creditsPerUsd : null,
								usdLimit: creditsPerUsd && !unlimited ? limitRaw / creditsPerUsd : null,
								displayMode,
								unitSuffix: "cr"
							})
						})]
					}),
					/* @__PURE__ */ jsx(UtilizationBar, {
						actualPercent,
						reservedPercent,
						projectedPercent: effectiveProjectedPercent,
						showProjection,
						capMode,
						unlimited,
						insufficientProjectionData: autoCreditProj?.insufficientData ?? false,
						softCapPercent: 80,
						size: "lg",
						shortfallLabel: autoCreditProj && autoCreditProj.shortfall > 0 ? `${Math.round(autoCreditProj.shortfall)} cr` : void 0,
						hitDateLabel: effectiveRunOut,
						label: "Primary credit pool",
						unstyled: props.unstyled
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--tsui-text-soft,#71717a)]",
						children: [/* @__PURE__ */ jsxs("span", { children: [
							"Allotment: ",
							balData?.allotmentCredits ?? "0",
							" · Grants: ",
							balData?.grantedCredits ?? "0"
						] }), effectiveRunOut && /* @__PURE__ */ jsxs("span", { children: ["Est. run-out: ", effectiveRunOut] })]
					}),
					featureEntries.length > 0 && /* @__PURE__ */ jsxs("div", {
						className: "border-t border-[var(--tsui-border,#e4e4e7)] pt-2",
						children: [/* @__PURE__ */ jsx("div", {
							className: "mb-1 text-[10.5px] font-semibold uppercase text-[var(--tsui-text-soft,#71717a)]",
							children: "Feature Entitlements"
						}), /* @__PURE__ */ jsx("div", {
							className: "flex flex-wrap gap-1.5",
							children: featureEntries.map(([k, v]) => /* @__PURE__ */ jsxs("span", {
								...slotProps("badge", `rounded-md border px-1.5 py-0.5 font-mono text-[11px] ${v === true ? "border-emerald-200 bg-emerald-50 text-emerald-800" : v === false ? "border-zinc-200 bg-zinc-100 text-zinc-500" : "border-blue-200 bg-blue-50 text-blue-800"}`),
								children: [
									k,
									": ",
									String(v)
								]
							}, k))
						})]
					})
				]
			}), /* @__PURE__ */ jsx("div", {
				className: "space-y-2.5",
				children: caps.length === 0 ? /* @__PURE__ */ jsx("p", {
					...slotProps("empty", "text-xs text-[var(--tsui-text-soft,#71717a)]"),
					children: "No meter caps configured."
				}) : caps.map((cap) => {
					const lim = cap.hardCapDecimal ?? cap.softCapDecimal;
					const limNum = lim !== null ? parseNumeric(lim) : null;
					const usedNum = parseNumeric(cap.usedDecimal);
					const pct = cap.utilizationPercent ?? (limNum && limNum > 0 ? usedNum / limNum * 100 : 0);
					const mp = showProjection && limNum && limNum > 0 ? computeLinearProjection({
						used: usedNum,
						limit: limNum,
						periodStart: bounds.start,
						periodEnd: bounds.end
					}) : null;
					return /* @__PURE__ */ jsxs("div", {
						...slotProps("row", "space-y-1"),
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between gap-2 text-xs",
							children: [/* @__PURE__ */ jsxs("span", {
								className: "font-medium",
								children: [cap.meterDisplayName, /* @__PURE__ */ jsx("span", {
									...slotProps("badge", `ml-1.5 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${cap.enforceHardCap ? "border-red-200 bg-red-50 text-red-800" : "border-amber-200 bg-amber-50 text-amber-900"}`),
									children: cap.enforceHardCap ? "Hard stop" : "Overage"
								})]
							}), /* @__PURE__ */ jsxs("span", {
								className: "font-mono text-[var(--tsui-text-muted,#52525b)]",
								children: [
									cap.usedDecimal,
									" / ",
									lim ?? "∞",
									" ",
									cap.unit
								]
							})]
						}), /* @__PURE__ */ jsx(UtilizationBar, {
							actualPercent: pct,
							projectedPercent: mp?.projectedPercent ?? void 0,
							insufficientProjectionData: mp?.insufficientData ?? false,
							showProjection,
							capMode: cap.enforceHardCap ? "hard_stop" : "overage",
							unlimited: limNum === null || limNum <= 0,
							size: "sm",
							label: cap.meterDisplayName,
							unstyled: props.unstyled
						})]
					}, cap.capId);
				})
			})]
		})]
	});
}
function OrgOverviewDashboardConnected(props) {
	const balance = useOrgCreditBalance(props.orgId);
	const entitlements = useOrgEntitlements(props.orgId);
	const { rootProps, slotProps } = useWidgetStyling("org-overview-dashboard", props);
	if (balance.isPending || entitlements.isPending) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500"),
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("loading"),
			children: "Loading…"
		})
	});
	return /* @__PURE__ */ jsx(OrgOverviewDashboardView, {
		...props,
		balData: balance.data,
		entData: entitlements.data
	});
}
function OrgOverviewDashboard(props) {
	if (props.balance !== void 0 || props.entitlements !== void 0) return /* @__PURE__ */ jsx(OrgOverviewDashboardView, {
		...props,
		balData: props.balance,
		entData: props.entitlements
	});
	return /* @__PURE__ */ jsx(OrgOverviewDashboardConnected, { ...props });
}
// src/components/widgets/org/OrgDimensionBreakdown.tsx
function OrgDimensionBreakdownView(props) {
	const { showProjection = false, capMode = "overage", defaultExpandedIds, resolvedGroups } = props;
	const { rootProps, slotProps } = useWidgetStyling("org-dimension-breakdown", props);
	const [expanded, setExpanded] = useState(() => new Set(defaultExpandedIds ?? (resolvedGroups[0] ? [resolvedGroups[0].id] : [])));
	function toggleGroup(id) {
		setExpanded((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}
	const totalCredits = resolvedGroups.reduce((acc, g) => acc + g.creditsUsed, 0);
	const totalUsd = resolvedGroups.reduce((acc, g) => acc + g.usd, 0);
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [/* @__PURE__ */ jsxs("div", {
			...slotProps("header", "flex flex-wrap items-center justify-between gap-2"),
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
				...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
				children: "Org Breakdown"
			}), /* @__PURE__ */ jsx("p", {
				...slotProps("subtitle", "m-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]"),
				children: "Click any group row to expand individual consumers"
			})] }), /* @__PURE__ */ jsxs("span", {
				...slotProps("badge", "rounded-full border border-[var(--tsui-border,#e4e4e7)] px-2.5 py-0.5 font-mono text-xs"),
				children: [
					"Total: ",
					formatCompactNumber(totalCredits),
					" cr · ",
					formatUsd(totalUsd)
				]
			})]
		}), /* @__PURE__ */ jsx("div", {
			...slotProps("body", "mt-3 overflow-x-auto"),
			children: resolvedGroups.length === 0 ? /* @__PURE__ */ jsx("p", {
				...slotProps("empty", "text-sm text-[var(--tsui-text-soft,#71717a)]"),
				children: "No breakdown data available."
			}) : /* @__PURE__ */ jsxs("table", {
				...slotProps("table", "w-full border-collapse text-xs"),
				children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
					className: "text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]",
					children: [
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Group / Member"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "w-44 border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Utilization"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right",
							children: "Usage"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right",
							children: "Est. USD"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5",
							children: "Status"
						})
					]
				}) }), /* @__PURE__ */ jsx("tbody", { children: resolvedGroups.map((g) => {
					const isOpen = expanded.has(g.id);
					const gBadge = g.status === "blocked" ? "bg-red-100 text-red-800" : g.status === "warning" ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-800";
					return /* @__PURE__ */ jsx(GroupRows, {
						group: g,
						isOpen,
						badgeClass: gBadge,
						showProjection,
						capMode,
						unstyled: props.unstyled,
						slotProps,
						onToggle: () => toggleGroup(g.id)
					}, g.id);
				}) })]
			})
		})]
	});
}
function GroupRows({ group, isOpen, badgeClass, showProjection, capMode, unstyled, slotProps, onToggle }) {
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("tr", {
		...slotProps("row", "cursor-pointer border-b border-zinc-200 hover:bg-zinc-50"),
		onClick: onToggle,
		children: [
			/* @__PURE__ */ jsx("td", {
				className: "py-2 pr-2",
				children: /* @__PURE__ */ jsxs("button", {
					type: "button",
					"aria-expanded": isOpen,
					className: "cursor-pointer border-0 bg-transparent p-0 text-left text-xs font-semibold text-[var(--tsui-text,#18181b)]",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: `mr-1.5 inline-block transition-transform ${isOpen ? "rotate-90" : ""}`,
							children: "▸"
						}),
						group.label,
						group.memberCount !== void 0 && /* @__PURE__ */ jsxs("span", {
							className: "ml-1 font-normal text-[var(--tsui-text-soft,#71717a)]",
							children: [
								"(",
								group.memberCount,
								")"
							]
						})
					]
				})
			}),
			/* @__PURE__ */ jsx("td", {
				className: "py-2 pr-2",
				children: /* @__PURE__ */ jsx(UtilizationBar, {
					actualPercent: group.utilizationPercent,
					projectedPercent: group.projectedPercent,
					showProjection,
					capMode,
					size: "sm",
					compact: true,
					label: group.label,
					unstyled
				})
			}),
			/* @__PURE__ */ jsx("td", {
				className: "py-2 pr-2 text-right font-mono font-semibold",
				children: formatCompactNumber(group.creditsUsed)
			}),
			/* @__PURE__ */ jsx("td", {
				className: "py-2 pr-2 text-right font-mono font-semibold",
				children: formatUsd(group.usd)
			}),
			/* @__PURE__ */ jsx("td", {
				className: "py-2",
				children: /* @__PURE__ */ jsx("span", {
					...slotProps("badge", `rounded-full px-2 py-0.5 text-[10.5px] font-semibold capitalize ${badgeClass}`),
					children: group.status
				})
			})
		]
	}), isOpen && group.children.map((child) => {
		const cBadge = child.status === "blocked" ? "bg-red-100 text-red-800" : child.status === "warning" ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-800";
		return /* @__PURE__ */ jsxs("tr", {
			...slotProps("row", "border-b border-zinc-100 bg-[var(--tsui-surface-subtle,#fafafa)] text-[var(--tsui-text-muted,#52525b)]"),
			children: [
				/* @__PURE__ */ jsx("td", {
					className: "py-1.5 pr-2 pl-6",
					children: child.label
				}),
				/* @__PURE__ */ jsx("td", {
					className: "py-1.5 pr-2",
					children: /* @__PURE__ */ jsx(UtilizationBar, {
						actualPercent: child.utilizationPercent,
						projectedPercent: child.projectedPercent,
						showProjection,
						capMode,
						size: "sm",
						compact: true,
						label: child.label,
						unstyled
					})
				}),
				/* @__PURE__ */ jsx("td", {
					className: "py-1.5 pr-2 text-right font-mono",
					children: formatCompactNumber(child.creditsUsed)
				}),
				/* @__PURE__ */ jsx("td", {
					className: "py-1.5 pr-2 text-right font-mono",
					children: formatUsd(child.usd)
				}),
				/* @__PURE__ */ jsx("td", {
					className: "py-1.5",
					children: /* @__PURE__ */ jsx("span", {
						...slotProps("badge", `rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${cBadge}`),
						children: child.status
					})
				})
			]
		}, child.id);
	})] });
}
function OrgDimensionBreakdownConnected(props) {
	const bounds = useMemo(() => periodBoundsUtc(props.period ?? "month", /* @__PURE__ */ new Date()), [props.period]);
	const from = props.from ?? bounds.start.toISOString();
	const to = props.to ?? bounds.end.toISOString();
	const meterSlug = props.meterSlug ?? "outcomes";
	const parentQuery = useOrgMeterUsageBreakdown(props.orgId, {
		meterSlug,
		from,
		to,
		granularity: "day",
		groupBy: props.groupBy ?? "teamId"
	});
	const childQuery = useOrgMeterUsageBreakdown(props.orgId, {
		meterSlug,
		from,
		to,
		granularity: "day",
		groupBy: props.drilldownBy ?? "subjectId"
	});
	const entitlements = useOrgEntitlements(props.orgId);
	const parentGroups = parentQuery.data?.groups ?? [];
	const childGroups = childQuery.data?.groups ?? [];
	const caps = entitlements.data?.meterCaps ?? [];
	const orgCap = caps.find((c) => c.meterSlug === meterSlug && !c.dimensionKey);
	const orgLimit = orgCap?.hardCapDecimal ? parseNumeric(orgCap.hardCapDecimal) : null;
	const maxQty = parentGroups.length > 0 ? Math.max(1, ...parentGroups.map((g) => parseNumeric(g.quantityDecimal))) : 1;
	const childItems = childGroups.map((c) => {
		const qty = parseNumeric(c.quantityDecimal);
		const pct = orgLimit && orgLimit > 0 ? Math.round(qty / orgLimit * 100) : Math.round(qty / maxQty * 100);
		const proj = computeLinearProjection({
			used: qty,
			limit: orgLimit ?? maxQty,
			periodStart: bounds.start,
			periodEnd: bounds.end
		});
		return {
			id: c.key,
			label: c.key,
			utilizationPercent: pct,
			projectedPercent: proj.projectedPercent,
			creditsUsed: qty,
			usd: 0,
			status: pct >= 100 ? "blocked" : pct >= 80 ? "warning" : "healthy"
		};
	});
	const resolvedGroups = parentGroups.map((g, idx) => {
		const qty = parseNumeric(g.quantityDecimal);
		const dimCap = caps.find((c) => c.meterSlug === meterSlug && c.dimensionKey === (props.groupBy ?? "teamId") && c.dimensionValue === g.key);
		const lim = dimCap?.hardCapDecimal ? parseNumeric(dimCap.hardCapDecimal) : orgLimit ?? maxQty;
		const pct = lim > 0 ? Math.round(qty / lim * 100) : 0;
		const proj = computeLinearProjection({
			used: qty,
			limit: lim,
			periodStart: bounds.start,
			periodEnd: bounds.end
		});
		return {
			id: g.key,
			label: g.key,
			memberCount: idx === 0 ? childItems.length : void 0,
			utilizationPercent: pct,
			projectedPercent: proj.projectedPercent,
			creditsUsed: qty,
			usd: 0,
			status: pct >= 100 ? "blocked" : pct >= 80 ? "warning" : "healthy",
			children: idx === 0 ? childItems : []
		};
	});
	return /* @__PURE__ */ jsx(OrgDimensionBreakdownView, {
		...props,
		resolvedGroups
	});
}
function OrgDimensionBreakdown(props) {
	const ctx = useOptionalTokenSvc();
	if (props.groups) return /* @__PURE__ */ jsx(OrgDimensionBreakdownView, {
		...props,
		resolvedGroups: props.groups
	});
	if (ctx) return /* @__PURE__ */ jsx(OrgDimensionBreakdownConnected, { ...props });
	return /* @__PURE__ */ jsx(OrgDimensionBreakdownView, {
		...props,
		resolvedGroups: []
	});
}
// src/components/widgets/org/OrgUsageTrendsChart.tsx
function rangeForPreset(preset) {
	const now = /* @__PURE__ */ new Date();
	if (preset === "month") {
		const { start, end } = periodBoundsUtc("month", now);
		return {
			from: start.toISOString(),
			to: end.toISOString()
		};
	}
	const days = preset === "7d" ? 7 : 30;
	return {
		from: (/* @__PURE__ */ new Date(now.getTime() - days * 864e5)).toISOString(),
		to: now.toISOString()
	};
}
function OrgUsageTrendsChartView(props) {
	const { presets = [
		"7d",
		"30d",
		"month"
	], points, preset, onPresetChange } = props;
	const { rootProps, slotProps } = useWidgetStyling("org-usage-trends-chart", props);
	const [metric, setMetric] = useState(props.metric ?? "credits");
	const maxVal = points.length > 0 ? Math.max(1, ...points.map((p) => p[metric])) : 1;
	const w = 460;
	const h = 150;
	const padT = 10;
	const plotH = 116;
	const step = points.length > 0 ? w / points.length : w;
	const barW = Math.min(42, step * .56);
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [/* @__PURE__ */ jsxs("div", {
			...slotProps("header", "flex flex-wrap items-center justify-between gap-2"),
			children: [/* @__PURE__ */ jsx("h3", {
				...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
				children: "Usage Trends"
			}), /* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ jsx("div", {
					...slotProps("tabs", "inline-flex rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-zinc-100 p-0.5"),
					role: "tablist",
					children: presets.map((p) => /* @__PURE__ */ jsx("button", {
						type: "button",
						role: "tab",
						"aria-selected": preset === p,
						onClick: () => onPresetChange(p),
						...slotProps("tab", `cursor-pointer rounded px-2 py-0.5 text-xs font-medium ${preset === p ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600"}`),
						children: p === "month" ? "This Month" : p
					}, p))
				}), /* @__PURE__ */ jsxs("select", {
					"aria-label": "Trend metric",
					value: metric,
					onChange: (e) => setMetric(e.target.value),
					...slotProps("input", "rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 text-xs"),
					children: [
						/* @__PURE__ */ jsx("option", {
							value: "credits",
							children: "Credits"
						}),
						/* @__PURE__ */ jsx("option", {
							value: "usd",
							children: "USD Cost"
						}),
						/* @__PURE__ */ jsx("option", {
							value: "events",
							children: "Events"
						})
					]
				})]
			})]
		}), /* @__PURE__ */ jsx("div", {
			...slotProps("chart", "mt-3"),
			children: points.length === 0 ? /* @__PURE__ */ jsx("p", {
				...slotProps("empty", "text-sm text-[var(--tsui-text-soft,#71717a)]"),
				children: "No trend data for this period."
			}) : /* @__PURE__ */ jsxs("svg", {
				viewBox: `0 0 ${w} ${h}`,
				width: "100%",
				height: h,
				role: "img",
				"aria-label": `Usage trend chart (${metric}, ${preset})`,
				children: [[
					.25,
					.5,
					.75,
					1
				].map((f) => {
					const y = padT + plotH * (1 - f);
					return /* @__PURE__ */ jsx("line", {
						x1: 0,
						y1: y,
						x2: w,
						y2: y,
						stroke: "#e4e4e7",
						strokeDasharray: "3 3"
					}, f);
				}), points.map((pt, idx) => {
					const val = pt[metric];
					const bh = Math.max(2, val / maxVal * plotH);
					const x = idx * step + (step - barW) / 2;
					const y = 126 - bh;
					return /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("rect", {
						x,
						y,
						width: barW,
						height: bh,
						rx: 2,
						fill: "var(--tsui-accent, #2563eb)",
						children: /* @__PURE__ */ jsxs("title", { children: [
							pt.label,
							": ",
							val.toLocaleString(),
							" ",
							metric
						] })
					}), /* @__PURE__ */ jsx("text", {
						x: x + barW / 2,
						y: 144,
						textAnchor: "middle",
						fontSize: "10",
						fill: "#71717a",
						children: pt.label
					})] }, pt.label);
				})]
			})
		})]
	});
}
function OrgUsageTrendsChartConnected(props) {
	const [preset, setPreset] = useState(props.presets?.[0] ?? "7d");
	const range = useMemo(() => rangeForPreset(preset), [preset]);
	const points = (useAdminUsageRollups({
		orgId: props.orgId,
		from: range.from,
		to: range.to
	}).data?.items ?? []).map((item) => ({
		label: item.day.slice(5),
		credits: Number(BigInt(item.totalCreditsMicro) / 1000000n),
		usd: parseNumeric(item.totalCostCents) / 100,
		events: parseNumeric(item.eventCount)
	}));
	return /* @__PURE__ */ jsx(OrgUsageTrendsChartView, {
		...props,
		points,
		preset,
		onPresetChange: setPreset
	});
}
function OrgUsageTrendsChart(props) {
	const [preset, setPreset] = useState(props.presets?.[0] ?? "7d");
	if (props.series) return /* @__PURE__ */ jsx(OrgUsageTrendsChartView, {
		...props,
		points: props.series,
		preset,
		onPresetChange: setPreset
	});
	return /* @__PURE__ */ jsx(OrgUsageTrendsChartConnected, { ...props });
}
// src/components/widgets/org/OrgChargesBreakdownCard.tsx
function OrgChargesBreakdownCardView(props) {
	const { allowExport = false, onExportCsv, data } = props;
	const { rootProps, slotProps } = useWidgetStyling("org-charges-breakdown-card", props);
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [/* @__PURE__ */ jsxs("div", {
			...slotProps("header", "flex flex-wrap items-center justify-between gap-2"),
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
				...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
				children: "Projected Period Charges"
			}), /* @__PURE__ */ jsx("p", {
				...slotProps("subtitle", "m-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]"),
				children: data.from && data.to ? `${data.from.slice(0, 10)} – ${data.to.slice(0, 10)}` : "Current period"
			})] }), allowExport && onExportCsv && /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onExportCsv,
				...slotProps("button", "cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1 text-xs font-medium"),
				children: "Download CSV"
			})]
		}), /* @__PURE__ */ jsx("div", {
			...slotProps("body", "mt-3 overflow-x-auto"),
			children: data.lines.length === 0 ? /* @__PURE__ */ jsx("p", {
				...slotProps("empty", "text-sm text-[var(--tsui-text-soft,#71717a)]"),
				children: "No charges accrued yet."
			}) : /* @__PURE__ */ jsxs("table", {
				...slotProps("table", "w-full border-collapse text-xs"),
				children: [
					/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
						className: "text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]",
						children: [
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
								children: "Line Item"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
								children: "Kind"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right",
								children: "Qty"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right",
								children: "Amount"
							})
						]
					}) }),
					/* @__PURE__ */ jsx("tbody", { children: data.lines.map((line) => /* @__PURE__ */ jsxs("tr", {
						...slotProps("row", "border-b border-zinc-100"),
						children: [
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2 font-medium",
								children: line.name
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ jsx("span", {
									...slotProps("badge", "rounded-full bg-zinc-100 px-2 py-0.5 text-[10.5px] font-medium"),
									children: line.kind
								})
							}),
							/* @__PURE__ */ jsxs("td", {
								className: "py-2 pr-2 text-right font-mono",
								children: [
									line.quantityDecimal,
									" ",
									line.unit
								]
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 text-right font-mono font-semibold",
								children: line.totalUsd
							})
						]
					}, `${line.kind}:${line.sku}`)) }),
					/* @__PURE__ */ jsx("tfoot", { children: /* @__PURE__ */ jsxs("tr", {
						className: "border-t-2 border-[var(--tsui-border,#e4e4e7)]",
						children: [/* @__PURE__ */ jsx("td", {
							colSpan: 3,
							className: "py-2 font-semibold",
							children: "Projected Period Total"
						}), /* @__PURE__ */ jsx("td", {
							className: "py-2 text-right font-mono text-sm font-bold",
							children: data.totalUsd
						})]
					}) })
				]
			})
		})]
	});
}
function OrgChargesBreakdownCardConnected(props) {
	const defaultRange = useMemo(() => {
		const { start, end } = periodBoundsUtc("month", /* @__PURE__ */ new Date());
		return {
			from: start.toISOString(),
			to: end.toISOString()
		};
	}, []);
	const query = useOrgMeterUsageSummary(props.orgId, {
		from: props.from ?? defaultRange.from,
		to: props.to ?? defaultRange.to
	});
	const { rootProps, slotProps } = useWidgetStyling("org-charges-breakdown-card", props);
	if (query.isPending) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500"),
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("loading"),
			children: "Loading…"
		})
	});
	if (query.isError || !query.data) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"),
		role: "alert",
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("error"),
			children: "Couldn't load period charges."
		})
	});
	return /* @__PURE__ */ jsx(OrgChargesBreakdownCardView, {
		...props,
		data: query.data
	});
}
function OrgChargesBreakdownCard(props) {
	if (props.summary) return /* @__PURE__ */ jsx(OrgChargesBreakdownCardView, {
		...props,
		data: props.summary
	});
	return /* @__PURE__ */ jsx(OrgChargesBreakdownCardConnected, { ...props });
}
// src/components/widgets/org/OrgSpendControlsCard.tsx
var THRESHOLD_OPTIONS = [
	50,
	75,
	90,
	100
];
function OrgSpendControlsCardView(props) {
	const { allowVelocityCaps = true, allowAlertThresholds = true, seed, onSaved, onPersist } = props;
	const { rootProps, slotProps } = useWidgetStyling("org-spend-controls-card", props);
	const [dailyWarning, setDailyWarning] = useState(seed.dailyWarningCredits ?? "");
	const [dailyCutoff, setDailyCutoff] = useState(seed.dailyCutoffCredits ?? "");
	const [weeklyWarning, setWeeklyWarning] = useState(seed.weeklyWarningCredits ?? "");
	const [weeklyCutoff, setWeeklyCutoff] = useState(seed.weeklyCutoffCredits ?? "");
	const [thresholds, setThresholds] = useState(seed.thresholdPercents ?? [75, 90]);
	const [savedMsg, setSavedMsg] = useState(null);
	function toggleThreshold(val) {
		setThresholds((prev) => prev.includes(val) ? prev.filter((n) => n !== val) : [...prev, val].sort((a, b) => a - b));
		setSavedMsg(null);
	}
	async function handleSave() {
		const payload = {
			dailyWarningCredits: dailyWarning.trim() || null,
			dailyCutoffCredits: dailyCutoff.trim() || null,
			weeklyWarningCredits: weeklyWarning.trim() || null,
			weeklyCutoffCredits: weeklyCutoff.trim() || null,
			thresholdPercents: thresholds
		};
		if (onPersist) await onPersist(payload);
		onSaved?.(payload);
		setSavedMsg("Controls saved.");
	}
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [
			/* @__PURE__ */ jsx("div", {
				...slotProps("header", "mb-3"),
				children: /* @__PURE__ */ jsx("h3", {
					...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
					children: "Spend Guardrails & Alerts"
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				...slotProps("body", "space-y-3 text-xs"),
				children: [allowVelocityCaps && /* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-1 gap-3 sm:grid-cols-2",
					children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
						className: "mb-1 block font-semibold text-[var(--tsui-text-muted,#52525b)]",
						children: "Daily Warning / Cutoff (cr)"
					}), /* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-1.5",
						children: [
							/* @__PURE__ */ jsx("input", {
								"aria-label": "Daily warning credits",
								value: dailyWarning,
								onChange: (e) => setDailyWarning(e.target.value),
								...slotProps("input", "w-24 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 font-mono text-xs")
							}),
							/* @__PURE__ */ jsx("span", { children: "/" }),
							/* @__PURE__ */ jsx("input", {
								"aria-label": "Daily cutoff credits",
								value: dailyCutoff,
								onChange: (e) => setDailyCutoff(e.target.value),
								...slotProps("input", "w-24 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 font-mono text-xs")
							})
						]
					})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
						className: "mb-1 block font-semibold text-[var(--tsui-text-muted,#52525b)]",
						children: "Weekly Warning / Cutoff (cr)"
					}), /* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-1.5",
						children: [
							/* @__PURE__ */ jsx("input", {
								"aria-label": "Weekly warning credits",
								value: weeklyWarning,
								onChange: (e) => setWeeklyWarning(e.target.value),
								...slotProps("input", "w-24 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 font-mono text-xs")
							}),
							/* @__PURE__ */ jsx("span", { children: "/" }),
							/* @__PURE__ */ jsx("input", {
								"aria-label": "Weekly cutoff credits",
								value: weeklyCutoff,
								onChange: (e) => setWeeklyCutoff(e.target.value),
								...slotProps("input", "w-24 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 font-mono text-xs")
							})
						]
					})] })]
				}), allowAlertThresholds && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
					className: "mb-1.5 block font-semibold text-[var(--tsui-text-muted,#52525b)]",
					children: "Alert Thresholds"
				}), /* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-1.5",
					children: THRESHOLD_OPTIONS.map((pct) => {
						const active = thresholds.includes(pct);
						return /* @__PURE__ */ jsxs("button", {
							type: "button",
							"aria-pressed": active,
							onClick: () => toggleThreshold(pct),
							...slotProps("button", `cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium ${active ? "border-blue-300 bg-blue-50 text-blue-800" : "border-[var(--tsui-border,#e4e4e7)] bg-transparent text-[var(--tsui-text-muted,#52525b)]"}`),
							children: [pct, "%"]
						}, pct);
					})
				})] })]
			}),
			/* @__PURE__ */ jsxs("div", {
				...slotProps("footer", "mt-3 flex items-center justify-between gap-2"),
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-xs text-emerald-700",
					role: "status",
					children: savedMsg ?? ""
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => void handleSave(),
					...slotProps("cta", "cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-3.5 py-1.5 text-xs font-semibold text-white"),
					children: "Save Controls"
				})]
			})
		]
	});
}
function OrgSpendControlsCardConnected(props) {
	const query = useOrgCreditPolicy(props.orgId);
	const update = useUpdateOrgCreditPolicy(props.orgId);
	const { rootProps, slotProps } = useWidgetStyling("org-spend-controls-card", props);
	if (query.isPending) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500"),
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("loading"),
			children: "Loading…"
		})
	});
	if (query.isError || !query.data) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"),
		role: "alert",
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("error"),
			children: "Couldn't load spend policy."
		})
	});
	return /* @__PURE__ */ jsx(OrgSpendControlsCardView, {
		...props,
		seed: query.data,
		onPersist: async (payload) => {
			await update.mutateAsync(payload);
		}
	});
}
function OrgSpendControlsCard(props) {
	if (props.policy) return /* @__PURE__ */ jsx(OrgSpendControlsCardView, {
		...props,
		seed: props.policy
	});
	return /* @__PURE__ */ jsx(OrgSpendControlsCardConnected, { ...props });
}
// src/components/widgets/org/OrgUsageExplorer.tsx
function OrgUsageExplorerView(props) {
	const { allowExport = false, items, onExport, onLoadMore, hasMore } = props;
	const { rootProps, slotProps } = useWidgetStyling("org-usage-explorer", props);
	const [filterModel, setFilterModel] = useState("all");
	const [search, setSearch] = useState("");
	const models = useMemo(() => Array.from(new Set(items.map((i) => i.model))), [items]);
	const visible = useMemo(() => {
		const q = search.trim().toLowerCase();
		return items.filter((item) => {
			if (filterModel !== "all" && item.model !== filterModel) return false;
			if (q && !`${item.name} ${item.model} ${item.llm}`.toLowerCase().includes(q)) return false;
			return true;
		});
	}, [
		items,
		filterModel,
		search
	]);
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [
			/* @__PURE__ */ jsxs("div", {
				...slotProps("header", "flex flex-wrap items-center justify-between gap-2"),
				children: [/* @__PURE__ */ jsx("h3", {
					...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
					children: "Usage Explorer"
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ jsx("input", {
						type: "search",
						value: search,
						placeholder: "Search event or model…",
						"aria-label": "Search usage events",
						onChange: (e) => setSearch(e.target.value),
						...slotProps("input", "w-44 rounded-md border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2.5 py-1 text-xs")
					}), allowExport && onExport && /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: onExport,
						...slotProps("button", "cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1 text-xs font-medium"),
						children: "Export CSV"
					})]
				})]
			}),
			models.length > 0 && /* @__PURE__ */ jsxs("div", {
				...slotProps("tabs", "mt-2.5 flex flex-wrap gap-1.5"),
				role: "tablist",
				children: [/* @__PURE__ */ jsx("button", {
					type: "button",
					role: "tab",
					"aria-selected": filterModel === "all",
					onClick: () => setFilterModel("all"),
					...slotProps("tab", `cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium ${filterModel === "all" ? "border-blue-300 bg-blue-50 text-blue-800" : "border-[var(--tsui-border,#e4e4e7)] bg-transparent text-[var(--tsui-text-muted,#52525b)]"}`),
					children: "All"
				}), models.map((m) => /* @__PURE__ */ jsx("button", {
					type: "button",
					role: "tab",
					"aria-selected": filterModel === m,
					onClick: () => setFilterModel(m),
					...slotProps("tab", `cursor-pointer rounded-full border px-2.5 py-0.5 font-mono text-xs ${filterModel === m ? "border-blue-300 bg-blue-50 text-blue-800" : "border-[var(--tsui-border,#e4e4e7)] bg-transparent text-[var(--tsui-text-muted,#52525b)]"}`),
					children: m
				}, m))]
			}),
			/* @__PURE__ */ jsx("div", {
				...slotProps("body", "mt-3 overflow-x-auto"),
				children: visible.length === 0 ? /* @__PURE__ */ jsx("p", {
					...slotProps("empty", "text-sm text-[var(--tsui-text-soft,#71717a)]"),
					children: "No usage events match this filter."
				}) : /* @__PURE__ */ jsxs("table", {
					...slotProps("table", "w-full border-collapse text-xs"),
					children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
						className: "text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]",
						children: [
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
								children: "Event"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
								children: "Model"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right",
								children: "Tokens"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right",
								children: "Cost"
							})
						]
					}) }), /* @__PURE__ */ jsx("tbody", { children: visible.map((r) => {
						const toks = BigInt(r.inputTokens) + BigInt(r.outputTokens);
						return /* @__PURE__ */ jsxs("tr", {
							...slotProps("row", "border-b border-zinc-100 last:border-b-0"),
							children: [
								/* @__PURE__ */ jsx("td", {
									className: "py-2 pr-2 font-medium",
									children: r.name
								}),
								/* @__PURE__ */ jsxs("td", {
									className: "py-2 pr-2 font-mono text-[var(--tsui-text-muted,#52525b)]",
									children: [
										r.llm,
										" / ",
										r.model
									]
								}),
								/* @__PURE__ */ jsx("td", {
									className: "py-2 pr-2 text-right font-mono",
									children: toks.toLocaleString()
								}),
								/* @__PURE__ */ jsx("td", {
									className: "py-2 text-right font-mono font-semibold",
									children: formatCost({
										cents: r.costCents,
										currency: r.currency
									})
								})
							]
						}, r.id);
					}) })]
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				...slotProps("footer", "mt-3 flex items-center justify-between text-xs text-[var(--tsui-text-soft,#71717a)]"),
				children: [/* @__PURE__ */ jsxs("span", { children: [
					"Showing ",
					visible.length,
					" events"
				] }), hasMore && onLoadMore && /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: onLoadMore,
					...slotProps("button", "cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-transparent px-2.5 py-1 text-xs font-medium"),
					children: "Load more"
				})]
			})
		]
	});
}
function OrgUsageExplorerConnected(props) {
	const defaultBounds = useMemo(() => periodBoundsUtc("month", /* @__PURE__ */ new Date()), []);
	const from = props.from ?? defaultBounds.start.toISOString();
	const to = props.to ?? defaultBounds.end.toISOString();
	const usage = useOrgUsage({
		orgId: props.orgId,
		from,
		to,
		pageSize: props.pageSize ?? 50
	});
	const download = useDownloadUsageCsv(props.orgId);
	const items = usage.data?.pages.flatMap((p) => p.items) ?? [];
	return /* @__PURE__ */ jsx(OrgUsageExplorerView, {
		...props,
		items,
		hasMore: usage.hasNextPage,
		onLoadMore: () => void usage.fetchNextPage(),
		onExport: () => void download.mutateAsync({
			from,
			to
		})
	});
}
function OrgUsageExplorer(props) {
	if (props.rows) return /* @__PURE__ */ jsx(OrgUsageExplorerView, {
		...props,
		items: props.rows
	});
	return /* @__PURE__ */ jsx(OrgUsageExplorerConnected, { ...props });
}
// src/components/widgets/org/BillingHistoryCard.tsx
function BillingHistoryCardView(props) {
	const { allowCsvExport = true, onOpenInvoice, rows, onCsv } = props;
	const { rootProps, slotProps } = useWidgetStyling("billing-history-card", props);
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [/* @__PURE__ */ jsx("div", {
			...slotProps("header", "mb-3"),
			children: /* @__PURE__ */ jsx("h3", {
				...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
				children: "Past Billing Periods"
			})
		}), /* @__PURE__ */ jsx("div", {
			...slotProps("body", "overflow-x-auto"),
			children: rows.length === 0 ? /* @__PURE__ */ jsx("p", {
				...slotProps("empty", "text-sm text-[var(--tsui-text-soft,#71717a)]"),
				children: "No past billing periods yet."
			}) : /* @__PURE__ */ jsxs("table", {
				...slotProps("table", "w-full border-collapse text-xs"),
				children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
					className: "text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]",
					children: [
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Period"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right",
							children: "Base + Meters"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right",
							children: "Overages"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right",
							children: "Total"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Status"
						}),
						/* @__PURE__ */ jsx("th", { className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right" })
					]
				}) }), /* @__PURE__ */ jsx("tbody", { children: rows.map((row) => /* @__PURE__ */ jsxs("tr", {
					...slotProps("row", "border-b border-zinc-100 last:border-b-0"),
					children: [
						/* @__PURE__ */ jsx("td", {
							className: "py-2 pr-2 font-semibold",
							children: row.periodLabel
						}),
						/* @__PURE__ */ jsx("td", {
							className: "py-2 pr-2 text-right font-mono",
							children: row.baseAndMetersUsd
						}),
						/* @__PURE__ */ jsx("td", {
							className: "py-2 pr-2 text-right font-mono",
							children: row.overagesUsd
						}),
						/* @__PURE__ */ jsx("td", {
							className: "py-2 pr-2 text-right font-mono font-bold",
							children: row.totalUsd
						}),
						/* @__PURE__ */ jsx("td", {
							className: "py-2 pr-2",
							children: /* @__PURE__ */ jsx("span", {
								...slotProps("badge", "rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-800"),
								children: row.status
							})
						}),
						/* @__PURE__ */ jsxs("td", {
							className: "py-2 text-right whitespace-nowrap",
							children: [allowCsvExport && onCsv && /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => onCsv(row),
								...slotProps("cta", "mr-2 cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-[var(--tsui-accent,#2563eb)] hover:underline"),
								children: "CSV"
							}), onOpenInvoice && /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => onOpenInvoice(row.id),
								...slotProps("cta", "cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-[var(--tsui-accent,#2563eb)] hover:underline"),
								children: "PDF"
							})]
						})
					]
				}, row.id)) })]
			})
		})]
	});
}
function BillingHistoryCardConnected(props) {
	const runs = useBillingExportRuns({ orgId: props.orgId });
	const download = useDownloadExportCsv(props.orgId);
	const rows = (runs.data?.pages.flatMap((p) => p.items) ?? []).slice(0, props.periods ?? 6).map((r) => {
		const formatted = formatMoney({
			cents: BigInt(r.totalCostCents),
			currency: r.currency
		});
		return {
			id: r.id,
			periodLabel: `${r.periodStart.slice(0, 7)}`,
			baseAndMetersUsd: formatted,
			overagesUsd: "$0.00",
			totalUsd: formatted,
			status: r.status,
			exportId: r.id
		};
	});
	return /* @__PURE__ */ jsx(BillingHistoryCardView, {
		...props,
		rows,
		onCsv: (row) => {
			if (props.onDownloadCsv) props.onDownloadCsv(row.id);
			else if (row.exportId) download.mutateAsync({
				exportId: row.exportId,
				fallbackFilename: `billing-${row.periodLabel}.csv`
			});
		}
	});
}
function BillingHistoryCard(props) {
	if (props.items) return /* @__PURE__ */ jsx(BillingHistoryCardView, {
		...props,
		rows: props.items,
		onCsv: props.onDownloadCsv ? (row) => props.onDownloadCsv?.(row.id) : void 0
	});
	return /* @__PURE__ */ jsx(BillingHistoryCardConnected, { ...props });
}
// src/components/widgets/org/AlertActivityFeed.tsx
function AlertActivityFeedView(props) {
	const { onAdjustCap, rows, onReplay } = props;
	const { rootProps, slotProps } = useWidgetStyling("alert-activity-feed", props);
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [/* @__PURE__ */ jsx("div", {
			...slotProps("header", "mb-2"),
			children: /* @__PURE__ */ jsx("h3", {
				...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
				children: "Alert Activity Feed"
			})
		}), /* @__PURE__ */ jsx("div", {
			...slotProps("body", "divide-y divide-zinc-100"),
			children: rows.length === 0 ? /* @__PURE__ */ jsx("p", {
				...slotProps("empty", "py-2 text-sm text-[var(--tsui-text-soft,#71717a)]"),
				children: "No recent alerts."
			}) : rows.map((ev) => {
				const tone = ev.severity === "critical" ? "bg-red-100 text-red-800" : ev.severity === "warning" ? "bg-amber-100 text-amber-900" : "bg-zinc-100 text-zinc-700";
				return /* @__PURE__ */ jsxs("div", {
					...slotProps("row", "flex items-start justify-between gap-3 py-2.5 text-xs"),
					children: [/* @__PURE__ */ jsxs("div", {
						className: "space-y-1",
						children: [
							/* @__PURE__ */ jsx("span", {
								...slotProps("badge", `rounded-full px-2 py-0.5 font-mono text-[10.5px] font-semibold ${tone}`),
								children: ev.eventType
							}),
							/* @__PURE__ */ jsx("div", {
								className: "text-[var(--tsui-text,#18181b)]",
								children: ev.message
							}),
							/* @__PURE__ */ jsx("div", {
								className: "text-[11px] text-[var(--tsui-text-soft,#71717a)]",
								children: ev.timestampLabel
							})
						]
					}), /* @__PURE__ */ jsxs("div", {
						className: "flex shrink-0 items-center gap-1.5",
						children: [onAdjustCap && /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => onAdjustCap(ev),
							...slotProps("button", "cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-transparent px-2 py-1 text-[11px] font-medium"),
							children: "Adjust Cap"
						}), onReplay && ev.deliveryId && /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => onReplay(ev.deliveryId),
							...slotProps("cta", "cursor-pointer border-0 bg-transparent p-0 text-[11px] font-semibold text-[var(--tsui-accent,#2563eb)] hover:underline"),
							children: "Replay"
						})]
					})]
				}, ev.id);
			})
		})]
	});
}
function AlertActivityFeedConnected(props) {
	const deliveries = useOrgWebhookDeliveriesInfinite(props.orgId, { limit: props.limit ?? 10 });
	const replay = useReplayOrgWebhookDelivery(props.orgId);
	const rows = (deliveries.data?.pages.flatMap((p) => p.items) ?? []).slice(0, props.limit ?? 10).map((d) => ({
		id: d.id,
		eventType: String(d.eventType),
		message: d.errorMessage ?? `Delivered to ${d.url} (${d.httpStatus ?? d.status})`,
		timestampLabel: new Date(d.createdAt).toLocaleString(),
		severity: String(d.eventType).includes("hard_cap") ? "critical" : String(d.eventType).includes("soft_cap") || String(d.eventType).includes("cutoff") ? "warning" : "info",
		deliveryId: d.id
	}));
	return /* @__PURE__ */ jsx(AlertActivityFeedView, {
		...props,
		rows,
		onReplay: (id) => {
			if (props.onReplayDelivery) props.onReplayDelivery(id);
			else replay.mutateAsync(id);
		}
	});
}
function AlertActivityFeed(props) {
	if (props.items) return /* @__PURE__ */ jsx(AlertActivityFeedView, {
		...props,
		rows: props.items,
		onReplay: props.onReplayDelivery
	});
	return /* @__PURE__ */ jsx(AlertActivityFeedConnected, { ...props });
}
// src/components/widgets/org/OrgWebhookAlertsCard.tsx
var ALERT_EVENTS = [
	WebhookEventTypeENUM.CREDIT_THRESHOLD_REACHED,
	WebhookEventTypeENUM.CREDIT_SOFT_CAP_REACHED,
	WebhookEventTypeENUM.CREDIT_HARD_CAP_REACHED,
	WebhookEventTypeENUM.METER_SOFT_CAP_REACHED,
	WebhookEventTypeENUM.METER_HARD_CAP_REACHED
];
function OrgWebhookAlertsCardView(props) {
	const { allowTestPing = true, allowReplay = true, hookData, deliveryRows, onRotateSecret, onSaveUrl, onPing, onReplay } = props;
	const { rootProps, slotProps } = useWidgetStyling("org-webhook-alerts-card", props);
	const [url, setUrl] = useState(hookData.alertWebhookUrl ?? "");
	const [selectedEvents, setSelectedEvents] = useState(hookData.alertEventFilter ?? []);
	const [pingResult, setPingResult] = useState(null);
	function toggleEvent(ev) {
		setSelectedEvents((prev) => prev.includes(ev) ? prev.filter((e) => e !== ev) : [...prev, ev]);
	}
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [/* @__PURE__ */ jsxs("div", {
			...slotProps("header", "mb-3 flex flex-wrap items-center justify-between gap-2"),
			children: [/* @__PURE__ */ jsx("h3", {
				...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
				children: "Alert Webhooks"
			}), hookData.alertWebhookConfigured && /* @__PURE__ */ jsx("span", {
				...slotProps("badge", "rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-800"),
				children: "Configured"
			})]
		}), /* @__PURE__ */ jsxs("div", {
			...slotProps("body", "space-y-3 text-xs"),
			children: [
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
					className: "mb-1 block font-semibold text-[var(--tsui-text-muted,#52525b)]",
					children: "Endpoint URL"
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ jsx("input", {
							type: "url",
							value: url,
							onChange: (e) => setUrl(e.target.value),
							placeholder: "https://api.example.com/hooks/usage-alerts",
							...slotProps("input", "min-w-44 flex-1 rounded-md border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2.5 py-1.5 font-mono text-xs")
						}),
						onSaveUrl && /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => void onSaveUrl(url, selectedEvents),
							...slotProps("cta", "cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-3 py-1.5 text-xs font-semibold text-white"),
							children: "Save"
						}),
						allowTestPing && /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => {
								(onPing ? onPing() : Promise.resolve()).then(() => setPingResult("webhook.test sent (200 OK)"));
							},
							...slotProps("button", "cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1.5 text-xs font-medium"),
							children: "Send Test Ping"
						})
					]
				})] }),
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ jsxs("span", { children: ["Signing secret: ", /* @__PURE__ */ jsx("code", {
						className: "font-mono",
						children: "whsec_••••••••"
					})] }), onRotateSecret && /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: onRotateSecret,
						...slotProps("cta", "cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-[var(--tsui-accent,#2563eb)] hover:underline"),
						children: "Rotate"
					})]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-1.5",
					children: ALERT_EVENTS.map((ev) => {
						const active = selectedEvents.includes(ev);
						return /* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-pressed": active,
							onClick: () => toggleEvent(ev),
							...slotProps("button", `cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[10.5px] ${active ? "border-blue-300 bg-blue-50 text-blue-800" : "border-[var(--tsui-border,#e4e4e7)] bg-transparent text-[var(--tsui-text-muted,#52525b)]"}`),
							children: ev
						}, ev);
					})
				}),
				pingResult && /* @__PURE__ */ jsx("div", {
					...slotProps("banner", "rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-emerald-800"),
					role: "status",
					children: pingResult
				}),
				/* @__PURE__ */ jsx("div", {
					className: "overflow-x-auto",
					children: deliveryRows.length === 0 ? /* @__PURE__ */ jsx("p", {
						...slotProps("empty", "text-xs text-[var(--tsui-text-soft,#71717a)]"),
						children: "No recent deliveries."
					}) : /* @__PURE__ */ jsxs("table", {
						...slotProps("table", "w-full border-collapse text-xs"),
						children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
							className: "text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]",
							children: [
								/* @__PURE__ */ jsx("th", {
									className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1 pr-2",
									children: "Event"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1 pr-2",
									children: "Status"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1 pr-2 text-right",
									children: "Latency"
								}),
								allowReplay && /* @__PURE__ */ jsx("th", { className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1 text-right" })
							]
						}) }), /* @__PURE__ */ jsx("tbody", { children: deliveryRows.slice(0, 5).map((d) => /* @__PURE__ */ jsxs("tr", {
							...slotProps("row", "border-b border-zinc-100 last:border-b-0"),
							children: [
								/* @__PURE__ */ jsx("td", {
									className: "py-1.5 pr-2 font-mono",
									children: String(d.eventType)
								}),
								/* @__PURE__ */ jsx("td", {
									className: "py-1.5 pr-2",
									children: /* @__PURE__ */ jsx("span", {
										...slotProps("badge", `rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${d.httpStatus && d.httpStatus >= 200 && d.httpStatus < 300 ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`),
										children: d.httpStatus ?? d.status
									})
								}),
								/* @__PURE__ */ jsx("td", {
									className: "py-1.5 pr-2 text-right font-mono",
									children: d.latencyMs !== null ? `${d.latencyMs}ms` : "—"
								}),
								allowReplay && /* @__PURE__ */ jsx("td", {
									className: "py-1.5 text-right",
									children: onReplay && /* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: () => onReplay(d.id),
										...slotProps("cta", "cursor-pointer border-0 bg-transparent p-0 text-[11px] font-semibold text-[var(--tsui-accent,#2563eb)] hover:underline"),
										children: "Replay"
									})
								})
							]
						}, d.id)) })]
					})
				})
			]
		})]
	});
}
function OrgWebhookAlertsCardConnected(props) {
	const hook = useOrgWebhooks(props.orgId);
	const update = useUpdateOrgWebhooks(props.orgId);
	const testPing = useTestOrgWebhook(props.orgId);
	const deliveries = useOrgWebhookDeliveriesInfinite(props.orgId, { limit: 10 });
	const replay = useReplayOrgWebhookDelivery(props.orgId);
	const { rootProps, slotProps } = useWidgetStyling("org-webhook-alerts-card", props);
	if (hook.isPending) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500"),
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("loading"),
			children: "Loading…"
		})
	});
	if (hook.isError || !hook.data) return /* @__PURE__ */ jsx("div", {
		...rootProps("rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"),
		role: "alert",
		children: /* @__PURE__ */ jsx("span", {
			...slotProps("error"),
			children: "Couldn't load webhook settings."
		})
	});
	const rows = deliveries.data?.pages.flatMap((p) => p.items) ?? [];
	return /* @__PURE__ */ jsx(OrgWebhookAlertsCardView, {
		...props,
		hookData: hook.data,
		deliveryRows: rows,
		onSaveUrl: async (url, alertEventFilter) => {
			await update.mutateAsync({
				alertWebhookUrl: url || null,
				alertEventFilter
			});
		},
		onPing: async () => {
			await testPing.mutateAsync(void 0);
		},
		onReplay: (id) => void replay.mutateAsync(id)
	});
}
function OrgWebhookAlertsCard(props) {
	if (props.webhooks) return /* @__PURE__ */ jsx(OrgWebhookAlertsCardView, {
		...props,
		hookData: props.webhooks,
		deliveryRows: props.deliveries ?? [],
		onPing: props.onSendTestPing ? async () => {
			await props.onSendTestPing?.();
		} : void 0,
		onReplay: props.onReplayDelivery
	});
	return /* @__PURE__ */ jsx(OrgWebhookAlertsCardConnected, { ...props });
}
// src/components/widgets/org/ModelMixBreakdownCard.tsx
var PALETTE = [
	"#2563eb",
	"#059669",
	"#7c3aed",
	"#f59e0b",
	"#0d9488"
];
function ModelMixBreakdownCardView(props) {
	const { showOptimizationHint = true, optimizationHintText, rows } = props;
	const { displayMode, rootProps, slotProps } = useWidgetStyling("model-mix-breakdown-card", props, { displayMode: props.displayMode });
	const totalCredits = rows.reduce((acc, r) => acc + r.credits, 0);
	const totalUsd = rows.reduce((acc, r) => acc + r.usd, 0);
	const baseTotal = totalCredits > 0 ? totalCredits : totalUsd;
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [/* @__PURE__ */ jsxs("div", {
			...slotProps("header", "flex flex-wrap items-center justify-between gap-2"),
			children: [/* @__PURE__ */ jsx("h3", {
				...slotProps("title", "m-0 text-base font-semibold text-[var(--tsui-text,#18181b)]"),
				children: "LLM Model Mix"
			}), /* @__PURE__ */ jsx("span", {
				className: "font-mono text-xs text-[var(--tsui-text-muted,#52525b)]",
				children: formatDisplayValue({
					credits: totalCredits,
					usd: totalUsd,
					displayMode,
					unitSuffix: "cr"
				})
			})]
		}), /* @__PURE__ */ jsx("div", {
			...slotProps("body", "mt-3 space-y-3"),
			children: rows.length === 0 ? /* @__PURE__ */ jsx("p", {
				...slotProps("empty", "text-sm text-[var(--tsui-text-soft,#71717a)]"),
				children: "No model usage recorded."
			}) : /* @__PURE__ */ jsxs(Fragment$1, { children: [
				/* @__PURE__ */ jsx("div", {
					...slotProps("trackInner", "flex h-3.5 w-full gap-0.5 overflow-hidden rounded-full bg-zinc-200"),
					role: "img",
					"aria-label": "Proportional model mix bar",
					children: rows.map((r, i) => {
						const metricVal = totalCredits > 0 ? r.credits : r.usd;
						const share = baseTotal > 0 ? metricVal / baseTotal * 100 : 0;
						return /* @__PURE__ */ jsx("div", {
							style: {
								width: `${share.toFixed(2)}%`,
								backgroundColor: r.color ?? PALETTE[i % PALETTE.length]
							},
							title: `${r.model} (${Math.round(share)}%)`
						}, r.model);
					})
				}),
				/* @__PURE__ */ jsx("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ jsxs("table", {
						...slotProps("table", "w-full border-collapse text-xs"),
						children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
							className: "text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]",
							children: [
								/* @__PURE__ */ jsx("th", {
									className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
									children: "Model"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right",
									children: "Calls"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right",
									children: "Avg / call"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right",
									children: "Total"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right",
									children: "Share"
								})
							]
						}) }), /* @__PURE__ */ jsx("tbody", { children: rows.map((r, i) => {
							const metricVal = totalCredits > 0 ? r.credits : r.usd;
							const share = baseTotal > 0 ? Math.round(metricVal / baseTotal * 100) : 0;
							const avgCr = r.calls > 0 ? r.credits / r.calls : 0;
							return /* @__PURE__ */ jsxs("tr", {
								...slotProps("row", "border-b border-zinc-100 last:border-b-0"),
								children: [
									/* @__PURE__ */ jsxs("td", {
										className: "py-1.5 pr-2",
										children: [/* @__PURE__ */ jsx("span", {
											className: "mr-1.5 inline-block h-2 w-2 rounded-xs",
											style: { backgroundColor: r.color ?? PALETTE[i % PALETTE.length] }
										}), /* @__PURE__ */ jsx("span", {
											className: "font-mono font-medium",
											children: r.model
										})]
									}),
									/* @__PURE__ */ jsx("td", {
										className: "py-1.5 pr-2 text-right font-mono",
										children: formatCompactNumber(r.calls)
									}),
									/* @__PURE__ */ jsxs("td", {
										className: "py-1.5 pr-2 text-right font-mono",
										children: [avgCr.toFixed(1), " cr"]
									}),
									/* @__PURE__ */ jsx("td", {
										className: "py-1.5 pr-2 text-right font-mono font-semibold",
										children: formatDisplayValue({
											credits: r.credits,
											usd: r.usd,
											displayMode,
											unitSuffix: "cr"
										})
									}),
									/* @__PURE__ */ jsxs("td", {
										className: "py-1.5 text-right font-mono",
										children: [share, "%"]
									})
								]
							}, r.model);
						}) })]
					})
				}),
				showOptimizationHint && optimizationHintText && /* @__PURE__ */ jsxs("div", {
					...slotProps("banner", "rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900"),
					children: [
						/* @__PURE__ */ jsx("strong", { children: "Optimization hint:" }),
						" ",
						optimizationHintText
					]
				})
			] })
		})]
	});
}
function ModelMixBreakdownCardConnected(props) {
	const defaultRange = useMemo(() => {
		const { start, end } = periodBoundsUtc("month", /* @__PURE__ */ new Date());
		return {
			from: start.toISOString(),
			to: end.toISOString()
		};
	}, []);
	const rows = (useAdminUsageBreakdown({
		orgId: props.orgId,
		from: props.from ?? defaultRange.from,
		to: props.to ?? defaultRange.to,
		by: "MODEL"
	}).data?.items ?? []).map((item) => ({
		model: item.key,
		calls: parseNumeric(item.eventCount),
		credits: Number(BigInt(item.totalCreditsMicro) / 1000000n),
		usd: parseNumeric(item.totalCostCents) / 100
	}));
	return /* @__PURE__ */ jsx(ModelMixBreakdownCardView, {
		...props,
		rows
	});
}
function ModelMixBreakdownCard(props) {
	if (props.items) return /* @__PURE__ */ jsx(ModelMixBreakdownCardView, {
		...props,
		rows: props.items
	});
	return /* @__PURE__ */ jsx(ModelMixBreakdownCardConnected, { ...props });
}
// src/components/widgets/platform/CrossOrgConsumptionMatrix.tsx
function CrossOrgConsumptionMatrixView(props) {
	const { sortBy = "totalUsd", showProjection = false, capMode = "overage", showMargin = true, showCapAlerts = true, onSelectOrg, dataRows } = props;
	const { rootProps, slotProps } = useWidgetStyling("cross-org-consumption-matrix", props);
	const sorted = useMemo(() => {
		const copy = [...dataRows];
		copy.sort((a, b) => {
			if (sortBy === "orgName") return a.orgName.localeCompare(b.orgName);
			if (sortBy === "utilization") return (b.utilizationPercent ?? 0) - (a.utilizationPercent ?? 0);
			return b.totalUsd - a.totalUsd;
		});
		return copy;
	}, [dataRows, sortBy]);
	const totalUsd = sorted.reduce((acc, r) => acc + r.totalUsd, 0);
	const alertsCount = sorted.filter((r) => r.status === "warning" || r.status === "blocked").length;
	return /* @__PURE__ */ jsxs("div", {
		...rootProps("rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm"),
		children: [/* @__PURE__ */ jsxs("div", {
			...slotProps("kpiGrid", "mb-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3"),
			children: [
				/* @__PURE__ */ jsxs("div", {
					...slotProps("kpiTile", "rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2.5"),
					children: [/* @__PURE__ */ jsx("div", {
						className: "text-[11px] text-[var(--tsui-text-soft,#71717a)]",
						children: "Total Billed USD"
					}), /* @__PURE__ */ jsx("div", {
						className: "font-mono text-base font-bold",
						children: formatUsd(totalUsd)
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					...slotProps("kpiTile", "rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2.5"),
					children: [/* @__PURE__ */ jsx("div", {
						className: "text-[11px] text-[var(--tsui-text-soft,#71717a)]",
						children: "Active Orgs"
					}), /* @__PURE__ */ jsx("div", {
						className: "font-mono text-base font-bold",
						children: sorted.length
					})]
				}),
				showCapAlerts && /* @__PURE__ */ jsxs("div", {
					...slotProps("kpiTile", "rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2.5"),
					children: [/* @__PURE__ */ jsx("div", {
						className: "text-[11px] text-[var(--tsui-text-soft,#71717a)]",
						children: "Cap Alerts"
					}), /* @__PURE__ */ jsxs("div", {
						className: `font-mono text-base font-bold ${alertsCount > 0 ? "text-amber-700" : ""}`,
						children: [alertsCount, " orgs"]
					})]
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			...slotProps("body", "overflow-x-auto"),
			children: sorted.length === 0 ? /* @__PURE__ */ jsx("p", {
				...slotProps("empty", "text-sm text-[var(--tsui-text-soft,#71717a)]"),
				children: "No organizations to display."
			}) : /* @__PURE__ */ jsxs("table", {
				...slotProps("table", "w-full border-collapse text-xs"),
				children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
					className: "text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]",
					children: [
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Organization"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Plan"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "w-44 border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Utilization"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right",
							children: "Billed USD"
						}),
						showMargin && /* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2 text-right",
							children: "Margin"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2",
							children: "Status"
						}),
						onSelectOrg && /* @__PURE__ */ jsx("th", { className: "border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right" })
					]
				}) }), /* @__PURE__ */ jsx("tbody", { children: sorted.map((row) => {
					const status = row.status ?? "healthy";
					const tone = status === "blocked" ? "bg-red-100 text-red-800" : status === "warning" ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-800";
					return /* @__PURE__ */ jsxs("tr", {
						...slotProps("row", "border-b border-zinc-100 last:border-b-0"),
						children: [
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2 font-semibold",
								children: row.orgName
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ jsx("span", {
									...slotProps("badge", "rounded-full bg-zinc-100 px-2 py-0.5 text-[10.5px] font-medium"),
									children: row.planName ?? "—"
								})
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ jsx(UtilizationBar, {
									actualPercent: row.utilizationPercent ?? 0,
									projectedPercent: row.projectedPercent,
									showProjection,
									capMode,
									size: "sm",
									compact: true,
									label: `${row.orgName} utilization`,
									unstyled: props.unstyled
								})
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2 text-right font-mono font-semibold",
								children: formatUsd(row.totalUsd)
							}),
							showMargin && /* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2 text-right font-mono",
								children: row.marginPercent !== void 0 ? `${row.marginPercent.toFixed(1)}%` : "—"
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ jsx("span", {
									...slotProps("badge", `rounded-full px-2 py-0.5 text-[10.5px] font-semibold capitalize ${tone}`),
									children: status
								})
							}),
							onSelectOrg && /* @__PURE__ */ jsx("td", {
								className: "py-2 text-right",
								children: /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => onSelectOrg(row.orgId),
									...slotProps("cta", "cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-[var(--tsui-accent,#2563eb)] hover:underline"),
									children: "Inspect →"
								})
							})
						]
					}, row.orgId);
				}) })]
			})
		})]
	});
}
function CrossOrgConsumptionMatrixConnected(props) {
	const defaultRange = useMemo(() => {
		const { start, end } = periodBoundsUtc("month", /* @__PURE__ */ new Date());
		return {
			from: start.toISOString(),
			to: end.toISOString()
		};
	}, []);
	const query = useCrossOrgRatingSummary({
		from: props.from ?? defaultRange.from,
		to: props.to ?? defaultRange.to,
		onlyActive: props.onlyActive ?? true
	});
	const costQuery = useCrossOrgCostSummary();
	const costByOrg = new Map((costQuery.data?.items ?? []).map((c) => [c.orgId, c]));
	const rows = (query.data?.orgs ?? []).map((item) => {
		const totalUsd = parseNumeric(item.totalCents) / 100;
		const costRow = costByOrg.get(item.orgId);
		const cost7dUsd = costRow ? parseNumeric(costRow.cost7dCents) / 100 : null;
		const marginPercent = cost7dUsd !== null && totalUsd > 0 ? Math.max(-100, Math.min(100, (totalUsd - cost7dUsd) / totalUsd * 100)) : void 0;
		return {
			orgId: item.orgId,
			orgName: item.orgName,
			totalUsd,
			marginPercent,
			status: item.isActive ? "healthy" : "warning"
		};
	});
	return /* @__PURE__ */ jsx(CrossOrgConsumptionMatrixView, {
		...props,
		dataRows: rows
	});
}
function CrossOrgConsumptionMatrix(props) {
	const ctx = useOptionalTokenSvc();
	if (props.rows) return /* @__PURE__ */ jsx(CrossOrgConsumptionMatrixView, {
		...props,
		dataRows: props.rows
	});
	if (ctx) return /* @__PURE__ */ jsx(CrossOrgConsumptionMatrixConnected, { ...props });
	return /* @__PURE__ */ jsx(CrossOrgConsumptionMatrixView, {
		...props,
		dataRows: []
	});
}
// node_modules/@ai-sdk/provider/dist/index.js
/**
* Symbol used for identifying AI SDK Error instances.
* Enables checking if an error is an instance of AISDKError across package versions.
*/
var marker$18 = "vercel.ai.error";
var symbol$18 = Symbol.for(marker$18);
/**
* Custom error class for AI SDK related errors.
* @extends Error
*/
var AISDKError = class AISDKError extends Error {
	/**
	* Creates an AI SDK Error.
	*
	* @param {Object} params - The parameters for creating the error.
	* @param {string} params.name - The name of the error.
	* @param {string} params.message - The error message.
	* @param {unknown} [params.cause] - The underlying cause of the error.
	*/
	constructor({ name, message, cause }) {
		super(message);
		this[symbol$18] = true;
		this.name = name;
		this.cause = cause;
	}
	/**
	* Checks if the given error is an AI SDK Error.
	* @param {unknown} error - The error to check.
	* @returns {boolean} True if the error is an AI SDK Error, false otherwise.
	*/
	static isInstance(error) {
		return AISDKError.hasMarker(error, marker$18);
	}
	static hasMarker(error, marker) {
		const markerSymbol = Symbol.for(marker);
		return error != null && typeof error === "object" && markerSymbol in error && typeof error[markerSymbol] === "boolean" && error[markerSymbol] === true;
	}
};
var name$16 = "AI_APICallError";
var marker$16 = `vercel.ai.error.${name$16}`;
var symbol$16 = Symbol.for(marker$16);
var APICallError = class extends AISDKError {
	constructor({ message, url, requestBodyValues, statusCode, responseHeaders, responseBody, cause, isRetryable = statusCode != null && (statusCode === 408 || statusCode === 409 || statusCode === 429 || statusCode >= 500), data }) {
		super({
			name: name$16,
			message,
			cause
		});
		this[symbol$16] = true;
		this.url = url;
		this.requestBodyValues = requestBodyValues;
		this.statusCode = statusCode;
		this.responseHeaders = responseHeaders;
		this.responseBody = responseBody;
		this.isRetryable = isRetryable;
		this.data = data;
	}
	static isInstance(error) {
		return AISDKError.hasMarker(error, marker$16);
	}
};
var name$15 = "AI_EmptyResponseBodyError";
var marker$15 = `vercel.ai.error.${name$15}`;
var symbol$15 = Symbol.for(marker$15);
var EmptyResponseBodyError = class extends AISDKError {
	constructor({ message = "Empty response body" } = {}) {
		super({
			name: name$15,
			message
		});
		this[symbol$15] = true;
	}
	static isInstance(error) {
		return AISDKError.hasMarker(error, marker$15);
	}
};
function getErrorMessage(error) {
	if (error == null) return "unknown error";
	if (typeof error === "string") return error;
	if (error instanceof Error) return error.toString();
	return JSON.stringify(error);
}
var name$11 = "AI_InvalidArgumentError";
var marker$11 = `vercel.ai.error.${name$11}`;
var symbol$11 = Symbol.for(marker$11);
/**
* A function argument is invalid.
*/
var InvalidArgumentError$1 = class extends AISDKError {
	constructor({ message, cause, argument }) {
		super({
			name: name$11,
			message,
			cause
		});
		this[symbol$11] = true;
		this.argument = argument;
	}
	static isInstance(error) {
		return AISDKError.hasMarker(error, marker$11);
	}
};
var name$8 = "AI_JSONParseError";
var marker$8 = `vercel.ai.error.${name$8}`;
var symbol$8 = Symbol.for(marker$8);
var JSONParseError = class extends AISDKError {
	constructor({ text, cause }) {
		super({
			name: name$8,
			message: `JSON parsing failed: Text: ${text}.\nError message: ${getErrorMessage(cause)}`,
			cause
		});
		this[symbol$8] = true;
		this.text = text;
	}
	static isInstance(error) {
		return AISDKError.hasMarker(error, marker$8);
	}
};
var name$1$1 = "AI_TypeValidationError";
var marker$1$1 = `vercel.ai.error.${name$1$1}`;
var symbol$1$1 = Symbol.for(marker$1$1);
var TypeValidationError = class TypeValidationError extends AISDKError {
	constructor({ value, cause, context }) {
		let contextPrefix = "Type validation failed";
		if (context?.field) contextPrefix += ` for ${context.field}`;
		if (context?.entityName || context?.entityId) {
			contextPrefix += " (";
			const parts = [];
			if (context.entityName) parts.push(context.entityName);
			if (context.entityId) parts.push(`id: "${context.entityId}"`);
			contextPrefix += parts.join(", ");
			contextPrefix += ")";
		}
		super({
			name: name$1$1,
			message: `${contextPrefix}: Value: ${JSON.stringify(value)}.\nError message: ${getErrorMessage(cause)}`,
			cause
		});
		this[symbol$1$1] = true;
		this.value = value;
		this.context = context;
	}
	static isInstance(error) {
		return AISDKError.hasMarker(error, marker$1$1);
	}
	/**
	* Wraps an error into a TypeValidationError.
	* If the cause is already a TypeValidationError with the same value and context, it returns the cause.
	* Otherwise, it creates a new TypeValidationError.
	*
	* @param {Object} params - The parameters for wrapping the error.
	* @param {unknown} params.value - The value that failed validation.
	* @param {unknown} params.cause - The original error or cause of the validation failure.
	* @param {TypeValidationContext} params.context - Optional context about what is being validated.
	* @returns {TypeValidationError} A TypeValidationError instance.
	*/
	static wrap({ value, cause, context }) {
		if (TypeValidationError.isInstance(cause) && cause.value === value && cause.context?.field === context?.field && cause.context?.entityName === context?.entityName && cause.context?.entityId === context?.entityId) return cause;
		return new TypeValidationError({
			value,
			cause,
			context
		});
	}
};
var name = "AI_UnsupportedFunctionalityError";
var marker = `vercel.ai.error.${name}`;
var symbol = Symbol.for(marker);
var UnsupportedFunctionalityError = class extends AISDKError {
	constructor({ functionality, message = `'${functionality}' functionality not supported.` }) {
		super({
			name,
			message
		});
		this[symbol] = true;
		this.functionality = functionality;
	}
	static isInstance(error) {
		return AISDKError.hasMarker(error, marker);
	}
};
new TextDecoder();
var { btoa: btoa$1, atob: atob$2 } = globalThis;
Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype), Symbol.toStringTag).get;
Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "byteLength").get;
/**
* Normalizes different header inputs into a plain record with lower-case keys.
* Entries with `undefined` or `null` values are removed.
*
* @param headers - Input headers (`Headers`, tuples array, plain record) to normalize.
* @returns A record containing the normalized header entries.
*/
function normalizeHeaders(headers) {
	if (headers == null) return {};
	const normalized = {};
	if (headers instanceof Headers) headers.forEach((value, key) => {
		normalized[key.toLowerCase()] = value;
	});
	else {
		if (!Array.isArray(headers)) headers = Object.entries(headers);
		for (const [key, value] of headers) if (value != null) normalized[key.toLowerCase()] = value;
	}
	return normalized;
}
/**
* Creates an ID generator.
* The total length of the ID is the sum of the prefix, separator, and random part length.
* Not cryptographically secure.
*
* @param alphabet - The alphabet to use for the ID. Default: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.
* @param prefix - The prefix of the ID to generate. Optional.
* @param separator - The separator between the prefix and the random part of the ID. Default: '-'.
* @param size - The size of the random part of the ID to generate. Default: 16.
*/
var createIdGenerator = ({ prefix, size = 16, alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz", separator = "-" } = {}) => {
	const generator = () => {
		const alphabetLength = alphabet.length;
		const chars = new Array(size);
		for (let i = 0; i < size; i++) chars[i] = alphabet[Math.random() * alphabetLength | 0];
		return chars.join("");
	};
	if (prefix == null) return generator;
	if (alphabet.includes(separator)) throw new InvalidArgumentError$1({
		argument: "separator",
		message: `The separator "${separator}" must not be part of the alphabet "${alphabet}".`
	});
	return () => `${prefix}${separator}${generator()}`;
};
var defaultIdGenerator;
/**
* Generates a 16-character random string to use for IDs.
* Not cryptographically secure.
*/
var generateId = () => {
	defaultIdGenerator ??= createIdGenerator();
	return defaultIdGenerator();
};
var suspectProtoRx = /"(?:_|\\u005[Ff])(?:_|\\u005[Ff])(?:p|\\u0070)(?:r|\\u0072)(?:o|\\u006[Ff])(?:t|\\u0074)(?:o|\\u006[Ff])(?:_|\\u005[Ff])(?:_|\\u005[Ff])"\s*:/;
var suspectConstructorRx = /"(?:c|\\u0063)(?:o|\\u006[Ff])(?:n|\\u006[Ee])(?:s|\\u0073)(?:t|\\u0074)(?:r|\\u0072)(?:u|\\u0075)(?:c|\\u0063)(?:t|\\u0074)(?:o|\\u006[Ff])(?:r|\\u0072)"\s*:/;
function _parse$1(text) {
	const obj = JSON.parse(text);
	if (obj === null || typeof obj !== "object") return obj;
	if (suspectProtoRx.test(text) === false && suspectConstructorRx.test(text) === false) return obj;
	return filter(obj);
}
function filter(obj) {
	let next = [obj];
	while (next.length) {
		const nodes = next;
		next = [];
		for (const node of nodes) {
			if (Object.prototype.hasOwnProperty.call(node, "__proto__")) throw new SyntaxError("Object contains forbidden prototype property");
			if (Object.prototype.hasOwnProperty.call(node, "constructor") && node.constructor !== null && typeof node.constructor === "object" && Object.prototype.hasOwnProperty.call(node.constructor, "prototype")) throw new SyntaxError("Object contains forbidden prototype property");
			for (const key in node) {
				const value = node[key];
				if (value && typeof value === "object") next.push(value);
			}
		}
	}
	return obj;
}
function secureJsonParse(text) {
	const { stackTraceLimit } = Error;
	try {
		Error.stackTraceLimit = 0;
	} catch {
		return _parse$1(text);
	}
	try {
		return _parse$1(text);
	} finally {
		Error.stackTraceLimit = stackTraceLimit;
	}
}
/**
* Resolves a value that could be a raw value, a Promise, a function returning a value,
* or a function returning a Promise.
*/
async function resolve(value) {
	if (typeof value === "function") value = value();
	return value;
}
// node_modules/zod/v4/core/util.js
function getEnumValues(entries) {
	const numericValues = Object.values(entries).filter((v) => typeof v === "number");
	return Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
}
function joinValues(array, separator = "|") {
	return array.map((val) => stringifyPrimitive(val)).join(separator);
}
function jsonStringifyReplacer(_, value) {
	if (typeof value === "bigint") return value.toString();
	return value;
}
var Cached = class {
	constructor(getter) {
		this._getter = getter;
		this._value = void 0;
	}
	get value() {
		const getter = this._getter;
		if (getter !== void 0) {
			this._value = getter();
			this._getter = void 0;
		}
		return this._value;
	}
};
function cached(getter) {
	return new Cached(getter);
}
function cleanRegex(source) {
	const start = source.startsWith("^") ? 1 : 0;
	const end = source.endsWith("$") ? source.length - 1 : source.length;
	return source.slice(start, end);
}
function assignProp(target, prop, value) {
	Object.defineProperty(target, prop, {
		value,
		writable: true,
		enumerable: true,
		configurable: true
	});
}
/**
* Whichever object a def's `shape` currently answers from: the one the caller passed until the first read, the frozen copy after it.
*
* Its keys and descriptors read without invoking anything, which is what lets a discriminated union check its discriminator, and the cycle walk read a shape, without resolving a getter that references the schema being constructed. A def that answers `shape` from an accessor of its own has none.
*/
function rawShape(def) {
	const desc = Object.getOwnPropertyDescriptor(def, "shape");
	return desc?.get ? desc.get.raw : desc?.value;
}
var captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
function isObject(data) {
	return typeof data === "object" && data !== null && !Array.isArray(data);
}
function isPlainObject$1(o) {
	if (isObject(o) === false) return false;
	const ctor = o.constructor;
	if (ctor === void 0) return true;
	if (typeof ctor !== "function") return true;
	const prot = ctor.prototype;
	if (isObject(prot) === false) return false;
	if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) return false;
	return true;
}
var propertyKeyTypes = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function escapeRegex(str) {
	return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
	const cl = new inst._zod.constr(def ?? inst._zod.def);
	if (!def || params?.parent) cl._zod.parent = inst;
	return cl;
}
function normalizeParams(_params) {
	const params = _params;
	if (!params) return {};
	if (typeof params === "string") return { error: () => params };
	if (params?.message !== void 0) {
		if (params?.error !== void 0) throw new Error("Cannot specify both `message` and `error` params");
		params.error = params.message;
	}
	delete params.message;
	if (typeof params.error === "string") return {
		...params,
		error: () => params.error
	};
	return params;
}
function stringifyPrimitive(value) {
	if (typeof value === "bigint") return value.toString() + "n";
	if (typeof value === "string") return `"${value}"`;
	return `${value}`;
}
function optionalKeys(shape) {
	return Object.keys(shape).filter((k) => {
		return shape[k]._zod.optin !== void 0 && shape[k]._zod.optout === "optional";
	});
}
var NUMBER_FORMAT_RANGES = /*@__PURE__*/ (() => ({
	safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
	int32: [-0x80000000, 0x7fffffff],
	uint32: [0, 0xffffffff],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}))();
function aborted(x, startIndex = 0) {
	if (x.aborted === true) return true;
	for (let i = startIndex; i < x.issues.length; i++) if (x.issues[i]?.continue !== true) return true;
	return false;
}
function explicitlyAborted(x, startIndex = 0) {
	if (x.aborted === true) return true;
	for (let i = startIndex; i < x.issues.length; i++) if (x.issues[i]?.continue === false) return true;
	return false;
}
function prefixIssues(path, issues) {
	return issues.map((iss) => {
		var _a;
		(_a = iss).path ?? (_a.path = []);
		iss.path.unshift(path);
		return iss;
	});
}
function unwrapMessage(message) {
	return typeof message === "string" ? message : message?.message;
}
/** The leading size checks of `defChecks` that set an upper bound, each paired with it. */
function sizeCaps(defChecks) {
	const caps = [];
	for (const ch of defChecks ?? []) {
		const d = ch._zod.def;
		if (!/_(length|size)$|_equals$/.test(d.check)) break;
		const max = d.maximum ?? d.length ?? d.size;
		if (max >= 0) caps.push([max, ch]);
	}
	return caps;
}
function attachSchema(issues, start, inst) {
	var _a;
	for (let i = start; i < issues.length; i++) (_a = issues[i]).schema ?? (_a.schema = inst);
}
function finalizeIssue(iss, ctx, config) {
	var _a;
	const traits = iss.inst?._zod?.traits;
	if (traits?.has("$ZodType")) {
		if (traits.has("$ZodCheck")) (_a = iss).schema ?? (_a.schema = iss.inst);
		else iss.schema = iss.inst;
	}
	const schemaError = iss.schema !== iss.inst ? iss.schema?._zod.def?.error : void 0;
	const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(schemaError?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config.customError?.(iss)) ?? unwrapMessage(config.localeError?.(iss)) ?? "Invalid input";
	const full = {};
	for (const k of Object.keys(iss)) {
		if (k === "inst" || k === "schema" || k === "continue" || k === "input" || k === "__proto__") continue;
		full[k] = iss[k];
	}
	full.path ?? (full.path = []);
	full.message = message;
	if (ctx?.reportInput) full.input = iss.input;
	return full;
}
function parsedType(data) {
	const t = typeof data;
	switch (t) {
		case "number": return Number.isNaN(data) ? "nan" : "number";
		case "object": {
			if (data === null) return "null";
			if (Array.isArray(data)) return "array";
			const obj = data;
			if (obj && Object.getPrototypeOf(obj) !== Object.prototype && "constructor" in obj && obj.constructor) return obj.constructor.name;
		}
	}
	return t;
}
function issue(...args) {
	const [iss, input, inst] = args;
	if (typeof iss === "string") return {
		message: iss,
		code: "custom",
		input,
		inst
	};
	return { ...iss };
}
/**
* Installs a trait's members on its prototype. Each value builds that member for the instance on first read; the built value shadows the accessor as an own property, so a detached `const { parse } = schema` keeps working.
*
* Call this from a `proto` initializer, which runs once per prototype — never per instance.
*/
function members(proto, table) {
	for (const key in table) {
		const desc = Object.getOwnPropertyDescriptor(table, key);
		if (desc.get) Object.defineProperty(proto, key, {
			...desc,
			enumerable: false
		});
		else defineBound(proto, key, desc.value);
	}
}
/** Shadows a prototype member with an own value, so a getter that builds from the instance runs once. */
function own(inst, key, value, enumerable = true) {
	Object.defineProperty(inst, key, {
		configurable: true,
		writable: true,
		enumerable,
		value
	});
	return value;
}
/** Like {@link own}, for a member that was never an own data property and has to stay out of `Object.keys`. */
function hide(inst, key, value) {
	return own(inst, key, value, false);
}
function defineBound(proto, key, fn) {
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			return this == null ? fn : own(this, key, fn.bind(this));
		},
		set(value) {
			own(this, key, value);
		}
	});
}
/** Returns the prototype to install on, or `undefined` if this group is already installed on it. */
function claim(inst, sentinel) {
	const proto = Object.getPrototypeOf(inst);
	return sentinel in proto ? void 0 : proto;
}
var installing;
var broke = false;
var breaker = {
	configurable: true,
	get() {
		broke = true;
	}
};
/**
* Installs a lazily-derived internal on the `_zod` prototype of `inst`'s
* constructor, computed from the internals object itself and cached there on
* first read. One accessor per constructor rather than one per instance.
*/
function defineLazyInternal(inst, key, compute) {
	const proto = Object.getPrototypeOf(inst._zod);
	if (key in proto && installing !== inst._zod) {
		installing = void 0;
		return;
	}
	installing = inst._zod;
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			Object.defineProperty(this, key, breaker);
			const outer = broke;
			broke = false;
			try {
				const value = compute(this);
				if (broke) delete this[key];
				else Object.defineProperty(this, key, {
					configurable: true,
					writable: true,
					value
				});
				broke = broke || outer;
				return value;
			} catch (err) {
				delete this[key];
				broke = broke || outer;
				throw err;
			}
		},
		set(value) {
			Object.defineProperty(this, key, {
				configurable: true,
				writable: true,
				value
			});
		}
	});
}
/**
* Installs `key` on `inst`'s prototype, computed by `make` on first read and cached there as an own
* data property. One accessor per constructor rather than one per instance, because an own accessor
* puts every instance after the first into v8 dictionary mode. The key doubles as the sentinel.
*/
function installLazyProp(inst, key, make, enumerable) {
	const proto = claim(inst, key);
	if (!proto) return;
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			const desc = {
				configurable: true,
				writable: true,
				enumerable,
				value: void 0
			};
			Object.defineProperty(this, key, desc);
			desc.value = make(this);
			Object.defineProperty(this, key, desc);
			return desc.value;
		},
		set(value) {
			Object.defineProperty(this, key, {
				configurable: true,
				writable: true,
				enumerable,
				value
			});
		}
	});
}
// node_modules/zod/v4/core/core.js
var _a;
/** A special constant with type `never` */
var NEVER = /*@__PURE__*/ Object.freeze({ status: "aborted" });
var _zodDesc = {
	value: void 0,
	enumerable: false
};
var _E = "captureStackTrace" in Error ? Error : null;
function newError(Definition) {
	const E = _E;
	if (E) {
		const saved = E.stackTraceLimit;
		if (typeof saved === "number") {
			try {
				E.stackTraceLimit = 0;
			} catch {
				_E = null;
				return new Definition();
			}
			try {
				return new Definition();
			} finally {
				E.stackTraceLimit = saved;
			}
		}
	}
	return new Definition();
}
/*@__NO_SIDE_EFFECTS__*/
function $constructor(name, initializer, 
/** This trait's members, installed once on every prototype that composes it. They cannot be declared in the initializer above: that runs per instance, and the prototype is shared. */
proto, params) {
	function Internals(def) {
		this.def = def;
		this.constr = _;
		this.traits = /* @__PURE__ */ new Set();
	}
	Internals.prototype = {};
	const protoMembers = proto;
	const initialized = protoMembers && /* @__PURE__ */ new WeakSet();
	function init(inst, def) {
		if (!inst._zod) {
			_zodDesc.value = new Internals(def);
			try {
				Object.defineProperty(inst, "_zod", _zodDesc);
			} finally {
				_zodDesc.value = void 0;
			}
		} else if (inst._zod.traits.has(name)) return;
		inst._zod.traits.add(name);
		initializer(inst, def);
		if (initialized) {
			const own = Object.getPrototypeOf(inst);
			const ctorProto = inst._zod.constr.prototype;
			let up = own;
			while (up && up !== ctorProto) up = Object.getPrototypeOf(up);
			const target = up ?? own;
			if (!initialized.has(target)) {
				initialized.add(target);
				members(target, protoMembers);
			}
		}
		const proto = _.prototype;
		for (const k in proto) {
			if (!Object.prototype.hasOwnProperty.call(proto, k)) continue;
			if (!(k in inst)) inst[k] = proto[k].bind(inst);
		}
	}
	const Parent = params?.Parent ?? Object;
	class Definition extends Parent {}
	Object.defineProperty(Definition, "name", { value: name });
	function _(def) {
		const inst = params?.Parent ? newError(Definition) : this;
		init(inst, def);
		const deferred = inst._zod.deferred;
		if (deferred) {
			for (const fn of deferred) fn();
			inst._zod.deferred = void 0;
		}
		const pp = globalThis.__zod_globalConfig?.postProcessor;
		if (pp) pp(inst);
		return inst;
	}
	Object.defineProperty(_, "init", { value: init });
	Object.defineProperty(_, Symbol.hasInstance, { value: (inst) => {
		if (params?.Parent && inst instanceof params.Parent) return true;
		return inst?._zod?.traits?.has(name);
	} });
	Object.defineProperty(_, "name", { value: name });
	return _;
}
var $ZodAsyncError = class extends Error {
	constructor() {
		super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
	}
};
var $ZodEncodeError = class extends Error {
	constructor(name) {
		super(`Encountered unidirectional transform during encode: ${name}`);
		this.name = "ZodEncodeError";
	}
};
(_a = globalThis).__zod_globalConfig ?? (_a.__zod_globalConfig = {});
var globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
	if (newConfig) Object.assign(globalConfig, newConfig);
	return globalConfig;
}
// node_modules/zod/v4/core/errors.js
function _getMessage() {
	const internals = this._zod;
	internals.message ?? (internals.message = JSON.stringify(internals.def, jsonStringifyReplacer, 2));
	return internals.message;
}
function _setMessage(value) {
	this._zod.message = value;
}
var _messageDesc = {
	get: _getMessage,
	set: _setMessage,
	enumerable: true,
	configurable: true
};
var _issuesDesc = {
	value: void 0,
	enumerable: false
};
var _installedToString = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
var initializer$1 = (inst, def) => {
	inst.name = "$ZodError";
	_issuesDesc.value = def;
	Object.defineProperty(inst, "issues", _issuesDesc);
	_issuesDesc.value = void 0;
	Object.defineProperty(inst, "message", _messageDesc);
	const proto = Object.getPrototypeOf(inst);
	if (!_installedToString.has(proto)) {
		_installedToString.add(proto);
		Object.defineProperty(proto, "toString", {
			configurable: true,
			enumerable: false,
			get() {
				const value = () => this.message;
				Object.defineProperty(this, "toString", {
					value,
					configurable: true,
					writable: true
				});
				return value;
			},
			set(value) {
				Object.defineProperty(this, "toString", {
					value,
					configurable: true,
					writable: true
				});
			}
		});
	}
};
var $ZodError = /* @__PURE__ */ $constructor("$ZodError", initializer$1);
var $ZodRealError = /* @__PURE__ */ $constructor("$ZodError", initializer$1, void 0, { Parent: Error });
/** Get-or-create `obj[key]` as an own data property. A path segment naming an inherited member
* ("toString", "constructor") would otherwise read through to the prototype, and assigning
* "__proto__" would hit the setter instead of creating a key. */
function node(obj, key, make) {
	if (!Object.prototype.hasOwnProperty.call(obj, key)) {
		if (key === "__proto__") Object.defineProperty(obj, key, {
			value: make(),
			writable: true,
			enumerable: true,
			configurable: true
		});
		else obj[key] = make();
	}
	return obj[key];
}
function flattenError(error, mapper = (issue) => issue.message) {
	const fieldErrors = {};
	const formErrors = [];
	for (const sub of error.issues) if (sub.path.length > 0) node(fieldErrors, sub.path[0], () => []).push(mapper(sub));
	else formErrors.push(mapper(sub));
	return {
		formErrors,
		fieldErrors
	};
}
function formatError(error, mapper = (issue) => issue.message) {
	const fieldErrors = { _errors: [] };
	const processError = (error, path = []) => {
		for (const issue of error.issues) if (issue.code === "invalid_union" && issue.errors.length) issue.errors.map((issues) => processError({ issues }, [...path, ...issue.path]));
		else if (issue.code === "invalid_key") processError({ issues: issue.issues }, [...path, ...issue.path]);
		else if (issue.code === "invalid_element") processError({ issues: issue.issues }, [...path, ...issue.path]);
		else {
			const fullpath = [...path, ...issue.path];
			if (fullpath.length === 0) fieldErrors._errors.push(mapper(issue));
			else {
				let curr = fieldErrors;
				let i = 0;
				while (i < fullpath.length) {
					const el = fullpath[i];
					const terminal = i === fullpath.length - 1;
					if (el === "_errors") {
						if (terminal) curr._errors.push(mapper(issue));
						i++;
						continue;
					}
					if (!Object.prototype.hasOwnProperty.call(curr, el)) Object.defineProperty(curr, el, {
						value: { _errors: [] },
						enumerable: true,
						writable: true,
						configurable: true
					});
					const node = curr[el];
					if (terminal) node._errors.push(mapper(issue));
					curr = node;
					i++;
				}
			}
		}
	};
	processError(error);
	return fieldErrors;
}
// node_modules/zod/v4/core/parse.js
var _parse = (_Err) => {
	const fn = (schema, value, _ctx, _params) => {
		const ctx = _ctx ? {
			..._ctx,
			async: false
		} : { async: false };
		const result = schema._zod.run({
			value,
			issues: []
		}, ctx);
		if (result instanceof Promise) throw new $ZodAsyncError();
		if (result.issues.length) {
			const e = new ((_params?.Err) ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
			captureStackTrace(e, _params?.callee ?? fn);
			throw e;
		}
		return result.value;
	};
	return fn;
};
var parse = /* @__PURE__*/ _parse($ZodRealError);
var _parseAsync = (_Err) => {
	const fn = async (schema, value, _ctx, params) => {
		const ctx = _ctx ? {
			..._ctx,
			async: true
		} : { async: true };
		let result = schema._zod.run({
			value,
			issues: []
		}, ctx);
		if (result instanceof Promise) result = await result;
		if (result.issues.length) {
			const e = new ((params?.Err) ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
			captureStackTrace(e, params?.callee ?? fn);
			throw e;
		}
		return result.value;
	};
	return fn;
};
var parseAsync = /* @__PURE__*/ _parseAsync($ZodRealError);
var _safeParse = (_Err) => (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: false
	} : { async: false };
	const result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) throw new $ZodAsyncError();
	return result.issues.length ? failure(_Err, result.issues, ctx) : {
		success: true,
		data: result.value
	};
};
var safeParse = /* @__PURE__*/ _safeParse($ZodRealError);
function failure(Err, issues, ctx) {
	let error;
	return {
		success: false,
		get error() {
			if (!error) {
				error = new Err(issues.map((iss) => finalizeIssue(iss, ctx, config())));
				issues = void 0;
				ctx = void 0;
			}
			return error;
		},
		set error(e) {
			error = e;
			issues = void 0;
			ctx = void 0;
		}
	};
}
var _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: true
	} : { async: true };
	let result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) result = await result;
	return result.issues.length ? failure(_Err, result.issues, ctx) : {
		success: true,
		data: result.value
	};
};
var safeParseAsync$1 = /* @__PURE__*/ _safeParseAsync($ZodRealError);
// node_modules/zod/v4/core/regexes.js
var anyString = /^[\s\S]{0,}$/;
var number$1 = /^-?\d+(?:\.\d+)?$/;
var boolean$1 = /^(?:true|false)$/i;
// node_modules/zod/v4/core/checks.js
var $ZodCheck = /*@__PURE__*/ $constructor("$ZodCheck", (inst, def) => {
	var _a;
	inst._zod ?? (inst._zod = {});
	inst._zod.def = def;
	(_a = inst._zod).onattach ?? (_a.onattach = []);
});
var numericOriginMap = {
	number: "number",
	bigint: "bigint",
	object: "date"
};
var $ZodCheckGreaterThan = /*@__PURE__*/ $constructor("$ZodCheckGreaterThan", (inst, def) => {
	$ZodCheck.init(inst, def);
	const origin = numericOriginMap[typeof def.value];
	inst._zod.check = (payload) => {
		if (def.inclusive ? payload.value >= def.value : payload.value > def.value) return;
		payload.issues.push({
			origin: numericOriginMap[typeof payload.value] ?? origin,
			code: "too_small",
			minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
			input: payload.value,
			inclusive: def.inclusive,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckNumberFormat = /*@__PURE__*/ $constructor("$ZodCheckNumberFormat", (inst, def) => {
	$ZodCheck.init(inst, def);
	def.format = def.format || "float64";
	const isInt = def.format?.includes("int");
	const origin = isInt ? "int" : "number";
	const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
	inst._zod.check = (payload) => {
		const input = payload.value;
		if (isInt) {
			if (!Number.isInteger(input)) {
				payload.issues.push({
					expected: origin,
					format: def.format,
					code: "invalid_type",
					continue: false,
					input,
					inst
				});
				return;
			}
			if (!Number.isSafeInteger(input)) {
				if (input > 0) payload.issues.push({
					input,
					code: "too_big",
					maximum: Number.MAX_SAFE_INTEGER,
					note: "Integers must be within the safe integer range.",
					inst,
					origin,
					inclusive: true,
					continue: !def.abort
				});
				else payload.issues.push({
					input,
					code: "too_small",
					minimum: Number.MIN_SAFE_INTEGER,
					note: "Integers must be within the safe integer range.",
					inst,
					origin,
					inclusive: true,
					continue: !def.abort
				});
				return;
			}
		}
		if (input < minimum) payload.issues.push({
			origin: "number",
			input,
			code: "too_small",
			minimum,
			inclusive: true,
			inst,
			continue: !def.abort
		});
		if (input > maximum) payload.issues.push({
			origin: "number",
			input,
			code: "too_big",
			maximum,
			inclusive: true,
			inst,
			continue: !def.abort
		});
	};
});
// node_modules/zod/v4/core/versions.js
var version = {
	major: 4,
	minor: 6,
	patch: 7
};
// node_modules/zod/v4/core/schemas.js
var $ZodType = /*@__PURE__*/ $constructor("$ZodType", (inst, def) => {
	var _a;
	inst ?? (inst = {});
	inst._zod.def = def;
	inst._zod.bag = inst._zod.bag || {};
	inst._zod.version = version;
	const defChecks = inst._zod.def.checks;
	const checks = inst._zod.traits.has("$ZodCheck") ? [inst, ...defChecks ?? []] : defChecks?.length ? [...defChecks] : [];
	for (const ch of checks) for (const fn of ch._zod.onattach) fn(inst);
	if (checks.length === 0) {
		(_a = inst._zod).deferred ?? (_a.deferred = []);
		inst._zod.deferred?.push(() => {
			inst._zod.run = inst._zod.parse;
		});
	} else {
		const runChecks = (payload, checks, ctx) => {
			if (payload.memo) return payload;
			let isAborted = aborted(payload);
			let asyncResult;
			for (const ch of checks) {
				if (ch._zod.def.when) {
					if (explicitlyAborted(payload)) continue;
					if (!ch._zod.def.when(payload)) continue;
				} else if (isAborted) continue;
				const currLen = payload.issues.length;
				const _ = ch._zod.check(payload);
				if (_ instanceof Promise && ctx?.async === false) throw new $ZodAsyncError();
				if (asyncResult || _ instanceof Promise) asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
					await _;
					if (payload.issues.length === currLen) return;
					attachSchema(payload.issues, currLen, inst);
					if (!isAborted) isAborted = aborted(payload, currLen);
				});
				else {
					if (payload.issues.length === currLen) continue;
					attachSchema(payload.issues, currLen, inst);
					if (!isAborted) isAborted = aborted(payload, currLen);
				}
			}
			if (asyncResult) return asyncResult.then(() => {
				return payload;
			});
			return payload;
		};
		const handleCanaryResult = (canary, payload, ctx) => {
			if (aborted(canary)) {
				canary.aborted = true;
				return canary;
			}
			const checkResult = runChecks(payload, checks, ctx);
			if (checkResult instanceof Promise) {
				if (ctx.async === false) throw new $ZodAsyncError();
				return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
			}
			return inst._zod.parse(checkResult, ctx);
		};
		inst._zod.run = (payload, ctx) => {
			if (ctx.skipChecks) return inst._zod.parse(payload, ctx);
			if (ctx.direction === "backward") {
				const canary = inst._zod.parse({
					value: payload.value,
					issues: []
				}, {
					...ctx,
					skipChecks: true
				});
				if (canary instanceof Promise) return canary.then((canary) => {
					return handleCanaryResult(canary, payload, ctx);
				});
				return handleCanaryResult(canary, payload, ctx);
			}
			const result = inst._zod.parse(payload, ctx);
			if (result instanceof Promise) {
				if (ctx.async === false) throw new $ZodAsyncError();
				return result.then((result) => runChecks(result, checks, ctx));
			}
			return runChecks(result, checks, ctx);
		};
	}
}, {
	get "~standard"() {
		return hide(this, "~standard", standardProps(this));
	},
	set "~standard"(value) {
		own(this, "~standard", value);
	}
});
/** The Standard Schema surface for `inst`. Shared so wrappers can extend it without forcing it. */
var toStandardResult = (r, ctx) => r.issues.length ? { issues: r.issues.map((iss) => finalizeIssue(iss, ctx, config())) } : { value: r.value };
async function validateAsync(inst, value) {
	const ctx = { async: true };
	return toStandardResult(await inst._zod.run({
		value,
		issues: []
	}, ctx), ctx);
}
function standardProps(inst) {
	return {
		validate: (value) => {
			const ctx = { async: false };
			try {
				const r = inst._zod.run({
					value,
					issues: []
				}, ctx);
				if (!(r instanceof Promise)) return toStandardResult(r, ctx);
			} catch (_) {}
			return validateAsync(inst, value);
		},
		vendor: "zod",
		version: 1
	};
}
var $ZodString = /*@__PURE__*/ $constructor("$ZodString", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = def.pattern ?? anyString;
	inst._zod.parse = (payload, _) => {
		if (def.coerce) try {
			payload.value = String(payload.value);
		} catch (_) {}
		if (typeof payload.value === "string") return payload;
		payload.issues.push({
			expected: "string",
			code: "invalid_type",
			input: payload.value,
			inst
		});
		return payload;
	};
});
var $ZodNumber = /*@__PURE__*/ $constructor("$ZodNumber", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = number$1;
	inst._zod.parse = (payload, _ctx) => {
		if (def.coerce) try {
			payload.value = Number(payload.value);
		} catch (_) {}
		const input = payload.value;
		if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) return payload;
		const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? String(input) : void 0 : void 0;
		payload.issues.push({
			expected: "number",
			code: "invalid_type",
			input,
			inst,
			...received ? { received } : {}
		});
		return payload;
	};
});
var $ZodNumberFormat = /*@__PURE__*/ $constructor("$ZodNumberFormat", (inst, def) => {
	$ZodCheckNumberFormat.init(inst, def);
	$ZodNumber.init(inst, def);
});
var $ZodBoolean = /*@__PURE__*/ $constructor("$ZodBoolean", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = boolean$1;
	inst._zod.parse = (payload, _ctx) => {
		if (def.coerce) try {
			payload.value = Boolean(payload.value);
		} catch (_) {}
		const input = payload.value;
		if (typeof input === "boolean") return payload;
		payload.issues.push({
			expected: "boolean",
			code: "invalid_type",
			input,
			inst
		});
		return payload;
	};
});
var $ZodUnknown = /*@__PURE__*/ $constructor("$ZodUnknown", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload) => payload;
});
function capSize(inst, size) {
	const caps = sizeCaps(inst._zod.def.checks);
	if (!caps.length) return;
	const cap = Math.min(...caps.map((c) => c[0]));
	const parse = inst._zod.parse;
	inst._zod.parse = (payload, ctx) => {
		const n = size(payload.value);
		if (n > cap && !ctx?.skipChecks && ctx?.direction !== "backward") {
			for (const [max, ch] of sizeCaps(inst._zod.def.checks)) if (n > max && ch._zod.def.when(payload)) {
				const start = payload.issues.length;
				ch._zod.check(payload);
				payload.issues[start].continue = false;
				attachSchema(payload.issues, start, inst);
				return payload;
			}
		}
		return parse(payload, ctx);
	};
}
var arraySize = (input) => Array.isArray(input) ? input.length : -1;
function handleArrayResult(result, final, index) {
	if (result.issues.length) final.issues.push(...prefixIssues(index, result.issues));
	final.value[index] = result.value;
}
var $ZodArray = /*@__PURE__*/ $constructor("$ZodArray", (inst, def) => {
	$ZodType.init(inst, def);
	const memo = globalConfig.memoizer;
	memo?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!Array.isArray(input)) {
			payload.issues.push({
				expected: "array",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		payload.value = memo ? memo.alloc(inst, payload, Array(input.length), ctx) : Array(input.length);
		const proms = [];
		const abortEarly = ctx?.abortEarly;
		for (let i = 0; i < input.length; i++) {
			const item = input[i];
			const result = def.element._zod.run({
				value: item,
				issues: []
			}, ctx);
			if (result instanceof Promise) proms.push(result.then((result) => handleArrayResult(result, payload, i)));
			else {
				handleArrayResult(result, payload, i);
				if (abortEarly && result.issues.length !== 0 && aborted(result)) break;
			}
		}
		if (proms.length) return Promise.all(proms).then(() => payload);
		return payload;
	};
	capSize(inst, arraySize);
});
function handlePropertyResult(result, final, key, input, optin, optout) {
	const isPresent = key in input;
	const isOptionalOut = optout === "optional";
	if (!isPresent && isOptionalOut && optin === "optional") return;
	if (result.issues.length) {
		if (optin !== void 0 && isOptionalOut && !isPresent) return;
		final.issues.push(...prefixIssues(key, result.issues));
	}
	if (!isPresent && optin === void 0) {
		if (!result.issues.length) final.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [key]
		});
		return;
	}
	if (result.value === void 0) {
		if (isPresent || optin === "defaulted" && !isOptionalOut) final.value[key] = void 0;
	} else final.value[key] = result.value;
}
var NO_SYMBOL_KEYS = [];
function normalizeDef(def) {
	const keys = Object.keys(def.shape);
	const ownSymbols = Object.getOwnPropertySymbols(def.shape);
	const symbolKeys = ownSymbols.length ? ownSymbols : NO_SYMBOL_KEYS;
	const allKeys = symbolKeys.length ? [...keys, ...symbolKeys] : keys;
	for (const k of allKeys) if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) throw new Error(`Invalid element at key "${String(k)}": expected a Zod schema`);
	const okeys = optionalKeys(def.shape);
	return {
		...def,
		allKeys,
		symbolKeys,
		keySet: new Set(keys),
		numKeys: keys.length,
		optionalKeys: new Set(okeys)
	};
}
function handleCatchall(proms, input, payload, ctx, def, inst, abortEarly) {
	const unrecognized = [];
	const keySet = def.keySet;
	const _catchall = def.catchall._zod;
	const t = _catchall.def.type;
	const optin = _catchall.optin;
	const optout = _catchall.optout;
	let seen = 0;
	for (const key in input) {
		if (abortEarly && payload.issues.length !== seen) {
			if (aborted(payload, seen)) break;
			seen = payload.issues.length;
		}
		if (keySet.has(key)) continue;
		if (key === "__proto__") {
			if (t === "never") unrecognized.push(key);
			continue;
		}
		if (t === "never") {
			unrecognized.push(key);
			continue;
		}
		const r = _catchall.run({
			value: input[key],
			issues: []
		}, ctx);
		if (r instanceof Promise) proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
		else handlePropertyResult(r, payload, key, input, optin, optout);
	}
	if (unrecognized.length) payload.issues.push({
		code: "unrecognized_keys",
		keys: unrecognized,
		input,
		inst,
		continue: true
	});
	if (!proms.length) return payload;
	return Promise.all(proms).then(() => {
		return payload;
	});
}
var $ZodObject = /*@__PURE__*/ $constructor("$ZodObject", (inst, def) => {
	$ZodType.init(inst, def);
	const desc = Object.getOwnPropertyDescriptor(def, "shape");
	const sh = desc?.get ? desc.get.raw : def.shape ?? {};
	if (sh) {
		const get = () => {
			const newSh = { ...sh };
			Object.defineProperty(def, "shape", { value: newSh });
			get.raw = newSh;
			return newSh;
		};
		get.raw = sh;
		Object.defineProperty(def, "shape", { get });
	}
	const _normalized = cached(() => normalizeDef(def));
	defineLazyInternal(inst, "propValues", (zod) => {
		const shape = zod.def.shape;
		const propValues = {};
		for (const key in shape) {
			const field = shape[key]._zod;
			if (field.values) {
				if (!Object.prototype.hasOwnProperty.call(propValues, key)) assignProp(propValues, key, /* @__PURE__ */ new Set());
				for (const v of field.values) propValues[key].add(v);
				if (field.optin !== void 0) propValues[key].add(void 0);
			}
		}
		return propValues;
	});
	const isObject$2 = isObject;
	const catchall = def.catchall;
	let value;
	const memo = globalConfig.memoizer;
	memo?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		value ?? (value = _normalized.value);
		const input = payload.value;
		if (!isObject$2(input)) {
			payload.issues.push({
				expected: "object",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
		const proms = [];
		const shape = value.shape;
		const abortEarly = ctx?.abortEarly;
		let seen = payload.issues.length;
		for (const key of value.allKeys) {
			if (abortEarly && payload.issues.length !== seen) {
				if (aborted(payload, seen)) break;
				seen = payload.issues.length;
			}
			if (key === "__proto__") continue;
			const el = shape[key];
			const optin = el._zod.optin;
			const optout = el._zod.optout;
			const r = el._zod.run({
				value: input[key],
				issues: []
			}, ctx);
			if (r instanceof Promise) proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
			else handlePropertyResult(r, payload, key, input, optin, optout);
		}
		if (!catchall) return proms.length ? Promise.all(proms).then(() => payload) : payload;
		return handleCatchall(proms, input, payload, ctx, _normalized.value, inst, abortEarly === true);
	};
});
function handleUnionResults(results, final, inst, ctx) {
	for (const result of results) if (result.issues.length === 0) {
		final.value = result.value;
		return final;
	}
	const nonaborted = results.filter((r) => !aborted(r));
	if (nonaborted.length === 1) {
		final.value = nonaborted[0].value;
		return nonaborted[0];
	}
	final.issues.push({
		code: "invalid_union",
		input: final.value,
		inst,
		errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
	});
	return final;
}
var $ZodUnion = /*@__PURE__*/ $constructor("$ZodUnion", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : zod.def.options.some((o) => o._zod.optin !== void 0) ? "optional" : void 0);
	defineLazyInternal(inst, "optout", (zod) => zod.def.options.some((o) => o._zod.optout === "optional") ? "optional" : void 0);
	defineLazyInternal(inst, "values", (zod) => {
		if (zod.def.options.every((o) => o._zod.values)) return new Set(zod.def.options.flatMap((option) => Array.from(option._zod.values)));
	});
	defineLazyInternal(inst, "pattern", (zod) => {
		if (zod.def.options.every((o) => o._zod.pattern)) {
			const patterns = zod.def.options.map((o) => o._zod.pattern);
			return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
		}
	});
	const first = def.options.length === 1 ? def.options[0]._zod.run : null;
	inst._zod.parse = (payload, ctx) => {
		if (first) return first(payload, ctx);
		let async = false;
		const results = [];
		for (const option of def.options) {
			const result = option._zod.run({
				value: payload.value,
				issues: []
			}, ctx);
			if (result instanceof Promise) {
				results.push(result);
				async = true;
			} else {
				if (result.issues.length === 0) return result;
				results.push(result);
			}
		}
		if (!async) return handleUnionResults(results, payload, inst, ctx);
		return Promise.all(results).then((results) => {
			return handleUnionResults(results, payload, inst, ctx);
		});
	};
});
function discriminatorMap(def) {
	const map = /* @__PURE__ */ new Map();
	for (const option of def.options) {
		const values = option._zod.propValues?.[def.discriminator];
		if (!values || values.size === 0) throw new Error(`Invalid discriminated union option at index "${def.options.indexOf(option)}"`);
		for (const value of values) if (map.has(value)) {
			if (value !== void 0) throw new Error(`Duplicate discriminator value "${String(value)}"`);
			map.set(value, null);
		} else map.set(value, option);
	}
	return map;
}
var $ZodDiscriminatedUnion = /*@__PURE__*/ $constructor("$ZodDiscriminatedUnion", (inst, def) => {
	def.inclusive = false;
	$ZodUnion.init(inst, def);
	const _super = inst._zod.parse;
	defineLazyInternal(inst, "propValues", (zod) => {
		const propValues = {};
		let undefinedCount = 0;
		for (const option of zod.def.options) {
			const pv = option._zod.propValues;
			if (!pv || Object.keys(pv).length === 0) throw new Error(`Invalid discriminated union option at index "${zod.def.options.indexOf(option)}"`);
			if (pv[zod.def.discriminator]?.has(void 0)) undefinedCount++;
			for (const [k, v] of Object.entries(pv)) {
				if (!Object.prototype.hasOwnProperty.call(propValues, k)) assignProp(propValues, k, /* @__PURE__ */ new Set());
				for (const val of v) propValues[k].add(val);
			}
		}
		if (!zod.def.unionFallback && undefinedCount > 1) propValues[zod.def.discriminator]?.delete(void 0);
		return propValues;
	});
	def.options.forEach((option, i) => {
		const propShape = rawShape(option._zod.def);
		if (propShape && !Object.prototype.hasOwnProperty.call(propShape, def.discriminator)) throw new Error(`Invalid discriminated union option at index "${i}"`);
	});
	const disc = cached(() => discriminatorMap(def));
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!isObject(input)) {
			payload.issues.push({
				code: "invalid_type",
				expected: "object",
				input,
				inst
			});
			return payload;
		}
		const value = input?.[def.discriminator];
		const opt = disc.value.get(value);
		if (opt && (value !== void 0 || ctx.direction !== "backward")) return opt._zod.run(payload, ctx);
		if (def.unionFallback || ctx.direction === "backward") return _super(payload, ctx);
		payload.issues.push({
			code: "invalid_union",
			errors: [],
			note: "No matching discriminator",
			discriminator: def.discriminator,
			options: Array.from(disc.value.keys()).filter((value) => disc.value.get(value) !== null),
			input,
			path: [def.discriminator],
			inst
		});
		return payload;
	};
});
var $ZodRecord = /*@__PURE__*/ $constructor("$ZodRecord", (inst, def) => {
	$ZodType.init(inst, def);
	const memo = globalConfig.memoizer;
	memo?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!isPlainObject$1(input)) {
			payload.issues.push({
				expected: "record",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		const proms = [];
		const values = def.keyType._zod.values;
		if (values && !def.partial) {
			payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
			const recordKeys = /* @__PURE__ */ new Set();
			for (const key of values) if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
				recordKeys.add(typeof key === "number" ? key.toString() : key);
				if (key === "__proto__") continue;
				const keyResult = def.keyType._zod.run({
					value: key,
					issues: []
				}, ctx);
				if (keyResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
				if (keyResult.issues.length) {
					payload.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
						input: key,
						path: [key],
						inst
					});
					continue;
				}
				const outKey = keyResult.value;
				if (outKey === "__proto__") continue;
				const result = def.valueType._zod.run({
					value: input[key],
					issues: []
				}, ctx);
				if (result instanceof Promise) proms.push(result.then((result) => {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}));
				else {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}
			}
			let unrecognized;
			for (const key in input) if (!recordKeys.has(key)) {
				if (def.mode === "loose") {
					if (key === "__proto__") continue;
					payload.value[key] = input[key];
				} else {
					unrecognized = unrecognized ?? [];
					unrecognized.push(key);
				}
			}
			if (unrecognized && unrecognized.length > 0) payload.issues.push({
				code: "unrecognized_keys",
				input,
				inst,
				keys: unrecognized,
				continue: true
			});
		} else {
			payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
			let unrecognized;
			for (const key of Reflect.ownKeys(input)) {
				if (key === "__proto__") continue;
				if (!Object.prototype.propertyIsEnumerable.call(input, key)) continue;
				let keyResult = def.keyType._zod.run({
					value: key,
					issues: []
				}, ctx);
				if (keyResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
				if (typeof key === "string" && number$1.test(key) && keyResult.issues.length) {
					const retryResult = def.keyType._zod.run({
						value: Number(key),
						issues: []
					}, ctx);
					if (retryResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
					if (retryResult.issues.length === 0) keyResult = retryResult;
				}
				if (keyResult.issues.length) {
					if (def.mode === "loose") payload.value[key] = input[key];
					else if (values) {
						unrecognized = unrecognized ?? [];
						unrecognized.push(key);
					} else payload.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
						input: key,
						path: [key],
						inst
					});
					continue;
				}
				const outKey = keyResult.value;
				if (outKey === "__proto__") continue;
				const result = def.valueType._zod.run({
					value: input[key],
					issues: []
				}, ctx);
				if (result instanceof Promise) proms.push(result.then((result) => {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}));
				else {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}
			}
			if (unrecognized && unrecognized.length > 0) payload.issues.push({
				code: "unrecognized_keys",
				input,
				inst,
				keys: unrecognized,
				continue: true
			});
		}
		if (proms.length) return Promise.all(proms).then(() => payload);
		return payload;
	};
});
var $ZodEnum = /*@__PURE__*/ $constructor("$ZodEnum", (inst, def) => {
	$ZodType.init(inst, def);
	const values = getEnumValues(def.entries);
	const valuesSet = new Set(values);
	inst._zod.values = valuesSet;
	defineLazyInternal(inst, "pattern", (zod) => {
		const patternValues = getEnumValues(zod.def.entries).filter((k) => propertyKeyTypes.has(typeof k));
		return new RegExp(patternValues.length ? `^(${patternValues.map((o) => escapeRegex(o.toString())).join("|")})$` : "^[^\\s\\S]$");
	});
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (valuesSet.has(input)) return payload;
		payload.issues.push({
			code: "invalid_value",
			values,
			input,
			inst
		});
		return payload;
	};
});
var $ZodLiteral = /*@__PURE__*/ $constructor("$ZodLiteral", (inst, def) => {
	$ZodType.init(inst, def);
	const values = new Set(def.values);
	inst._zod.values = values;
	defineLazyInternal(inst, "pattern", (zod) => {
		const vals = zod.def.values;
		return new RegExp(vals.length ? `^(${vals.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$` : "^[^\\s\\S]$");
	});
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (values.has(input)) return payload;
		payload.issues.push({
			code: "invalid_value",
			values: def.values,
			input,
			inst
		});
		return payload;
	};
});
var $ZodTransform = /*@__PURE__*/ $constructor("$ZodTransform", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "optional";
	globalConfig.memoizer?.guard(inst);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") throw new $ZodEncodeError(inst.constructor.name);
		const _out = def.transform(payload.value, payload);
		if (ctx.async) return (_out instanceof Promise ? _out : Promise.resolve(_out)).then((output) => {
			payload.value = output;
			return payload;
		});
		if (_out instanceof Promise) throw new $ZodAsyncError();
		payload.value = _out;
		return payload;
	};
});
function handleOptionalResult(payload, result) {
	payload.value = result.issues.length ? void 0 : result.value;
	return payload;
}
var $ZodOptional = /*@__PURE__*/ $constructor("$ZodOptional", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
	inst._zod.optout = "optional";
	defineLazyInternal(inst, "values", (zod) => {
		const values = zod.def.innerType._zod.values;
		return values ? /* @__PURE__ */ new Set([...values, void 0]) : void 0;
	});
	defineLazyInternal(inst, "pattern", (zod) => {
		const pattern = zod.def.innerType._zod.pattern;
		return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		if (payload.value === void 0) {
			if (def.innerType._zod.optin !== "defaulted") return payload;
			const result = def.innerType._zod.run({
				value: payload.value,
				issues: []
			}, ctx);
			if (result instanceof Promise) return result.then((result) => handleOptionalResult(payload, result));
			return handleOptionalResult(payload, result);
		}
		return def.innerType._zod.run(payload, ctx);
	};
});
var $ZodPipe = /*@__PURE__*/ $constructor("$ZodPipe", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
	defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
	defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") {
			const right = def.out._zod.run(payload, ctx);
			if (right instanceof Promise) return right.then((right) => handlePipeResult(right, def.in, ctx));
			return handlePipeResult(right, def.in, ctx);
		}
		const left = def.in._zod.run(payload, ctx);
		if (left instanceof Promise) return left.then((left) => handlePipeResult(left, def.out, ctx));
		return handlePipeResult(left, def.out, ctx);
	};
});
function handlePipeResult(left, next, ctx) {
	if (left.issues.some((iss) => iss.code !== "unrecognized_keys")) {
		left.aborted = true;
		return left;
	}
	return next._zod.run({
		value: left.value,
		issues: left.issues
	}, ctx);
}
var $ZodCustom = /*@__PURE__*/ $constructor("$ZodCustom", (inst, def) => {
	$ZodCheck.init(inst, def);
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, _) => {
		return payload;
	};
	inst._zod.check = (payload) => {
		const input = payload.value;
		const r = def.fn(input);
		if (r instanceof Promise) return r.then((r) => handleRefineResult(r, payload, input, inst));
		handleRefineResult(r, payload, input, inst);
	};
});
function handleRefineResult(result, payload, input, inst) {
	if (!result) {
		const _iss = {
			code: "custom",
			input,
			inst,
			path: [...inst._zod.def.path ?? []],
			continue: !inst._zod.def.abort
		};
		if (inst._zod.def.params) _iss.params = inst._zod.def.params;
		payload.issues.push(issue(_iss));
	}
}
// node_modules/zod/v4/locales/en.js
var error = () => {
	const Sizable = {
		string: {
			unit: "characters",
			verb: "to have"
		},
		file: {
			unit: "bytes",
			verb: "to have"
		},
		array: {
			unit: "items",
			verb: "to have"
		},
		set: {
			unit: "items",
			verb: "to have"
		},
		map: {
			unit: "entries",
			verb: "to have"
		}
	};
	function getSizing(origin) {
		return Sizable[origin] ?? null;
	}
	const FormatDictionary = {
		regex: "input",
		email: "email address",
		url: "URL",
		emoji: "emoji",
		uuid: "UUID",
		uuidv4: "UUIDv4",
		uuidv6: "UUIDv6",
		nanoid: "nanoid",
		guid: "GUID",
		cuid: "cuid",
		cuid2: "cuid2",
		ulid: "ULID",
		xid: "XID",
		ksuid: "KSUID",
		datetime: "ISO datetime",
		date: "ISO date",
		time: "ISO time",
		duration: "ISO duration",
		ipv4: "IPv4 address",
		ipv6: "IPv6 address",
		mac: "MAC address",
		cidrv4: "IPv4 range",
		cidrv6: "IPv6 range",
		base64: "base64-encoded string",
		base64url: "base64url-encoded string",
		json_string: "JSON string",
		e164: "E.164 number",
		currency_code: "currency code",
		credit_card: "credit card number",
		iban: "IBAN",
		jwt: "JWT",
		template_literal: "input"
	};
	const TypeDictionary = { nan: "NaN" };
	function getTypeName(type, input) {
		if (type === "number" && typeof input === "number" && !Number.isFinite(input)) return String(input);
		return TypeDictionary[type] ?? type;
	}
	return (issue) => {
		switch (issue.code) {
			case "invalid_type": return `Invalid input: expected ${getTypeName(issue.expected)}, received ${getTypeName(parsedType(issue.input), issue.input)}`;
			case "invalid_value":
				if (issue.values.length === 1) return `Invalid input: expected ${stringifyPrimitive(issue.values[0])}`;
				return `Invalid option: expected one of ${joinValues(issue.values, "|")}`;
			case "too_big": {
				const adj = issue.exact ? "exactly " : issue.inclusive ? "<=" : "<";
				const sizing = getSizing(issue.origin);
				if (sizing) return `Too big: expected ${issue.origin ?? "value"} to have ${adj}${issue.maximum.toString()} ${sizing.unit ?? "elements"}`;
				return `Too big: expected ${issue.origin ?? "value"} to be ${adj}${issue.maximum.toString()}`;
			}
			case "too_small": {
				const adj = issue.exact ? "exactly " : issue.inclusive ? ">=" : ">";
				const sizing = getSizing(issue.origin);
				if (sizing) return `Too small: expected ${issue.origin} to have ${adj}${issue.minimum.toString()} ${sizing.unit}`;
				return `Too small: expected ${issue.origin} to be ${adj}${issue.minimum.toString()}`;
			}
			case "invalid_format": {
				const _issue = issue;
				if (_issue.format === "starts_with") return `Invalid string: must start with "${_issue.prefix}"`;
				if (_issue.format === "ends_with") return `Invalid string: must end with "${_issue.suffix}"`;
				if (_issue.format === "includes") return `Invalid string: must include "${_issue.includes}"`;
				if (_issue.format === "regex") return `Invalid string: must match pattern ${_issue.pattern}`;
				return `Invalid ${FormatDictionary[_issue.format] ?? issue.format}`;
			}
			case "not_multiple_of": return `Invalid number: must be a multiple of ${issue.divisor}`;
			case "unrecognized_keys": return `Unrecognized key${issue.keys.length > 1 ? "s" : ""}: ${joinValues(issue.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${issue.origin}`;
			case "invalid_union":
				if (issue.options && Array.isArray(issue.options) && issue.options.length > 0) return `Invalid discriminator value. Expected ${issue.options.map((o) => `'${o}'`).join(" | ")}`;
				if (issue.inclusive === false) return "Invalid input: more than one option matched";
				return "Invalid input";
			case "invalid_element": return `Invalid value in ${issue.origin}`;
			default: return `Invalid input`;
		}
	};
};
function en_default() {
	return { localeError: error() };
}
// node_modules/zod/v4/core/api.js
function snapshotChecks(def) {
	if (def.checks) def.checks = [...def.checks];
	return def;
}
// @__NO_SIDE_EFFECTS__
function _string(Class, params) {
	return new Class(snapshotChecks({
		type: "string",
		...normalizeParams(params)
	}));
}
// @__NO_SIDE_EFFECTS__
function _number(Class, params) {
	return new Class(snapshotChecks({
		type: "number",
		checks: [],
		...normalizeParams(params)
	}));
}
// @__NO_SIDE_EFFECTS__
function _int(Class, params) {
	return new Class({
		type: "number",
		check: "number_format",
		abort: false,
		format: "safeint",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _boolean(Class, params) {
	return new Class({
		type: "boolean",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _unknown(Class) {
	return new Class({ type: "unknown" });
}
// @__NO_SIDE_EFFECTS__
function _gte(value, params) {
	return new $ZodCheckGreaterThan({
		check: "greater_than",
		...normalizeParams(params),
		value,
		inclusive: true
	});
}
// @__NO_SIDE_EFFECTS__
function _nonnegative(params) {
	return /* @__PURE__ */ _gte(0, params);
}
// @__NO_SIDE_EFFECTS__
function _custom(Class, fn, _params) {
	const norm = normalizeParams(_params);
	norm.abort ?? (norm.abort = true);
	return new Class({
		type: "custom",
		check: "custom",
		fn,
		...norm
	});
}
// node_modules/zod/v4/classic/errors.js
var _installedErrorProtos = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function _lazyMethod(proto, key, make) {
	Object.defineProperty(proto, key, {
		configurable: true,
		enumerable: false,
		get() {
			const value = make(this);
			Object.defineProperty(this, key, {
				value,
				configurable: true,
				writable: true
			});
			return value;
		},
		set(value) {
			Object.defineProperty(this, key, {
				value,
				configurable: true,
				writable: true
			});
		}
	});
}
var initializer = (inst, issues) => {
	$ZodError.init(inst, issues);
	inst.name = "ZodError";
	const proto = Object.getPrototypeOf(inst);
	if (_installedErrorProtos.has(proto)) return;
	_installedErrorProtos.add(proto);
	_lazyMethod(proto, "format", (self) => (mapper) => formatError(self, mapper));
	_lazyMethod(proto, "flatten", (self) => (mapper) => flattenError(self, mapper));
	_lazyMethod(proto, "addIssue", (self) => (issue) => {
		self.issues.push(issue);
		self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
	});
	_lazyMethod(proto, "addIssues", (self) => (issues) => {
		self.issues.push(...issues);
		self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
	});
	Object.defineProperty(proto, "isEmpty", {
		configurable: true,
		enumerable: false,
		get() {
			return this.issues.length === 0;
		}
	});
};
// node_modules/zod/v4/classic/parse.js
var safeParseAsync = /* @__PURE__ */ _safeParseAsync(/*@__PURE__*/ $constructor("ZodError", initializer, void 0, { Parent: Error }));
// node_modules/eventsource-parser/dist/index.js
var ParseError = class extends Error {
	constructor(message, options) {
		super(message), this.name = "ParseError", this.type = options.type, this.field = options.field, this.value = options.value, this.line = options.line;
	}
};
var LF = 10, CR = 13, SPACE = 32;
function noop(_arg) {}
function createParser(config) {
	if (typeof config == "function") throw new TypeError("`config` must be an object, got a function instead. Did you mean `createParser({onEvent: fn})`?");
	const { onEvent = noop, onError = noop, onRetry = noop, onComment, maxBufferSize } = config, pendingFragments = [];
	let pendingFragmentsLength = 0, isFirstChunk = !0, id, data = "", dataLines = 0, eventType, terminated = !1;
	function feed(chunk) {
		if (terminated) throw new Error("Cannot feed parser: it was terminated after exceeding the configured max buffer size. Call `reset()` to resume parsing.");
		if (isFirstChunk && (isFirstChunk = !1, chunk.charCodeAt(0) === 239 && chunk.charCodeAt(1) === 187 && chunk.charCodeAt(2) === 191 && (chunk = chunk.slice(3))), pendingFragments.length === 0) {
			const trailing2 = processLines(chunk);
			trailing2 !== "" && (pendingFragments.push(trailing2), pendingFragmentsLength = trailing2.length), checkBufferSize();
			return;
		}
		if (chunk.indexOf(`
`) === -1 && chunk.indexOf("\r") === -1) {
			pendingFragments.push(chunk), pendingFragmentsLength += chunk.length, checkBufferSize();
			return;
		}
		pendingFragments.push(chunk);
		const input = pendingFragments.join("");
		pendingFragments.length = 0, pendingFragmentsLength = 0;
		const trailing = processLines(input);
		trailing !== "" && (pendingFragments.push(trailing), pendingFragmentsLength = trailing.length), checkBufferSize();
	}
	function checkBufferSize() {
		maxBufferSize !== void 0 && (pendingFragmentsLength + data.length <= maxBufferSize || (terminated = !0, pendingFragments.length = 0, pendingFragmentsLength = 0, id = void 0, data = "", dataLines = 0, eventType = void 0, onError(new ParseError(`Buffered data exceeded max buffer size of ${maxBufferSize} characters`, { type: "max-buffer-size-exceeded" }))));
	}
	function processLines(chunk) {
		let searchIndex = 0;
		if (chunk.indexOf("\r") === -1) {
			let lfIndex = chunk.indexOf(`
`, searchIndex);
			for (; lfIndex !== -1;) {
				if (searchIndex === lfIndex) {
					dataLines > 0 && onEvent({
						id,
						event: eventType,
						data
					}), id = void 0, data = "", dataLines = 0, eventType = void 0, searchIndex = lfIndex + 1, lfIndex = chunk.indexOf(`
`, searchIndex);
					continue;
				}
				const firstCharCode = chunk.charCodeAt(searchIndex);
				if (isDataPrefix(chunk, searchIndex, firstCharCode)) {
					const valueStart = chunk.charCodeAt(searchIndex + 5) === SPACE ? searchIndex + 6 : searchIndex + 5, value = chunk.slice(valueStart, lfIndex);
					if (dataLines === 0 && chunk.charCodeAt(lfIndex + 1) === LF) {
						onEvent({
							id,
							event: eventType,
							data: value
						}), id = void 0, data = "", eventType = void 0, searchIndex = lfIndex + 2, lfIndex = chunk.indexOf(`
`, searchIndex);
						continue;
					}
					data = dataLines === 0 ? value : `${data}
${value}`, dataLines++;
				} else isEventPrefix(chunk, searchIndex, firstCharCode) ? eventType = chunk.slice(chunk.charCodeAt(searchIndex + 6) === SPACE ? searchIndex + 7 : searchIndex + 6, lfIndex) || void 0 : parseLine(chunk, searchIndex, lfIndex);
				searchIndex = lfIndex + 1, lfIndex = chunk.indexOf(`
`, searchIndex);
			}
			return chunk.slice(searchIndex);
		}
		for (; searchIndex < chunk.length;) {
			const crIndex = chunk.indexOf("\r", searchIndex), lfIndex = chunk.indexOf(`
`, searchIndex);
			let lineEnd = -1;
			if (crIndex !== -1 && lfIndex !== -1 ? lineEnd = crIndex < lfIndex ? crIndex : lfIndex : crIndex !== -1 ? crIndex === chunk.length - 1 ? lineEnd = -1 : lineEnd = crIndex : lfIndex !== -1 && (lineEnd = lfIndex), lineEnd === -1) break;
			parseLine(chunk, searchIndex, lineEnd), searchIndex = lineEnd + 1, chunk.charCodeAt(searchIndex - 1) === CR && chunk.charCodeAt(searchIndex) === LF && searchIndex++;
		}
		return chunk.slice(searchIndex);
	}
	function parseLine(chunk, start, end) {
		if (start === end) {
			dispatchEvent();
			return;
		}
		const firstCharCode = chunk.charCodeAt(start);
		if (isDataPrefix(chunk, start, firstCharCode)) {
			const valueStart = chunk.charCodeAt(start + 5) === SPACE ? start + 6 : start + 5, value2 = chunk.slice(valueStart, end);
			data = dataLines === 0 ? value2 : `${data}
${value2}`, dataLines++;
			return;
		}
		if (isEventPrefix(chunk, start, firstCharCode)) {
			eventType = chunk.slice(chunk.charCodeAt(start + 6) === SPACE ? start + 7 : start + 6, end) || void 0;
			return;
		}
		if (firstCharCode === 105 && chunk.charCodeAt(start + 1) === 100 && chunk.charCodeAt(start + 2) === 58) {
			const value2 = chunk.slice(chunk.charCodeAt(start + 3) === SPACE ? start + 4 : start + 3, end);
			value2.includes("\0") || (id = value2);
			return;
		}
		if (firstCharCode === 58) {
			if (onComment) {
				const line2 = chunk.slice(start, end);
				onComment(line2.slice(chunk.charCodeAt(start + 1) === SPACE ? 2 : 1));
			}
			return;
		}
		const line = chunk.slice(start, end), fieldSeparatorIndex = line.indexOf(":");
		if (fieldSeparatorIndex === -1) {
			processField(line, "", line);
			return;
		}
		const field = line.slice(0, fieldSeparatorIndex), offset = line.charCodeAt(fieldSeparatorIndex + 1) === SPACE ? 2 : 1;
		processField(field, line.slice(fieldSeparatorIndex + offset), line);
	}
	function processField(field, value, line) {
		switch (field) {
			case "event":
				eventType = value || void 0;
				break;
			case "data":
				data = dataLines === 0 ? value : `${data}
${value}`, dataLines++;
				break;
			case "id":
				value.includes("\0") || (id = value);
				break;
			case "retry":
				/^\d+$/.test(value) ? onRetry(parseInt(value, 10)) : onError(new ParseError(`Invalid \`retry\` value: "${value}"`, {
					type: "invalid-retry",
					value,
					line
				}));
				break;
			default: onError(new ParseError(`Unknown field "${field.length > 20 ? `${field.slice(0, 20)}\u2026` : field}"`, {
				type: "unknown-field",
				field,
				value,
				line
			}));
		}
	}
	function dispatchEvent() {
		dataLines > 0 && onEvent({
			id,
			event: eventType,
			data
		}), id = void 0, data = "", dataLines = 0, eventType = void 0;
	}
	function reset(options = {}) {
		if (options.consume && pendingFragments.length > 0) {
			const incompleteLine = pendingFragments.join("");
			parseLine(incompleteLine, 0, incompleteLine.length);
		}
		isFirstChunk = !0, id = void 0, data = "", dataLines = 0, eventType = void 0, pendingFragments.length = 0, pendingFragmentsLength = 0, terminated = !1;
	}
	return {
		feed,
		reset
	};
}
function isDataPrefix(chunk, i, firstCharCode) {
	return firstCharCode === 100 && chunk.charCodeAt(i + 1) === 97 && chunk.charCodeAt(i + 2) === 116 && chunk.charCodeAt(i + 3) === 97 && chunk.charCodeAt(i + 4) === 58;
}
function isEventPrefix(chunk, i, firstCharCode) {
	return firstCharCode === 101 && chunk.charCodeAt(i + 1) === 118 && chunk.charCodeAt(i + 2) === 101 && chunk.charCodeAt(i + 3) === 110 && chunk.charCodeAt(i + 4) === 116 && chunk.charCodeAt(i + 5) === 58;
}
// node_modules/eventsource-parser/dist/stream.js
var EventSourceParserStream = class extends TransformStream {
	constructor({ onError, onRetry, onComment, maxBufferSize } = {}) {
		let parser;
		super({
			start(controller) {
				parser = createParser({
					onEvent: (event) => {
						controller.enqueue(event);
					},
					onError(error) {
						typeof onError == "function" && onError(error), (onError === "terminate" || error.type === "max-buffer-size-exceeded") && controller.error(error);
					},
					onRetry,
					onComment,
					maxBufferSize
				});
			},
			transform(chunk) {
				parser.feed(chunk);
			}
		});
	}
};
// node_modules/@ai-sdk/provider-utils/dist/validate-5f20661f.js
/**
* Used to mark schemas so we can support both Zod and custom schemas.
*/
var schemaSymbol = Symbol.for("vercel.ai.schema");
/**
* Creates a schema with deferred creation.
* This is important to reduce the startup time of the library
* and to avoid initializing unused validators.
*
* @param createValidator A function that creates a schema.
* @returns A function that returns a schema.
*/
function lazySchema(createSchema) {
	let schema;
	return () => {
		if (schema == null) schema = createSchema();
		return schema;
	};
}
/**
* Create a schema using a JSON Schema.
*
* @param jsonSchema The JSON Schema for the schema.
* @param options.validate Optional. A validation function for the schema.
*/
function jsonSchema(jsonSchema, { validate } = {}) {
	return {
		[schemaSymbol]: true,
		_type: void 0,
		get jsonSchema() {
			if (typeof jsonSchema === "function") jsonSchema = jsonSchema();
			return jsonSchema;
		},
		validate
	};
}
function isSchema(value) {
	return typeof value === "object" && value !== null && schemaSymbol in value && value[schemaSymbol] === true && "jsonSchema" in value && "validate" in value;
}
function isZod4Schema(zodSchema) {
	return "_zod" in zodSchema;
}
function ensureZod4DefaultLocale() {
	if (!config().localeError) config(en_default());
}
async function validateZod4Schema(zodSchema, value) {
	ensureZod4DefaultLocale();
	const result = await safeParseAsync(zodSchema, value);
	return result.success ? {
		success: true,
		value: result.data
	} : {
		success: false,
		error: result.error
	};
}
async function validateZod3Schema(zodSchema, value) {
	const result = await zodSchema.safeParseAsync(value);
	return result.success ? {
		success: true,
		value: result.data
	} : {
		success: false,
		error: result.error
	};
}
async function validateStandardSchema(standardSchema, value) {
	const result = await standardSchema["~standard"].validate(value);
	return result.issues === void 0 && "value" in result ? {
		success: true,
		value: result.value
	} : {
		success: false,
		error: new TypeValidationError({
			value,
			cause: result.issues
		})
	};
}
function isStandardSchema(value) {
	return (typeof value === "object" || typeof value === "function") && value !== null && "~standard" in value && typeof value["~standard"] === "object" && value["~standard"] !== null;
}
/**
* Validates a value against any `FlexibleSchema` without pulling in JSON Schema
* converters (`zod3ToJsonSchema`, `zod/v4/core` `toJSONSchema`).
*/
async function validateFlexibleSchema(schema, value) {
	if (isSchema(schema)) return schema.validate == null ? {
		success: true,
		value
	} : schema.validate(value);
	if (isStandardSchema(schema)) {
		if (schema["~standard"].vendor === "zod") {
			const zodCandidate = schema;
			return isZod4Schema(zodCandidate) ? validateZod4Schema(zodCandidate, value) : validateZod3Schema(zodCandidate, value);
		}
		return validateStandardSchema(schema, value);
	}
	if (typeof schema === "function") {
		const resolved = schema();
		if (!isSchema(resolved)) return {
			success: false,
			error: new TypeValidationError({
				value,
				cause: /* @__PURE__ */ new Error("Invalid lazy schema.")
			})
		};
		return resolved.validate == null ? {
			success: true,
			value
		} : resolved.validate(value);
	}
	return {
		success: false,
		error: new TypeValidationError({
			value,
			cause: /* @__PURE__ */ new Error("Invalid schema.")
		})
	};
}
/**
* Validates the types of an unknown object using a schema and
* return a strongly-typed object.
*
* @template T - The type of the object to validate.
* @param {string} options.value - The object to validate.
* @param {Validator<T>} options.schema - The schema to use for validating the JSON.
* @param {TypeValidationContext} options.context - Optional context about what is being validated.
* @returns {Promise<T>} - The typed object.
*/
async function validateTypes({ value, schema, context }) {
	const result = await safeValidateTypes({
		value,
		schema,
		context
	});
	if (!result.success) throw TypeValidationError.wrap({
		value,
		cause: result.error,
		context
	});
	return result.value;
}
/**
* Safely validates the types of an unknown object using a schema and
* return a strongly-typed object.
*
* @template T - The type of the object to validate.
* @param {string} options.value - The JSON object to validate.
* @param {Validator<T>} options.schema - The schema to use for validating the JSON.
* @param {TypeValidationContext} options.context - Optional context about what is being validated.
* @returns An object with either a `success` flag and the parsed and typed data, or a `success` flag and an error object.
*/
async function safeValidateTypes({ value, schema, context }) {
	try {
		const result = await validateFlexibleSchema(schema, value);
		if (result.success) return {
			success: true,
			value: result.value,
			rawValue: value
		};
		return {
			success: false,
			error: TypeValidationError.wrap({
				value,
				cause: result.error,
				context
			}),
			rawValue: value
		};
	} catch (error) {
		return {
			success: false,
			error: TypeValidationError.wrap({
				value,
				cause: error,
				context
			}),
			rawValue: value
		};
	}
}
async function safeParseJSON({ text, schema }) {
	try {
		const value = secureJsonParse(text);
		if (schema == null) return {
			success: true,
			value,
			rawValue: value
		};
		return await safeValidateTypes({
			value,
			schema
		});
	} catch (error) {
		return {
			success: false,
			error: JSONParseError.isInstance(error) ? error : new JSONParseError({
				text,
				cause: error
			}),
			rawValue: void 0
		};
	}
}
/**
* Default maximum size of a single event: 64 * 1024 * 1024 characters.
*
* An event is buffered until it is complete, so a stream that never completes
* an event would grow the buffer until the process runs out of memory. With
* this limit, such a stream fails with an error that can be handled instead.
*/
var DEFAULT_MAX_EVENT_SIZE = 67108864;
/**
* Parses a JSON event stream into a stream of parsed JSON objects.
*/
function parseJsonEventStream({ stream, schema, maxEventSize = DEFAULT_MAX_EVENT_SIZE }) {
	return stream.pipeThrough(new TextDecoderStream()).pipeThrough(new EventSourceParserStream({ maxBufferSize: maxEventSize })).pipeThrough(new TransformStream({ async transform({ data }, controller) {
		if (data === "[DONE]") return;
		controller.enqueue(await safeParseJSON({
			text: data,
			schema
		}));
	} }));
}
// node_modules/zod/v4/mini/schemas.js
var ZodMiniType = /*@__PURE__*/ $constructor("ZodMiniType", (inst, def) => {
	if (!inst._zod) throw new Error("Uninitialized schema in ZodMiniType.");
	$ZodType.init(inst, def);
	inst.def = def;
	inst.type = def.type;
}, {
	get with() {
		return this.check;
	},
	set with(value) {
		own(this, "with", value);
	},
	parse(data, params) {
		return parse(this, data, params, { callee: this.parse });
	},
	parseAsync(data, params) {
		return parseAsync(this, data, params, { callee: this.parseAsync });
	},
	safeParse(data, params) {
		return safeParse(this, data, params);
	},
	safeParseAsync(data, params) {
		return safeParseAsync$1(this, data, params);
	},
	check(...checks) {
		const def = this.def;
		return this.clone({
			...def,
			checks: [...def.checks ?? [], ...checks.map((ch) => typeof ch === "function" ? { _zod: {
				check: ch,
				def: { check: "custom" },
				onattach: []
			} } : ch)]
		}, { parent: true });
	},
	clone(_def, params) {
		return clone(this, _def, params);
	},
	brand() {
		return this;
	},
	register(reg, meta) {
		reg.add(this, meta);
		return this;
	},
	apply(fn, ...args) {
		return args.length === 0 ? fn(this) : fn(this, ...args);
	}
});
var ZodMiniString = /*@__PURE__*/ $constructor("ZodMiniString", (inst, def) => {
	$ZodString.init(inst, def);
	ZodMiniType.init(inst, def);
});
// @__NO_SIDE_EFFECTS__
function string(params) {
	return /* @__PURE__ */ _string(ZodMiniString, params);
}
var ZodMiniNumber = /*@__PURE__*/ $constructor("ZodMiniNumber", (inst, def) => {
	$ZodNumber.init(inst, def);
	ZodMiniType.init(inst, def);
});
// @__NO_SIDE_EFFECTS__
function number(params) {
	return /* @__PURE__ */ _number(ZodMiniNumber, params);
}
var ZodMiniNumberFormat = /*@__PURE__*/ $constructor("ZodMiniNumberFormat", (inst, def) => {
	$ZodNumberFormat.init(inst, def);
	ZodMiniNumber.init(inst, def);
});
function int(params) {
	return /* @__PURE__ */ _int(ZodMiniNumberFormat, params);
}
var ZodMiniBoolean = /*@__PURE__*/ $constructor("ZodMiniBoolean", (inst, def) => {
	$ZodBoolean.init(inst, def);
	ZodMiniType.init(inst, def);
});
// @__NO_SIDE_EFFECTS__
function boolean(params) {
	return /* @__PURE__ */ _boolean(ZodMiniBoolean, params);
}
var ZodMiniUnknown = /*@__PURE__*/ $constructor("ZodMiniUnknown", (inst, def) => {
	$ZodUnknown.init(inst, def);
	ZodMiniType.init(inst, def);
});
// @__NO_SIDE_EFFECTS__
function unknown() {
	return /* @__PURE__ */ _unknown(ZodMiniUnknown);
}
var ZodMiniArray = /*@__PURE__*/ $constructor("ZodMiniArray", (inst, def) => {
	$ZodArray.init(inst, def);
	ZodMiniType.init(inst, def);
});
// @__NO_SIDE_EFFECTS__
function array(element, params) {
	return new ZodMiniArray({
		type: "array",
		element,
		...normalizeParams(params)
	});
}
var ZodMiniObject = /*@__PURE__*/ $constructor("ZodMiniObject", (inst, def) => {
	$ZodObject.init(inst, def);
	ZodMiniType.init(inst, def);
	installLazyProp(inst, "shape", (self) => self._zod.def.shape, false);
});
// @__NO_SIDE_EFFECTS__
function object(shape, params) {
	return new ZodMiniObject({
		type: "object",
		shape: shape ?? {},
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function looseObject(shape, params) {
	return new ZodMiniObject({
		type: "object",
		shape,
		catchall: /* @__PURE__ */ unknown(),
		...normalizeParams(params)
	});
}
var ZodMiniUnion = /*@__PURE__*/ $constructor("ZodMiniUnion", (inst, def) => {
	$ZodUnion.init(inst, def);
	ZodMiniType.init(inst, def);
});
// @__NO_SIDE_EFFECTS__
function union(options, params) {
	return new ZodMiniUnion({
		type: "union",
		options,
		...normalizeParams(params)
	});
}
var ZodMiniDiscriminatedUnion = /*@__PURE__*/ $constructor("ZodMiniDiscriminatedUnion", (inst, def) => {
	$ZodDiscriminatedUnion.init(inst, def);
	ZodMiniType.init(inst, def);
});
// @__NO_SIDE_EFFECTS__
function discriminatedUnion(discriminator, options, params) {
	return new ZodMiniDiscriminatedUnion({
		type: "union",
		options,
		discriminator,
		...normalizeParams(params)
	});
}
var ZodMiniRecord = /*@__PURE__*/ $constructor("ZodMiniRecord", (inst, def) => {
	$ZodRecord.init(inst, def);
	ZodMiniType.init(inst, def);
});
// @__NO_SIDE_EFFECTS__
function record(keyType, valueType, params) {
	if (!valueType || !valueType._zod) return new ZodMiniRecord({
		type: "record",
		keyType: /* @__PURE__ */ string(),
		valueType: keyType,
		...normalizeParams(valueType)
	});
	return new ZodMiniRecord({
		type: "record",
		keyType,
		valueType,
		...normalizeParams(params)
	});
}
var ZodMiniEnum = /*@__PURE__*/ $constructor("ZodMiniEnum", (inst, def) => {
	$ZodEnum.init(inst, def);
	ZodMiniType.init(inst, def);
	inst.options = [...inst._zod.values];
});
// @__NO_SIDE_EFFECTS__
function _enum(values, params) {
	return new ZodMiniEnum({
		type: "enum",
		entries: Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values,
		...normalizeParams(params)
	});
}
var ZodMiniLiteral = /*@__PURE__*/ $constructor("ZodMiniLiteral", (inst, def) => {
	$ZodLiteral.init(inst, def);
	ZodMiniType.init(inst, def);
});
// @__NO_SIDE_EFFECTS__
function literal(value, params) {
	return new ZodMiniLiteral({
		type: "literal",
		values: Array.isArray(value) ? value : [value],
		...normalizeParams(params)
	});
}
var ZodMiniTransform = /*@__PURE__*/ $constructor("ZodMiniTransform", (inst, def) => {
	$ZodTransform.init(inst, def);
	ZodMiniType.init(inst, def);
});
// @__NO_SIDE_EFFECTS__
function transform(fn) {
	return new ZodMiniTransform({
		type: "transform",
		transform: fn
	});
}
var ZodMiniOptional = /*@__PURE__*/ $constructor("ZodMiniOptional", (inst, def) => {
	$ZodOptional.init(inst, def);
	ZodMiniType.init(inst, def);
});
// @__NO_SIDE_EFFECTS__
function optional(innerType) {
	return new ZodMiniOptional({
		type: "optional",
		innerType
	});
}
var ZodMiniPipe = /*@__PURE__*/ $constructor("ZodMiniPipe", (inst, def) => {
	$ZodPipe.init(inst, def);
	ZodMiniType.init(inst, def);
});
// @__NO_SIDE_EFFECTS__
function pipe(in_, out) {
	return new ZodMiniPipe({
		type: "pipe",
		in: in_,
		out
	});
}
var ZodMiniCustom = /*@__PURE__*/ $constructor("ZodMiniCustom", (inst, def) => {
	$ZodCustom.init(inst, def);
	ZodMiniType.init(inst, def);
});
// @__NO_SIDE_EFFECTS__
function custom(fn, _params) {
	return /* @__PURE__ */ _custom(ZodMiniCustom, fn ?? (() => true), _params);
}
// node_modules/ai/dist/helpers-a8eda3ea.js
var name$19 = "AI_InvalidArgumentError";
var marker$19 = `vercel.ai.error.${name$19}`;
var symbol$19 = Symbol.for(marker$19);
var InvalidArgumentError = class extends AISDKError {
	constructor({ parameter, value, message }) {
		super({
			name: name$19,
			message: `Invalid argument for parameter ${parameter}: ${message}`
		});
		this[symbol$19] = true;
		this.parameter = parameter;
		this.value = value;
	}
	static isInstance(error) {
		return AISDKError.hasMarker(error, marker$19);
	}
};
var name$1 = "AI_UIMessageStreamError";
var marker$1 = `vercel.ai.error.${name$1}`;
var symbol$1 = Symbol.for(marker$1);
/**
* Error thrown when a UI message stream reports an error or contains invalid
* or out-of-sequence chunks.
*
* This typically occurs when:
* - An error chunk is received
* - A delta chunk is received without a corresponding start chunk
* - An end chunk is received without a corresponding start chunk
* - A tool invocation is not found for the given toolCallId
*
* @see https://ai-sdk.dev/docs/reference/ai-sdk-errors/ai-ui-message-stream-error
*/
var UIMessageStreamError = class extends AISDKError {
	constructor({ chunkType, chunkId, message }) {
		super({
			name: name$1,
			message
		});
		this[symbol$1] = true;
		this.chunkType = chunkType;
		this.chunkId = chunkId;
	}
	static isInstance(error) {
		return AISDKError.hasMarker(error, marker$1);
	}
};
/**
* Deeply merges two objects together.
* - Properties from the `overrides` object override those in the `base` object with the same key.
* - For nested objects, the merge is performed recursively (deep merge).
* - Arrays are replaced, not merged.
* - Primitive values are replaced.
* - If both `base` and `overrides` are undefined, returns undefined.
* - If one of `base` or `overrides` is undefined, returns the other.
*
* @param base The target object to merge into
* @param overrides The source object to merge from
* @returns A new object with the merged properties, or undefined if both inputs are undefined
*/
function mergeObjects(base, overrides) {
	if (base === void 0 && overrides === void 0) return;
	if (base === void 0) return overrides;
	if (overrides === void 0) return base;
	const result = { ...base };
	for (const key in overrides) {
		if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
		if (Object.prototype.hasOwnProperty.call(overrides, key)) {
			const overridesValue = overrides[key];
			if (overridesValue === void 0) continue;
			const baseValue = key in base ? base[key] : void 0;
			const isSourceObject = overridesValue !== null && typeof overridesValue === "object" && !Array.isArray(overridesValue) && !(overridesValue instanceof Date) && !(overridesValue instanceof RegExp);
			const isTargetObject = baseValue !== null && baseValue !== void 0 && typeof baseValue === "object" && !Array.isArray(baseValue) && !(baseValue instanceof Date) && !(baseValue instanceof RegExp);
			if (isSourceObject && isTargetObject) result[key] = mergeObjects(baseValue, overridesValue);
			else result[key] = overridesValue;
		}
	}
	return result;
}
function fixJson(input) {
	const stack = ["ROOT"];
	let lastValidIndex = -1;
	let literalStart = null;
	let unicodeEscapeDigits = 0;
	function isHexDigit(char) {
		return char >= "0" && char <= "9" || char >= "A" && char <= "F" || char >= "a" && char <= "f";
	}
	function processValueStart(char, i, swapState) {
		switch (char) {
			case "\"":
				lastValidIndex = i;
				stack.pop();
				stack.push(swapState);
				stack.push("INSIDE_STRING");
				break;
			case "f":
			case "t":
			case "n":
				lastValidIndex = i;
				literalStart = i;
				stack.pop();
				stack.push(swapState);
				stack.push("INSIDE_LITERAL");
				break;
			case "-":
				stack.pop();
				stack.push(swapState);
				stack.push("INSIDE_NUMBER");
				break;
			case "0":
			case "1":
			case "2":
			case "3":
			case "4":
			case "5":
			case "6":
			case "7":
			case "8":
			case "9":
				lastValidIndex = i;
				stack.pop();
				stack.push(swapState);
				stack.push("INSIDE_NUMBER");
				break;
			case "{":
				lastValidIndex = i;
				stack.pop();
				stack.push(swapState);
				stack.push("INSIDE_OBJECT_START");
				break;
			case "[":
				lastValidIndex = i;
				stack.pop();
				stack.push(swapState);
				stack.push("INSIDE_ARRAY_START");
		}
	}
	function processAfterObjectValue(char, i) {
		switch (char) {
			case ",":
				stack.pop();
				stack.push("INSIDE_OBJECT_AFTER_COMMA");
				break;
			case "}":
				lastValidIndex = i;
				stack.pop();
		}
	}
	function processAfterArrayValue(char, i) {
		switch (char) {
			case ",":
				stack.pop();
				stack.push("INSIDE_ARRAY_AFTER_COMMA");
				break;
			case "]":
				lastValidIndex = i;
				stack.pop();
		}
	}
	for (let i = 0; i < input.length; i++) {
		const char = input[i];
		switch (stack[stack.length - 1]) {
			case "ROOT":
				processValueStart(char, i, "FINISH");
				break;
			case "INSIDE_OBJECT_START":
				switch (char) {
					case "\"":
						stack.pop();
						stack.push("INSIDE_OBJECT_KEY");
						break;
					case "}":
						lastValidIndex = i;
						stack.pop();
				}
				break;
			case "INSIDE_OBJECT_AFTER_COMMA":
				switch (char) {
					case "\"":
						stack.pop();
						stack.push("INSIDE_OBJECT_KEY");
				}
				break;
			case "INSIDE_OBJECT_KEY":
				switch (char) {
					case "\"":
						stack.pop();
						stack.push("INSIDE_OBJECT_AFTER_KEY");
				}
				break;
			case "INSIDE_OBJECT_AFTER_KEY":
				switch (char) {
					case ":":
						stack.pop();
						stack.push("INSIDE_OBJECT_BEFORE_VALUE");
				}
				break;
			case "INSIDE_OBJECT_BEFORE_VALUE":
				processValueStart(char, i, "INSIDE_OBJECT_AFTER_VALUE");
				break;
			case "INSIDE_OBJECT_AFTER_VALUE":
				processAfterObjectValue(char, i);
				break;
			case "INSIDE_STRING":
				switch (char) {
					case "\"":
						stack.pop();
						lastValidIndex = i;
						break;
					case "\\":
						stack.push("INSIDE_STRING_ESCAPE");
						break;
					default: lastValidIndex = i;
				}
				break;
			case "INSIDE_ARRAY_START":
				switch (char) {
					case "]":
						lastValidIndex = i;
						stack.pop();
						break;
					default: processValueStart(char, i, "INSIDE_ARRAY_AFTER_VALUE");
				}
				break;
			case "INSIDE_ARRAY_AFTER_VALUE":
				switch (char) {
					case ",":
						stack.pop();
						stack.push("INSIDE_ARRAY_AFTER_COMMA");
						break;
					case "]":
						lastValidIndex = i;
						stack.pop();
						break;
					default: lastValidIndex = i;
				}
				break;
			case "INSIDE_ARRAY_AFTER_COMMA":
				processValueStart(char, i, "INSIDE_ARRAY_AFTER_VALUE");
				break;
			case "INSIDE_STRING_ESCAPE":
				stack.pop();
				if (char === "u") {
					unicodeEscapeDigits = 0;
					stack.push("INSIDE_STRING_UNICODE_ESCAPE");
				} else lastValidIndex = i;
				break;
			case "INSIDE_STRING_UNICODE_ESCAPE":
				if (isHexDigit(char)) {
					unicodeEscapeDigits++;
					if (unicodeEscapeDigits === 4) {
						stack.pop();
						lastValidIndex = i;
					}
				}
				break;
			case "INSIDE_NUMBER":
				switch (char) {
					case "0":
					case "1":
					case "2":
					case "3":
					case "4":
					case "5":
					case "6":
					case "7":
					case "8":
					case "9":
						lastValidIndex = i;
						break;
					case "e":
					case "E":
					case "-":
					case ".": break;
					case ",":
						stack.pop();
						if (stack[stack.length - 1] === "INSIDE_ARRAY_AFTER_VALUE") processAfterArrayValue(char, i);
						if (stack[stack.length - 1] === "INSIDE_OBJECT_AFTER_VALUE") processAfterObjectValue(char, i);
						break;
					case "}":
						stack.pop();
						if (stack[stack.length - 1] === "INSIDE_OBJECT_AFTER_VALUE") processAfterObjectValue(char, i);
						break;
					case "]":
						stack.pop();
						if (stack[stack.length - 1] === "INSIDE_ARRAY_AFTER_VALUE") processAfterArrayValue(char, i);
						break;
					default: stack.pop();
				}
				break;
			case "INSIDE_LITERAL": {
				const partialLiteral = input.substring(literalStart, i + 1);
				if (!"false".startsWith(partialLiteral) && !"true".startsWith(partialLiteral) && !"null".startsWith(partialLiteral)) {
					stack.pop();
					if (stack[stack.length - 1] === "INSIDE_OBJECT_AFTER_VALUE") processAfterObjectValue(char, i);
					else if (stack[stack.length - 1] === "INSIDE_ARRAY_AFTER_VALUE") processAfterArrayValue(char, i);
				} else lastValidIndex = i;
				break;
			}
		}
	}
	let result = input.slice(0, lastValidIndex + 1);
	for (let i = stack.length - 1; i >= 0; i--) switch (stack[i]) {
		case "INSIDE_STRING":
			result += "\"";
			break;
		case "INSIDE_OBJECT_KEY":
		case "INSIDE_OBJECT_AFTER_KEY":
		case "INSIDE_OBJECT_AFTER_COMMA":
		case "INSIDE_OBJECT_START":
		case "INSIDE_OBJECT_BEFORE_VALUE":
		case "INSIDE_OBJECT_AFTER_VALUE":
			result += "}";
			break;
		case "INSIDE_ARRAY_START":
		case "INSIDE_ARRAY_AFTER_COMMA":
		case "INSIDE_ARRAY_AFTER_VALUE":
			result += "]";
			break;
		case "INSIDE_LITERAL": {
			const partialLiteral = input.substring(literalStart, input.length);
			if ("true".startsWith(partialLiteral)) result += "true".slice(partialLiteral.length);
			else if ("false".startsWith(partialLiteral)) result += "false".slice(partialLiteral.length);
			else if ("null".startsWith(partialLiteral)) result += "null".slice(partialLiteral.length);
		}
	}
	return result;
}
async function parsePartialJson(jsonText) {
	if (jsonText === void 0) return {
		value: void 0,
		state: "undefined-input"
	};
	let result = await safeParseJSON({ text: jsonText });
	if (result.success) return {
		value: result.value,
		state: "successful-parse"
	};
	result = await safeParseJSON({ text: fixJson(jsonText) });
	if (result.success) return {
		value: result.value,
		state: "repaired-parse"
	};
	return {
		value: void 0,
		state: "failed-parse"
	};
}
new TextEncoder();
var invalid = Symbol("invalid");
/**
* Validates that a value is a JSON value: `null`, a string, a finite number, a
* boolean, an array of JSON values, or a plain object with JSON values.
*
* The value is validated in a single pass that does not allocate memory for
* its valid parts, so that validating untrusted input costs little more than
* the input itself. A recursive union schema tries (and reports the issues of)
* every alternative for every nested value and returns a copy of the value.
*
* It accepts the same values as a record schema of JSON values, except that a
* JSON value cannot contain itself:
*
* - Object properties can be `undefined`. Array elements cannot.
* - Objects must be plain objects without enumerable symbol keys.
* - Own `__proto__` keys are removed. Only the objects with such a key and the
*   arrays and objects that contain them are copied. Everything else is
*   returned as is.
*
* @returns The JSON value, or the path to the first invalid value.
*/
function normalizeJsonValue(value) {
	const path = [];
	const normalized = normalize(value, path, /* @__PURE__ */ new Set());
	return normalized === invalid ? {
		success: false,
		path
	} : {
		success: true,
		value: normalized
	};
}
/**
* Returns the normalized value, or `invalid` with the path to the invalid
* value in `path`.
*
* @param ancestors - The arrays and objects that contain `value`. Tracking
* them instead of all visited values detects cycles with memory proportional
* to the nesting depth.
*/
function normalize(value, path, ancestors) {
	switch (typeof value) {
		case "string":
		case "boolean": return value;
		case "number": return Number.isFinite(value) ? value : invalid;
		case "object": {
			if (value === null) return value;
			if (ancestors.has(value)) return invalid;
			ancestors.add(value);
			const normalized = Array.isArray(value) ? normalizeArray(value, path, ancestors) : normalizeObject(value, path, ancestors);
			ancestors.delete(value);
			return normalized;
		}
		default: return invalid;
	}
}
function normalizeArray(array, path, ancestors) {
	let copy;
	for (let index = 0; index < array.length; index++) {
		const element = array[index];
		path.push(index);
		const normalized = normalize(element, path, ancestors);
		if (normalized === invalid) return invalid;
		path.pop();
		if (copy != null) copy.push(normalized);
		else if (normalized !== element) {
			copy = array.slice(0, index);
			copy.push(normalized);
		}
	}
	return copy ?? array;
}
function normalizeObject(object, path, ancestors) {
	if (!isPlainObject(object) || hasEnumerableSymbolKey(object)) return invalid;
	const keys = Object.keys(object);
	let copy;
	for (let index = 0; index < keys.length; index++) {
		const key = keys[index];
		if (key === "__proto__") {
			copy ??= copyProperties(object, keys, index);
			continue;
		}
		const property = object[key];
		let normalized = property;
		if (property !== void 0) {
			path.push(key);
			normalized = normalize(property, path, ancestors);
			if (normalized === invalid) return invalid;
			path.pop();
		}
		if (copy != null) copy[key] = normalized;
		else if (normalized !== property) {
			copy = copyProperties(object, keys, index);
			copy[key] = normalized;
		}
	}
	return copy ?? object;
}
/**
* Copies the properties of the first `count` keys, which are known to be valid.
*/
function copyProperties(object, keys, count) {
	const copy = {};
	for (let index = 0; index < count; index++) copy[keys[index]] = object[keys[index]];
	return copy;
}
/**
* Same check as record schemas, which accepts plain objects from other realms
* and objects without a prototype.
*/
function isPlainObject(object) {
	const constructor = object.constructor;
	if (typeof constructor !== "function") return true;
	const prototype = constructor.prototype;
	return prototype !== null && typeof prototype === "object" && Object.prototype.hasOwnProperty.call(prototype, "isPrototypeOf");
}
function hasEnumerableSymbolKey(object) {
	const symbols = Object.getOwnPropertySymbols(object);
	for (let index = 0; index < symbols.length; index++) if (Object.prototype.propertyIsEnumerable.call(object, symbols[index])) return true;
	return false;
}
/**
* Creates a string-keyed map without an object prototype.
*
* Use this for lookup tables keyed by IDs or names that may come from outside
* the SDK, such as streamed chunk IDs or tool call IDs. Unlike `{}`, these maps
* do not inherit `__proto__`, `constructor`, or other Object prototype members,
* so a missing untrusted key cannot resolve to a shared prototype object.
*/
function createIdMap() {
	return Object.create(null);
}
/**
* Check if a message part is a static tool part.
*
* Static tools are tools for which the types are known at development time.
*/
function isStaticToolUIPart(part) {
	return part.type.startsWith("tool-");
}
/**
* Check if a message part is a dynamic tool part.
*
* Dynamic tools are tools for which the input and output types are unknown.
*/
function isDynamicToolUIPart(part) {
	return part.type === "dynamic-tool";
}
/**
* Check if a message part is a tool part.
*
* Tool parts are either static or dynamic tools.
*
* Use `isStaticToolUIPart` or `isDynamicToolUIPart` to check the type of the tool.
*/
function isToolUIPart(part) {
	return isStaticToolUIPart(part) || isDynamicToolUIPart(part);
}
/**
* Returns the name of the static tool.
*
* The possible values are the keys of the tool set.
*/
function getStaticToolName(part) {
	return part.type.split("-").slice(1).join("-");
}
/**
* Consumes a ReadableStream until it's fully read.
*
* This function reads the stream chunk by chunk until the stream is exhausted.
* It doesn't process or return the data from the stream; it simply ensures
* that the entire stream is read.
*
* @param options - The options for consuming the stream.
* @param options.stream - The ReadableStream to be consumed.
* @param options.onError - Optional callback to handle errors that occur during consumption.
* @returns A promise that resolves when the stream is fully consumed.
*/
async function consumeStream({ stream, onError, abortSignal }) {
	const reader = stream.getReader();
	const cancelOnAbort = () => {
		reader.cancel().catch(() => {});
	};
	if (abortSignal?.aborted) cancelOnAbort();
	else abortSignal?.addEventListener("abort", cancelOnAbort, { once: true });
	try {
		while (true) {
			const { done } = await reader.read();
			if (done) break;
		}
	} catch (error) {
		onError?.(error);
	} finally {
		abortSignal?.removeEventListener("abort", cancelOnAbort);
		reader.releaseLock();
	}
}
/**
* Creates a Promise with externally accessible resolve and reject functions.
*
* @template T - The type of the value that the Promise will resolve to.
* @returns An object containing:
*   - promise: A Promise that can be resolved or rejected externally.
*   - resolve: A function to resolve the Promise with a value of type T.
*   - reject: A function to reject the Promise with an error.
*/
function createResolvablePromise() {
	let resolve;
	let reject;
	return {
		promise: new Promise((res, rej) => {
			resolve = res;
			reject = rej;
		}),
		resolve,
		reject
	};
}
var { atob: atob$1 } = globalThis;
var SerialJobExecutor = class {
	constructor() {
		this.queue = [];
		this.isProcessing = false;
		this.idleWaiters = [];
	}
	async processQueue() {
		if (this.isProcessing) return;
		this.isProcessing = true;
		try {
			while (this.queue.length > 0) {
				await this.queue[0]();
				this.queue.shift();
			}
		} finally {
			this.isProcessing = false;
			for (const resolve of this.idleWaiters.splice(0)) resolve();
		}
	}
	async run(job) {
		return new Promise((resolve, reject) => {
			this.queue.push(async () => {
				try {
					await job();
					resolve();
				} catch (error) {
					reject(error);
				}
			});
			this.processQueue();
		});
	}
	async waitForIdle() {
		if (!this.isProcessing && this.queue.length === 0) return;
		await new Promise((resolve) => {
			this.idleWaiters.push(resolve);
		});
	}
};
async function convertFileListToFileUIParts(files) {
	if (files == null) return [];
	if (!globalThis.FileList || !(files instanceof globalThis.FileList)) throw new UnsupportedFunctionalityError({
		functionality: "FileList",
		message: "FileList is not supported in the current environment"
	});
	return Promise.all(Array.from(files).map(async (file) => {
		const { name, type } = file;
		return {
			type: "file",
			mediaType: type,
			filename: name,
			url: await new Promise((resolve, reject) => {
				const reader = new FileReader();
				reader.onload = (readerEvent) => {
					resolve(readerEvent.target?.result);
				};
				reader.onerror = (error) => reject(error);
				reader.readAsDataURL(file);
			})
		};
	}));
}
// node_modules/ai/dist/zod-mini-7e2be445.js
/**
* Creates an array schema that validates its elements in order and stops at
* the first invalid element.
*
* UI messages are untrusted input. `z.array` validates every element and
* reports the issues of all invalid elements, so the memory and time needed to
* reject an input would grow with the number of invalid elements in it.
*/
function arrayUntilFirstInvalidElement(selectElementSchema) {
	return /* @__PURE__ */ pipe(/* @__PURE__ */ array(/* @__PURE__ */ unknown()), /* @__PURE__ */ transform((elements, context) => {
		const validatedElements = [];
		for (const [index, element] of elements.entries()) {
			const result = safeParse(selectElementSchema(element), element);
			if (!result.success) {
				for (const issue of result.error.issues) context.issues.push({
					...issue,
					path: [index, ...issue.path]
				});
				return NEVER;
			}
			validatedElements.push(result.data);
		}
		return validatedElements;
	}));
}
/** Only text acknowledgements belong here. Final outputs stay on the tool UI part. */
function asyncToolStepFields(providerMetadataSchema) {
	const runningResult = /* @__PURE__ */ object({
		type: /* @__PURE__ */ literal("tool-result"),
		toolCallId: /* @__PURE__ */ string(),
		toolName: /* @__PURE__ */ string(),
		output: /* @__PURE__ */ object({
			type: /* @__PURE__ */ literal("text"),
			value: /* @__PURE__ */ string()
		}),
		providerOptions: /* @__PURE__ */ optional(providerMetadataSchema)
	});
	const id = /* @__PURE__ */ string();
	return {
		runningToolResults: /* @__PURE__ */ optional(arrayUntilFirstInvalidElement(() => runningResult)),
		lateToolCallIds: /* @__PURE__ */ optional(arrayUntilFirstInvalidElement(() => id))
	};
}
/**
* Creates a citation schema that validates the provider metadata of the
* source with the given schema.
*/
function createCitationSchema(providerMetadataSchema) {
	return /* @__PURE__ */ object({
		source: /* @__PURE__ */ discriminatedUnion("sourceType", [/* @__PURE__ */ object({
			type: /* @__PURE__ */ literal("source"),
			sourceType: /* @__PURE__ */ literal("url"),
			id: /* @__PURE__ */ string(),
			url: /* @__PURE__ */ string(),
			title: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
		}), /* @__PURE__ */ object({
			type: /* @__PURE__ */ literal("source"),
			sourceType: /* @__PURE__ */ literal("document"),
			id: /* @__PURE__ */ string(),
			mediaType: /* @__PURE__ */ string(),
			title: /* @__PURE__ */ string(),
			filename: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
		})]),
		startIndex: /* @__PURE__ */ optional((/* @__PURE__ */ number()).check(int()).check(/* @__PURE__ */ _nonnegative())),
		endIndex: /* @__PURE__ */ optional((/* @__PURE__ */ number()).check(int()).check(/* @__PURE__ */ _nonnegative())),
		citedText: /* @__PURE__ */ optional(/* @__PURE__ */ string())
	});
}
/**
* Wraps an internal Zod Mini schema as a validation-only `Schema<T>` without
* pulling in `zodSchema` (which retains `zod3ToJsonSchema` and `toJSONSchema`).
*/
function createMiniValidatorSchema(miniSchema) {
	if (!config().localeError) config(en_default());
	return jsonSchema(() => {
		throw new Error("JSON Schema conversion is not supported for this internal validator.");
	}, { validate: async (value) => {
		const result = await safeParseAsync(miniSchema, value);
		return result.success ? {
			success: true,
			value: result.data
		} : {
			success: false,
			error: result.error
		};
	} });
}
/**
* Creates Zod Mini schemas for untrusted JSON values, tool metadata, and
* provider metadata using single-pass `normalizeJsonValue` validation.
*
* Unlike a recursive `z.lazy(() => z.union(...))` schema, single-pass
* normalization avoids exponential error blowup, cycle stack overflows, and
* prototype-key issues on untrusted UI messages and stream chunks.
*/
function createMiniJsonValueSchemas() {
	const jsonValueSchema = /* @__PURE__ */ pipe(/* @__PURE__ */ unknown(), /* @__PURE__ */ transform((value, context) => {
		const result = normalizeJsonValue(value);
		if (!result.success) {
			context.issues.push({
				code: "custom",
				message: "Invalid JSON value. Expected null, a string, a finite number, a boolean, an array, or an object.",
				input: value,
				path: result.path
			});
			return NEVER;
		}
		return result.value;
	}));
	const validatedJsonValueSchema = /* @__PURE__ */ custom();
	return {
		jsonValueSchema,
		toolMetadataSchema: /* @__PURE__ */ pipe(jsonValueSchema, /* @__PURE__ */ record(/* @__PURE__ */ string(), validatedJsonValueSchema)),
		providerMetadataSchema: /* @__PURE__ */ pipe(jsonValueSchema, /* @__PURE__ */ record(/* @__PURE__ */ string(), /* @__PURE__ */ record(/* @__PURE__ */ string(), validatedJsonValueSchema)))
	};
}
// node_modules/ai/dist/ui-message-chunks-f16dc6ff.js
var uiMessageChunkSchema = lazySchema(() => {
	const { toolMetadataSchema, providerMetadataSchema } = createMiniJsonValueSchemas();
	const citationSchema = createCitationSchema(providerMetadataSchema);
	return createMiniValidatorSchema(/* @__PURE__ */ union([
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("text-start"),
			id: /* @__PURE__ */ string(),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("text-delta"),
			id: /* @__PURE__ */ string(),
			delta: /* @__PURE__ */ string(),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("text-end"),
			id: /* @__PURE__ */ string(),
			citations: /* @__PURE__ */ optional(/* @__PURE__ */ array(citationSchema)),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("error"),
			errorText: /* @__PURE__ */ string()
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("tool-input-start"),
			toolCallId: /* @__PURE__ */ string(),
			toolName: /* @__PURE__ */ string(),
			inputEncoding: /* @__PURE__ */ optional(/* @__PURE__ */ _enum(["json", "text"])),
			providerExecuted: /* @__PURE__ */ optional(/* @__PURE__ */ boolean()),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema),
			toolMetadata: /* @__PURE__ */ optional(toolMetadataSchema),
			dynamic: /* @__PURE__ */ optional(/* @__PURE__ */ boolean()),
			title: /* @__PURE__ */ optional(/* @__PURE__ */ string())
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("tool-input-delta"),
			toolCallId: /* @__PURE__ */ string(),
			inputTextDelta: /* @__PURE__ */ string()
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("tool-input-available"),
			toolCallId: /* @__PURE__ */ string(),
			toolName: /* @__PURE__ */ string(),
			input: /* @__PURE__ */ unknown(),
			providerExecuted: /* @__PURE__ */ optional(/* @__PURE__ */ boolean()),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema),
			toolMetadata: /* @__PURE__ */ optional(toolMetadataSchema),
			dynamic: /* @__PURE__ */ optional(/* @__PURE__ */ boolean()),
			title: /* @__PURE__ */ optional(/* @__PURE__ */ string())
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("tool-input-error"),
			toolCallId: /* @__PURE__ */ string(),
			toolName: /* @__PURE__ */ string(),
			input: /* @__PURE__ */ unknown(),
			providerExecuted: /* @__PURE__ */ optional(/* @__PURE__ */ boolean()),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema),
			toolMetadata: /* @__PURE__ */ optional(toolMetadataSchema),
			dynamic: /* @__PURE__ */ optional(/* @__PURE__ */ boolean()),
			errorText: /* @__PURE__ */ string(),
			title: /* @__PURE__ */ optional(/* @__PURE__ */ string())
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("tool-approval-request"),
			approvalId: /* @__PURE__ */ string(),
			toolCallId: /* @__PURE__ */ string(),
			approvalDescriptor: /* @__PURE__ */ optional(/* @__PURE__ */ unknown()),
			inputSchemaInput: /* @__PURE__ */ optional(/* @__PURE__ */ unknown()),
			reason: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			isAutomatic: /* @__PURE__ */ optional(/* @__PURE__ */ boolean()),
			signature: /* @__PURE__ */ optional(/* @__PURE__ */ string())
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("tool-approval-response"),
			approvalId: /* @__PURE__ */ string(),
			approved: /* @__PURE__ */ boolean(),
			reason: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			providerExecuted: /* @__PURE__ */ optional(/* @__PURE__ */ boolean()),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("tool-output-available"),
			toolCallId: /* @__PURE__ */ string(),
			output: /* @__PURE__ */ unknown(),
			providerExecuted: /* @__PURE__ */ optional(/* @__PURE__ */ boolean()),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema),
			toolMetadata: /* @__PURE__ */ optional(toolMetadataSchema),
			dynamic: /* @__PURE__ */ optional(/* @__PURE__ */ boolean()),
			preliminary: /* @__PURE__ */ optional(/* @__PURE__ */ boolean())
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("tool-output-error"),
			toolCallId: /* @__PURE__ */ string(),
			errorText: /* @__PURE__ */ string(),
			providerExecuted: /* @__PURE__ */ optional(/* @__PURE__ */ boolean()),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema),
			toolMetadata: /* @__PURE__ */ optional(toolMetadataSchema),
			dynamic: /* @__PURE__ */ optional(/* @__PURE__ */ boolean())
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("tool-output-denied"),
			toolCallId: /* @__PURE__ */ string()
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("reasoning-start"),
			id: /* @__PURE__ */ string(),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("reasoning-delta"),
			id: /* @__PURE__ */ string(),
			delta: /* @__PURE__ */ string(),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("reasoning-end"),
			id: /* @__PURE__ */ string(),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("custom"),
			kind: /* @__PURE__ */ pipe(/* @__PURE__ */ string(), /* @__PURE__ */ transform((value) => value)),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("source-url"),
			sourceId: /* @__PURE__ */ string(),
			url: /* @__PURE__ */ string(),
			title: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("source-document"),
			sourceId: /* @__PURE__ */ string(),
			mediaType: /* @__PURE__ */ string(),
			title: /* @__PURE__ */ string(),
			filename: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("file"),
			filename: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			url: /* @__PURE__ */ string(),
			mediaType: /* @__PURE__ */ string(),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("reasoning-file"),
			url: /* @__PURE__ */ string(),
			mediaType: /* @__PURE__ */ string(),
			providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("steering-message"),
			id: /* @__PURE__ */ string(),
			parts: /* @__PURE__ */ array(/* @__PURE__ */ union([/* @__PURE__ */ looseObject({
				type: /* @__PURE__ */ literal("text"),
				text: /* @__PURE__ */ string(),
				providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
			}), /* @__PURE__ */ looseObject({
				type: /* @__PURE__ */ literal("file"),
				mediaType: /* @__PURE__ */ string(),
				url: /* @__PURE__ */ string(),
				filename: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
				providerReference: /* @__PURE__ */ optional(/* @__PURE__ */ record(/* @__PURE__ */ string(), /* @__PURE__ */ string())),
				providerMetadata: /* @__PURE__ */ optional(providerMetadataSchema)
			})]))
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ custom((value) => typeof value === "string" && value.startsWith("data-"), { message: "Type must start with \"data-\"" }),
			id: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			data: /* @__PURE__ */ unknown(),
			transient: /* @__PURE__ */ optional(/* @__PURE__ */ boolean())
		}),
		/* @__PURE__ */ looseObject({ type: /* @__PURE__ */ literal("start-step") }),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("finish-step"),
			...asyncToolStepFields(providerMetadataSchema)
		}),
		/* @__PURE__ */ looseObject({ type: /* @__PURE__ */ literal("reset-step") }),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("start"),
			messageId: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			messageMetadata: /* @__PURE__ */ optional(/* @__PURE__ */ unknown())
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("finish"),
			finishReason: /* @__PURE__ */ optional(/* @__PURE__ */ _enum([
				"stop",
				"length",
				"content-filter",
				"tool-calls",
				"error",
				"interrupted",
				"other"
			])),
			messageMetadata: /* @__PURE__ */ optional(/* @__PURE__ */ unknown())
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("abort"),
			reason: /* @__PURE__ */ optional(/* @__PURE__ */ string())
		}),
		/* @__PURE__ */ looseObject({
			type: /* @__PURE__ */ literal("message-metadata"),
			messageMetadata: /* @__PURE__ */ unknown()
		})
	]));
});
function isDataUIMessageChunk(chunk) {
	return chunk.type.startsWith("data-");
}
// node_modules/ai/dist/default-chat-transport-3ae00723.js
async function createUIApiCallError({ response, url, fallbackMessage }) {
	const responseBody = await response.text();
	return new APICallError({
		message: responseBody || fallbackMessage,
		url,
		requestBodyValues: void 0,
		statusCode: response.status,
		responseBody
	});
}
function appendPathToUrl(url, path) {
	const queryOrFragmentStart = url.search(/[?#]/);
	const urlPath = queryOrFragmentStart === -1 ? url : url.slice(0, queryOrFragmentStart);
	const suffix = queryOrFragmentStart === -1 ? "" : url.slice(queryOrFragmentStart);
	return `${urlPath.endsWith("/") && path.startsWith("/") ? urlPath.slice(0, -1) : urlPath}${path}${suffix}`;
}
var HttpChatTransport = class {
	constructor({ api = "/api/chat", credentials, headers, body, fetch, prepareSendMessagesRequest, prepareReconnectToStreamRequest }) {
		this.api = api;
		this.credentials = credentials;
		this.headers = headers;
		this.body = body;
		this.fetch = fetch;
		this.prepareSendMessagesRequest = prepareSendMessagesRequest;
		this.prepareReconnectToStreamRequest = prepareReconnectToStreamRequest;
	}
	async sendMessages({ abortSignal, ...options }) {
		const resolvedBody = await resolve(this.body);
		const resolvedHeaders = await resolve(this.headers);
		const resolvedCredentials = await resolve(this.credentials);
		const baseHeaders = {
			...normalizeHeaders(resolvedHeaders),
			...normalizeHeaders(options.headers)
		};
		const preparedRequest = await this.prepareSendMessagesRequest?.({
			api: this.api,
			id: options.chatId,
			messages: options.messages,
			body: {
				...resolvedBody,
				...options.body
			},
			headers: baseHeaders,
			credentials: resolvedCredentials,
			requestMetadata: options.metadata,
			trigger: options.trigger,
			messageId: options.messageId
		});
		const api = preparedRequest?.api ?? this.api;
		const headers = preparedRequest?.headers !== void 0 ? normalizeHeaders(preparedRequest.headers) : baseHeaders;
		const body = preparedRequest?.body !== void 0 ? preparedRequest.body : {
			...resolvedBody,
			...options.body,
			id: options.chatId,
			messages: options.messages,
			trigger: options.trigger,
			messageId: options.messageId
		};
		const credentials = preparedRequest?.credentials ?? resolvedCredentials;
		const response = await (this.fetch ?? globalThis.fetch)(api, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				...headers
			},
			body: JSON.stringify(body),
			credentials,
			signal: abortSignal
		});
		if (!response.ok) throw await createUIApiCallError({
			response,
			url: api,
			fallbackMessage: "Failed to fetch the chat response."
		});
		if (!response.body) throw new EmptyResponseBodyError({ message: "The response body is empty." });
		return this.processResponseStream(response.body);
	}
	async reconnectToStream(options) {
		const resolvedBody = await resolve(this.body);
		const resolvedHeaders = await resolve(this.headers);
		const resolvedCredentials = await resolve(this.credentials);
		const baseHeaders = {
			...normalizeHeaders(resolvedHeaders),
			...normalizeHeaders(options.headers)
		};
		const preparedRequest = await this.prepareReconnectToStreamRequest?.({
			api: this.api,
			id: options.chatId,
			body: {
				...resolvedBody,
				...options.body
			},
			headers: baseHeaders,
			credentials: resolvedCredentials,
			requestMetadata: options.metadata
		});
		let api = preparedRequest?.api;
		if (api == null) {
			if (options.chatId === "." || options.chatId === "..") throw new InvalidArgumentError({
				parameter: "chatId",
				value: options.chatId,
				message: "Chat IDs must not be \".\" or \"..\" when using the default reconnect URL."
			});
			api = appendPathToUrl(this.api, `/${encodeURIComponent(options.chatId)}/stream`);
		}
		const headers = preparedRequest?.headers !== void 0 ? normalizeHeaders(preparedRequest.headers) : baseHeaders;
		const credentials = preparedRequest?.credentials ?? resolvedCredentials;
		const response = await (this.fetch ?? globalThis.fetch)(api, {
			method: "GET",
			headers,
			credentials,
			signal: options.abortSignal
		});
		if (response.status === 204) return null;
		if (!response.ok) throw await createUIApiCallError({
			response,
			url: api,
			fallbackMessage: "Failed to fetch the chat response."
		});
		if (!response.body) throw new EmptyResponseBodyError({ message: "The response body is empty." });
		return this.processResponseStream(response.body);
	}
};
var DefaultChatTransport = class extends HttpChatTransport {
	constructor({ resumeStreamIsReplay = true, ...options } = {}) {
		super(options);
		this.resumeStreamIsReplay = resumeStreamIsReplay;
	}
	processResponseStream(stream) {
		return parseJsonEventStream({
			stream,
			schema: uiMessageChunkSchema
		}).pipeThrough(new TransformStream({ async transform(chunk, controller) {
			if (!chunk.success) throw chunk.error;
			controller.enqueue(chunk.value);
		} }));
	}
};
TransformStream;
function isStepStart(part) {
	return part.type === "step-start";
}
function createStreamingUIMessageState({ lastMessage, messageId }) {
	const message = lastMessage?.role === "assistant" ? lastMessage : {
		id: messageId,
		metadata: void 0,
		role: "assistant",
		parts: []
	};
	const partialToolCalls = createIdMap();
	const lastStepStartIndex = message.parts.findLastIndex(isStepStart);
	let staticToolIndex = 0;
	for (const part of message.parts.slice(lastStepStartIndex + 1)) {
		if (!isToolUIPart(part)) continue;
		const index = staticToolIndex;
		if (isStaticToolUIPart(part)) staticToolIndex++;
		if (part.state !== "input-streaming") continue;
		partialToolCalls[part.toolCallId] = {
			text: part.rawInput ?? "",
			inputEncoding: part.inputEncoding,
			index,
			toolName: part.type === "dynamic-tool" ? part.toolName : getStaticToolName(part),
			dynamic: part.type === "dynamic-tool",
			title: part.title,
			toolMetadata: part.toolMetadata
		};
	}
	return {
		message,
		activeTextParts: createIdMap(),
		activeReasoningParts: createIdMap(),
		partialToolCalls
	};
}
function processUIMessageStream({ stream, messageMetadataSchema, dataPartSchemas, runUpdateMessageJob, onError, onToolCall, onData, resetStateOnMessageIdChange = false, resetStateOnFirstMessageStart = false }) {
	let isFirstMessageStart = true;
	return stream.pipeThrough(new TransformStream({ async transform(chunk, controller) {
		await runUpdateMessageJob(async ({ state, write }) => {
			function getCurrentStepParts() {
				const parts = state.message.parts;
				const currentStepStartIndex = parts.findLastIndex(isStepStart);
				return parts.slice(currentStepStartIndex + 1);
			}
			function getCurrentStepToolInvocations() {
				return getCurrentStepParts().filter(isToolUIPart);
			}
			function getToolInvocation(toolCallId) {
				let toolInvocation = getCurrentStepToolInvocations().find((invocation) => invocation.toolCallId === toolCallId);
				if (toolInvocation == null) {
					const parts = state.message.parts;
					for (let i = parts.length - 1; i >= 0; i--) {
						const part = parts[i];
						if (isToolUIPart(part) && part.toolCallId === toolCallId) {
							toolInvocation = part;
							break;
						}
					}
				}
				if (toolInvocation == null) throw new UIMessageStreamError({
					chunkType: "tool-invocation",
					chunkId: toolCallId,
					message: `No tool invocation found for tool call ID "${toolCallId}".`
				});
				return toolInvocation;
			}
			function getToolInvocationByApprovalId(approvalId) {
				const toolInvocation = state.message.parts.filter(isToolUIPart).find((invocation) => invocation.approval?.id === approvalId);
				if (toolInvocation == null) throw new UIMessageStreamError({
					chunkType: "tool-approval-response",
					chunkId: approvalId,
					message: `No tool invocation found for approval ID "${approvalId}".`
				});
				return toolInvocation;
			}
			function updateToolPart(options, existingPart) {
				const part = existingPart ?? getCurrentStepParts().find((part) => isStaticToolUIPart(part) && part.toolCallId === options.toolCallId);
				const anyOptions = options;
				const anyPart = part;
				if (part != null) {
					part.state = options.state;
					anyPart.type = `tool-${options.toolName}`;
					anyPart.input = anyOptions.input;
					anyPart.output = anyOptions.output;
					anyPart.errorText = anyOptions.errorText;
					anyPart.rawInput = anyOptions.rawInput;
					if (anyOptions.inputEncoding != null) anyPart.inputEncoding = anyOptions.inputEncoding;
					else delete anyPart.inputEncoding;
					anyPart.preliminary = anyOptions.preliminary;
					if (options.title !== void 0) anyPart.title = options.title;
					if (options.toolMetadata !== void 0) anyPart.toolMetadata = options.toolMetadata;
					anyPart.providerExecuted = anyOptions.providerExecuted ?? part.providerExecuted;
					const providerMetadata = anyOptions.providerMetadata;
					if (providerMetadata != null) {
						if (options.state === "output-available" || options.state === "output-error") {
							const resultPart = part;
							resultPart.resultProviderMetadata = providerMetadata;
						} else part.callProviderMetadata = providerMetadata;
					}
				} else state.message.parts.push({
					type: `tool-${options.toolName}`,
					toolCallId: options.toolCallId,
					state: options.state,
					title: options.title,
					...options.toolMetadata !== void 0 ? { toolMetadata: options.toolMetadata } : {},
					input: anyOptions.input,
					...anyOptions.inputEncoding != null ? { inputEncoding: anyOptions.inputEncoding } : {},
					output: anyOptions.output,
					rawInput: anyOptions.rawInput,
					errorText: anyOptions.errorText,
					providerExecuted: anyOptions.providerExecuted,
					preliminary: anyOptions.preliminary,
					...anyOptions.providerMetadata != null && (options.state === "output-available" || options.state === "output-error") ? { resultProviderMetadata: anyOptions.providerMetadata } : {},
					...anyOptions.providerMetadata != null && !(options.state === "output-available" || options.state === "output-error") ? { callProviderMetadata: anyOptions.providerMetadata } : {}
				});
			}
			function updateDynamicToolPart(options, existingPart) {
				const part = existingPart ?? getCurrentStepParts().find((part) => part.type === "dynamic-tool" && part.toolCallId === options.toolCallId);
				const anyOptions = options;
				const anyPart = part;
				if (part != null) {
					part.state = options.state;
					anyPart.toolName = options.toolName;
					anyPart.input = anyOptions.input;
					anyPart.output = anyOptions.output;
					anyPart.errorText = anyOptions.errorText;
					anyPart.rawInput = anyOptions.rawInput;
					if (anyOptions.inputEncoding != null) anyPart.inputEncoding = anyOptions.inputEncoding;
					else delete anyPart.inputEncoding;
					anyPart.preliminary = anyOptions.preliminary;
					if (options.title !== void 0) anyPart.title = options.title;
					if (options.toolMetadata !== void 0) anyPart.toolMetadata = options.toolMetadata;
					anyPart.providerExecuted = anyOptions.providerExecuted ?? part.providerExecuted;
					const providerMetadata = anyOptions.providerMetadata;
					if (providerMetadata != null) {
						if (options.state === "output-available" || options.state === "output-error") {
							const resultPart = part;
							resultPart.resultProviderMetadata = providerMetadata;
						} else part.callProviderMetadata = providerMetadata;
					}
				} else state.message.parts.push({
					type: "dynamic-tool",
					toolName: options.toolName,
					toolCallId: options.toolCallId,
					state: options.state,
					input: anyOptions.input,
					...anyOptions.inputEncoding != null ? { inputEncoding: anyOptions.inputEncoding } : {},
					output: anyOptions.output,
					errorText: anyOptions.errorText,
					preliminary: anyOptions.preliminary,
					providerExecuted: anyOptions.providerExecuted,
					title: options.title,
					...options.toolMetadata !== void 0 ? { toolMetadata: options.toolMetadata } : {},
					...anyOptions.providerMetadata != null && (options.state === "output-available" || options.state === "output-error") ? { resultProviderMetadata: anyOptions.providerMetadata } : {},
					...anyOptions.providerMetadata != null && !(options.state === "output-available" || options.state === "output-error") ? { callProviderMetadata: anyOptions.providerMetadata } : {}
				});
			}
			async function updateMessageMetadata(metadata) {
				if (metadata != null) {
					const mergedMetadata = state.message.metadata != null ? mergeObjects(state.message.metadata, metadata) : metadata;
					if (messageMetadataSchema != null) await validateTypes({
						value: mergedMetadata,
						schema: messageMetadataSchema,
						context: {
							field: "message.metadata",
							entityId: state.message.id
						}
					});
					state.message.metadata = mergedMetadata;
				}
			}
			switch (chunk.type) {
				case "text-start": {
					const textPart = {
						type: "text",
						text: "",
						providerMetadata: chunk.providerMetadata,
						state: "streaming"
					};
					state.activeTextParts[chunk.id] = textPart;
					state.message.parts.push(textPart);
					write();
					break;
				}
				case "text-delta": {
					const textPart = state.activeTextParts[chunk.id];
					if (textPart == null) throw new UIMessageStreamError({
						chunkType: "text-delta",
						chunkId: chunk.id,
						message: `Received text-delta for missing text part with ID "${chunk.id}". Ensure a "text-start" chunk is sent before any "text-delta" chunks.`
					});
					textPart.text += chunk.delta;
					textPart.providerMetadata = chunk.providerMetadata ?? textPart.providerMetadata;
					write();
					break;
				}
				case "text-end": {
					const textPart = state.activeTextParts[chunk.id];
					if (textPart == null) throw new UIMessageStreamError({
						chunkType: "text-end",
						chunkId: chunk.id,
						message: `Received text-end for missing text part with ID "${chunk.id}". Ensure a "text-start" chunk is sent before any "text-end" chunks.`
					});
					textPart.state = "done";
					if (chunk.citations != null) textPart.citations = chunk.citations;
					textPart.providerMetadata = chunk.providerMetadata ?? textPart.providerMetadata;
					delete state.activeTextParts[chunk.id];
					write();
					break;
				}
				case "custom": {
					const customPart = {
						type: "custom",
						kind: chunk.kind,
						providerMetadata: chunk.providerMetadata
					};
					state.message.parts.push(customPart);
					write();
					break;
				}
				case "reasoning-start": {
					const reasoningPart = {
						type: "reasoning",
						id: chunk.id,
						text: "",
						providerMetadata: chunk.providerMetadata,
						state: "streaming"
					};
					state.activeReasoningParts[chunk.id] = reasoningPart;
					state.message.parts.push(reasoningPart);
					write();
					break;
				}
				case "reasoning-delta": {
					const reasoningPart = state.activeReasoningParts[chunk.id];
					if (reasoningPart == null) throw new UIMessageStreamError({
						chunkType: "reasoning-delta",
						chunkId: chunk.id,
						message: `Received reasoning-delta for missing reasoning part with ID "${chunk.id}". Ensure a "reasoning-start" chunk is sent before any "reasoning-delta" chunks.`
					});
					reasoningPart.text += chunk.delta;
					reasoningPart.providerMetadata = chunk.providerMetadata ?? reasoningPart.providerMetadata;
					write();
					break;
				}
				case "reasoning-end": {
					const reasoningPart = state.activeReasoningParts[chunk.id];
					if (reasoningPart == null) throw new UIMessageStreamError({
						chunkType: "reasoning-end",
						chunkId: chunk.id,
						message: `Received reasoning-end for missing reasoning part with ID "${chunk.id}". Ensure a "reasoning-start" chunk is sent before any "reasoning-end" chunks.`
					});
					reasoningPart.providerMetadata = chunk.providerMetadata ?? reasoningPart.providerMetadata;
					reasoningPart.state = "done";
					delete state.activeReasoningParts[chunk.id];
					write();
					break;
				}
				case "file":
				case "reasoning-file":
					state.message.parts.push({
						type: chunk.type,
						mediaType: chunk.mediaType,
						url: chunk.url,
						...chunk.type === "file" && chunk.filename != null ? { filename: chunk.filename } : {},
						...chunk.providerMetadata != null ? { providerMetadata: chunk.providerMetadata } : {}
					});
					write();
					break;
				case "source-url":
					state.message.parts.push({
						type: "source-url",
						sourceId: chunk.sourceId,
						url: chunk.url,
						title: chunk.title,
						providerMetadata: chunk.providerMetadata
					});
					write();
					break;
				case "source-document":
					state.message.parts.push({
						type: "source-document",
						sourceId: chunk.sourceId,
						mediaType: chunk.mediaType,
						title: chunk.title,
						filename: chunk.filename,
						providerMetadata: chunk.providerMetadata
					});
					write();
					break;
				case "tool-input-start": {
					const toolInvocations = getCurrentStepParts().filter(isStaticToolUIPart);
					state.partialToolCalls[chunk.toolCallId] = {
						text: "",
						inputEncoding: chunk.inputEncoding,
						toolName: chunk.toolName,
						index: toolInvocations.length,
						dynamic: chunk.dynamic,
						title: chunk.title,
						toolMetadata: chunk.toolMetadata
					};
					if (chunk.dynamic) updateDynamicToolPart({
						toolCallId: chunk.toolCallId,
						toolName: chunk.toolName,
						state: "input-streaming",
						inputEncoding: chunk.inputEncoding,
						input: void 0,
						providerExecuted: chunk.providerExecuted,
						title: chunk.title,
						toolMetadata: chunk.toolMetadata,
						providerMetadata: chunk.providerMetadata
					});
					else updateToolPart({
						toolCallId: chunk.toolCallId,
						toolName: chunk.toolName,
						state: "input-streaming",
						inputEncoding: chunk.inputEncoding,
						input: void 0,
						providerExecuted: chunk.providerExecuted,
						title: chunk.title,
						toolMetadata: chunk.toolMetadata,
						providerMetadata: chunk.providerMetadata
					});
					write();
					break;
				}
				case "tool-input-delta": {
					const partialToolCall = state.partialToolCalls[chunk.toolCallId];
					if (partialToolCall == null) throw new UIMessageStreamError({
						chunkType: "tool-input-delta",
						chunkId: chunk.toolCallId,
						message: `Received tool-input-delta for missing tool call with ID "${chunk.toolCallId}". Ensure a "tool-input-start" chunk is sent before any "tool-input-delta" chunks.`
					});
					partialToolCall.text += chunk.inputTextDelta;
					const partialArgs = partialToolCall.inputEncoding === "text" ? partialToolCall.text : (await parsePartialJson(partialToolCall.text)).value;
					if (partialToolCall.dynamic) updateDynamicToolPart({
						toolCallId: chunk.toolCallId,
						toolName: partialToolCall.toolName,
						state: "input-streaming",
						inputEncoding: partialToolCall.inputEncoding,
						input: partialArgs,
						rawInput: partialToolCall.text,
						title: partialToolCall.title,
						toolMetadata: partialToolCall.toolMetadata
					});
					else updateToolPart({
						toolCallId: chunk.toolCallId,
						toolName: partialToolCall.toolName,
						state: "input-streaming",
						inputEncoding: partialToolCall.inputEncoding,
						input: partialArgs,
						rawInput: partialToolCall.text,
						title: partialToolCall.title,
						toolMetadata: partialToolCall.toolMetadata
					});
					write();
					break;
				}
				case "tool-input-available":
					if (chunk.dynamic) updateDynamicToolPart({
						toolCallId: chunk.toolCallId,
						toolName: chunk.toolName,
						state: "input-available",
						input: chunk.input,
						providerExecuted: chunk.providerExecuted,
						providerMetadata: chunk.providerMetadata,
						title: chunk.title,
						toolMetadata: chunk.toolMetadata
					});
					else updateToolPart({
						toolCallId: chunk.toolCallId,
						toolName: chunk.toolName,
						state: "input-available",
						input: chunk.input,
						providerExecuted: chunk.providerExecuted,
						providerMetadata: chunk.providerMetadata,
						title: chunk.title,
						toolMetadata: chunk.toolMetadata
					});
					write();
					if (onToolCall && !chunk.providerExecuted) await onToolCall({ toolCall: chunk });
					break;
				case "tool-input-error": {
					const existingPart = getCurrentStepParts().filter(isToolUIPart).find((p) => p.toolCallId === chunk.toolCallId);
					if (existingPart != null ? existingPart.type === "dynamic-tool" : !!chunk.dynamic) updateDynamicToolPart({
						toolCallId: chunk.toolCallId,
						toolName: chunk.toolName,
						state: "output-error",
						input: chunk.input,
						errorText: chunk.errorText,
						providerExecuted: chunk.providerExecuted,
						providerMetadata: chunk.providerMetadata,
						toolMetadata: chunk.toolMetadata
					});
					else updateToolPart({
						toolCallId: chunk.toolCallId,
						toolName: chunk.toolName,
						state: "output-error",
						input: chunk.input,
						errorText: chunk.errorText,
						providerExecuted: chunk.providerExecuted,
						providerMetadata: chunk.providerMetadata,
						toolMetadata: chunk.toolMetadata
					});
					write();
					break;
				}
				case "tool-approval-request": {
					const toolInvocation = getToolInvocation(chunk.toolCallId);
					toolInvocation.state = "approval-requested";
					toolInvocation.approval = {
						id: chunk.approvalId,
						...chunk.approvalDescriptor != null ? { descriptor: chunk.approvalDescriptor } : {},
						...Object.prototype.hasOwnProperty.call(chunk, "inputSchemaInput") ? { inputSchemaInput: chunk.inputSchemaInput } : {},
						...chunk.reason != null ? { requestReason: chunk.reason } : {},
						...chunk.isAutomatic === true ? { isAutomatic: true } : {},
						...chunk.signature != null ? { signature: chunk.signature } : {}
					};
					write();
					break;
				}
				case "tool-approval-response": {
					const toolInvocation = getToolInvocationByApprovalId(chunk.approvalId);
					const approval = toolInvocation.approval == null ? { id: chunk.approvalId } : toolInvocation.approval;
					toolInvocation.state = "approval-responded";
					toolInvocation.approval = {
						...approval,
						id: chunk.approvalId,
						approved: chunk.approved,
						...chunk.reason != null ? { reason: chunk.reason } : {}
					};
					if (chunk.providerExecuted != null) toolInvocation.providerExecuted = chunk.providerExecuted;
					if (chunk.providerMetadata != null) toolInvocation.callProviderMetadata = chunk.providerMetadata;
					write();
					break;
				}
				case "tool-output-denied": {
					const toolInvocation = getToolInvocation(chunk.toolCallId);
					toolInvocation.state = "output-denied";
					write();
					break;
				}
				case "tool-output-available":
				case "tool-output-error": {
					const invocation = getToolInvocation(chunk.toolCallId);
					const result = {
						toolCallId: chunk.toolCallId,
						input: invocation.input,
						providerExecuted: chunk.providerExecuted,
						providerMetadata: chunk.providerMetadata,
						title: invocation.title,
						toolMetadata: chunk.toolMetadata ?? invocation.toolMetadata,
						...chunk.type === "tool-output-available" ? {
							state: "output-available",
							output: chunk.output,
							preliminary: chunk.preliminary
						} : {
							state: "output-error",
							errorText: chunk.errorText,
							...invocation.type !== "dynamic-tool" && "rawInput" in invocation ? { rawInput: invocation.rawInput } : {}
						}
					};
					if (invocation.type === "dynamic-tool") updateDynamicToolPart({
						...result,
						toolName: invocation.toolName
					}, invocation);
					else updateToolPart({
						...result,
						toolName: getStaticToolName(invocation)
					}, invocation);
					write();
					break;
				}
				case "steering-message":
					state.message.parts.push({
						type: "steering-message",
						id: chunk.id,
						parts: chunk.parts
					});
					write();
					break;
				case "start-step":
					state.message.parts.push({ type: "step-start" });
					break;
				case "finish-step": {
					const { runningToolResults, lateToolCallIds } = chunk;
					if (runningToolResults || lateToolCallIds) {
						const parts = state.message.parts;
						const findStep = (before = parts.length) => parts.findLast((part, i) => i < before && isStepStart(part));
						for (const result of runningToolResults ?? []) {
							const step = findStep(parts.findLastIndex((part) => isToolUIPart(part) && part.toolCallId === result.toolCallId));
							if (step) (step.runningToolResults ??= []).push(result);
						}
						if (lateToolCallIds) {
							const step = findStep();
							if (step) (step.lateToolCallIds ??= []).push(...lateToolCallIds);
						}
						write();
					}
					break;
				}
				case "reset-step": {
					const currentStepParts = getCurrentStepParts();
					state.activeTextParts = createIdMap();
					state.activeReasoningParts = createIdMap();
					state.partialToolCalls = createIdMap();
					if (currentStepParts.length > 0) {
						state.message.parts.splice(state.message.parts.length - currentStepParts.length, currentStepParts.length);
						write();
					}
					break;
				}
				case "start": {
					const shouldReset = resetStateOnFirstMessageStart && isFirstMessageStart || resetStateOnMessageIdChange && chunk.messageId != null && chunk.messageId !== state.message.id;
					isFirstMessageStart = false;
					if (shouldReset) Object.assign(state, createStreamingUIMessageState({
						lastMessage: void 0,
						messageId: chunk.messageId ?? state.message.id
					}), { finishReason: void 0 });
					if (chunk.messageId != null) state.message.id = chunk.messageId;
					await updateMessageMetadata(chunk.messageMetadata);
					if (shouldReset || chunk.messageId != null || chunk.messageMetadata != null) write({ updateStatus: false });
					break;
				}
				case "finish":
					if (chunk.finishReason != null) state.finishReason = chunk.finishReason;
					await updateMessageMetadata(chunk.messageMetadata);
					if (chunk.messageMetadata != null) write();
					break;
				case "message-metadata":
					await updateMessageMetadata(chunk.messageMetadata);
					if (chunk.messageMetadata != null) write();
					break;
				case "error":
					onError?.(new Error(chunk.errorText));
					break;
				default: if (isDataUIMessageChunk(chunk)) {
					const dataPartSchema = dataPartSchemas?.[chunk.type.slice(5)];
					if (dataPartSchema != null) {
						const partIdx = state.message.parts.findIndex((p) => "id" in p && "data" in p && p.id === chunk.id && p.type === chunk.type);
						const actualPartIdx = partIdx >= 0 ? partIdx : state.message.parts.length;
						await validateTypes({
							value: chunk.data,
							schema: dataPartSchema,
							context: {
								field: `message.parts[${actualPartIdx}].data`,
								entityName: chunk.type,
								entityId: chunk.id
							}
						});
					}
					const dataChunk = chunk;
					if (dataChunk.transient) {
						onData?.(dataChunk);
						break;
					}
					const existingUIPart = dataChunk.id != null ? state.message.parts.find((chunkArg) => dataChunk.type === chunkArg.type && dataChunk.id === chunkArg.id) : void 0;
					if (existingUIPart != null) existingUIPart.data = dataChunk.data;
					else state.message.parts.push(dataChunk);
					onData?.(dataChunk);
					write();
				}
			}
			controller.enqueue(chunk);
		});
	} }));
}
var AbstractChat = class {
	get id() {
		return this._id ??= this.generateId();
	}
	constructor({ generateId: generateId$1 = generateId, id, transport = new DefaultChatTransport(), messageMetadataSchema, dataPartSchemas, state, onError, onToolCall, onFinish, onData, sendAutomaticallyWhen, experimental_queue = false }) {
		this.queuedMessagesFallback = [];
		this.queuedMessageOptions = /* @__PURE__ */ new Map();
		this.isQueuePaused = false;
		this.pendingAutomaticDecisions = [];
		this.pendingMessagePreparations = /* @__PURE__ */ new Set();
		this.interruptedMessageIds = /* @__PURE__ */ new Set();
		this.activeResponse = void 0;
		this.activeResumeRequest = void 0;
		this.resumableStreamState = void 0;
		this.jobExecutor = new SerialJobExecutor();
		this.activeStopCount = 0;
		this.stopGeneration = 0;
		this.experimental_removeQueuedMessage = (id) => {
			this.queuedMessageOptions.delete(id);
			this.setQueuedMessages(this.experimental_queuedMessages.filter((message) => message.id !== id));
		};
		this.experimental_sendQueuedMessageNow = async (id) => {
			const message = this.experimental_queuedMessages.find((message) => message.id === id);
			if (message == null) return;
			this.setQueuedMessages([message, ...this.experimental_queuedMessages.filter((queued) => queued.id !== id)]);
			const stopGeneration = this.stopGeneration + 1;
			await this.stop();
			if (stopGeneration !== this.stopGeneration) return;
			await this.resumeQueue({
				skipWaitForUser: true,
				options: this.queuedMessageOptions.get(id)
			});
		};
		this.sendMessage = async (message, options) => {
			if (message == null) {
				let messageId = this.pendingApprovalMessageId;
				if (messageId == null) {
					messageId = this.lastMessage?.id;
					for (let i = this.state.messages.length - 1; i >= 0; i--) {
						const candidate = this.state.messages[i];
						if (candidate.role === "assistant" && candidate.parts.some((part) => isToolUIPart(part) && part.state === "approval-responded")) {
							messageId = candidate.id;
							break;
						}
					}
				}
				const pendingApprovalMessageIndex = messageId != null && messageId === this.pendingApprovalMessageId ? this.state.messages.findIndex((message) => message.id === messageId) : -1;
				await this.makeRequestForToolApproval({
					messageId,
					messageIndex: pendingApprovalMessageIndex,
					...options
				});
				return;
			}
			let uiMessage;
			if ("text" in message || "files" in message) {
				const abortController = new AbortController();
				this.pendingMessagePreparations.add(abortController);
				let fileParts;
				try {
					fileParts = Array.isArray(message.files) ? message.files : await convertFileListToFileUIParts(message.files);
				} finally {
					this.pendingMessagePreparations.delete(abortController);
				}
				if (abortController.signal.aborted) return;
				uiMessage = { parts: [...fileParts, ..."text" in message && message.text != null ? [{
					type: "text",
					text: message.text
				}] : []] };
			} else uiMessage = message;
			if (this.queueEnabled && message.messageId == null && (this.isRequestInProgress() || this.isWaitingForUser() || this.experimental_queuedMessages.length > 0)) {
				const queuedMessage = {
					...uiMessage,
					id: uiMessage.id ?? this.generateId(),
					role: uiMessage.role ?? "user",
					metadata: message.metadata
				};
				if (options != null) this.queuedMessageOptions.set(queuedMessage.id, options);
				this.setQueuedMessages([...this.experimental_queuedMessages, queuedMessage]);
				await this.resumeQueue({
					skipWaitForUser: this.isQueuePaused,
					options
				});
				return;
			}
			if (message.messageId != null) {
				const stopPromise = this.clearQueueForHistoryChange();
				if (stopPromise != null) await stopPromise;
				const messageIndex = this.state.messages.findIndex((m) => m.id === message.messageId);
				if (messageIndex === -1) throw new InvalidArgumentError({
					parameter: "message.messageId",
					value: message.messageId,
					message: `message with id ${message.messageId} not found`
				});
				if (this.state.messages[messageIndex].role !== "user") throw new InvalidArgumentError({
					parameter: "message.messageId",
					value: message.messageId,
					message: `message with id ${message.messageId} is not a user message`
				});
				this.state.messages = this.state.messages.slice(0, messageIndex + 1);
				this.state.replaceMessage(messageIndex, {
					id: message.messageId,
					...uiMessage,
					role: uiMessage.role ?? "user",
					metadata: message.metadata
				});
			} else this.state.pushMessage({
				...uiMessage,
				id: uiMessage.id ?? this.generateId(),
				role: uiMessage.role ?? "user",
				metadata: message.metadata
			});
			this.isQueuePaused = false;
			await this.makeRequest({
				trigger: "submit-message",
				messageId: message.messageId,
				...options
			});
		};
		this.regenerate = async ({ messageId, ...options } = {}) => {
			const stopPromise = this.clearQueueForHistoryChange();
			if (stopPromise != null) await stopPromise;
			const messageIndex = messageId == null ? this.state.messages.length - 1 : this.state.messages.findIndex((message) => message.id === messageId);
			if (messageIndex === -1) throw new InvalidArgumentError({
				parameter: "messageId",
				value: messageId,
				message: `message ${messageId} not found`
			});
			this.state.messages = this.state.messages.slice(0, this.messages[messageIndex].role === "assistant" ? messageIndex : messageIndex + 1);
			await this.makeRequest({
				trigger: "regenerate-message",
				messageId,
				...options
			});
		};
		this.resumeStream = async (options = {}) => {
			await this.makeRequest({
				trigger: "resume-stream",
				...options
			});
		};
		this["~resumeStreamIfDisconnected"] = async ({ shouldResume = () => true } = {}) => {
			const activeResponse = this.activeResponse;
			if (this.resumableStreamState == null && activeResponse != null) {
				await activeResponse.completionPromise;
				if (this.resumableStreamState !== activeResponse.state) return;
			}
			if (this.resumableStreamState != null && shouldResume()) await this.resumeStream();
		};
		this.clearError = () => {
			if (this.status === "error") {
				this.state.error = void 0;
				this.setStatus({ status: "ready" });
			}
		};
		this.addToolApprovalResponse = async ({ id, approved, reason, options }) => this.jobExecutor.run(async () => {
			const stopGeneration = this.stopGeneration;
			const messages = this.state.messages;
			const updatePart = (part) => isToolUIPart(part) && part.state === "approval-requested" && part.approval.id === id ? {
				...part,
				state: "approval-responded",
				approval: {
					...part.approval,
					id,
					approved,
					reason
				}
			} : part;
			const messageIndex = messages.findIndex((message) => message.parts.some((part) => isToolUIPart(part) && part.state === "approval-requested" && part.approval.id === id));
			if (messageIndex !== -1) {
				const message = messages[messageIndex];
				this.state.replaceMessage(messageIndex, {
					...message,
					parts: message.parts.map(updatePart)
				});
				this.pendingApprovalMessageId = message.id;
			}
			if (this.activeResponse) this.activeResponse.state.message.parts = this.activeResponse.state.message.parts.map(updatePart);
			if (messageIndex !== -1 && this.status !== "streaming" && this.status !== "submitted" && this.sendAutomaticallyWhen) {
				const shouldSend = await this.shouldSendAutomatically(messages[messageIndex].id);
				if (shouldSend) {
					this.runAutomaticRequest(() => {
						const messageId = messageIndex === -1 ? this.lastMessage?.id : messages[messageIndex].id;
						return this.makeRequestForToolApproval({
							messageId,
							messageIndex,
							...options
						});
					}, shouldSend);
					return;
				}
			}
			this.settleQueue({ stopGeneration });
		});
		this.addToolOutput = async ({ state, toolCallId, output, errorText, options }) => this.jobExecutor.run(async () => {
			const stopGeneration = this.stopGeneration;
			const messages = this.state.messages;
			const updatePart = (part) => {
				if (!isToolUIPart(part) || part.toolCallId !== toolCallId) return part;
				const { approval: existingApproval, ...toolPart } = part;
				const approval = existingApproval?.approved === true ? { approval: {
					...existingApproval,
					approved: existingApproval.approved
				} } : {};
				return state === "output-error" ? {
					...toolPart,
					...approval,
					state,
					input: part.input,
					output: void 0,
					errorText
				} : {
					...toolPart,
					...approval,
					state: "output-available",
					input: part.input,
					output,
					errorText: void 0
				};
			};
			const messageIndex = messages.findIndex((message) => message.parts.some((part) => isToolUIPart(part) && part.toolCallId === toolCallId));
			if (messageIndex !== -1) {
				const message = messages[messageIndex];
				this.state.replaceMessage(messageIndex, {
					...message,
					parts: message.parts.map(updatePart)
				});
			}
			if (this.activeResponse) this.activeResponse.state.message.parts = this.activeResponse.state.message.parts.map(updatePart);
			if (messageIndex !== -1 && this.status !== "streaming" && this.status !== "submitted" && this.sendAutomaticallyWhen) {
				const shouldSend = await this.shouldSendAutomatically(messages[messageIndex].id);
				if (shouldSend) {
					this.runAutomaticRequest(() => this.makeRequest({
						trigger: "submit-message",
						messageId: messages[messageIndex].id,
						...options
					}), shouldSend);
					return;
				}
			}
			this.settleQueue({ stopGeneration });
		});
		this.addToolResult = this.addToolOutput;
		this.stop = async () => {
			this.activeStopCount++;
			this.stopGeneration++;
			this.deferredApprovalSend = void 0;
			try {
				const activeResumeRequest = this.activeResumeRequest;
				const activeResponse = this.activeResponse;
				for (const controller of this.pendingMessagePreparations) controller.abort();
				activeResumeRequest?.abortController.abort();
				activeResponse?.abortController.abort();
				await Promise.all([activeResumeRequest?.completionPromise, activeResponse?.completionPromise]);
				await this.jobExecutor.waitForIdle();
				this.isQueuePaused = true;
			} finally {
				this.activeStopCount--;
			}
		};
		this.dispose = async () => {
			await this.stop();
			this.transport.close?.();
		};
		this._id = id;
		this.transport = transport;
		this.generateId = generateId$1;
		this.messageMetadataSchema = messageMetadataSchema;
		this.dataPartSchemas = dataPartSchemas;
		this.state = state;
		this.onError = onError;
		this.onToolCall = onToolCall;
		this.onFinish = onFinish;
		this.onData = onData;
		this.sendAutomaticallyWhen = sendAutomaticallyWhen;
		this.queueEnabled = experimental_queue;
	}
	/**
	* Hook status:
	*
	* - `submitted`: The message has been sent to the API and we're awaiting the start of the response stream.
	* - `streaming`: The response is actively streaming in from the API, receiving chunks of data.
	* - `ready`: The full response has been received and processed; a new user message can be submitted.
	* - `error`: An error occurred during the API request, preventing successful completion.
	*/
	get status() {
		return this.state.status;
	}
	setStatus({ status, error }) {
		if (this.status === status) {
			if (this.error !== error) this.state.error = error;
			return;
		}
		this.state.status = status;
		this.state.error = error;
	}
	get error() {
		return this.state.error;
	}
	get messages() {
		return this.state.messages;
	}
	get lastMessage() {
		return this.state.messages[this.state.messages.length - 1];
	}
	/**
	* Experimental. Messages that wait to be sent when `experimental_queue` is
	* enabled, in the order they will be sent.
	*/
	get experimental_queuedMessages() {
		return this.state.experimental_queuedMessages ?? this.queuedMessagesFallback;
	}
	setQueuedMessages(experimental_queuedMessages) {
		if ("experimental_queuedMessages" in this.state) this.state.experimental_queuedMessages = experimental_queuedMessages;
		else this.queuedMessagesFallback = experimental_queuedMessages;
	}
	async resumeQueue({ skipWaitForUser, options }) {
		this.isQueuePaused = false;
		if (this.hasUnsentApprovalResponse()) {
			if (!this.isRequestInProgress()) {
				await this.sendMessage(void 0, options);
				return;
			}
			this.deferredApprovalSend = { options };
		}
		await this.settleQueue({ skipWaitForUser });
	}
	clearQueueForHistoryChange() {
		if (!this.queueEnabled) return;
		this.queuedMessageOptions.clear();
		this.setQueuedMessages([]);
		this.deferredApprovalSend = void 0;
		if (this.isRequestInProgress()) return this.stop();
	}
	isRequestInProgress() {
		return this.pendingAutomaticDecisions.includes(this.stopGeneration) || this.activeResponse != null || this.status === "submitted" || this.status === "streaming";
	}
	isWaitingForUser() {
		const lastMessage = this.lastMessage;
		return lastMessage?.role === "assistant" && lastMessage.parts.some((part) => isToolUIPart(part) && (part.state === "approval-requested" || part.state === "approval-responded" || !part.providerExecuted && (part.state === "input-streaming" || part.state === "input-available")));
	}
	hasUnsentApprovalResponse() {
		const lastMessage = this.lastMessage;
		return lastMessage?.role === "assistant" && lastMessage.parts.some((part) => isToolUIPart(part) && part.state === "approval-responded") && !lastMessage.parts.some((part) => isToolUIPart(part) && (part.state === "approval-requested" || !part.providerExecuted && (part.state === "input-streaming" || part.state === "input-available")));
	}
	async settleQueue({ stopGeneration = this.stopGeneration, skipWaitForUser = false } = {}) {
		if (this.isQueuePaused || this.isRequestInProgress() || this.activeStopCount > 0 || stopGeneration !== this.stopGeneration) return;
		const deferredApprovalSend = this.deferredApprovalSend;
		this.deferredApprovalSend = void 0;
		if (deferredApprovalSend != null && this.hasUnsentApprovalResponse()) {
			await this.sendMessage(void 0, deferredApprovalSend.options);
			return;
		}
		const [message, ...rest] = this.experimental_queuedMessages;
		if (message == null || !skipWaitForUser && this.isWaitingForUser()) return;
		const options = this.queuedMessageOptions.get(message.id);
		this.queuedMessageOptions.delete(message.id);
		this.setQueuedMessages(rest);
		this.state.pushMessage(message);
		await this.makeRequest({
			trigger: "submit-message",
			...options
		});
	}
	set messages(messages) {
		this.state.messages = messages;
	}
	async shouldSendAutomatically(messageId = this.lastMessage?.id) {
		const isInterrupted = (id) => id != null && this.interruptedMessageIds.has(id);
		if (!this.sendAutomaticallyWhen || isInterrupted(messageId) || isInterrupted(this.lastMessage?.id)) return false;
		const stopGeneration = this.stopGeneration;
		this.pendingAutomaticDecisions.push(stopGeneration);
		let result;
		try {
			result = await this.sendAutomaticallyWhen({ messages: this.state.messages });
		} finally {
			this.pendingAutomaticDecisions.splice(this.pendingAutomaticDecisions.indexOf(stopGeneration), 1);
		}
		return result && !isInterrupted(messageId) && !isInterrupted(this.lastMessage?.id);
	}
	async runAutomaticRequest(request, shouldSend) {
		const stopGeneration = this.stopGeneration;
		const startedWhileStopping = this.activeStopCount > 0;
		if (!(shouldSend ?? await this.shouldSendAutomatically())) return false;
		if (startedWhileStopping || stopGeneration !== this.stopGeneration || this.activeStopCount > 0) return false;
		await request();
		return true;
	}
	async makeRequestForToolApproval({ messageId, messageIndex, ...options }) {
		this.deferredApprovalSend = void 0;
		const consumesPendingApproval = messageId != null && messageId === this.pendingApprovalMessageId;
		if (consumesPendingApproval) this.pendingApprovalMessageId = void 0;
		await this.makeRequest({
			trigger: "submit-message",
			messageId,
			...options
		});
		if (consumesPendingApproval && this.status === "error" && this.pendingApprovalMessageId == null) this.pendingApprovalMessageId = this.state.messages[messageIndex]?.id ?? messageId;
	}
	async makeRequest(options) {
		const completion = createResolvablePromise();
		try {
			await this.makeRequestImpl({
				...options,
				completionPromise: completion.promise
			});
		} finally {
			completion.resolve();
		}
	}
	async makeRequestImpl({ trigger, metadata, headers, body, messageId, completionPromise }) {
		if (trigger !== "resume-stream") this.resumableStreamState = void 0;
		const abortController = new AbortController();
		const activeResumeRequest = trigger === "resume-stream" ? {
			abortController,
			completionPromise
		} : void 0;
		if (activeResumeRequest) {
			this.activeResumeRequest?.abortController.abort();
			this.activeResumeRequest = activeResumeRequest;
		}
		const isCurrentRequest = () => activeResumeRequest == null || this.activeResumeRequest === activeResumeRequest;
		const clearActiveResumeRequest = () => {
			if (this.activeResumeRequest === activeResumeRequest) this.activeResumeRequest = void 0;
		};
		let resumeStream;
		if (trigger === "resume-stream") try {
			const reconnect = await this.transport.reconnectToStream({
				chatId: this.id,
				abortSignal: abortController.signal,
				metadata,
				headers,
				body
			});
			if (abortController.signal.aborted || !isCurrentRequest()) {
				await reconnect?.cancel().catch(() => {});
				if (isCurrentRequest()) {
					this.setStatus({ status: "ready" });
					this.resumableStreamState = void 0;
				}
				clearActiveResumeRequest();
				return;
			}
			if (reconnect == null) {
				this.setStatus({ status: "ready" });
				this.resumableStreamState = void 0;
				clearActiveResumeRequest();
				return;
			}
			resumeStream = reconnect;
		} catch (err) {
			if (abortController.signal.aborted || err.name === "AbortError") {
				if (isCurrentRequest()) {
					this.setStatus({ status: "ready" });
					this.resumableStreamState = void 0;
				}
				clearActiveResumeRequest();
				return;
			}
			if (!isCurrentRequest()) return;
			if (this.onError && err instanceof Error) this.onError(err);
			this.setStatus({
				status: "error",
				error: err
			});
			clearActiveResumeRequest();
			return;
		}
		this.setStatus({
			status: "submitted",
			error: void 0
		});
		const lastMessage = this.lastMessage;
		const responseMessageIndex = trigger === "submit-message" && messageId != null ? this.state.messages.findIndex((message) => message.id === messageId) : this.state.messages.length - 1;
		const responseMessage = responseMessageIndex === -1 ? lastMessage : this.state.messages[responseMessageIndex];
		const originalResponseMessageId = responseMessage?.id;
		const resumableResponseMessage = trigger === "resume-stream" && responseMessage?.role === "assistant" && responseMessage.parts.some((part) => isToolUIPart(part) && (part.state === "input-streaming" || part.state === "input-available" && part.providerExecuted || part.state === "approval-responded")) ? this.state.snapshot(responseMessage) : void 0;
		const usesEarlierAssistantMessage = responseMessageIndex !== -1 && responseMessageIndex < this.state.messages.length - 1 && responseMessage?.role === "assistant";
		let isAbort = false;
		let isDisconnect = false;
		let isError = false;
		let activeResponse;
		try {
			const response = {
				state: trigger === "resume-stream" && this.resumableStreamState != null ? this.resumableStreamState : createStreamingUIMessageState({
					lastMessage: trigger === "resume-stream" ? resumableResponseMessage : trigger === "regenerate-message" ? void 0 : this.state.snapshot(responseMessage),
					messageId: this.generateId()
				}),
				abortController,
				completionPromise
			};
			activeResponse = response;
			response.abortController.signal.addEventListener("abort", () => {
				isAbort = true;
			});
			this.activeResponse = response;
			let stream;
			if (trigger === "resume-stream") stream = resumeStream;
			else stream = await this.transport.sendMessages({
				chatId: this.id,
				messages: this.state.messages,
				abortSignal: response.abortController.signal,
				metadata,
				headers,
				body,
				trigger,
				messageId
			});
			const runUpdateMessageJob = (job) => this.jobExecutor.run(() => {
				if (response.abortController.signal.aborted) return Promise.resolve();
				return job({
					state: response.state,
					write: ({ updateStatus = true } = {}) => {
						if (response.abortController.signal.aborted) return;
						if (updateStatus) this.setStatus({ status: "streaming" });
						const existingMessageIndex = this.state.messages.findLastIndex((message) => message.id === response.state.message.id);
						if (existingMessageIndex !== -1) this.state.replaceMessage(existingMessageIndex, response.state.message);
						else if (usesEarlierAssistantMessage) {
							const originalMessageIndex = this.state.messages.findLastIndex((message) => message.id === originalResponseMessageId);
							if (originalMessageIndex !== -1) this.state.replaceMessage(originalMessageIndex, response.state.message);
							else this.state.pushMessage(response.state.message);
						} else this.state.pushMessage(response.state.message);
					}
				});
			});
			await consumeStream({
				stream: processUIMessageStream({
					stream,
					resetStateOnMessageIdChange: trigger === "resume-stream",
					resetStateOnFirstMessageStart: trigger === "resume-stream" && this.transport.resumeStreamIsReplay,
					onToolCall: this.onToolCall,
					onData: this.onData,
					messageMetadataSchema: this.messageMetadataSchema,
					dataPartSchemas: this.dataPartSchemas,
					runUpdateMessageJob,
					onError: (error) => {
						throw error;
					}
				}),
				abortSignal: response.abortController.signal,
				onError: (error) => {
					throw error;
				}
			});
			if (isAbort) {
				if (isCurrentRequest()) {
					this.setStatus({ status: "ready" });
					if (this.resumableStreamState === response.state) this.resumableStreamState = void 0;
				}
				return null;
			}
			if (isCurrentRequest()) {
				this.setStatus({ status: "ready" });
				if (this.resumableStreamState === response.state) this.resumableStreamState = void 0;
			}
		} catch (err) {
			if (isAbort || err.name === "AbortError") {
				isAbort = true;
				if (isCurrentRequest()) {
					this.setStatus({ status: "ready" });
					if (this.resumableStreamState === activeResponse?.state) this.resumableStreamState = void 0;
				}
				return null;
			}
			if (!isCurrentRequest()) return null;
			isError = true;
			if (err instanceof TypeError) {
				const message = err.message.toLowerCase();
				isDisconnect = message.includes("fetch") || message.includes("network") || message === "load failed" || message === "error in input stream";
			}
			if (isDisconnect) this.resumableStreamState = activeResponse?.state;
			else if (this.resumableStreamState === activeResponse?.state) this.resumableStreamState = void 0;
			if (this.onError && err instanceof Error) this.onError(err);
			this.setStatus({
				status: "error",
				error: err
			});
		} finally {
			try {
				if (activeResponse) {
					const { message, finishReason } = activeResponse.state;
					if (finishReason === "interrupted") this.interruptedMessageIds.add(message.id);
					else if (!isAbort && !isError) this.interruptedMessageIds.delete(message.id);
					this.onFinish?.({
						message: activeResponse.state.message,
						messages: this.state.messages,
						isAbort,
						isDisconnect,
						isError,
						finishReason: activeResponse.state.finishReason
					});
				}
			} finally {
				if (isAbort || isError || activeResponse?.state.finishReason === "interrupted") this.isQueuePaused = true;
				if (this.activeResponse === activeResponse) this.activeResponse = void 0;
				clearActiveResumeRequest();
			}
		}
		if (!isAbort && !isError && activeResponse?.state.finishReason !== "interrupted") {
			const stopGeneration = this.stopGeneration;
			if (!await this.runAutomaticRequest(() => this.makeRequest({
				trigger: "submit-message",
				messageId: this.lastMessage?.id,
				metadata,
				headers,
				body
			}))) await this.settleQueue({ stopGeneration });
		}
	}
};
// node_modules/@ai-sdk/react/dist/index.js
var import_throttleit = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module) => {
	function throttle(function_, wait) {
		if (typeof function_ !== "function") throw new TypeError(`Expected the first argument to be a \`function\`, got \`${typeof function_}\`.`);
		let timeoutId;
		let lastCallTime = 0;
		return function throttled(...arguments_) {
			clearTimeout(timeoutId);
			const now = Date.now();
			const delayForNextCall = wait - (now - lastCallTime);
			if (delayForNextCall <= 0) {
				lastCallTime = now;
				function_.apply(this, arguments_);
			} else timeoutId = setTimeout(() => {
				lastCallTime = Date.now();
				function_.apply(this, arguments_);
			}, delayForNextCall);
		};
	}
	module.exports = throttle;
})))(), 1);
function throttle(fn, waitMs) {
	return waitMs != null ? (0, import_throttleit.default)(fn, waitMs) : fn;
}
function cloneMetadata(metadata) {
	if (Array.isArray(metadata)) return [...metadata];
	if (metadata != null && typeof metadata === "object" && (Object.getPrototypeOf(metadata) === Object.prototype || Object.getPrototypeOf(metadata) === null)) return { ...metadata };
	return metadata;
}
var ReactChatState = class {
	#messages;
	#status;
	#error;
	#queuedMessages;
	#messagesCallbacks;
	#queuedMessagesCallbacks;
	#statusCallbacks;
	#errorCallbacks;
	constructor(initialMessages = []) {
		this.#status = "ready";
		this.#error = void 0;
		this.#queuedMessages = [];
		this.#messagesCallbacks = /* @__PURE__ */ new Set();
		this.#queuedMessagesCallbacks = /* @__PURE__ */ new Set();
		this.#statusCallbacks = /* @__PURE__ */ new Set();
		this.#errorCallbacks = /* @__PURE__ */ new Set();
		this.pushMessage = (message) => {
			this.#messages = this.#messages.concat(message);
			this.#callMessagesCallbacks();
		};
		this.popMessage = () => {
			this.#messages = this.#messages.slice(0, -1);
			this.#callMessagesCallbacks();
		};
		this.replaceMessage = (index, message) => {
			this.#messages = [
				...this.#messages.slice(0, index),
				this.snapshot(message),
				...this.#messages.slice(index + 1)
			];
			this.#callMessagesCallbacks();
		};
		this.snapshot = (value) => {
			if (value == null || typeof value !== "object" || !("parts" in value) || !Array.isArray(value.parts)) return value;
			const message = value;
			const snapshot = {
				...message,
				parts: message.parts.map((part) => ({ ...part }))
			};
			if ("metadata" in message) snapshot.metadata = cloneMetadata(message.metadata);
			return snapshot;
		};
		this["~registerMessagesCallback"] = (onChange, throttleWaitMs) => {
			const callback = throttleWaitMs ? throttle(onChange, throttleWaitMs) : onChange;
			this.#messagesCallbacks.add(callback);
			return () => {
				this.#messagesCallbacks.delete(callback);
			};
		};
		this["~registerStatusCallback"] = (onChange) => {
			this.#statusCallbacks.add(onChange);
			return () => {
				this.#statusCallbacks.delete(onChange);
			};
		};
		this["~registerErrorCallback"] = (onChange) => {
			this.#errorCallbacks.add(onChange);
			return () => {
				this.#errorCallbacks.delete(onChange);
			};
		};
		this["~registerQueuedMessagesCallback"] = (onChange) => {
			this.#queuedMessagesCallbacks.add(onChange);
			return () => {
				this.#queuedMessagesCallbacks.delete(onChange);
			};
		};
		this.#callMessagesCallbacks = () => {
			this.#messagesCallbacks.forEach((callback) => callback());
		};
		this.#callStatusCallbacks = () => {
			this.#statusCallbacks.forEach((callback) => callback());
		};
		this.#callErrorCallbacks = () => {
			this.#errorCallbacks.forEach((callback) => callback());
		};
		this.#messages = initialMessages;
	}
	get status() {
		return this.#status;
	}
	set status(newStatus) {
		this.#status = newStatus;
		this.#callStatusCallbacks();
	}
	get error() {
		return this.#error;
	}
	set error(newError) {
		this.#error = newError;
		this.#callErrorCallbacks();
	}
	get experimental_queuedMessages() {
		return this.#queuedMessages;
	}
	set experimental_queuedMessages(newQueuedMessages) {
		this.#queuedMessages = newQueuedMessages;
		this.#queuedMessagesCallbacks.forEach((callback) => callback());
	}
	get messages() {
		return this.#messages;
	}
	set messages(newMessages) {
		this.#messages = [...newMessages];
		this.#callMessagesCallbacks();
	}
	#callMessagesCallbacks;
	#callStatusCallbacks;
	#callErrorCallbacks;
};
var Chat = class extends AbstractChat {
	#state;
	constructor({ messages, ...init }) {
		const state = new ReactChatState(messages);
		super({
			...init,
			state
		});
		this["~registerMessagesCallback"] = (onChange, throttleWaitMs) => this.#state["~registerMessagesCallback"](onChange, throttleWaitMs);
		this["~registerStatusCallback"] = (onChange) => this.#state["~registerStatusCallback"](onChange);
		this["~registerErrorCallback"] = (onChange) => this.#state["~registerErrorCallback"](onChange);
		this["~registerQueuedMessagesCallback"] = (onChange) => this.#state["~registerQueuedMessagesCallback"](onChange);
		this.#state = state;
	}
};
var automaticResumeStates = /* @__PURE__ */ new WeakMap();
/**
* When the document becomes visible again, resume the chat stream if it was
* interrupted by a network disconnect while the page was in the background.
*/
function resumeOnVisible({ chat, state }) {
	if (document.visibilityState !== "visible" || state.pendingVisibilityResume != null) return;
	const isRegistered = () => automaticResumeStates.get(chat) === state && state.registrations.size > 0;
	const clearPendingResume = () => {
		state.pendingVisibilityResume = void 0;
	};
	state.pendingVisibilityResume = chat["~resumeStreamIfDisconnected"]({ shouldResume: () => isRegistered() && document.visibilityState === "visible" }).then(clearPendingResume, clearPendingResume);
}
function registerAutomaticResume({ chat, registration }) {
	let state = automaticResumeStates.get(chat);
	if (state == null) {
		const newState = { registrations: /* @__PURE__ */ new Set() };
		automaticResumeStates.set(chat, newState);
		state = newState;
		if (typeof document !== "undefined") {
			const onVisibilityChange = () => resumeOnVisible({
				chat,
				state: newState
			});
			document.addEventListener("visibilitychange", onVisibilityChange);
			newState.cleanupVisibilityListener = () => {
				document.removeEventListener("visibilitychange", onVisibilityChange);
			};
		}
	}
	const { registrations } = state;
	const shouldResume = registrations.size === 0;
	registrations.add(registration);
	if (shouldResume && chat.status !== "submitted" && chat.status !== "streaming") chat.resumeStream();
	return () => {
		registrations.delete(registration);
		if (registrations.size === 0) {
			state.cleanupVisibilityListener?.();
			automaticResumeStates.delete(chat);
		}
	};
}
function readChatSnapshot(chat) {
	return {
		chat,
		messages: chat.messages,
		status: chat.status,
		error: chat.error,
		experimental_queuedMessages: chat.experimental_queuedMessages
	};
}
function equalChatSnapshots(current, next) {
	return current.chat === next.chat && current.messages === next.messages && current.status === next.status && current.error === next.error && current.experimental_queuedMessages === next.experimental_queuedMessages;
}
function useChat({ throttle, experimental_throttle, resume = false, ...options } = {}) {
	const throttleWaitMs = throttle ?? experimental_throttle;
	const automaticResumeRegistration = useRef({});
	const latestRef = useRef({});
	if (!("chat" in options)) latestRef.current = {
		onToolCall: options.onToolCall,
		onData: options.onData,
		onFinish: options.onFinish,
		onError: options.onError,
		sendAutomaticallyWhen: options.sendAutomaticallyWhen,
		transport: options.transport
	};
	let defaultTransport;
	const getTransport = () => latestRef.current.transport ?? (defaultTransport ??= new DefaultChatTransport());
	const chatOptions = {
		...options,
		transport: {
			get resumeStreamIsReplay() {
				return getTransport().resumeStreamIsReplay;
			},
			sendMessages: (sendOptions) => getTransport().sendMessages(sendOptions),
			reconnectToStream: (reconnectOptions) => getTransport().reconnectToStream(reconnectOptions)
		},
		onToolCall: (arg) => latestRef.current.onToolCall?.(arg),
		onData: (arg) => latestRef.current.onData?.(arg),
		onFinish: (arg) => latestRef.current.onFinish?.(arg),
		onError: (arg) => latestRef.current.onError?.(arg),
		sendAutomaticallyWhen: (arg) => latestRef.current.sendAutomaticallyWhen?.(arg) ?? false
	};
	const chatKey = "chat" in options ? options.chat : options.id;
	const { chat, isExternallyManaged } = useMemo(() => ({
		chat: "chat" in options ? options.chat : new Chat(chatOptions),
		isExternallyManaged: "chat" in options
	}), [chatKey]);
	useEffect(() => {
		if (isExternallyManaged) return;
		return () => {
			chat.stop();
		};
	}, [chat, isExternallyManaged]);
	const [snapshot, setSnapshot] = useState(() => readChatSnapshot(chat));
	if (snapshot.chat !== chat) setSnapshot(readChatSnapshot(chat));
	useEffect(() => {
		let isSubscribed = true;
		const publishSnapshot = () => {
			if (!isSubscribed) return;
			const nextSnapshot = readChatSnapshot(chat);
			setSnapshot((current) => current.chat !== chat || equalChatSnapshots(current, nextSnapshot) ? current : nextSnapshot);
		};
		const unsubscribes = [
			chat["~registerMessagesCallback"](publishSnapshot, throttleWaitMs),
			chat["~registerStatusCallback"](publishSnapshot),
			chat["~registerErrorCallback"](publishSnapshot),
			chat["~registerQueuedMessagesCallback"](publishSnapshot)
		];
		const nextSnapshot = readChatSnapshot(chat);
		setSnapshot((current) => equalChatSnapshots(current, nextSnapshot) ? current : nextSnapshot);
		return () => {
			isSubscribed = false;
			unsubscribes.forEach((unsubscribe) => unsubscribe());
		};
	}, [chat, throttleWaitMs]);
	const { messages, status, error, experimental_queuedMessages } = snapshot;
	const setMessages = useCallback((messagesParam) => {
		if (typeof messagesParam === "function") messagesParam = messagesParam(chat.messages);
		chat.messages = messagesParam;
	}, [chat]);
	useEffect(() => {
		if (resume) return registerAutomaticResume({
			chat,
			registration: automaticResumeRegistration.current
		});
	}, [resume, chat]);
	return {
		get id() {
			return chat.id;
		},
		messages,
		setMessages,
		sendMessage: chat.sendMessage,
		regenerate: chat.regenerate,
		clearError: chat.clearError,
		stop: chat.stop,
		error,
		resumeStream: chat.resumeStream,
		status,
		/**
		* @deprecated Use `addToolOutput` instead.
		*/
		addToolResult: chat.addToolOutput,
		addToolOutput: chat.addToolOutput,
		addToolApprovalResponse: chat.addToolApprovalResponse,
		experimental_queuedMessages,
		experimental_removeQueuedMessage: chat.experimental_removeQueuedMessage,
		experimental_sendQueuedMessageNow: chat.experimental_sendQueuedMessageNow
	};
}
// src/components/ai/AiProposalCard.tsx
function AiProposalCard({ proposal, onResolved, className }) {
	const [status, setStatus] = useState(proposal.status);
	const [error, setError] = useState(null);
	const confirm = useConfirmAiProposal();
	const cancel = useCancelAiProposal();
	const busy = confirm.isPending || cancel.isPending;
	async function handleConfirm() {
		setError(null);
		try {
			const res = await confirm.mutateAsync(proposal.id);
			setStatus("executed");
			onResolved?.("executed", res.result);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to execute proposal");
		}
	}
	async function handleCancel() {
		setError(null);
		try {
			await cancel.mutateAsync(proposal.id);
			setStatus("cancelled");
			onResolved?.("cancelled");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to cancel proposal");
		}
	}
	return /* @__PURE__ */ jsxs("div", {
		"data-testid": `ai-proposal-card-${proposal.id}`,
		className: className ?? "rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-slate-900",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ jsxs("span", {
					className: "font-semibold",
					children: ["Proposed action: ", proposal.action]
				}), /* @__PURE__ */ jsx("span", {
					className: "rounded bg-white px-2 py-0.5 text-xs font-medium uppercase tracking-wide",
					children: status.replace(/_/g, " ")
				})]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-1",
				children: proposal.summary
			}),
			/* @__PURE__ */ jsx("pre", {
				className: "mt-2 max-h-40 overflow-auto rounded bg-white/80 p-2 text-xs",
				children: JSON.stringify(proposal.dryRunDiff, null, 2)
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "mt-1 text-xs text-slate-600",
				children: ["Expires: ", new Date(proposal.expiresAt).toLocaleString()]
			}),
			error && /* @__PURE__ */ jsx("p", {
				className: "mt-2 text-xs text-red-700",
				children: error
			}),
			status === "pending_confirmation" && /* @__PURE__ */ jsxs("div", {
				className: "mt-3 flex items-center gap-2",
				children: [/* @__PURE__ */ jsx("button", {
					type: "button",
					disabled: busy,
					onClick: () => void handleConfirm(),
					className: "rounded bg-emerald-700 px-3 py-1 text-xs font-medium text-white disabled:opacity-50",
					children: confirm.isPending ? "Executing…" : "Confirm & Execute"
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					disabled: busy,
					onClick: () => void handleCancel(),
					className: "rounded border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 disabled:opacity-50",
					children: cancel.isPending ? "Cancelling…" : "Cancel"
				})]
			})
		]
	});
}
// src/components/ai/TokenAssistantDrawer.tsx
function isProposalOutput(value) {
	if (typeof value !== "object" || value === null) return false;
	const v = value;
	return typeof v.id === "string" && typeof v.action === "string" && v.status === "pending_confirmation" && typeof v.confirmEndpoint === "string";
}
function renderMessageParts(message) {
	return message.parts.map((part, idx) => {
		if (part.type === "text") return /* @__PURE__ */ jsx("p", {
			className: "whitespace-pre-wrap text-sm",
			children: part.text
		}, idx);
		if (part.type === "dynamic-tool" || part.type.startsWith("tool-")) {
			const toolPart = part;
			const label = toolPart.toolName ?? part.type.replace(/^tool-/, "");
			if (isProposalOutput(toolPart.output)) return /* @__PURE__ */ jsx(AiProposalCard, {
				proposal: toolPart.output,
				className: "mt-2 rounded border border-amber-300 bg-amber-50 p-2 text-xs"
			}, idx);
			return /* @__PURE__ */ jsxs("div", {
				className: "mt-1 inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700",
				children: [/* @__PURE__ */ jsx("span", { children: label }), toolPart.state && /* @__PURE__ */ jsxs("span", {
					className: "text-slate-500",
					children: [
						"(",
						toolPart.state,
						")"
					]
				})]
			}, idx);
		}
		return null;
	});
}
function TokenAssistantDrawer({ mode, open, onClose, title }) {
	const { config, routes } = useTokenSvc();
	const statusQuery = useAiStatus();
	const [draft, setDraft] = useState("");
	const api = useMemo(() => {
		return `${config.baseUrl.replace(/\/+$/, "")}${mode === "admin" ? routes.adminAiChat() : routes.orgAiChat()}`;
	}, [
		config.baseUrl,
		mode,
		routes
	]);
	const { messages, sendMessage, stop, status, error } = useChat({ transport: useMemo(() => new DefaultChatTransport({
		api,
		headers: config.auth.mode === "header" ? config.auth.getHeaders : void 0,
		credentials: config.auth.mode === "cookie" ? "include" : void 0
	}), [api, config.auth]) });
	if (!open) return null;
	const enabled = Boolean(statusQuery.data?.enabled);
	const busy = status === "submitted" || status === "streaming";
	async function handleSend(e) {
		e.preventDefault();
		const text = draft.trim();
		if (!text || busy || !enabled) return;
		setDraft("");
		await sendMessage({ text });
	}
	return /* @__PURE__ */ jsxs("aside", {
		role: "dialog",
		"aria-label": title ?? (mode === "admin" ? "Admin AI Copilot" : "Usage Assistant"),
		className: "fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl",
		children: [
			/* @__PURE__ */ jsxs("header", {
				className: "flex items-center justify-between border-b border-slate-200 px-4 py-3",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
					className: "text-sm font-semibold text-slate-900",
					children: title ?? (mode === "admin" ? "Admin AI Copilot" : "Usage Assistant")
				}), statusQuery.data?.model && /* @__PURE__ */ jsxs("p", {
					className: "text-xs text-slate-500",
					children: [
						statusQuery.data.provider,
						"/",
						statusQuery.data.model
					]
				})] }), /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: onClose,
					className: "rounded px-2 py-1 text-xs text-slate-600 hover:bg-slate-100",
					children: "Close"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex-1 space-y-3 overflow-y-auto p-4",
				children: [
					!statusQuery.isLoading && !enabled && /* @__PURE__ */ jsx("div", {
						className: "rounded border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600",
						children: "AI Copilot is currently disabled or not configured. Configure a provider and API key in AI Settings to enable it."
					}),
					messages.map((m) => /* @__PURE__ */ jsx("div", {
						className: m.role === "user" ? "ml-auto max-w-[85%] rounded-lg bg-slate-900 px-3 py-2 text-white" : "mr-auto max-w-[90%] rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900",
						children: renderMessageParts(m)
					}, m.id)),
					error && /* @__PURE__ */ jsx("p", {
						className: "text-xs text-red-700",
						children: error.message
					})
				]
			}),
			/* @__PURE__ */ jsxs("form", {
				onSubmit: (e) => void handleSend(e),
				className: "flex gap-2 border-t border-slate-200 p-3",
				children: [/* @__PURE__ */ jsx("input", {
					type: "text",
					value: draft,
					disabled: !enabled || busy,
					onChange: (e) => setDraft(e.target.value),
					placeholder: enabled ? "Ask about usage, balance, or rate cards…" : "AI assistant disabled",
					className: "flex-1 rounded border border-slate-300 px-3 py-1.5 text-sm disabled:bg-slate-100"
				}), busy ? /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => void stop(),
					className: "rounded border border-slate-300 px-3 py-1.5 text-sm",
					children: "Stop"
				}) : /* @__PURE__ */ jsx("button", {
					type: "submit",
					disabled: !enabled || draft.trim() === "",
					className: "rounded bg-slate-900 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50",
					children: "Send"
				})]
			})
		]
	});
}
// src/components/ai/AiSettingsPanel.tsx
var PROVIDERS = [
	"anthropic",
	"openai",
	"google",
	"openai-compatible"
];
function AiSettingsPanel({ className }) {
	const { data, isLoading, error } = useAdminAiSettings();
	const update = useUpdateAdminAiSettings();
	const [draft, setDraft] = useState({});
	const [apiKey, setApiKey] = useState("");
	const [savedMsg, setSavedMsg] = useState(null);
	const enabled = draft.enabled ?? data?.enabled ?? false;
	const provider = draft.provider ?? data?.provider ?? "anthropic";
	const model = draft.model ?? data?.model ?? "";
	const baseUrl = draft.baseUrl ?? data?.baseUrl ?? "";
	async function handleSubmit(e) {
		e.preventDefault();
		setSavedMsg(null);
		await update.mutateAsync({
			enabled,
			provider,
			model: model.trim() || null,
			baseUrl: baseUrl.trim() || null,
			...apiKey.trim() !== "" ? { apiKey: apiKey.trim() } : {}
		});
		setDraft({});
		setApiKey("");
		setSavedMsg("AI settings saved.");
	}
	async function handleClearKey() {
		setSavedMsg(null);
		await update.mutateAsync({ apiKey: null });
		setApiKey("");
		setSavedMsg("Stored API key cleared.");
	}
	if (isLoading) return /* @__PURE__ */ jsx("div", {
		className: "p-4 text-sm text-slate-500",
		children: "Loading AI settings…"
	});
	if (error) return /* @__PURE__ */ jsx("div", {
		className: "p-4 text-sm text-red-700",
		children: "Failed to load AI settings."
	});
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: (e) => void handleSubmit(e),
		className: className ?? "space-y-4 rounded-md border border-slate-200 bg-white p-4",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
					className: "text-base font-semibold text-slate-900",
					children: "AI Copilot (BYOK)"
				}), /* @__PURE__ */ jsxs("p", {
					className: "text-xs text-slate-600",
					children: [
						"Source: ",
						/* @__PURE__ */ jsx("span", {
							className: "font-medium",
							children: data?.source ?? "none"
						}),
						" · API key:",
						" ",
						/* @__PURE__ */ jsx("span", {
							className: "font-medium",
							children: data?.hasApiKey ? "Configured" : "Not set"
						})
					]
				})] }), /* @__PURE__ */ jsxs("label", {
					className: "flex items-center gap-2 text-sm",
					children: [/* @__PURE__ */ jsx("input", {
						type: "checkbox",
						checked: enabled,
						onChange: (e) => setDraft((prev) => ({
							...prev,
							enabled: e.target.checked
						}))
					}), "Enabled"]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ jsxs("label", {
					className: "flex flex-col gap-1 text-sm",
					children: [/* @__PURE__ */ jsx("span", {
						className: "font-medium text-slate-700",
						children: "Provider"
					}), /* @__PURE__ */ jsx("select", {
						value: provider,
						onChange: (e) => setDraft((prev) => ({
							...prev,
							provider: e.target.value
						})),
						className: "rounded border border-slate-300 px-2 py-1.5",
						children: PROVIDERS.map((p) => /* @__PURE__ */ jsx("option", {
							value: p,
							children: p
						}, p))
					})]
				}), /* @__PURE__ */ jsxs("label", {
					className: "flex flex-col gap-1 text-sm",
					children: [/* @__PURE__ */ jsx("span", {
						className: "font-medium text-slate-700",
						children: "Model"
					}), /* @__PURE__ */ jsx("input", {
						type: "text",
						value: model,
						placeholder: "e.g. claude-sonnet-4",
						onChange: (e) => setDraft((prev) => ({
							...prev,
							model: e.target.value
						})),
						className: "rounded border border-slate-300 px-2 py-1.5"
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("label", {
				className: "flex flex-col gap-1 text-sm",
				children: [/* @__PURE__ */ jsx("span", {
					className: "font-medium text-slate-700",
					children: "API Key (encrypted at rest via AES-256-GCM)"
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ jsx("input", {
						type: "password",
						value: apiKey,
						autoComplete: "off",
						placeholder: data?.hasApiKey ? "•••••••• (leave blank to keep existing key)" : "Enter provider API key",
						onChange: (e) => setApiKey(e.target.value),
						className: "flex-1 rounded border border-slate-300 px-2 py-1.5"
					}), data?.hasApiKey && /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => void handleClearKey(),
						disabled: update.isPending,
						className: "rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-700",
						children: "Clear key"
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("label", {
				className: "flex flex-col gap-1 text-sm",
				children: [/* @__PURE__ */ jsx("span", {
					className: "font-medium text-slate-700",
					children: "Base URL (optional; required for openai-compatible)"
				}), /* @__PURE__ */ jsx("input", {
					type: "url",
					value: baseUrl,
					placeholder: "https://api.example.com/v1",
					onChange: (e) => setDraft((prev) => ({
						...prev,
						baseUrl: e.target.value
					})),
					className: "rounded border border-slate-300 px-2 py-1.5"
				})]
			}),
			!data?.encryptionKeyConfigured && /* @__PURE__ */ jsx("p", {
				className: "text-xs text-amber-700",
				children: "Warning: AI_ENCRYPTION_KEY is not configured on token-svc. Saving a new API key to the database requires a 64-char hex AI_ENCRYPTION_KEY."
			}),
			update.error && /* @__PURE__ */ jsx("p", {
				className: "text-xs text-red-700",
				children: update.error.message
			}),
			savedMsg && /* @__PURE__ */ jsx("p", {
				className: "text-xs text-emerald-700",
				children: savedMsg
			}),
			/* @__PURE__ */ jsx("button", {
				type: "submit",
				disabled: update.isPending,
				className: "rounded bg-slate-900 px-4 py-1.5 text-sm font-medium text-white disabled:opacity-50",
				children: update.isPending ? "Saving…" : "Save AI Settings"
			})
		]
	});
}
// src/index.ts
var tokenSvcUiVersion = version$1;
export { AdminConsole, AiProposalCard, AiSettingsPanel, AlertActivityFeed, AutoTopUpSettingsCard, BFF_ROUTES, BillingHistoryCard, BillingModeENUM, BillingSubmissionStatusENUM, BillingTargetCadenceENUM, BillingTargetTypeENUM, CapacityApprovalQueue, CapacityRequestForm, ChargeCadenceENUM, ChargeKindENUM, CostEstimator, CreditBillingPeriodENUM, CreditCapWindowENUM, CreditGrantLedger, CreditGrantSourceENUM, CreditRateCardStatusENUM, CreditTopUpPicker, CrossOrgConsumptionMatrix, DIRECT_ROUTES, EntitlementGuard, LiveReservationBadge, MappingTransformENUM, MeterAggregationENUM, MeterBreakdownGranularityENUM, MeterCapWindowENUM, MeterEventSourceENUM, MeterRateCardStatusENUM, ModelCatalogBrowser, ModelMixBreakdownCard, MoneyInput, NotAuthorized, OrgChargesBreakdownCard, OrgCreditBalanceCard, OrgDimensionBreakdown, OrgEntitlementsCard, OrgMetersUsageCard, OrgOverviewDashboard, OrgPoolAllocator, OrgSpendControlsCard, OrgUsageExplorer, OrgUsageHistory, OrgUsageTrendsChart, OrgWebhookAlertsCard, PlanUpgradeSwitcher, PreFlightCostEstimate, PricingCalculatorWidget, PricingModelENUM, QuotaPill, QuotaStatusBanner, ResourceCapacityOrderer, ResourceQuotaBar, STRINGS, SetupWizard, TeamMemberUsageTable, TeamUsageRollupCard, TokenAlertThresholdENUM, TokenApiKeyScopeENUM, TokenAssistantDrawer, TokenBillingExportStatusENUM, TokenBudgetBlockerENUM, TokenSvcErrorBoundary, TokenSvcProvider, TopConsumersLeaderboard, UserActivityLedger, UserAllocationCard, UserCapManagerPanel, UtilizationBar, WebhookDeliveryStatusENUM, WebhookEventTypeENUM, computeBarGeometry, computeLinearProjection, featureValueTypeLabel, formatCredits, formatEntitlementValue, formatMoney, isSelectFeatureType, parseMoneyInput, parseTokenSvcError, periodBoundsUtc, resolveTokenSvcRoutes, tokenSvcUiVersion, useAdminAiSettings, useAdminOrgEntitlements, useAdminUsage, useAdminUsageBreakdown, useAdminUsageRollups, useAiStatus, useAssignOrgPlan, useBillingExportRuns, useBillingSubmissions, useBillingSubmissionsInfinite, useBillingTargets, useCancelAiProposal, useCatalogLlms, useCatalogModels, useConfirmAiProposal, useConsumeCreditReservation, useCreateBillingTarget, useCreateCreditRateCard, useCreateFeature, useCreateLlm, useCreateMeter, useCreateMeterRateCard, useCreateModel, useCreateOrg, useCreateOrgApiKey, useCreateOrgCreditGrant, useCreateOrgFeeSchedule, useCreateOrgMeterCap, useCreatePlan, useCreditPeg, useCreditRateCardMarginReadout, useCreditRateCards, useCreditReconciliation, useCrossOrgCostSummary, useCrossOrgRatingSummary, useDeleteBillingTarget, useDeleteCreditRateCard, useDeleteFeature, useDeleteOrgFeeSchedule, useDeleteOrgMeterCap, useDeletePlan, useDownloadExportCsv, useDownloadSubmissionCsv, useDownloadUsageCsv, useExtendCreditReservation, useFeatures, useInvalidateTokenSvc, useMeterRateCards, useMeters, useModelPriceHistory, useOptionalTokenSvc, useOrgApiKeys, useOrgCreditBalance, useOrgCreditEstimate, useOrgCreditGrants, useOrgCreditPolicy, useOrgEntitlements, useOrgFeeSchedules, useOrgMeterBreakdown, useOrgMeterCaps, useOrgMeterEvents, useOrgMeterUsageBreakdown, useOrgMeterUsageSummary, useOrgPlan, useOrgRatingSummary, useOrgUsage, useOrgWebhookDeliveriesInfinite, useOrgWebhooks, usePlans, usePreviewBillingTarget, usePublicCatalogLlms, usePublicCatalogModels, usePublishCreditRateCard, usePublishMeterRateCard, useReleaseCreditReservation, useReplayBillingSubmission, useReplayOrgWebhookDelivery, useReserveCredit, useRetireCreditRateCard, useRetireMeterRateCard, useRevokeOrgApiKey, useSetCreditPeg, useSetModelPrice, useSetOrgCreditMetering, useSimulateMeterRateCard, useSubmitBillingTarget, useSubmitMeterEvent, useTestOrgWebhook, useTokenSvc, useTokenSvcOrg, useTokenSvcOrgs, useTriggerBillingExport, useUnassignOrgPlan, useUpdateAdminAiSettings, useUpdateBillingTarget, useUpdateCreditRateCard, useUpdateFeature, useUpdateMeter, useUpdateOrg, useUpdateOrgCreditPolicy, useUpdateOrgMeterCap, useUpdateOrgWebhooks, useUpdatePlan, useVoidMeterEvent, useWidgetStyling };

//# sourceMappingURL=index.js.map