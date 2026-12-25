import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { $ as useSetOrgCreditMetering, A as useSetModelPrice, B as useSubmitMeterEvent, C as useMeterRateCards, Ct as useTokenSvc, D as useSimulateMeterRateCard, E as useRetireMeterRateCard, Et as resolveTokenSvcRoutes, F as useDownloadExportCsv, G as useCreateOrgFeeSchedule, H as useAdminUsageBreakdown, I as useTriggerBillingExport, J as useDeleteOrgMeterCap, K as useCreateOrgMeterCap, L as useBillingExportRuns, M as useCatalogModels, N as useCreateLlm, O as useUpdateMeter, P as useCatalogLlms, Q as useOrgCreditGrants, R as useOrgMeterEvents, S as useCreateMeterRateCard, St as TokenSvcContext, T as usePublishMeterRateCard, Tt as DIRECT_ROUTES, U as useAdminUsageRollups, V as useVoidMeterEvent, W as useAdminUsage, X as useOrgMeterCaps, Y as useOrgFeeSchedules, Z as useCreateOrgCreditGrant, _ as useCreateCreditRateCard, _t as usePublicCatalogLlms, a as useCreateBillingTarget, at as useUpdateOrgWebhooks, b as useCreditPeg, bt as cacheKeys, c as usePreviewBillingTarget, ct as useCreateOrgApiKey, d as useUpdateBillingTarget, dt as useTokenSvcOrg, et as useUpdateOrgCreditPolicy, f as useCreditReconciliation, ft as useCreateOrg, g as useDeleteCreditRateCard, gt as usePublicCatalogModels, h as usePublishCreditRateCard, ht as useOrgUsage, i as useBillingTargets, it as useTestOrgWebhook, j as useCreateModel, k as useModelPriceHistory, l as useReplayBillingSubmission, lt as useOrgApiKeys, m as useRetireCreditRateCard, mt as useDownloadUsageCsv, n as useBillingSubmissions, nt as useOrgWebhookDeliveriesInfinite, o as useDeleteBillingTarget, ot as useOrgWebhooks, p as useCreditRateCardMarginReadout, pt as useTokenSvcOrgs, q as useDeleteOrgFeeSchedule, r as useBillingSubmissionsInfinite, rt as useReplayOrgWebhookDelivery, s as useDownloadSubmissionCsv, st as useRevokeOrgApiKey, t as useUpdateCreditRateCard, tt as useOrgCreditPolicy, u as useSubmitBillingTarget, ut as useUpdateOrg, v as useCreditRateCards, vt as useOrgCreditBalance, w as useMeters, wt as BFF_ROUTES, x as useCreateMeter, xt as parseTokenSvcError, y as useSetCreditPeg, yt as useOrgCreditEstimate, z as useOrgRatingSummary } from "./useUpdateCreditRateCard-DEywrbDK.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Controller, useForm } from "react-hook-form";
import { NavLink, Navigate, Route, Routes, useNavigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
// package.json
var version = "0.1.0";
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
	"x-api-key",
	"x-auth-token"
]);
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
		pegTitle: "USD-per-credit peg",
		rateCardsTitle: "Token-to-credit rate cards",
		reconciliationTitle: "Realized margin reconciliation",
		billingMode: "Billing mode",
		billingPeriod: "Billing period",
		allotment: "Allotment (credits)",
		granted: "Granted",
		spent: "Spent",
		remaining: "Remaining",
		overageCap: "Overage cap (credits, blank = unlimited)",
		effectiveLimit: "Effective limit",
		rolloverPercent: "Rollover %",
		thresholdPercents: "Alert thresholds % (comma-separated)",
		dailyCutoff: "Daily cutoff (credits)",
		weeklyCutoff: "Weekly cutoff (credits)",
		dailyWarning: "Daily warning (credits)",
		weeklyWarning: "Weekly warning (credits)",
		metered: "Metered",
		unmetered: "Unmetered",
		reason: "Reason",
		amountCredits: "Amount (credits, negative = clawback)",
		actorUserId: "Actor user ID",
		issueGrant: "Issue grant",
		pegMicroCents: "Credit value (µ¢ per credit)",
		effectiveFrom: "Effective from",
		setPeg: "Set peg",
		noPegConfigured: "No credit peg configured yet.",
		inPerCredit: "Input / credit",
		outPerCredit: "Output / credit",
		cacheReadPerCredit: "Cache read / credit",
		cacheWritePerCredit: "Cache write / credit",
		marginTargetBps: "Margin target (bps)",
		marginFloorBps: "Margin floor (bps)",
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
		llmSlug: "LLM slug",
		modelSlug: "Model slug",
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
		organizations: "Organizations",
		catalog: "Catalog",
		meters: "Meters",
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
		priceIn: "In (per token)",
		priceOut: "Out (per token)",
		priceCacheWrite: "Cache write (per token)",
		priceCacheRead: "Cache read (per token)",
		priceAudioSecond: "Audio (per second)",
		priceChar: "Characters (per character)",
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
		required: "Required.",
		wholeNumber: "Enter a whole number."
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
		llmsTitle: "LLMs",
		modelsTitle: "Models",
		priceHistory: "Price history",
		pickLlm: "Pick LLM…",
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
		msUnit: "ms"
	},
	meters: {
		title: "Billable meters",
		rateCardsTitle: "Meter rate cards",
		simulatorTitle: "Rate simulator",
		createMeter: "Create meter",
		unit: "Unit",
		aggregation: "Aggregation",
		pricingModel: "Pricing model",
		unitPriceMicroCents: "Unit price (µ¢)",
		packageSizeMicro: "Package size (micro-units)",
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
		amountCents: "Amount (cents)",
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
// node_modules/clsx/dist/clsx.mjs
function r(e) {
	var t, f, n = "";
	if ("string" == typeof e || "number" == typeof e) n += e;
	else if ("object" == typeof e) if (Array.isArray(e)) {
		var o = e.length;
		for (t = 0; t < o; t++) e[t] && (f = r(e[t])) && (n && (n += " "), n += f);
	} else for (f in e) e[f] && (n && (n += " "), n += f);
	return n;
}
function clsx() {
	for (var e, t, f = 0, n = "", o = arguments.length; f < o; f++) (e = arguments[f]) && (t = r(e)) && (n && (n += " "), n += t);
	return n;
}
// node_modules/tailwind-merge/dist/bundle-mjs.mjs
/**
* Concatenates two arrays faster than the array spread operator.
*/
var concatArrays = (array1, array2) => {
	const combinedArray = new Array(array1.length + array2.length);
	for (let i = 0; i < array1.length; i++) combinedArray[i] = array1[i];
	for (let i = 0; i < array2.length; i++) combinedArray[array1.length + i] = array2[i];
	return combinedArray;
};
var createClassValidatorObject = (classGroupId, validator) => ({
	classGroupId,
	validator
});
var createClassPartObject = (nextPart = /* @__PURE__ */ new Map(), validators = null, classGroupId) => ({
	nextPart,
	validators,
	classGroupId
});
var CLASS_PART_SEPARATOR = "-";
var EMPTY_CONFLICTS = [];
var ARBITRARY_PROPERTY_PREFIX = "arbitrary..";
var createClassGroupUtils = (config) => {
	const classMap = createClassMap(config);
	const { conflictingClassGroups, conflictingClassGroupModifiers } = config;
	const getClassGroupId = (className) => {
		if (className.startsWith("[") && className.endsWith("]")) return getGroupIdForArbitraryProperty(className);
		const classParts = className.split(CLASS_PART_SEPARATOR);
		return getGroupRecursive(classParts, classParts[0] === "" && classParts.length > 1 ? 1 : 0, classMap);
	};
	const getConflictingClassGroupIds = (classGroupId, hasPostfixModifier) => {
		if (hasPostfixModifier) {
			const modifierConflicts = conflictingClassGroupModifiers[classGroupId];
			const baseConflicts = conflictingClassGroups[classGroupId];
			if (modifierConflicts) {
				if (baseConflicts) return concatArrays(baseConflicts, modifierConflicts);
				return modifierConflicts;
			}
			return baseConflicts || EMPTY_CONFLICTS;
		}
		return conflictingClassGroups[classGroupId] || EMPTY_CONFLICTS;
	};
	return {
		getClassGroupId,
		getConflictingClassGroupIds
	};
};
var getGroupRecursive = (classParts, startIndex, classPartObject) => {
	if (classParts.length - startIndex === 0) return classPartObject.classGroupId;
	const currentClassPart = classParts[startIndex];
	const nextClassPartObject = classPartObject.nextPart.get(currentClassPart);
	if (nextClassPartObject) {
		const result = getGroupRecursive(classParts, startIndex + 1, nextClassPartObject);
		if (result) return result;
	}
	const validators = classPartObject.validators;
	if (validators === null) return;
	const classRest = startIndex === 0 ? classParts.join(CLASS_PART_SEPARATOR) : classParts.slice(startIndex).join(CLASS_PART_SEPARATOR);
	const validatorsLength = validators.length;
	for (let i = 0; i < validatorsLength; i++) {
		const validatorObj = validators[i];
		if (validatorObj.validator(classRest)) return validatorObj.classGroupId;
	}
};
/**
* Get the class group ID for an arbitrary property.
*
* @param className - The class name to get the group ID for. Is expected to be string starting with `[` and ending with `]`.
*/
var getGroupIdForArbitraryProperty = (className) => className.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
	const content = className.slice(1, -1);
	const colonIndex = content.indexOf(":");
	const property = content.slice(0, colonIndex);
	return property ? ARBITRARY_PROPERTY_PREFIX + property : void 0;
})();
/**
* Exported for testing only
*/
var createClassMap = (config) => {
	const { theme, classGroups } = config;
	return processClassGroups(classGroups, theme);
};
var processClassGroups = (classGroups, theme) => {
	const classMap = createClassPartObject();
	for (const classGroupId in classGroups) processClassesRecursively(classGroups[classGroupId], classMap, classGroupId, theme);
	return classMap;
};
var processClassesRecursively = (classGroup, classPartObject, classGroupId, theme) => {
	const len = classGroup.length;
	for (let i = 0; i < len; i++) processClassDefinition(classGroup[i], classPartObject, classGroupId, theme);
};
var processClassDefinition = (classDefinition, classPartObject, classGroupId, theme) => {
	if (typeof classDefinition === "string") {
		processStringDefinition(classDefinition, classPartObject, classGroupId);
		return;
	}
	if (typeof classDefinition === "function") {
		processFunctionDefinition(classDefinition, classPartObject, classGroupId, theme);
		return;
	}
	processObjectDefinition(classDefinition, classPartObject, classGroupId, theme);
};
var processStringDefinition = (classDefinition, classPartObject, classGroupId) => {
	const classPartObjectToEdit = classDefinition === "" ? classPartObject : getPart(classPartObject, classDefinition);
	classPartObjectToEdit.classGroupId = classGroupId;
};
var processFunctionDefinition = (classDefinition, classPartObject, classGroupId, theme) => {
	if (isThemeGetter(classDefinition)) {
		processClassesRecursively(classDefinition(theme), classPartObject, classGroupId, theme);
		return;
	}
	if (classPartObject.validators === null) classPartObject.validators = [];
	classPartObject.validators.push(createClassValidatorObject(classGroupId, classDefinition));
};
var processObjectDefinition = (classDefinition, classPartObject, classGroupId, theme) => {
	const entries = Object.entries(classDefinition);
	const len = entries.length;
	for (let i = 0; i < len; i++) {
		const [key, value] = entries[i];
		processClassesRecursively(value, getPart(classPartObject, key), classGroupId, theme);
	}
};
var getPart = (classPartObject, path) => {
	let current = classPartObject;
	const parts = path.split(CLASS_PART_SEPARATOR);
	const len = parts.length;
	for (let i = 0; i < len; i++) {
		const part = parts[i];
		let next = current.nextPart.get(part);
		if (!next) {
			next = createClassPartObject();
			current.nextPart.set(part, next);
		}
		current = next;
	}
	return current;
};
var isThemeGetter = (func) => "isThemeGetter" in func && func.isThemeGetter === true;
var createLruCache = (maxCacheSize) => {
	if (maxCacheSize < 1) return {
		get: () => void 0,
		set: () => {}
	};
	let cacheSize = 0;
	let cache = Object.create(null);
	let previousCache = Object.create(null);
	const update = (key, value) => {
		cache[key] = value;
		cacheSize++;
		if (cacheSize > maxCacheSize) {
			cacheSize = 0;
			previousCache = cache;
			cache = Object.create(null);
		}
	};
	return {
		get(key) {
			let value = cache[key];
			if (value !== void 0) return value;
			if ((value = previousCache[key]) !== void 0) {
				update(key, value);
				return value;
			}
		},
		set(key, value) {
			if (key in cache) cache[key] = value;
			else update(key, value);
		}
	};
};
var IMPORTANT_MODIFIER = "!";
var MODIFIER_SEPARATOR = ":";
var EMPTY_MODIFIERS = [];
var createResultObject = (modifiers, hasImportantModifier, baseClassName, maybePostfixModifierPosition, isExternal) => ({
	modifiers,
	hasImportantModifier,
	baseClassName,
	maybePostfixModifierPosition,
	isExternal
});
var createParseClassName = (config) => {
	const { prefix, experimentalParseClassName } = config;
	/**
	* Parse class name into parts.
	*
	* Inspired by `splitAtTopLevelOnly` used in Tailwind CSS
	* @see https://github.com/tailwindlabs/tailwindcss/blob/v3.2.2/src/util/splitAtTopLevelOnly.js
	*/
	let parseClassName = (className) => {
		const modifiers = [];
		let bracketDepth = 0;
		let parenDepth = 0;
		let modifierStart = 0;
		let postfixModifierPosition;
		const len = className.length;
		for (let index = 0; index < len; index++) {
			const currentCharacter = className[index];
			if (bracketDepth === 0 && parenDepth === 0) {
				if (currentCharacter === MODIFIER_SEPARATOR) {
					modifiers.push(className.slice(modifierStart, index));
					modifierStart = index + 1;
					continue;
				}
				if (currentCharacter === "/") {
					postfixModifierPosition = index;
					continue;
				}
			}
			if (currentCharacter === "[") bracketDepth++;
			else if (currentCharacter === "]") bracketDepth--;
			else if (currentCharacter === "(") parenDepth++;
			else if (currentCharacter === ")") parenDepth--;
			else if (currentCharacter === "\\") index++;
			else if (currentCharacter === "\"" || currentCharacter === "'") while (++index < len) {
				const quotedCharacter = className[index];
				if (quotedCharacter === "\\") index++;
				else if (quotedCharacter === currentCharacter) break;
			}
		}
		const baseClassNameWithImportantModifier = modifiers.length === 0 ? className : className.slice(modifierStart);
		let baseClassName = baseClassNameWithImportantModifier;
		let hasImportantModifier = false;
		if (baseClassNameWithImportantModifier.endsWith(IMPORTANT_MODIFIER)) {
			baseClassName = baseClassNameWithImportantModifier.slice(0, -1);
			hasImportantModifier = true;
		} else if (
		/**
		* In Tailwind CSS v3 the important modifier was at the start of the base class name. This is still supported for legacy reasons.
		* @see https://github.com/dcastil/tailwind-merge/issues/513#issuecomment-2614029864
		*/
		baseClassNameWithImportantModifier.startsWith(IMPORTANT_MODIFIER)) {
			baseClassName = baseClassNameWithImportantModifier.slice(1);
			hasImportantModifier = true;
		}
		const importantModifierOffset = hasImportantModifier && baseClassNameWithImportantModifier.startsWith(IMPORTANT_MODIFIER) ? 1 : 0;
		const maybePostfixModifierPosition = postfixModifierPosition && postfixModifierPosition > modifierStart ? postfixModifierPosition - modifierStart - importantModifierOffset : void 0;
		return createResultObject(modifiers, hasImportantModifier, baseClassName, maybePostfixModifierPosition);
	};
	if (prefix) {
		const fullPrefix = prefix + MODIFIER_SEPARATOR;
		const parseClassNameOriginal = parseClassName;
		parseClassName = (className) => className.startsWith(fullPrefix) ? parseClassNameOriginal(className.slice(fullPrefix.length)) : createResultObject(EMPTY_MODIFIERS, false, className, void 0, true);
	}
	if (experimentalParseClassName) {
		const parseClassNameOriginal = parseClassName;
		parseClassName = (className) => experimentalParseClassName({
			className,
			parseClassName: parseClassNameOriginal
		});
	}
	return parseClassName;
};
/**
* Sorts modifiers according to following schema:
* - Predefined modifiers are sorted alphabetically
* - When an arbitrary variant appears, it must be preserved which modifiers are before and after it
*/
var createSortModifiers = (config) => {
	const modifierWeights = /* @__PURE__ */ new Map();
	config.orderSensitiveModifiers.forEach((mod, index) => {
		modifierWeights.set(mod, 1e6 + index);
	});
	return (modifiers) => {
		const result = [];
		let currentSegment = [];
		for (let i = 0; i < modifiers.length; i++) {
			const modifier = modifiers[i];
			const isArbitrary = modifier[0] === "[";
			const isOrderSensitive = modifierWeights.has(modifier);
			if (isArbitrary || isOrderSensitive) {
				if (currentSegment.length > 0) {
					currentSegment.sort();
					result.push(...currentSegment);
					currentSegment = [];
				}
				result.push(modifier);
			} else currentSegment.push(modifier);
		}
		if (currentSegment.length > 0) {
			currentSegment.sort();
			result.push(...currentSegment);
		}
		return result;
	};
};
var createConfigUtils = (config) => ({
	cache: createLruCache(config.cacheSize),
	parseClassName: createParseClassName(config),
	sortModifiers: createSortModifiers(config),
	postfixLookupClassGroupIds: createPostfixLookupClassGroupIds(config),
	...createClassGroupUtils(config)
});
var createPostfixLookupClassGroupIds = (config) => {
	const lookup = Object.create(null);
	const classGroupIds = config.postfixLookupClassGroups;
	if (classGroupIds) for (let i = 0; i < classGroupIds.length; i++) lookup[classGroupIds[i]] = true;
	return lookup;
};
var SPLIT_CLASSES_REGEX = /\s+/;
var mergeClassList = (classList, configUtils) => {
	const { parseClassName, getClassGroupId, getConflictingClassGroupIds, sortModifiers, postfixLookupClassGroupIds } = configUtils;
	/**
	* Set of classGroupIds in following format:
	* `{importantModifier}{variantModifiers}{classGroupId}`
	* @example 'float'
	* @example 'hover:focus:bg-color'
	* @example 'md:!pr'
	*/
	const classGroupsInConflict = [];
	const classNames = classList.trim().split(SPLIT_CLASSES_REGEX);
	let result = "";
	for (let index = classNames.length - 1; index >= 0; index -= 1) {
		const originalClassName = classNames[index];
		const { isExternal, modifiers, hasImportantModifier, baseClassName, maybePostfixModifierPosition } = parseClassName(originalClassName);
		if (isExternal) {
			result = originalClassName + (result.length > 0 ? " " + result : result);
			continue;
		}
		let hasPostfixModifier = !!maybePostfixModifierPosition;
		let classGroupId;
		if (hasPostfixModifier) {
			classGroupId = getClassGroupId(baseClassName.substring(0, maybePostfixModifierPosition));
			const classGroupIdWithPostfix = classGroupId && postfixLookupClassGroupIds[classGroupId] ? getClassGroupId(baseClassName) : void 0;
			if (classGroupIdWithPostfix && classGroupIdWithPostfix !== classGroupId) {
				classGroupId = classGroupIdWithPostfix;
				hasPostfixModifier = false;
			}
		} else classGroupId = getClassGroupId(baseClassName);
		if (!classGroupId) {
			if (!hasPostfixModifier) {
				result = originalClassName + (result.length > 0 ? " " + result : result);
				continue;
			}
			classGroupId = getClassGroupId(baseClassName);
			if (!classGroupId) {
				result = originalClassName + (result.length > 0 ? " " + result : result);
				continue;
			}
			hasPostfixModifier = false;
		}
		const variantModifier = modifiers.length === 0 ? "" : modifiers.length === 1 ? modifiers[0] : sortModifiers(modifiers).join(":");
		const modifierId = hasImportantModifier ? variantModifier + IMPORTANT_MODIFIER : variantModifier;
		const classId = modifierId + classGroupId;
		if (classGroupsInConflict.indexOf(classId) > -1) continue;
		classGroupsInConflict.push(classId);
		const conflictGroups = getConflictingClassGroupIds(classGroupId, hasPostfixModifier);
		for (let i = 0; i < conflictGroups.length; ++i) {
			const group = conflictGroups[i];
			classGroupsInConflict.push(modifierId + group);
		}
		result = originalClassName + (result.length > 0 ? " " + result : result);
	}
	return result;
};
/**
* The code in this file is copied from https://github.com/lukeed/clsx and modified to suit the needs of tailwind-merge better.
*
* Specifically:
* - Runtime code from https://github.com/lukeed/clsx/blob/v1.2.1/src/index.js
* - TypeScript types from https://github.com/lukeed/clsx/blob/v1.2.1/clsx.d.ts
*
* Original code has MIT license: Copyright (c) Luke Edwards <luke.edwards05@gmail.com> (lukeed.com)
*/
var twJoin = (...classLists) => {
	let index = 0;
	let argument;
	let resolvedValue;
	let string = "";
	while (index < classLists.length) if (argument = classLists[index++]) {
		if (resolvedValue = toValue(argument)) {
			string && (string += " ");
			string += resolvedValue;
		}
	}
	return string;
};
var toValue = (mix) => {
	if (typeof mix === "string") return mix;
	let resolvedValue;
	let string = "";
	for (let k = 0; k < mix.length; k++) if (mix[k]) {
		if (resolvedValue = toValue(mix[k])) {
			string && (string += " ");
			string += resolvedValue;
		}
	}
	return string;
};
var createTailwindMerge = (createConfigFirst, ...createConfigRest) => {
	let configUtils;
	let cacheGet;
	let cacheSet;
	let functionToCall;
	const initTailwindMerge = (classList) => {
		configUtils = createConfigUtils(createConfigRest.reduce((previousConfig, createConfigCurrent) => createConfigCurrent(previousConfig), createConfigFirst()));
		cacheGet = configUtils.cache.get;
		cacheSet = configUtils.cache.set;
		functionToCall = tailwindMerge;
		return tailwindMerge(classList);
	};
	const tailwindMerge = (classList) => {
		const cachedResult = cacheGet(classList);
		if (cachedResult) return cachedResult;
		const result = mergeClassList(classList, configUtils);
		cacheSet(classList, result);
		return result;
	};
	functionToCall = initTailwindMerge;
	return (...args) => functionToCall(twJoin(...args));
};
var fallbackThemeArr = [];
var fromTheme = (key) => {
	const themeGetter = (theme) => theme[key] || fallbackThemeArr;
	themeGetter.isThemeGetter = true;
	themeGetter.themeKey = key;
	return themeGetter;
};
var arbitraryValueRegex = /^\[(?:(\w[\w-]*):)?(.+)\]$/i;
var arbitraryVariableRegex = /^\((?:(\w[\w-]*):)?(.+)\)$/i;
var fractionRegex = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/;
var tshirtUnitRegex = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/;
var lengthUnitRegex = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/;
var fontRelativeLengthRegex = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/;
var colorFunctionRegex = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i;
var maskPositionRegex = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i;
var shadowRegex = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/;
var imageRegex = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/;
var isFraction = (value) => fractionRegex.test(value);
var isNumber = (value) => !!value && !Number.isNaN(Number(value));
var isInteger = (value) => !!value && Number.isInteger(Number(value));
var isPercent = (value) => value.endsWith("%") && isNumber(value.slice(0, -1));
var isTshirtSize = (value) => tshirtUnitRegex.test(value);
var isAny = () => true;
var isLengthOnly = (value) => (lengthUnitRegex.test(value) || fontRelativeLengthRegex.test(value)) && !colorFunctionRegex.test(value);
var isMaskPosition = (value) => maskPositionRegex.test(value) && !colorFunctionRegex.test(value);
var isNever = () => false;
var isShadow = (value) => shadowRegex.test(value);
var isImage = (value) => imageRegex.test(value);
var isAnyNonArbitrary = (value) => !isArbitraryValue(value) && !isArbitraryVariable(value);
var isNamedContainerQuery = (value) => value.startsWith("@container") && (value[10] === "/" && value[11] !== void 0 || value[11] === "s" && value[16] !== void 0 && value.startsWith("-size/", 10) || value[11] === "n" && value[18] !== void 0 && value.startsWith("-normal/", 10));
var isArbitrarySize = (value) => getIsArbitraryValue(value, isLabelSize, isNever);
var isArbitraryValue = (value) => arbitraryValueRegex.test(value);
var isArbitraryLength = (value) => getIsArbitraryValue(value, isLabelLength, isLengthOnly);
var isArbitraryMaskPosition = (value) => getIsArbitraryValue(value, isLabelMaskPosition, isMaskPosition);
var isArbitraryNumber = (value) => getIsArbitraryValue(value, isLabelNumber, isNumber);
var isArbitraryWeight = (value) => getIsArbitraryValue(value, isLabelWeight, isAny);
var isArbitraryFamilyName = (value) => getIsArbitraryValue(value, isLabelFamilyName, isNever);
var isArbitraryPosition = (value) => getIsArbitraryValue(value, isLabelPosition, isNever);
var isArbitraryImage = (value) => getIsArbitraryValue(value, isLabelImage, isImage);
var isArbitraryShadow = (value) => getIsArbitraryValue(value, isLabelShadow, isShadow);
var isArbitraryVariable = (value) => arbitraryVariableRegex.test(value);
var isArbitraryVariableLength = (value) => getIsArbitraryVariable(value, isLabelLength);
var isArbitraryVariableMaskPosition = (value) => getIsArbitraryVariable(value, isLabelMaskPosition, true);
var isArbitraryVariableFamilyName = (value) => getIsArbitraryVariable(value, isLabelFamilyName);
var isArbitraryVariablePosition = (value) => getIsArbitraryVariable(value, isLabelPosition);
var isArbitraryVariableSize = (value) => getIsArbitraryVariable(value, isLabelSize);
var isArbitraryVariableImage = (value) => getIsArbitraryVariable(value, isLabelImage);
var isArbitraryVariableShadow = (value) => getIsArbitraryVariable(value, isLabelShadow, true);
var isArbitraryVariableWeight = (value) => getIsArbitraryVariable(value, isLabelWeight, true);
var getIsArbitraryValue = (value, testLabel, testValue) => {
	const result = arbitraryValueRegex.exec(value);
	if (result) {
		if (result[1]) return testLabel(result[1]);
		return testValue(result[2]);
	}
	return false;
};
var getIsArbitraryVariable = (value, testLabel, shouldMatchNoLabel = false) => {
	const result = arbitraryVariableRegex.exec(value);
	if (result) {
		if (result[1]) return testLabel(result[1]);
		return shouldMatchNoLabel;
	}
	return false;
};
var isLabelPosition = (label) => label === "position" || label === "percentage";
var isLabelImage = (label) => label === "image" || label === "url";
var isLabelSize = (label) => label === "length" || label === "size" || label === "bg-size";
var isLabelLength = (label) => label === "length";
var isLabelMaskPosition = (label) => label !== "color";
var isLabelNumber = (label) => label === "number";
var isLabelFamilyName = (label) => label === "family-name";
var isLabelWeight = (label) => label === "number" || label === "weight";
var isLabelShadow = (label) => label === "shadow";
var getDefaultConfig = () => {
	/**
	* Theme getters for theme variable namespaces
	* @see https://tailwindcss.com/docs/theme#theme-variable-namespaces
	*/
	const themeColor = fromTheme("color");
	const themeFont = fromTheme("font");
	const themeText = fromTheme("text");
	const themeFontWeight = fromTheme("font-weight");
	const themeTracking = fromTheme("tracking");
	const themeLeading = fromTheme("leading");
	const themeBreakpoint = fromTheme("breakpoint");
	const themeContainer = fromTheme("container");
	const themeSpacing = fromTheme("spacing");
	const themeRadius = fromTheme("radius");
	const themeShadow = fromTheme("shadow");
	const themeInsetShadow = fromTheme("inset-shadow");
	const themeTextShadow = fromTheme("text-shadow");
	const themeDropShadow = fromTheme("drop-shadow");
	const themeBlur = fromTheme("blur");
	const themePerspective = fromTheme("perspective");
	const themeAspect = fromTheme("aspect");
	const themeEase = fromTheme("ease");
	const themeAnimate = fromTheme("animate");
	/**
	* Helpers to avoid repeating the same scales
	*
	* We use functions that create a new array every time they're called instead of static arrays.
	* This ensures that users who modify any scale by mutating the array (e.g. with `array.push(element)`) don't accidentally mutate arrays in other parts of the config.
	*/
	const scaleBreak = () => [
		"auto",
		"avoid",
		"all",
		"avoid-page",
		"page",
		"left",
		"right",
		"column"
	];
	const scalePosition = () => [
		"center",
		"top",
		"bottom",
		"left",
		"right",
		"top-left",
		"left-top",
		"top-right",
		"right-top",
		"bottom-right",
		"right-bottom",
		"bottom-left",
		"left-bottom"
	];
	const scalePositionWithArbitrary = () => [
		...scalePosition(),
		isArbitraryVariable,
		isArbitraryValue
	];
	const scaleOverflow = () => [
		"auto",
		"hidden",
		"clip",
		"visible",
		"scroll"
	];
	const scaleOverscroll = () => [
		"auto",
		"contain",
		"none"
	];
	const scaleUnambiguousSpacing = () => [
		isArbitraryVariable,
		isArbitraryValue,
		themeSpacing
	];
	const scaleInset = () => [
		isFraction,
		"full",
		"auto",
		...scaleUnambiguousSpacing()
	];
	const scaleGridTemplateColsRows = () => [
		isInteger,
		"none",
		"subgrid",
		isArbitraryVariable,
		isArbitraryValue
	];
	const scaleGridColRowStartAndEnd = () => [
		"auto",
		{ span: [
			"full",
			isInteger,
			isArbitraryVariable,
			isArbitraryValue
		] },
		isInteger,
		isArbitraryVariable,
		isArbitraryValue
	];
	const scaleGridColRowStartOrEnd = () => [
		isInteger,
		"auto",
		isArbitraryVariable,
		isArbitraryValue
	];
	const scaleGridAutoColsRows = () => [
		"auto",
		"min",
		"max",
		"fr",
		isNumber,
		isArbitraryVariable,
		isArbitraryValue
	];
	const scaleAlignPrimaryAxis = () => [
		"start",
		"end",
		"center",
		"between",
		"around",
		"evenly",
		"stretch",
		"baseline",
		"center-safe",
		"end-safe"
	];
	const scaleAlignSecondaryAxis = () => [
		"start",
		"end",
		"center",
		"stretch",
		"center-safe",
		"end-safe"
	];
	const scaleMargin = () => ["auto", ...scaleUnambiguousSpacing()];
	const scaleSizing = () => [
		isFraction,
		"auto",
		"full",
		"dvw",
		"dvh",
		"lvw",
		"lvh",
		"svw",
		"svh",
		"min",
		"max",
		"fit",
		...scaleUnambiguousSpacing()
	];
	const scaleSizingInline = () => [
		themeContainer,
		isFraction,
		"screen",
		"full",
		"dvw",
		"lvw",
		"svw",
		"min",
		"max",
		"fit",
		...scaleUnambiguousSpacing()
	];
	const scaleSizingBlock = () => [
		isFraction,
		"screen",
		"full",
		"lh",
		"dvh",
		"lvh",
		"svh",
		"min",
		"max",
		"fit",
		...scaleUnambiguousSpacing()
	];
	const scaleColor = () => [
		themeColor,
		isArbitraryVariable,
		isArbitraryValue
	];
	const scaleBgPosition = () => [
		...scalePosition(),
		isArbitraryVariablePosition,
		isArbitraryPosition,
		{ position: [isArbitraryVariable, isArbitraryValue] }
	];
	const scaleBgRepeat = () => ["no-repeat", { repeat: [
		"",
		"x",
		"y",
		"space",
		"round"
	] }];
	const scaleBgSize = () => [
		"auto",
		"cover",
		"contain",
		isArbitraryVariableSize,
		isArbitrarySize,
		{ size: [isArbitraryVariable, isArbitraryValue] }
	];
	const scaleGradientStopPosition = () => [
		isPercent,
		isArbitraryVariableLength,
		isArbitraryLength
	];
	const scaleRadius = () => [
		"",
		"none",
		"full",
		themeRadius,
		isArbitraryVariable,
		isArbitraryValue
	];
	const scaleBorderWidth = () => [
		"",
		isNumber,
		isArbitraryVariableLength,
		isArbitraryLength
	];
	const scaleLineStyle = () => [
		"solid",
		"dashed",
		"dotted",
		"double"
	];
	const scaleBlendMode = () => [
		"normal",
		"multiply",
		"screen",
		"overlay",
		"darken",
		"lighten",
		"color-dodge",
		"color-burn",
		"hard-light",
		"soft-light",
		"difference",
		"exclusion",
		"hue",
		"saturation",
		"color",
		"luminosity"
	];
	const scaleMaskImagePosition = () => [
		isNumber,
		isPercent,
		isArbitraryVariableMaskPosition,
		isArbitraryMaskPosition
	];
	const scaleBlur = () => [
		"",
		"none",
		themeBlur,
		isArbitraryVariable,
		isArbitraryValue
	];
	const scaleRotate = () => [
		"none",
		isNumber,
		isArbitraryVariable,
		isArbitraryValue
	];
	const scaleScale = () => [
		"none",
		isNumber,
		isArbitraryVariable,
		isArbitraryValue
	];
	const scaleSkew = () => [
		isNumber,
		isArbitraryVariable,
		isArbitraryValue
	];
	const scaleTranslate = () => [
		isFraction,
		"full",
		...scaleUnambiguousSpacing()
	];
	return {
		cacheSize: 500,
		theme: {
			animate: [
				"spin",
				"ping",
				"pulse",
				"bounce"
			],
			aspect: ["video"],
			blur: [isTshirtSize],
			breakpoint: [isTshirtSize],
			color: [isAny],
			container: [isTshirtSize],
			"drop-shadow": [isTshirtSize],
			ease: [
				"in",
				"out",
				"in-out"
			],
			font: [isAnyNonArbitrary],
			"font-weight": [
				"thin",
				"extralight",
				"light",
				"normal",
				"medium",
				"semibold",
				"bold",
				"extrabold",
				"black"
			],
			"inset-shadow": [isTshirtSize],
			leading: [
				"none",
				"tight",
				"snug",
				"normal",
				"relaxed",
				"loose"
			],
			perspective: [
				"dramatic",
				"near",
				"normal",
				"midrange",
				"distant",
				"none"
			],
			radius: [isTshirtSize],
			shadow: [isTshirtSize],
			spacing: ["px", isNumber],
			text: [isTshirtSize],
			"text-shadow": [isTshirtSize],
			tracking: [
				"tighter",
				"tight",
				"normal",
				"wide",
				"wider",
				"widest"
			]
		},
		classGroups: {
			/**
			* Aspect Ratio
			* @see https://tailwindcss.com/docs/aspect-ratio
			*/
			aspect: [{ aspect: [
				"auto",
				"square",
				isFraction,
				isArbitraryValue,
				isArbitraryVariable,
				themeAspect
			] }],
			/**
			* Container
			* @see https://tailwindcss.com/docs/container
			* @deprecated since Tailwind CSS v4.0.0
			*/
			container: ["container"],
			/**
			* Container Type
			* @see https://tailwindcss.com/docs/responsive-design#container-queries
			*/
			"container-type": [{ "@container": [
				"",
				"normal",
				"size",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Container Name
			* @see https://tailwindcss.com/docs/responsive-design#named-containers
			*/
			"container-named": [isNamedContainerQuery],
			/**
			* Columns
			* @see https://tailwindcss.com/docs/columns
			*/
			columns: [{ columns: [
				isNumber,
				"auto",
				isArbitraryValue,
				isArbitraryVariable,
				themeContainer
			] }],
			/**
			* Break After
			* @see https://tailwindcss.com/docs/break-after
			*/
			"break-after": [{ "break-after": scaleBreak() }],
			/**
			* Break Before
			* @see https://tailwindcss.com/docs/break-before
			*/
			"break-before": [{ "break-before": scaleBreak() }],
			/**
			* Break Inside
			* @see https://tailwindcss.com/docs/break-inside
			*/
			"break-inside": [{ "break-inside": [
				"auto",
				"avoid",
				"avoid-page",
				"avoid-column"
			] }],
			/**
			* Box Decoration Break
			* @see https://tailwindcss.com/docs/box-decoration-break
			*/
			"box-decoration": [{ "box-decoration": ["slice", "clone"] }],
			/**
			* Box Sizing
			* @see https://tailwindcss.com/docs/box-sizing
			*/
			box: [{ box: ["border", "content"] }],
			/**
			* Display
			* @see https://tailwindcss.com/docs/display
			*/
			display: [
				"block",
				"inline-block",
				"inline",
				"flex",
				"inline-flex",
				"table",
				"inline-table",
				"table-caption",
				"table-cell",
				"table-column",
				"table-column-group",
				"table-footer-group",
				"table-header-group",
				"table-row-group",
				"table-row",
				"flow-root",
				"grid",
				"inline-grid",
				"contents",
				"list-item",
				"hidden"
			],
			/**
			* Screen Reader Only
			* @see https://tailwindcss.com/docs/display#screen-reader-only
			*/
			sr: ["sr-only"],
			/**
			* Not Screen Reader Only
			* @see https://tailwindcss.com/docs/display#screen-reader-only
			*/
			"not-sr": ["not-sr-only"],
			/**
			* Floats
			* @see https://tailwindcss.com/docs/float
			*/
			float: [{ float: [
				"right",
				"left",
				"none",
				"start",
				"end"
			] }],
			/**
			* Clear
			* @see https://tailwindcss.com/docs/clear
			*/
			clear: [{ clear: [
				"left",
				"right",
				"both",
				"none",
				"start",
				"end"
			] }],
			/**
			* Isolation
			* @see https://tailwindcss.com/docs/isolation
			*/
			isolation: ["isolate", "isolation-auto"],
			/**
			* Contain
			* @see https://github.com/tailwindlabs/tailwindcss/pull/12993
			*/
			contain: [{ contain: [
				"none",
				"content",
				"strict",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Contain Size
			* @see https://github.com/tailwindlabs/tailwindcss/pull/12993
			*/
			"contain-size": [{ contain: ["size", "inline-size"] }],
			/**
			* Contain Layout
			* @see https://github.com/tailwindlabs/tailwindcss/pull/12993
			*/
			"contain-layout": ["contain-layout"],
			/**
			* Contain Paint
			* @see https://github.com/tailwindlabs/tailwindcss/pull/12993
			*/
			"contain-paint": ["contain-paint"],
			/**
			* Contain Style
			* @see https://github.com/tailwindlabs/tailwindcss/pull/12993
			*/
			"contain-style": ["contain-style"],
			/**
			* Object Fit
			* @see https://tailwindcss.com/docs/object-fit
			*/
			"object-fit": [{ object: [
				"contain",
				"cover",
				"fill",
				"none",
				"scale-down"
			] }],
			/**
			* Object Position
			* @see https://tailwindcss.com/docs/object-position
			*/
			"object-position": [{ object: scalePositionWithArbitrary() }],
			/**
			* Overflow
			* @see https://tailwindcss.com/docs/overflow
			*/
			overflow: [{ overflow: scaleOverflow() }],
			/**
			* Overflow X
			* @see https://tailwindcss.com/docs/overflow
			*/
			"overflow-x": [{ "overflow-x": scaleOverflow() }],
			/**
			* Overflow Y
			* @see https://tailwindcss.com/docs/overflow
			*/
			"overflow-y": [{ "overflow-y": scaleOverflow() }],
			/**
			* Overscroll Behavior
			* @see https://tailwindcss.com/docs/overscroll-behavior
			*/
			overscroll: [{ overscroll: scaleOverscroll() }],
			/**
			* Overscroll Behavior X
			* @see https://tailwindcss.com/docs/overscroll-behavior
			*/
			"overscroll-x": [{ "overscroll-x": scaleOverscroll() }],
			/**
			* Overscroll Behavior Y
			* @see https://tailwindcss.com/docs/overscroll-behavior
			*/
			"overscroll-y": [{ "overscroll-y": scaleOverscroll() }],
			/**
			* Position
			* @see https://tailwindcss.com/docs/position
			*/
			position: [
				"static",
				"fixed",
				"absolute",
				"relative",
				"sticky"
			],
			/**
			* Inset
			* @see https://tailwindcss.com/docs/top-right-bottom-left
			*/
			inset: [{ inset: scaleInset() }],
			/**
			* Inset Inline
			* @see https://tailwindcss.com/docs/top-right-bottom-left
			*/
			"inset-x": [{ "inset-x": scaleInset() }],
			/**
			* Inset Block
			* @see https://tailwindcss.com/docs/top-right-bottom-left
			*/
			"inset-y": [{ "inset-y": scaleInset() }],
			/**
			* Inset Inline Start
			* @see https://tailwindcss.com/docs/top-right-bottom-left
			* @todo class group will be renamed to `inset-s` in next major release
			*/
			start: [{
				"inset-s": scaleInset(),
				/**
				* @deprecated since Tailwind CSS v4.2.0 in favor of `inset-s-*` utilities.
				* @see https://github.com/tailwindlabs/tailwindcss/pull/19613
				*/
				start: scaleInset()
			}],
			/**
			* Inset Inline End
			* @see https://tailwindcss.com/docs/top-right-bottom-left
			* @todo class group will be renamed to `inset-e` in next major release
			*/
			end: [{
				"inset-e": scaleInset(),
				/**
				* @deprecated since Tailwind CSS v4.2.0 in favor of `inset-e-*` utilities.
				* @see https://github.com/tailwindlabs/tailwindcss/pull/19613
				*/
				end: scaleInset()
			}],
			/**
			* Inset Block Start
			* @see https://tailwindcss.com/docs/top-right-bottom-left
			*/
			"inset-bs": [{ "inset-bs": scaleInset() }],
			/**
			* Inset Block End
			* @see https://tailwindcss.com/docs/top-right-bottom-left
			*/
			"inset-be": [{ "inset-be": scaleInset() }],
			/**
			* Top
			* @see https://tailwindcss.com/docs/top-right-bottom-left
			*/
			top: [{ top: scaleInset() }],
			/**
			* Right
			* @see https://tailwindcss.com/docs/top-right-bottom-left
			*/
			right: [{ right: scaleInset() }],
			/**
			* Bottom
			* @see https://tailwindcss.com/docs/top-right-bottom-left
			*/
			bottom: [{ bottom: scaleInset() }],
			/**
			* Left
			* @see https://tailwindcss.com/docs/top-right-bottom-left
			*/
			left: [{ left: scaleInset() }],
			/**
			* Visibility
			* @see https://tailwindcss.com/docs/visibility
			*/
			visibility: [
				"visible",
				"invisible",
				"collapse"
			],
			/**
			* Z-Index
			* @see https://tailwindcss.com/docs/z-index
			*/
			z: [{ z: [
				isInteger,
				"auto",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Flex Basis
			* @see https://tailwindcss.com/docs/flex-basis
			*/
			basis: [{ basis: [
				isFraction,
				"full",
				"auto",
				themeContainer,
				...scaleUnambiguousSpacing()
			] }],
			/**
			* Flex Direction
			* @see https://tailwindcss.com/docs/flex-direction
			*/
			"flex-direction": [{ flex: [
				"row",
				"row-reverse",
				"col",
				"col-reverse"
			] }],
			/**
			* Flex Wrap
			* @see https://tailwindcss.com/docs/flex-wrap
			*/
			"flex-wrap": [{ flex: [
				"nowrap",
				"wrap",
				"wrap-reverse"
			] }],
			/**
			* Flex
			* @see https://tailwindcss.com/docs/flex
			*/
			flex: [{ flex: [
				isNumber,
				isFraction,
				"auto",
				"initial",
				"none",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Flex Grow
			* @see https://tailwindcss.com/docs/flex-grow
			*/
			grow: [{ grow: [
				"",
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Flex Shrink
			* @see https://tailwindcss.com/docs/flex-shrink
			*/
			shrink: [{ shrink: [
				"",
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Order
			* @see https://tailwindcss.com/docs/order
			*/
			order: [{ order: [
				isInteger,
				"first",
				"last",
				"none",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Grid Template Columns
			* @see https://tailwindcss.com/docs/grid-template-columns
			*/
			"grid-cols": [{ "grid-cols": scaleGridTemplateColsRows() }],
			/**
			* Grid Column Start / End
			* @see https://tailwindcss.com/docs/grid-column
			*/
			"col-start-end": [{ col: scaleGridColRowStartAndEnd() }],
			/**
			* Grid Column Start
			* @see https://tailwindcss.com/docs/grid-column
			*/
			"col-start": [{ "col-start": scaleGridColRowStartOrEnd() }],
			/**
			* Grid Column End
			* @see https://tailwindcss.com/docs/grid-column
			*/
			"col-end": [{ "col-end": scaleGridColRowStartOrEnd() }],
			/**
			* Grid Template Rows
			* @see https://tailwindcss.com/docs/grid-template-rows
			*/
			"grid-rows": [{ "grid-rows": scaleGridTemplateColsRows() }],
			/**
			* Grid Row Start / End
			* @see https://tailwindcss.com/docs/grid-row
			*/
			"row-start-end": [{ row: scaleGridColRowStartAndEnd() }],
			/**
			* Grid Row Start
			* @see https://tailwindcss.com/docs/grid-row
			*/
			"row-start": [{ "row-start": scaleGridColRowStartOrEnd() }],
			/**
			* Grid Row End
			* @see https://tailwindcss.com/docs/grid-row
			*/
			"row-end": [{ "row-end": scaleGridColRowStartOrEnd() }],
			/**
			* Grid Auto Flow
			* @see https://tailwindcss.com/docs/grid-auto-flow
			*/
			"grid-flow": [{ "grid-flow": [
				"row",
				"col",
				"dense",
				"row-dense",
				"col-dense"
			] }],
			/**
			* Grid Auto Columns
			* @see https://tailwindcss.com/docs/grid-auto-columns
			*/
			"auto-cols": [{ "auto-cols": scaleGridAutoColsRows() }],
			/**
			* Grid Auto Rows
			* @see https://tailwindcss.com/docs/grid-auto-rows
			*/
			"auto-rows": [{ "auto-rows": scaleGridAutoColsRows() }],
			/**
			* Gap
			* @see https://tailwindcss.com/docs/gap
			*/
			gap: [{ gap: scaleUnambiguousSpacing() }],
			/**
			* Gap X
			* @see https://tailwindcss.com/docs/gap
			*/
			"gap-x": [{ "gap-x": scaleUnambiguousSpacing() }],
			/**
			* Gap Y
			* @see https://tailwindcss.com/docs/gap
			*/
			"gap-y": [{ "gap-y": scaleUnambiguousSpacing() }],
			/**
			* Justify Content
			* @see https://tailwindcss.com/docs/justify-content
			*/
			"justify-content": [{ justify: [...scaleAlignPrimaryAxis(), "normal"] }],
			/**
			* Justify Items
			* @see https://tailwindcss.com/docs/justify-items
			*/
			"justify-items": [{ "justify-items": [...scaleAlignSecondaryAxis(), "normal"] }],
			/**
			* Justify Self
			* @see https://tailwindcss.com/docs/justify-self
			*/
			"justify-self": [{ "justify-self": ["auto", ...scaleAlignSecondaryAxis()] }],
			/**
			* Align Content
			* @see https://tailwindcss.com/docs/align-content
			*/
			"align-content": [{ content: ["normal", ...scaleAlignPrimaryAxis()] }],
			/**
			* Align Items
			* @see https://tailwindcss.com/docs/align-items
			*/
			"align-items": [{ items: [...scaleAlignSecondaryAxis(), { baseline: ["", "last"] }] }],
			/**
			* Align Self
			* @see https://tailwindcss.com/docs/align-self
			*/
			"align-self": [{ self: [
				"auto",
				...scaleAlignSecondaryAxis(),
				{ baseline: ["", "last"] }
			] }],
			/**
			* Place Content
			* @see https://tailwindcss.com/docs/place-content
			*/
			"place-content": [{ "place-content": scaleAlignPrimaryAxis() }],
			/**
			* Place Items
			* @see https://tailwindcss.com/docs/place-items
			*/
			"place-items": [{ "place-items": [...scaleAlignSecondaryAxis(), "baseline"] }],
			/**
			* Place Self
			* @see https://tailwindcss.com/docs/place-self
			*/
			"place-self": [{ "place-self": ["auto", ...scaleAlignSecondaryAxis()] }],
			/**
			* Padding
			* @see https://tailwindcss.com/docs/padding
			*/
			p: [{ p: scaleUnambiguousSpacing() }],
			/**
			* Padding Inline
			* @see https://tailwindcss.com/docs/padding
			*/
			px: [{ px: scaleUnambiguousSpacing() }],
			/**
			* Padding Block
			* @see https://tailwindcss.com/docs/padding
			*/
			py: [{ py: scaleUnambiguousSpacing() }],
			/**
			* Padding Inline Start
			* @see https://tailwindcss.com/docs/padding
			*/
			ps: [{ ps: scaleUnambiguousSpacing() }],
			/**
			* Padding Inline End
			* @see https://tailwindcss.com/docs/padding
			*/
			pe: [{ pe: scaleUnambiguousSpacing() }],
			/**
			* Padding Block Start
			* @see https://tailwindcss.com/docs/padding
			*/
			pbs: [{ pbs: scaleUnambiguousSpacing() }],
			/**
			* Padding Block End
			* @see https://tailwindcss.com/docs/padding
			*/
			pbe: [{ pbe: scaleUnambiguousSpacing() }],
			/**
			* Padding Top
			* @see https://tailwindcss.com/docs/padding
			*/
			pt: [{ pt: scaleUnambiguousSpacing() }],
			/**
			* Padding Right
			* @see https://tailwindcss.com/docs/padding
			*/
			pr: [{ pr: scaleUnambiguousSpacing() }],
			/**
			* Padding Bottom
			* @see https://tailwindcss.com/docs/padding
			*/
			pb: [{ pb: scaleUnambiguousSpacing() }],
			/**
			* Padding Left
			* @see https://tailwindcss.com/docs/padding
			*/
			pl: [{ pl: scaleUnambiguousSpacing() }],
			/**
			* Margin
			* @see https://tailwindcss.com/docs/margin
			*/
			m: [{ m: scaleMargin() }],
			/**
			* Margin Inline
			* @see https://tailwindcss.com/docs/margin
			*/
			mx: [{ mx: scaleMargin() }],
			/**
			* Margin Block
			* @see https://tailwindcss.com/docs/margin
			*/
			my: [{ my: scaleMargin() }],
			/**
			* Margin Inline Start
			* @see https://tailwindcss.com/docs/margin
			*/
			ms: [{ ms: scaleMargin() }],
			/**
			* Margin Inline End
			* @see https://tailwindcss.com/docs/margin
			*/
			me: [{ me: scaleMargin() }],
			/**
			* Margin Block Start
			* @see https://tailwindcss.com/docs/margin
			*/
			mbs: [{ mbs: scaleMargin() }],
			/**
			* Margin Block End
			* @see https://tailwindcss.com/docs/margin
			*/
			mbe: [{ mbe: scaleMargin() }],
			/**
			* Margin Top
			* @see https://tailwindcss.com/docs/margin
			*/
			mt: [{ mt: scaleMargin() }],
			/**
			* Margin Right
			* @see https://tailwindcss.com/docs/margin
			*/
			mr: [{ mr: scaleMargin() }],
			/**
			* Margin Bottom
			* @see https://tailwindcss.com/docs/margin
			*/
			mb: [{ mb: scaleMargin() }],
			/**
			* Margin Left
			* @see https://tailwindcss.com/docs/margin
			*/
			ml: [{ ml: scaleMargin() }],
			/**
			* Space Between X
			* @see https://tailwindcss.com/docs/margin#adding-space-between-children
			*/
			"space-x": [{ "space-x": scaleUnambiguousSpacing() }],
			/**
			* Space Between X Reverse
			* @see https://tailwindcss.com/docs/margin#adding-space-between-children
			*/
			"space-x-reverse": ["space-x-reverse"],
			/**
			* Space Between Y
			* @see https://tailwindcss.com/docs/margin#adding-space-between-children
			*/
			"space-y": [{ "space-y": scaleUnambiguousSpacing() }],
			/**
			* Space Between Y Reverse
			* @see https://tailwindcss.com/docs/margin#adding-space-between-children
			*/
			"space-y-reverse": ["space-y-reverse"],
			/**
			* Size
			* @see https://tailwindcss.com/docs/width#setting-both-width-and-height
			*/
			size: [{ size: scaleSizing() }],
			/**
			* Inline Size
			* @see https://tailwindcss.com/docs/inline-size
			*/
			"inline-size": [{ inline: ["auto", ...scaleSizingInline()] }],
			/**
			* Min-Inline Size
			* @see https://tailwindcss.com/docs/min-inline-size
			*/
			"min-inline-size": [{ "min-inline": ["auto", ...scaleSizingInline()] }],
			/**
			* Max-Inline Size
			* @see https://tailwindcss.com/docs/max-inline-size
			*/
			"max-inline-size": [{ "max-inline": ["none", ...scaleSizingInline()] }],
			/**
			* Block Size
			* @see https://tailwindcss.com/docs/block-size
			*/
			"block-size": [{ block: ["auto", ...scaleSizingBlock()] }],
			/**
			* Min-Block Size
			* @see https://tailwindcss.com/docs/min-block-size
			*/
			"min-block-size": [{ "min-block": ["auto", ...scaleSizingBlock()] }],
			/**
			* Max-Block Size
			* @see https://tailwindcss.com/docs/max-block-size
			*/
			"max-block-size": [{ "max-block": ["none", ...scaleSizingBlock()] }],
			/**
			* Width
			* @see https://tailwindcss.com/docs/width
			*/
			w: [{ w: [
				themeContainer,
				"screen",
				...scaleSizing()
			] }],
			/**
			* Min-Width
			* @see https://tailwindcss.com/docs/min-width
			*/
			"min-w": [{ "min-w": [
				themeContainer,
				"screen",
				"none",
				...scaleSizing()
			] }],
			/**
			* Max-Width
			* @see https://tailwindcss.com/docs/max-width
			*/
			"max-w": [{ "max-w": [
				themeContainer,
				"screen",
				"none",
				"prose",
				{ screen: [themeBreakpoint] },
				...scaleSizing()
			] }],
			/**
			* Height
			* @see https://tailwindcss.com/docs/height
			*/
			h: [{ h: [
				"screen",
				"lh",
				...scaleSizing()
			] }],
			/**
			* Min-Height
			* @see https://tailwindcss.com/docs/min-height
			*/
			"min-h": [{ "min-h": [
				"screen",
				"lh",
				"none",
				...scaleSizing()
			] }],
			/**
			* Max-Height
			* @see https://tailwindcss.com/docs/max-height
			*/
			"max-h": [{ "max-h": [
				"screen",
				"lh",
				"none",
				...scaleSizing()
			] }],
			/**
			* Font Size
			* @see https://tailwindcss.com/docs/font-size
			*/
			"font-size": [{ text: [
				"base",
				themeText,
				isArbitraryVariableLength,
				isArbitraryLength
			] }],
			/**
			* Font Smoothing
			* @see https://tailwindcss.com/docs/font-smoothing
			*/
			"font-smoothing": ["antialiased", "subpixel-antialiased"],
			/**
			* Font Style
			* @see https://tailwindcss.com/docs/font-style
			*/
			"font-style": ["italic", "not-italic"],
			/**
			* Font Weight
			* @see https://tailwindcss.com/docs/font-weight
			*/
			"font-weight": [{ font: [
				themeFontWeight,
				isArbitraryVariableWeight,
				isArbitraryWeight
			] }],
			/**
			* Font Stretch
			* @see https://tailwindcss.com/docs/font-stretch
			*/
			"font-stretch": [{ "font-stretch": [
				"ultra-condensed",
				"extra-condensed",
				"condensed",
				"semi-condensed",
				"normal",
				"semi-expanded",
				"expanded",
				"extra-expanded",
				"ultra-expanded",
				isPercent,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Font Family
			* @see https://tailwindcss.com/docs/font-family
			*/
			"font-family": [{ font: [
				isArbitraryVariableFamilyName,
				isArbitraryFamilyName,
				themeFont
			] }],
			/**
			* Font Feature Settings
			* @see https://tailwindcss.com/docs/font-feature-settings
			*/
			"font-features": [{ "font-features": [isArbitraryVariable, isArbitraryValue] }],
			/**
			* Font Variant Numeric
			* @see https://tailwindcss.com/docs/font-variant-numeric
			*/
			"fvn-normal": ["normal-nums"],
			/**
			* Font Variant Numeric
			* @see https://tailwindcss.com/docs/font-variant-numeric
			*/
			"fvn-ordinal": ["ordinal"],
			/**
			* Font Variant Numeric
			* @see https://tailwindcss.com/docs/font-variant-numeric
			*/
			"fvn-slashed-zero": ["slashed-zero"],
			/**
			* Font Variant Numeric
			* @see https://tailwindcss.com/docs/font-variant-numeric
			*/
			"fvn-figure": ["lining-nums", "oldstyle-nums"],
			/**
			* Font Variant Numeric
			* @see https://tailwindcss.com/docs/font-variant-numeric
			*/
			"fvn-spacing": ["proportional-nums", "tabular-nums"],
			/**
			* Font Variant Numeric
			* @see https://tailwindcss.com/docs/font-variant-numeric
			*/
			"fvn-fraction": ["diagonal-fractions", "stacked-fractions"],
			/**
			* Letter Spacing
			* @see https://tailwindcss.com/docs/letter-spacing
			*/
			tracking: [{ tracking: [
				themeTracking,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Line Clamp
			* @see https://tailwindcss.com/docs/line-clamp
			*/
			"line-clamp": [{ "line-clamp": [
				isNumber,
				"none",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Line Height
			* @see https://tailwindcss.com/docs/line-height
			*/
			leading: [{ leading: [
				"none",
				themeLeading,
				...scaleUnambiguousSpacing()
			] }],
			/**
			* List Style Image
			* @see https://tailwindcss.com/docs/list-style-image
			*/
			"list-image": [{ "list-image": [
				"none",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* List Style Position
			* @see https://tailwindcss.com/docs/list-style-position
			*/
			"list-style-position": [{ list: ["inside", "outside"] }],
			/**
			* List Style Type
			* @see https://tailwindcss.com/docs/list-style-type
			*/
			"list-style-type": [{ list: [
				"disc",
				"decimal",
				"none",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Text Alignment
			* @see https://tailwindcss.com/docs/text-align
			*/
			"text-alignment": [{ text: [
				"left",
				"center",
				"right",
				"justify",
				"start",
				"end"
			] }],
			/**
			* Placeholder Color
			* @deprecated since Tailwind CSS v3.0.0
			* @see https://v3.tailwindcss.com/docs/placeholder-color
			*/
			"placeholder-color": [{ placeholder: scaleColor() }],
			/**
			* Text Color
			* @see https://tailwindcss.com/docs/text-color
			*/
			"text-color": [{ text: scaleColor() }],
			/**
			* Text Decoration
			* @see https://tailwindcss.com/docs/text-decoration
			*/
			"text-decoration": [
				"underline",
				"overline",
				"line-through",
				"no-underline"
			],
			/**
			* Text Decoration Style
			* @see https://tailwindcss.com/docs/text-decoration-style
			*/
			"text-decoration-style": [{ decoration: [...scaleLineStyle(), "wavy"] }],
			/**
			* Text Decoration Thickness
			* @see https://tailwindcss.com/docs/text-decoration-thickness
			*/
			"text-decoration-thickness": [{ decoration: [
				isNumber,
				"from-font",
				"auto",
				isArbitraryVariableLength,
				isArbitraryVariablePosition,
				isArbitraryLength
			] }],
			/**
			* Text Decoration Color
			* @see https://tailwindcss.com/docs/text-decoration-color
			*/
			"text-decoration-color": [{ decoration: scaleColor() }],
			/**
			* Text Underline Offset
			* @see https://tailwindcss.com/docs/text-underline-offset
			*/
			"underline-offset": [{ "underline-offset": [
				isNumber,
				"auto",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Text Transform
			* @see https://tailwindcss.com/docs/text-transform
			*/
			"text-transform": [
				"uppercase",
				"lowercase",
				"capitalize",
				"normal-case"
			],
			/**
			* Text Overflow
			* @see https://tailwindcss.com/docs/text-overflow
			*/
			"text-overflow": ["text-ellipsis", "text-clip"],
			/**
			* Truncate
			* @see https://tailwindcss.com/docs/text-overflow
			*/
			truncate: ["truncate"],
			/**
			* Text Wrap
			* @see https://tailwindcss.com/docs/text-wrap
			*/
			"text-wrap": [{ text: [
				"wrap",
				"nowrap",
				"balance",
				"pretty"
			] }],
			/**
			* Text Indent
			* @see https://tailwindcss.com/docs/text-indent
			*/
			indent: [{ indent: scaleUnambiguousSpacing() }],
			/**
			* Tab Size
			* @see https://tailwindcss.com/docs/tab-size
			*/
			"tab-size": [{ tab: [
				isInteger,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Vertical Alignment
			* @see https://tailwindcss.com/docs/vertical-align
			*/
			"vertical-align": [{ align: [
				"baseline",
				"top",
				"middle",
				"bottom",
				"text-top",
				"text-bottom",
				"sub",
				"super",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Whitespace
			* @see https://tailwindcss.com/docs/whitespace
			*/
			whitespace: [{ whitespace: [
				"normal",
				"nowrap",
				"pre",
				"pre-line",
				"pre-wrap",
				"break-spaces"
			] }],
			/**
			* Word Break
			* @see https://tailwindcss.com/docs/word-break
			*/
			break: [{ break: [
				"normal",
				"words",
				"all",
				"keep"
			] }],
			/**
			* Overflow Wrap
			* @see https://tailwindcss.com/docs/overflow-wrap
			*/
			wrap: [{ wrap: [
				"break-word",
				"anywhere",
				"normal"
			] }],
			/**
			* Hyphens
			* @see https://tailwindcss.com/docs/hyphens
			*/
			hyphens: [{ hyphens: [
				"none",
				"manual",
				"auto"
			] }],
			/**
			* Content
			* @see https://tailwindcss.com/docs/content
			*/
			content: [{ content: [
				"none",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Background Attachment
			* @see https://tailwindcss.com/docs/background-attachment
			*/
			"bg-attachment": [{ bg: [
				"fixed",
				"local",
				"scroll"
			] }],
			/**
			* Background Clip
			* @see https://tailwindcss.com/docs/background-clip
			*/
			"bg-clip": [{ "bg-clip": [
				"border",
				"padding",
				"content",
				"text"
			] }],
			/**
			* Background Origin
			* @see https://tailwindcss.com/docs/background-origin
			*/
			"bg-origin": [{ "bg-origin": [
				"border",
				"padding",
				"content"
			] }],
			/**
			* Background Position
			* @see https://tailwindcss.com/docs/background-position
			*/
			"bg-position": [{ bg: scaleBgPosition() }],
			/**
			* Background Repeat
			* @see https://tailwindcss.com/docs/background-repeat
			*/
			"bg-repeat": [{ bg: scaleBgRepeat() }],
			/**
			* Background Size
			* @see https://tailwindcss.com/docs/background-size
			*/
			"bg-size": [{ bg: scaleBgSize() }],
			/**
			* Background Image
			* @see https://tailwindcss.com/docs/background-image
			*/
			"bg-image": [{ bg: [
				"none",
				{
					linear: [
						{ to: [
							"t",
							"tr",
							"r",
							"br",
							"b",
							"bl",
							"l",
							"tl"
						] },
						isInteger,
						isArbitraryVariable,
						isArbitraryValue
					],
					radial: [
						"",
						isArbitraryVariable,
						isArbitraryValue
					],
					conic: [
						"",
						isInteger,
						isArbitraryVariable,
						isArbitraryValue
					]
				},
				isArbitraryVariableImage,
				isArbitraryImage
			] }],
			/**
			* Background Color
			* @see https://tailwindcss.com/docs/background-color
			*/
			"bg-color": [{ bg: scaleColor() }],
			/**
			* Gradient Color Stops From Position
			* @see https://tailwindcss.com/docs/gradient-color-stops
			*/
			"gradient-from-pos": [{ from: scaleGradientStopPosition() }],
			/**
			* Gradient Color Stops Via Position
			* @see https://tailwindcss.com/docs/gradient-color-stops
			*/
			"gradient-via-pos": [{ via: scaleGradientStopPosition() }],
			/**
			* Gradient Color Stops To Position
			* @see https://tailwindcss.com/docs/gradient-color-stops
			*/
			"gradient-to-pos": [{ to: scaleGradientStopPosition() }],
			/**
			* Gradient Color Stops From
			* @see https://tailwindcss.com/docs/gradient-color-stops
			*/
			"gradient-from": [{ from: scaleColor() }],
			/**
			* Gradient Color Stops Via
			* @see https://tailwindcss.com/docs/gradient-color-stops
			*/
			"gradient-via": [{ via: scaleColor() }],
			/**
			* Gradient Color Stops To
			* @see https://tailwindcss.com/docs/gradient-color-stops
			*/
			"gradient-to": [{ to: scaleColor() }],
			/**
			* Border Radius
			* @see https://tailwindcss.com/docs/border-radius
			*/
			rounded: [{ rounded: scaleRadius() }],
			/**
			* Border Radius Start
			* @see https://tailwindcss.com/docs/border-radius
			*/
			"rounded-s": [{ "rounded-s": scaleRadius() }],
			/**
			* Border Radius End
			* @see https://tailwindcss.com/docs/border-radius
			*/
			"rounded-e": [{ "rounded-e": scaleRadius() }],
			/**
			* Border Radius Top
			* @see https://tailwindcss.com/docs/border-radius
			*/
			"rounded-t": [{ "rounded-t": scaleRadius() }],
			/**
			* Border Radius Right
			* @see https://tailwindcss.com/docs/border-radius
			*/
			"rounded-r": [{ "rounded-r": scaleRadius() }],
			/**
			* Border Radius Bottom
			* @see https://tailwindcss.com/docs/border-radius
			*/
			"rounded-b": [{ "rounded-b": scaleRadius() }],
			/**
			* Border Radius Left
			* @see https://tailwindcss.com/docs/border-radius
			*/
			"rounded-l": [{ "rounded-l": scaleRadius() }],
			/**
			* Border Radius Start Start
			* @see https://tailwindcss.com/docs/border-radius
			*/
			"rounded-ss": [{ "rounded-ss": scaleRadius() }],
			/**
			* Border Radius Start End
			* @see https://tailwindcss.com/docs/border-radius
			*/
			"rounded-se": [{ "rounded-se": scaleRadius() }],
			/**
			* Border Radius End End
			* @see https://tailwindcss.com/docs/border-radius
			*/
			"rounded-ee": [{ "rounded-ee": scaleRadius() }],
			/**
			* Border Radius End Start
			* @see https://tailwindcss.com/docs/border-radius
			*/
			"rounded-es": [{ "rounded-es": scaleRadius() }],
			/**
			* Border Radius Top Left
			* @see https://tailwindcss.com/docs/border-radius
			*/
			"rounded-tl": [{ "rounded-tl": scaleRadius() }],
			/**
			* Border Radius Top Right
			* @see https://tailwindcss.com/docs/border-radius
			*/
			"rounded-tr": [{ "rounded-tr": scaleRadius() }],
			/**
			* Border Radius Bottom Right
			* @see https://tailwindcss.com/docs/border-radius
			*/
			"rounded-br": [{ "rounded-br": scaleRadius() }],
			/**
			* Border Radius Bottom Left
			* @see https://tailwindcss.com/docs/border-radius
			*/
			"rounded-bl": [{ "rounded-bl": scaleRadius() }],
			/**
			* Border Width
			* @see https://tailwindcss.com/docs/border-width
			*/
			"border-w": [{ border: scaleBorderWidth() }],
			/**
			* Border Width Inline
			* @see https://tailwindcss.com/docs/border-width
			*/
			"border-w-x": [{ "border-x": scaleBorderWidth() }],
			/**
			* Border Width Block
			* @see https://tailwindcss.com/docs/border-width
			*/
			"border-w-y": [{ "border-y": scaleBorderWidth() }],
			/**
			* Border Width Inline Start
			* @see https://tailwindcss.com/docs/border-width
			*/
			"border-w-s": [{ "border-s": scaleBorderWidth() }],
			/**
			* Border Width Inline End
			* @see https://tailwindcss.com/docs/border-width
			*/
			"border-w-e": [{ "border-e": scaleBorderWidth() }],
			/**
			* Border Width Block Start
			* @see https://tailwindcss.com/docs/border-width
			*/
			"border-w-bs": [{ "border-bs": scaleBorderWidth() }],
			/**
			* Border Width Block End
			* @see https://tailwindcss.com/docs/border-width
			*/
			"border-w-be": [{ "border-be": scaleBorderWidth() }],
			/**
			* Border Width Top
			* @see https://tailwindcss.com/docs/border-width
			*/
			"border-w-t": [{ "border-t": scaleBorderWidth() }],
			/**
			* Border Width Right
			* @see https://tailwindcss.com/docs/border-width
			*/
			"border-w-r": [{ "border-r": scaleBorderWidth() }],
			/**
			* Border Width Bottom
			* @see https://tailwindcss.com/docs/border-width
			*/
			"border-w-b": [{ "border-b": scaleBorderWidth() }],
			/**
			* Border Width Left
			* @see https://tailwindcss.com/docs/border-width
			*/
			"border-w-l": [{ "border-l": scaleBorderWidth() }],
			/**
			* Divide Width X
			* @see https://tailwindcss.com/docs/border-width#between-children
			*/
			"divide-x": [{ "divide-x": scaleBorderWidth() }],
			/**
			* Divide Width X Reverse
			* @see https://tailwindcss.com/docs/border-width#between-children
			*/
			"divide-x-reverse": ["divide-x-reverse"],
			/**
			* Divide Width Y
			* @see https://tailwindcss.com/docs/border-width#between-children
			*/
			"divide-y": [{ "divide-y": scaleBorderWidth() }],
			/**
			* Divide Width Y Reverse
			* @see https://tailwindcss.com/docs/border-width#between-children
			*/
			"divide-y-reverse": ["divide-y-reverse"],
			/**
			* Border Style
			* @see https://tailwindcss.com/docs/border-style
			*/
			"border-style": [{ border: [
				...scaleLineStyle(),
				"hidden",
				"none"
			] }],
			/**
			* Divide Style
			* @see https://tailwindcss.com/docs/border-style#setting-the-divider-style
			*/
			"divide-style": [{ divide: [
				...scaleLineStyle(),
				"hidden",
				"none"
			] }],
			/**
			* Border Color
			* @see https://tailwindcss.com/docs/border-color
			*/
			"border-color": [{ border: scaleColor() }],
			/**
			* Border Color Inline
			* @see https://tailwindcss.com/docs/border-color
			*/
			"border-color-x": [{ "border-x": scaleColor() }],
			/**
			* Border Color Block
			* @see https://tailwindcss.com/docs/border-color
			*/
			"border-color-y": [{ "border-y": scaleColor() }],
			/**
			* Border Color Inline Start
			* @see https://tailwindcss.com/docs/border-color
			*/
			"border-color-s": [{ "border-s": scaleColor() }],
			/**
			* Border Color Inline End
			* @see https://tailwindcss.com/docs/border-color
			*/
			"border-color-e": [{ "border-e": scaleColor() }],
			/**
			* Border Color Block Start
			* @see https://tailwindcss.com/docs/border-color
			*/
			"border-color-bs": [{ "border-bs": scaleColor() }],
			/**
			* Border Color Block End
			* @see https://tailwindcss.com/docs/border-color
			*/
			"border-color-be": [{ "border-be": scaleColor() }],
			/**
			* Border Color Top
			* @see https://tailwindcss.com/docs/border-color
			*/
			"border-color-t": [{ "border-t": scaleColor() }],
			/**
			* Border Color Right
			* @see https://tailwindcss.com/docs/border-color
			*/
			"border-color-r": [{ "border-r": scaleColor() }],
			/**
			* Border Color Bottom
			* @see https://tailwindcss.com/docs/border-color
			*/
			"border-color-b": [{ "border-b": scaleColor() }],
			/**
			* Border Color Left
			* @see https://tailwindcss.com/docs/border-color
			*/
			"border-color-l": [{ "border-l": scaleColor() }],
			/**
			* Divide Color
			* @see https://tailwindcss.com/docs/divide-color
			*/
			"divide-color": [{ divide: scaleColor() }],
			/**
			* Outline Style
			* @see https://tailwindcss.com/docs/outline-style
			*/
			"outline-style": [{ outline: [
				...scaleLineStyle(),
				"none",
				"hidden"
			] }],
			/**
			* Outline Offset
			* @see https://tailwindcss.com/docs/outline-offset
			*/
			"outline-offset": [{ "outline-offset": [
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Outline Width
			* @see https://tailwindcss.com/docs/outline-width
			*/
			"outline-w": [{ outline: [
				"",
				isNumber,
				isArbitraryVariableLength,
				isArbitraryLength
			] }],
			/**
			* Outline Color
			* @see https://tailwindcss.com/docs/outline-color
			*/
			"outline-color": [{ outline: scaleColor() }],
			/**
			* Box Shadow
			* @see https://tailwindcss.com/docs/box-shadow
			*/
			shadow: [{ shadow: [
				"",
				"inner",
				"none",
				themeShadow,
				isArbitraryVariableShadow,
				isArbitraryShadow
			] }],
			/**
			* Box Shadow Color
			* @see https://tailwindcss.com/docs/box-shadow#setting-the-shadow-color
			*/
			"shadow-color": [{ shadow: scaleColor() }],
			/**
			* Inset Box Shadow
			* @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-shadow
			*/
			"inset-shadow": [{ "inset-shadow": [
				"none",
				themeInsetShadow,
				isArbitraryVariableShadow,
				isArbitraryShadow
			] }],
			/**
			* Inset Box Shadow Color
			* @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-shadow-color
			*/
			"inset-shadow-color": [{ "inset-shadow": scaleColor() }],
			/**
			* Ring Width
			* @see https://tailwindcss.com/docs/box-shadow#adding-a-ring
			*/
			"ring-w": [{ ring: scaleBorderWidth() }],
			/**
			* Ring Width Inset
			* @see https://v3.tailwindcss.com/docs/ring-width#inset-rings
			* @deprecated since Tailwind CSS v4.0.0
			* @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
			*/
			"ring-w-inset": ["ring-inset"],
			/**
			* Ring Color
			* @see https://tailwindcss.com/docs/box-shadow#setting-the-ring-color
			*/
			"ring-color": [{ ring: scaleColor() }],
			/**
			* Ring Offset Width
			* @see https://v3.tailwindcss.com/docs/ring-offset-width
			* @deprecated since Tailwind CSS v4.0.0
			* @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
			*/
			"ring-offset-w": [{ "ring-offset": [isNumber, isArbitraryLength] }],
			/**
			* Ring Offset Color
			* @see https://v3.tailwindcss.com/docs/ring-offset-color
			* @deprecated since Tailwind CSS v4.0.0
			* @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
			*/
			"ring-offset-color": [{ "ring-offset": scaleColor() }],
			/**
			* Inset Ring Width
			* @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-ring
			*/
			"inset-ring-w": [{ "inset-ring": scaleBorderWidth() }],
			/**
			* Inset Ring Color
			* @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-ring-color
			*/
			"inset-ring-color": [{ "inset-ring": scaleColor() }],
			/**
			* Text Shadow
			* @see https://tailwindcss.com/docs/text-shadow
			*/
			"text-shadow": [{ "text-shadow": [
				"none",
				themeTextShadow,
				isArbitraryVariableShadow,
				isArbitraryShadow
			] }],
			/**
			* Text Shadow Color
			* @see https://tailwindcss.com/docs/text-shadow#setting-the-shadow-color
			*/
			"text-shadow-color": [{ "text-shadow": scaleColor() }],
			/**
			* Opacity
			* @see https://tailwindcss.com/docs/opacity
			*/
			opacity: [{ opacity: [
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Mix Blend Mode
			* @see https://tailwindcss.com/docs/mix-blend-mode
			*/
			"mix-blend": [{ "mix-blend": [
				...scaleBlendMode(),
				"plus-darker",
				"plus-lighter"
			] }],
			/**
			* Background Blend Mode
			* @see https://tailwindcss.com/docs/background-blend-mode
			*/
			"bg-blend": [{ "bg-blend": scaleBlendMode() }],
			/**
			* Mask Clip
			* @see https://tailwindcss.com/docs/mask-clip
			*/
			"mask-clip": [{ "mask-clip": [
				"border",
				"padding",
				"content",
				"fill",
				"stroke",
				"view"
			] }, "mask-no-clip"],
			/**
			* Mask Composite
			* @see https://tailwindcss.com/docs/mask-composite
			*/
			"mask-composite": [{ mask: [
				"add",
				"subtract",
				"intersect",
				"exclude"
			] }],
			/**
			* Mask Image
			* @see https://tailwindcss.com/docs/mask-image
			*/
			"mask-image-linear-pos": [{ "mask-linear": [
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			"mask-image-linear-from-pos": [{ "mask-linear-from": scaleMaskImagePosition() }],
			"mask-image-linear-to-pos": [{ "mask-linear-to": scaleMaskImagePosition() }],
			"mask-image-linear-from-color": [{ "mask-linear-from": scaleColor() }],
			"mask-image-linear-to-color": [{ "mask-linear-to": scaleColor() }],
			"mask-image-t-from-pos": [{ "mask-t-from": scaleMaskImagePosition() }],
			"mask-image-t-to-pos": [{ "mask-t-to": scaleMaskImagePosition() }],
			"mask-image-t-from-color": [{ "mask-t-from": scaleColor() }],
			"mask-image-t-to-color": [{ "mask-t-to": scaleColor() }],
			"mask-image-r-from-pos": [{ "mask-r-from": scaleMaskImagePosition() }],
			"mask-image-r-to-pos": [{ "mask-r-to": scaleMaskImagePosition() }],
			"mask-image-r-from-color": [{ "mask-r-from": scaleColor() }],
			"mask-image-r-to-color": [{ "mask-r-to": scaleColor() }],
			"mask-image-b-from-pos": [{ "mask-b-from": scaleMaskImagePosition() }],
			"mask-image-b-to-pos": [{ "mask-b-to": scaleMaskImagePosition() }],
			"mask-image-b-from-color": [{ "mask-b-from": scaleColor() }],
			"mask-image-b-to-color": [{ "mask-b-to": scaleColor() }],
			"mask-image-l-from-pos": [{ "mask-l-from": scaleMaskImagePosition() }],
			"mask-image-l-to-pos": [{ "mask-l-to": scaleMaskImagePosition() }],
			"mask-image-l-from-color": [{ "mask-l-from": scaleColor() }],
			"mask-image-l-to-color": [{ "mask-l-to": scaleColor() }],
			"mask-image-x-from-pos": [{ "mask-x-from": scaleMaskImagePosition() }],
			"mask-image-x-to-pos": [{ "mask-x-to": scaleMaskImagePosition() }],
			"mask-image-x-from-color": [{ "mask-x-from": scaleColor() }],
			"mask-image-x-to-color": [{ "mask-x-to": scaleColor() }],
			"mask-image-y-from-pos": [{ "mask-y-from": scaleMaskImagePosition() }],
			"mask-image-y-to-pos": [{ "mask-y-to": scaleMaskImagePosition() }],
			"mask-image-y-from-color": [{ "mask-y-from": scaleColor() }],
			"mask-image-y-to-color": [{ "mask-y-to": scaleColor() }],
			"mask-image-radial": [{ "mask-radial": [isArbitraryVariable, isArbitraryValue] }],
			"mask-image-radial-from-pos": [{ "mask-radial-from": scaleMaskImagePosition() }],
			"mask-image-radial-to-pos": [{ "mask-radial-to": scaleMaskImagePosition() }],
			"mask-image-radial-from-color": [{ "mask-radial-from": scaleColor() }],
			"mask-image-radial-to-color": [{ "mask-radial-to": scaleColor() }],
			"mask-image-radial-shape": [{ mask: ["circle", "ellipse"] }],
			"mask-image-radial-size": [{ "mask-radial": [{
				closest: ["side", "corner"],
				farthest: ["side", "corner"]
			}] }],
			"mask-image-radial-pos": [{ "mask-radial-at": scalePositionWithArbitrary() }],
			"mask-image-conic-pos": [{ "mask-conic": [
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			"mask-image-conic-from-pos": [{ "mask-conic-from": scaleMaskImagePosition() }],
			"mask-image-conic-to-pos": [{ "mask-conic-to": scaleMaskImagePosition() }],
			"mask-image-conic-from-color": [{ "mask-conic-from": scaleColor() }],
			"mask-image-conic-to-color": [{ "mask-conic-to": scaleColor() }],
			/**
			* Mask Mode
			* @see https://tailwindcss.com/docs/mask-mode
			*/
			"mask-mode": [{ mask: [
				"alpha",
				"luminance",
				"match"
			] }],
			/**
			* Mask Origin
			* @see https://tailwindcss.com/docs/mask-origin
			*/
			"mask-origin": [{ "mask-origin": [
				"border",
				"padding",
				"content",
				"fill",
				"stroke",
				"view"
			] }],
			/**
			* Mask Position
			* @see https://tailwindcss.com/docs/mask-position
			*/
			"mask-position": [{ mask: scaleBgPosition() }],
			/**
			* Mask Repeat
			* @see https://tailwindcss.com/docs/mask-repeat
			*/
			"mask-repeat": [{ mask: scaleBgRepeat() }],
			/**
			* Mask Size
			* @see https://tailwindcss.com/docs/mask-size
			*/
			"mask-size": [{ mask: scaleBgSize() }],
			/**
			* Mask Type
			* @see https://tailwindcss.com/docs/mask-type
			*/
			"mask-type": [{ "mask-type": ["alpha", "luminance"] }],
			/**
			* Mask Image
			* @see https://tailwindcss.com/docs/mask-image
			*/
			"mask-image": [{ mask: [
				"none",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Filter
			* @see https://tailwindcss.com/docs/filter
			*/
			filter: [{ filter: [
				"",
				"none",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Blur
			* @see https://tailwindcss.com/docs/blur
			*/
			blur: [{ blur: scaleBlur() }],
			/**
			* Brightness
			* @see https://tailwindcss.com/docs/brightness
			*/
			brightness: [{ brightness: [
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Contrast
			* @see https://tailwindcss.com/docs/contrast
			*/
			contrast: [{ contrast: [
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Drop Shadow
			* @see https://tailwindcss.com/docs/drop-shadow
			*/
			"drop-shadow": [{ "drop-shadow": [
				"",
				"none",
				themeDropShadow,
				isArbitraryVariableShadow,
				isArbitraryShadow
			] }],
			/**
			* Drop Shadow Color
			* @see https://tailwindcss.com/docs/filter-drop-shadow#setting-the-shadow-color
			*/
			"drop-shadow-color": [{ "drop-shadow": scaleColor() }],
			/**
			* Grayscale
			* @see https://tailwindcss.com/docs/grayscale
			*/
			grayscale: [{ grayscale: [
				"",
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Hue Rotate
			* @see https://tailwindcss.com/docs/hue-rotate
			*/
			"hue-rotate": [{ "hue-rotate": [
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Invert
			* @see https://tailwindcss.com/docs/invert
			*/
			invert: [{ invert: [
				"",
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Saturate
			* @see https://tailwindcss.com/docs/saturate
			*/
			saturate: [{ saturate: [
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Sepia
			* @see https://tailwindcss.com/docs/sepia
			*/
			sepia: [{ sepia: [
				"",
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Backdrop Filter
			* @see https://tailwindcss.com/docs/backdrop-filter
			*/
			"backdrop-filter": [{ "backdrop-filter": [
				"",
				"none",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Backdrop Blur
			* @see https://tailwindcss.com/docs/backdrop-blur
			*/
			"backdrop-blur": [{ "backdrop-blur": scaleBlur() }],
			/**
			* Backdrop Brightness
			* @see https://tailwindcss.com/docs/backdrop-brightness
			*/
			"backdrop-brightness": [{ "backdrop-brightness": [
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Backdrop Contrast
			* @see https://tailwindcss.com/docs/backdrop-contrast
			*/
			"backdrop-contrast": [{ "backdrop-contrast": [
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Backdrop Grayscale
			* @see https://tailwindcss.com/docs/backdrop-grayscale
			*/
			"backdrop-grayscale": [{ "backdrop-grayscale": [
				"",
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Backdrop Hue Rotate
			* @see https://tailwindcss.com/docs/backdrop-hue-rotate
			*/
			"backdrop-hue-rotate": [{ "backdrop-hue-rotate": [
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Backdrop Invert
			* @see https://tailwindcss.com/docs/backdrop-invert
			*/
			"backdrop-invert": [{ "backdrop-invert": [
				"",
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Backdrop Opacity
			* @see https://tailwindcss.com/docs/backdrop-opacity
			*/
			"backdrop-opacity": [{ "backdrop-opacity": [
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Backdrop Saturate
			* @see https://tailwindcss.com/docs/backdrop-saturate
			*/
			"backdrop-saturate": [{ "backdrop-saturate": [
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Backdrop Sepia
			* @see https://tailwindcss.com/docs/backdrop-sepia
			*/
			"backdrop-sepia": [{ "backdrop-sepia": [
				"",
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Border Collapse
			* @see https://tailwindcss.com/docs/border-collapse
			*/
			"border-collapse": [{ border: ["collapse", "separate"] }],
			/**
			* Border Spacing
			* @see https://tailwindcss.com/docs/border-spacing
			*/
			"border-spacing": [{ "border-spacing": scaleUnambiguousSpacing() }],
			/**
			* Border Spacing X
			* @see https://tailwindcss.com/docs/border-spacing
			*/
			"border-spacing-x": [{ "border-spacing-x": scaleUnambiguousSpacing() }],
			/**
			* Border Spacing Y
			* @see https://tailwindcss.com/docs/border-spacing
			*/
			"border-spacing-y": [{ "border-spacing-y": scaleUnambiguousSpacing() }],
			/**
			* Table Layout
			* @see https://tailwindcss.com/docs/table-layout
			*/
			"table-layout": [{ table: ["auto", "fixed"] }],
			/**
			* Caption Side
			* @see https://tailwindcss.com/docs/caption-side
			*/
			caption: [{ caption: ["top", "bottom"] }],
			/**
			* Transition Property
			* @see https://tailwindcss.com/docs/transition-property
			*/
			transition: [{ transition: [
				"",
				"all",
				"colors",
				"opacity",
				"shadow",
				"transform",
				"none",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Transition Behavior
			* @see https://tailwindcss.com/docs/transition-behavior
			*/
			"transition-behavior": [{ transition: ["normal", "discrete"] }],
			/**
			* Transition Duration
			* @see https://tailwindcss.com/docs/transition-duration
			*/
			duration: [{ duration: [
				isNumber,
				"initial",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Transition Timing Function
			* @see https://tailwindcss.com/docs/transition-timing-function
			*/
			ease: [{ ease: [
				"linear",
				"initial",
				themeEase,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Transition Delay
			* @see https://tailwindcss.com/docs/transition-delay
			*/
			delay: [{ delay: [
				isNumber,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Animation
			* @see https://tailwindcss.com/docs/animation
			*/
			animate: [{ animate: [
				"none",
				themeAnimate,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Backface Visibility
			* @see https://tailwindcss.com/docs/backface-visibility
			*/
			backface: [{ backface: ["hidden", "visible"] }],
			/**
			* Perspective
			* @see https://tailwindcss.com/docs/perspective
			*/
			perspective: [{ perspective: [
				themePerspective,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Perspective Origin
			* @see https://tailwindcss.com/docs/perspective-origin
			*/
			"perspective-origin": [{ "perspective-origin": scalePositionWithArbitrary() }],
			/**
			* Rotate
			* @see https://tailwindcss.com/docs/rotate
			*/
			rotate: [{ rotate: scaleRotate() }],
			/**
			* Rotate X
			* @see https://tailwindcss.com/docs/rotate
			*/
			"rotate-x": [{ "rotate-x": scaleRotate() }],
			/**
			* Rotate Y
			* @see https://tailwindcss.com/docs/rotate
			*/
			"rotate-y": [{ "rotate-y": scaleRotate() }],
			/**
			* Rotate Z
			* @see https://tailwindcss.com/docs/rotate
			*/
			"rotate-z": [{ "rotate-z": scaleRotate() }],
			/**
			* Scale
			* @see https://tailwindcss.com/docs/scale
			*/
			scale: [{ scale: scaleScale() }],
			/**
			* Scale X
			* @see https://tailwindcss.com/docs/scale
			*/
			"scale-x": [{ "scale-x": scaleScale() }],
			/**
			* Scale Y
			* @see https://tailwindcss.com/docs/scale
			*/
			"scale-y": [{ "scale-y": scaleScale() }],
			/**
			* Scale Z
			* @see https://tailwindcss.com/docs/scale
			*/
			"scale-z": [{ "scale-z": scaleScale() }],
			/**
			* Scale 3D
			* @see https://tailwindcss.com/docs/scale
			*/
			"scale-3d": ["scale-3d"],
			/**
			* Skew
			* @see https://tailwindcss.com/docs/skew
			*/
			skew: [{ skew: scaleSkew() }],
			/**
			* Skew X
			* @see https://tailwindcss.com/docs/skew
			*/
			"skew-x": [{ "skew-x": scaleSkew() }],
			/**
			* Skew Y
			* @see https://tailwindcss.com/docs/skew
			*/
			"skew-y": [{ "skew-y": scaleSkew() }],
			/**
			* Transform
			* @see https://tailwindcss.com/docs/transform
			*/
			transform: [{ transform: [
				isArbitraryVariable,
				isArbitraryValue,
				"",
				"none",
				"gpu",
				"cpu"
			] }],
			/**
			* Transform Origin
			* @see https://tailwindcss.com/docs/transform-origin
			*/
			"transform-origin": [{ origin: scalePositionWithArbitrary() }],
			/**
			* Transform Style
			* @see https://tailwindcss.com/docs/transform-style
			*/
			"transform-style": [{ transform: ["3d", "flat"] }],
			/**
			* Transform Box
			* @see https://github.com/tailwindlabs/tailwindcss/pull/13248
			*/
			"transform-box": [{ transform: [
				"content",
				"border",
				"fill",
				"stroke",
				"view"
			] }],
			/**
			* Translate
			* @see https://tailwindcss.com/docs/translate
			*/
			translate: [{ translate: scaleTranslate() }],
			/**
			* Translate X
			* @see https://tailwindcss.com/docs/translate
			*/
			"translate-x": [{ "translate-x": scaleTranslate() }],
			/**
			* Translate Y
			* @see https://tailwindcss.com/docs/translate
			*/
			"translate-y": [{ "translate-y": scaleTranslate() }],
			/**
			* Translate Z
			* @see https://tailwindcss.com/docs/translate
			*/
			"translate-z": [{ "translate-z": scaleTranslate() }],
			/**
			* Translate None
			* @see https://tailwindcss.com/docs/translate
			*/
			"translate-none": ["translate-none"],
			/**
			* Translate 3D
			* @see https://github.com/tailwindlabs/tailwindcss/pull/13248
			*/
			"translate-3d": ["translate-3d"],
			/**
			* Zoom
			* @see https://tailwindcss.com/docs/zoom
			*/
			zoom: [{ zoom: [
				isInteger,
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Accent Color
			* @see https://tailwindcss.com/docs/accent-color
			*/
			accent: [{ accent: scaleColor() }],
			/**
			* Appearance
			* @see https://tailwindcss.com/docs/appearance
			*/
			appearance: [{ appearance: ["none", "auto"] }],
			/**
			* Caret Color
			* @see https://tailwindcss.com/docs/just-in-time-mode#caret-color-utilities
			*/
			"caret-color": [{ caret: scaleColor() }],
			/**
			* Color Scheme
			* @see https://tailwindcss.com/docs/color-scheme
			*/
			"color-scheme": [{ scheme: [
				"normal",
				"dark",
				"light",
				"light-dark",
				"only-dark",
				"only-light"
			] }],
			/**
			* Cursor
			* @see https://tailwindcss.com/docs/cursor
			*/
			cursor: [{ cursor: [
				"auto",
				"default",
				"pointer",
				"wait",
				"text",
				"move",
				"help",
				"not-allowed",
				"none",
				"context-menu",
				"progress",
				"cell",
				"crosshair",
				"vertical-text",
				"alias",
				"copy",
				"no-drop",
				"grab",
				"grabbing",
				"all-scroll",
				"col-resize",
				"row-resize",
				"n-resize",
				"e-resize",
				"s-resize",
				"w-resize",
				"ne-resize",
				"nw-resize",
				"se-resize",
				"sw-resize",
				"ew-resize",
				"ns-resize",
				"nesw-resize",
				"nwse-resize",
				"zoom-in",
				"zoom-out",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Field Sizing
			* @see https://tailwindcss.com/docs/field-sizing
			*/
			"field-sizing": [{ "field-sizing": ["fixed", "content"] }],
			/**
			* Pointer Events
			* @see https://tailwindcss.com/docs/pointer-events
			*/
			"pointer-events": [{ "pointer-events": ["auto", "none"] }],
			/**
			* Resize
			* @see https://tailwindcss.com/docs/resize
			*/
			resize: [{ resize: [
				"none",
				"",
				"y",
				"x"
			] }],
			/**
			* Scroll Behavior
			* @see https://tailwindcss.com/docs/scroll-behavior
			*/
			"scroll-behavior": [{ scroll: ["auto", "smooth"] }],
			/**
			* Scrollbar Thumb Color
			* @see https://tailwindcss.com/docs/scrollbar-color
			*/
			"scrollbar-thumb-color": [{ "scrollbar-thumb": scaleColor() }],
			/**
			* Scrollbar Track Color
			* @see https://tailwindcss.com/docs/scrollbar-color
			*/
			"scrollbar-track-color": [{ "scrollbar-track": scaleColor() }],
			/**
			* Scrollbar Gutter
			* @see https://tailwindcss.com/docs/scrollbar-gutter
			*/
			"scrollbar-gutter": [{ "scrollbar-gutter": [
				"auto",
				"stable",
				"both"
			] }],
			/**
			* Scrollbar Width
			* @see https://tailwindcss.com/docs/scrollbar-width
			*/
			"scrollbar-w": [{ scrollbar: [
				"auto",
				"thin",
				"none"
			] }],
			/**
			* Scroll Margin
			* @see https://tailwindcss.com/docs/scroll-margin
			*/
			"scroll-m": [{ "scroll-m": scaleUnambiguousSpacing() }],
			/**
			* Scroll Margin Inline
			* @see https://tailwindcss.com/docs/scroll-margin
			*/
			"scroll-mx": [{ "scroll-mx": scaleUnambiguousSpacing() }],
			/**
			* Scroll Margin Block
			* @see https://tailwindcss.com/docs/scroll-margin
			*/
			"scroll-my": [{ "scroll-my": scaleUnambiguousSpacing() }],
			/**
			* Scroll Margin Inline Start
			* @see https://tailwindcss.com/docs/scroll-margin
			*/
			"scroll-ms": [{ "scroll-ms": scaleUnambiguousSpacing() }],
			/**
			* Scroll Margin Inline End
			* @see https://tailwindcss.com/docs/scroll-margin
			*/
			"scroll-me": [{ "scroll-me": scaleUnambiguousSpacing() }],
			/**
			* Scroll Margin Block Start
			* @see https://tailwindcss.com/docs/scroll-margin
			*/
			"scroll-mbs": [{ "scroll-mbs": scaleUnambiguousSpacing() }],
			/**
			* Scroll Margin Block End
			* @see https://tailwindcss.com/docs/scroll-margin
			*/
			"scroll-mbe": [{ "scroll-mbe": scaleUnambiguousSpacing() }],
			/**
			* Scroll Margin Top
			* @see https://tailwindcss.com/docs/scroll-margin
			*/
			"scroll-mt": [{ "scroll-mt": scaleUnambiguousSpacing() }],
			/**
			* Scroll Margin Right
			* @see https://tailwindcss.com/docs/scroll-margin
			*/
			"scroll-mr": [{ "scroll-mr": scaleUnambiguousSpacing() }],
			/**
			* Scroll Margin Bottom
			* @see https://tailwindcss.com/docs/scroll-margin
			*/
			"scroll-mb": [{ "scroll-mb": scaleUnambiguousSpacing() }],
			/**
			* Scroll Margin Left
			* @see https://tailwindcss.com/docs/scroll-margin
			*/
			"scroll-ml": [{ "scroll-ml": scaleUnambiguousSpacing() }],
			/**
			* Scroll Padding
			* @see https://tailwindcss.com/docs/scroll-padding
			*/
			"scroll-p": [{ "scroll-p": scaleUnambiguousSpacing() }],
			/**
			* Scroll Padding Inline
			* @see https://tailwindcss.com/docs/scroll-padding
			*/
			"scroll-px": [{ "scroll-px": scaleUnambiguousSpacing() }],
			/**
			* Scroll Padding Block
			* @see https://tailwindcss.com/docs/scroll-padding
			*/
			"scroll-py": [{ "scroll-py": scaleUnambiguousSpacing() }],
			/**
			* Scroll Padding Inline Start
			* @see https://tailwindcss.com/docs/scroll-padding
			*/
			"scroll-ps": [{ "scroll-ps": scaleUnambiguousSpacing() }],
			/**
			* Scroll Padding Inline End
			* @see https://tailwindcss.com/docs/scroll-padding
			*/
			"scroll-pe": [{ "scroll-pe": scaleUnambiguousSpacing() }],
			/**
			* Scroll Padding Block Start
			* @see https://tailwindcss.com/docs/scroll-padding
			*/
			"scroll-pbs": [{ "scroll-pbs": scaleUnambiguousSpacing() }],
			/**
			* Scroll Padding Block End
			* @see https://tailwindcss.com/docs/scroll-padding
			*/
			"scroll-pbe": [{ "scroll-pbe": scaleUnambiguousSpacing() }],
			/**
			* Scroll Padding Top
			* @see https://tailwindcss.com/docs/scroll-padding
			*/
			"scroll-pt": [{ "scroll-pt": scaleUnambiguousSpacing() }],
			/**
			* Scroll Padding Right
			* @see https://tailwindcss.com/docs/scroll-padding
			*/
			"scroll-pr": [{ "scroll-pr": scaleUnambiguousSpacing() }],
			/**
			* Scroll Padding Bottom
			* @see https://tailwindcss.com/docs/scroll-padding
			*/
			"scroll-pb": [{ "scroll-pb": scaleUnambiguousSpacing() }],
			/**
			* Scroll Padding Left
			* @see https://tailwindcss.com/docs/scroll-padding
			*/
			"scroll-pl": [{ "scroll-pl": scaleUnambiguousSpacing() }],
			/**
			* Scroll Snap Align
			* @see https://tailwindcss.com/docs/scroll-snap-align
			*/
			"snap-align": [{ snap: [
				"start",
				"end",
				"center",
				"align-none"
			] }],
			/**
			* Scroll Snap Stop
			* @see https://tailwindcss.com/docs/scroll-snap-stop
			*/
			"snap-stop": [{ snap: ["normal", "always"] }],
			/**
			* Scroll Snap Type
			* @see https://tailwindcss.com/docs/scroll-snap-type
			*/
			"snap-type": [{ snap: [
				"none",
				"x",
				"y",
				"both"
			] }],
			/**
			* Scroll Snap Type Strictness
			* @see https://tailwindcss.com/docs/scroll-snap-type
			*/
			"snap-strictness": [{ snap: ["mandatory", "proximity"] }],
			/**
			* Touch Action
			* @see https://tailwindcss.com/docs/touch-action
			*/
			touch: [{ touch: [
				"auto",
				"none",
				"manipulation"
			] }],
			/**
			* Touch Action X
			* @see https://tailwindcss.com/docs/touch-action
			*/
			"touch-x": [{ "touch-pan": [
				"x",
				"left",
				"right"
			] }],
			/**
			* Touch Action Y
			* @see https://tailwindcss.com/docs/touch-action
			*/
			"touch-y": [{ "touch-pan": [
				"y",
				"up",
				"down"
			] }],
			/**
			* Touch Action Pinch Zoom
			* @see https://tailwindcss.com/docs/touch-action
			*/
			"touch-pz": ["touch-pinch-zoom"],
			/**
			* User Select
			* @see https://tailwindcss.com/docs/user-select
			*/
			select: [{ select: [
				"none",
				"text",
				"all",
				"auto"
			] }],
			/**
			* Will Change
			* @see https://tailwindcss.com/docs/will-change
			*/
			"will-change": [{ "will-change": [
				"auto",
				"scroll",
				"contents",
				"transform",
				isArbitraryVariable,
				isArbitraryValue
			] }],
			/**
			* Fill
			* @see https://tailwindcss.com/docs/fill
			*/
			fill: [{ fill: ["none", ...scaleColor()] }],
			/**
			* Stroke Width
			* @see https://tailwindcss.com/docs/stroke-width
			*/
			"stroke-w": [{ stroke: [
				isNumber,
				isArbitraryVariableLength,
				isArbitraryLength,
				isArbitraryNumber
			] }],
			/**
			* Stroke
			* @see https://tailwindcss.com/docs/stroke
			*/
			stroke: [{ stroke: ["none", ...scaleColor()] }],
			/**
			* Forced Color Adjust
			* @see https://tailwindcss.com/docs/forced-color-adjust
			*/
			"forced-color-adjust": [{ "forced-color-adjust": ["auto", "none"] }]
		},
		conflictingClassGroups: {
			"container-named": ["container-type"],
			overflow: ["overflow-x", "overflow-y"],
			overscroll: ["overscroll-x", "overscroll-y"],
			inset: [
				"inset-x",
				"inset-y",
				"inset-bs",
				"inset-be",
				"start",
				"end",
				"top",
				"right",
				"bottom",
				"left"
			],
			"inset-x": [
				"start",
				"end",
				"right",
				"left"
			],
			"inset-y": [
				"inset-bs",
				"inset-be",
				"top",
				"bottom"
			],
			flex: [
				"basis",
				"grow",
				"shrink"
			],
			gap: ["gap-x", "gap-y"],
			"place-content": ["align-content", "justify-content"],
			"place-items": ["align-items", "justify-items"],
			"place-self": ["align-self", "justify-self"],
			p: [
				"px",
				"py",
				"ps",
				"pe",
				"pbs",
				"pbe",
				"pt",
				"pr",
				"pb",
				"pl"
			],
			px: [
				"ps",
				"pe",
				"pr",
				"pl"
			],
			py: [
				"pbs",
				"pbe",
				"pt",
				"pb"
			],
			m: [
				"mx",
				"my",
				"ms",
				"me",
				"mbs",
				"mbe",
				"mt",
				"mr",
				"mb",
				"ml"
			],
			mx: [
				"ms",
				"me",
				"mr",
				"ml"
			],
			my: [
				"mbs",
				"mbe",
				"mt",
				"mb"
			],
			size: ["w", "h"],
			"font-size": ["leading"],
			"fvn-normal": [
				"fvn-ordinal",
				"fvn-slashed-zero",
				"fvn-figure",
				"fvn-spacing",
				"fvn-fraction"
			],
			"fvn-ordinal": ["fvn-normal"],
			"fvn-slashed-zero": ["fvn-normal"],
			"fvn-figure": ["fvn-normal"],
			"fvn-spacing": ["fvn-normal"],
			"fvn-fraction": ["fvn-normal"],
			"line-clamp": ["display", "overflow"],
			truncate: [
				"text-overflow",
				"overflow",
				"overflow-x",
				"overflow-y",
				"whitespace"
			],
			sr: [
				"not-sr",
				"position",
				"size",
				"w",
				"h",
				"p",
				"px",
				"py",
				"ps",
				"pe",
				"pbs",
				"pbe",
				"pt",
				"pr",
				"pb",
				"pl",
				"m",
				"mx",
				"my",
				"ms",
				"me",
				"mbs",
				"mbe",
				"mt",
				"mr",
				"mb",
				"ml",
				"overflow",
				"overflow-x",
				"overflow-y",
				"whitespace"
			],
			"not-sr": ["sr"],
			rounded: [
				"rounded-s",
				"rounded-e",
				"rounded-t",
				"rounded-r",
				"rounded-b",
				"rounded-l",
				"rounded-ss",
				"rounded-se",
				"rounded-ee",
				"rounded-es",
				"rounded-tl",
				"rounded-tr",
				"rounded-br",
				"rounded-bl"
			],
			"rounded-s": ["rounded-ss", "rounded-es"],
			"rounded-e": ["rounded-se", "rounded-ee"],
			"rounded-t": ["rounded-tl", "rounded-tr"],
			"rounded-r": ["rounded-tr", "rounded-br"],
			"rounded-b": ["rounded-br", "rounded-bl"],
			"rounded-l": ["rounded-tl", "rounded-bl"],
			"border-spacing": ["border-spacing-x", "border-spacing-y"],
			"border-w": [
				"border-w-x",
				"border-w-y",
				"border-w-s",
				"border-w-e",
				"border-w-bs",
				"border-w-be",
				"border-w-t",
				"border-w-r",
				"border-w-b",
				"border-w-l"
			],
			"border-w-x": [
				"border-w-s",
				"border-w-e",
				"border-w-r",
				"border-w-l"
			],
			"border-w-y": [
				"border-w-bs",
				"border-w-be",
				"border-w-t",
				"border-w-b"
			],
			"border-color": [
				"border-color-x",
				"border-color-y",
				"border-color-s",
				"border-color-e",
				"border-color-bs",
				"border-color-be",
				"border-color-t",
				"border-color-r",
				"border-color-b",
				"border-color-l"
			],
			"border-color-x": [
				"border-color-s",
				"border-color-e",
				"border-color-r",
				"border-color-l"
			],
			"border-color-y": [
				"border-color-bs",
				"border-color-be",
				"border-color-t",
				"border-color-b"
			],
			"mask-image-x-from-pos": ["mask-image-r-from-pos", "mask-image-l-from-pos"],
			"mask-image-x-to-pos": ["mask-image-r-to-pos", "mask-image-l-to-pos"],
			"mask-image-x-from-color": ["mask-image-r-from-color", "mask-image-l-from-color"],
			"mask-image-x-to-color": ["mask-image-r-to-color", "mask-image-l-to-color"],
			"mask-image-y-from-pos": ["mask-image-t-from-pos", "mask-image-b-from-pos"],
			"mask-image-y-to-pos": ["mask-image-t-to-pos", "mask-image-b-to-pos"],
			"mask-image-y-from-color": ["mask-image-t-from-color", "mask-image-b-from-color"],
			"mask-image-y-to-color": ["mask-image-t-to-color", "mask-image-b-to-color"],
			translate: [
				"translate-x",
				"translate-y",
				"translate-none"
			],
			"translate-none": [
				"translate",
				"translate-x",
				"translate-y",
				"translate-z",
				"translate-3d"
			],
			"translate-x": ["translate-none"],
			"translate-y": ["translate-none"],
			"translate-z": ["translate-none"],
			"translate-3d": ["translate-none"],
			"scroll-m": [
				"scroll-mx",
				"scroll-my",
				"scroll-ms",
				"scroll-me",
				"scroll-mbs",
				"scroll-mbe",
				"scroll-mt",
				"scroll-mr",
				"scroll-mb",
				"scroll-ml"
			],
			"scroll-mx": [
				"scroll-ms",
				"scroll-me",
				"scroll-mr",
				"scroll-ml"
			],
			"scroll-my": [
				"scroll-mbs",
				"scroll-mbe",
				"scroll-mt",
				"scroll-mb"
			],
			"scroll-p": [
				"scroll-px",
				"scroll-py",
				"scroll-ps",
				"scroll-pe",
				"scroll-pbs",
				"scroll-pbe",
				"scroll-pt",
				"scroll-pr",
				"scroll-pb",
				"scroll-pl"
			],
			"scroll-px": [
				"scroll-ps",
				"scroll-pe",
				"scroll-pr",
				"scroll-pl"
			],
			"scroll-py": [
				"scroll-pbs",
				"scroll-pbe",
				"scroll-pt",
				"scroll-pb"
			],
			contain: [
				"contain-size",
				"contain-layout",
				"contain-paint",
				"contain-style"
			],
			"contain-size": ["contain"],
			"contain-layout": ["contain"],
			"contain-paint": ["contain"],
			"contain-style": ["contain"],
			touch: [
				"touch-x",
				"touch-y",
				"touch-pz"
			],
			"touch-x": ["touch"],
			"touch-y": ["touch"],
			"touch-pz": ["touch"]
		},
		conflictingClassGroupModifiers: { "font-size": ["leading"] },
		postfixLookupClassGroups: ["container-type"],
		orderSensitiveModifiers: [
			"*",
			"**",
			"after",
			"backdrop",
			"before",
			"details-content",
			"file",
			"first-letter",
			"first-line",
			"marker",
			"placeholder",
			"selection"
		]
	};
};
var twMerge = /*#__PURE__*/ createTailwindMerge(getDefaultConfig);
// src/components/shared/ui/cn.ts
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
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
	const statusText = d.canProceed ? STRINGS.credits.canProceed : STRINGS.credits.blocked(d.boundWindow ?? null);
	return /* @__PURE__ */ jsxs(Card, {
		className,
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.credits.balanceTitle }), /* @__PURE__ */ jsxs("span", {
					className: `rounded-full px-2 py-0.5 text-xs font-medium ${d.canProceed ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`,
					children: [statusText, !d.canProceed && d.blockedBy ? ` (${d.blockedBy})` : ""]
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
// src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/OverviewSubTab.tsx
function OverviewSubTab({ orgId }) {
	const org = useTokenSvcOrg(orgId);
	const update = useUpdateOrg(orgId);
	const [submitError, setSubmitError] = useState(null);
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
	return /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.nav.overview }), /* @__PURE__ */ jsxs("form", {
		className: "space-y-3",
		onSubmit,
		children: [
			/* @__PURE__ */ jsxs("label", {
				className: "block text-sm",
				children: [STRINGS.fields.name, /* @__PURE__ */ jsx("input", {
					className: "mt-1 block w-full rounded-md border border-zinc-300 px-3 h-9",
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
					className: "mt-1 block w-32 rounded-md border border-zinc-300 px-3 h-9",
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
	})] });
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
								children: [/* @__PURE__ */ jsxs("div", {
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
										onClick: () => void replay.mutateAsync(d.id),
										children: STRINGS.webhooks.replay
									})]
								}), isInspected && /* @__PURE__ */ jsxs("div", {
									className: "mt-2 text-left",
									children: [d.errorMessage && /* @__PURE__ */ jsx("p", {
										role: "alert",
										className: "mb-1 rounded bg-red-50 px-2 py-1 text-xs text-red-700",
										children: d.errorMessage
									}), /* @__PURE__ */ jsx("pre", {
										className: "max-h-48 overflow-auto rounded bg-zinc-900 p-2 text-xs text-zinc-100",
										children: JSON.stringify(d.payload, null, 2)
									})]
								})]
							})
						]
					}, d.id);
				}) })]
			}),
			/* @__PURE__ */ jsx(LoadMore, { query: deliveries })
		] })]
	});
}
// src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/CreditsSubTab.tsx
var DEFAULT_ACTOR_ID = "00000000-0000-4000-8000-000000000001";
function makeIdempotencyKey() {
	if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
	return `grant-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
function CreditPolicyForm({ orgId, initialPolicy }) {
	const updatePolicy = useUpdateOrgCreditPolicy(orgId);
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
	const [policyMsg, setPolicyMsg] = useState(null);
	const [policyErr, setPolicyErr] = useState(null);
	async function handlePolicySubmit(e) {
		e.preventDefault();
		setPolicyErr(null);
		setPolicyMsg(null);
		const parsedThresholds = thresholdPercents.split(",").map((s) => s.trim()).filter(Boolean).map((s) => Number(s)).filter((n) => Number.isFinite(n));
		try {
			await updatePolicy.mutateAsync({
				billingMode,
				billingPeriod,
				allotmentCredits: allotmentCredits.trim() || "0",
				overageCapCredits: overageCapCredits.trim() === "" ? null : overageCapCredits.trim(),
				rolloverPercent: Number(rolloverPercent) || 0,
				thresholdPercents: parsedThresholds,
				dailyCutoffCredits: dailyCutoffCredits.trim() === "" ? null : dailyCutoffCredits.trim(),
				weeklyCutoffCredits: weeklyCutoffCredits.trim() === "" ? null : weeklyCutoffCredits.trim(),
				dailyWarningCredits: dailyWarningCredits.trim() === "" ? null : dailyWarningCredits.trim(),
				weeklyWarningCredits: weeklyWarningCredits.trim() === "" ? null : weeklyWarningCredits.trim()
			});
			setPolicyMsg(STRINGS.state.saved);
		} catch (err) {
			setPolicyErr(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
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
			/* @__PURE__ */ jsxs("label", {
				className: "block text-sm",
				children: [STRINGS.credits.allotment, /* @__PURE__ */ jsx("input", {
					className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
					value: allotmentCredits,
					onChange: (e) => setAllotmentCredits(e.target.value)
				})]
			}),
			/* @__PURE__ */ jsxs("label", {
				className: "block text-sm",
				children: [STRINGS.credits.overageCap, /* @__PURE__ */ jsx("input", {
					className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
					value: overageCapCredits,
					onChange: (e) => setOverageCapCredits(e.target.value)
				})]
			}),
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
			/* @__PURE__ */ jsxs("label", {
				className: "block text-sm",
				children: [STRINGS.credits.dailyCutoff, /* @__PURE__ */ jsx("input", {
					className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
					value: dailyCutoffCredits,
					onChange: (e) => setDailyCutoffCredits(e.target.value)
				})]
			}),
			/* @__PURE__ */ jsxs("label", {
				className: "block text-sm",
				children: [STRINGS.credits.weeklyCutoff, /* @__PURE__ */ jsx("input", {
					className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
					value: weeklyCutoffCredits,
					onChange: (e) => setWeeklyCutoffCredits(e.target.value)
				})]
			}),
			/* @__PURE__ */ jsxs("label", {
				className: "block text-sm",
				children: [STRINGS.credits.dailyWarning, /* @__PURE__ */ jsx("input", {
					className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
					value: dailyWarningCredits,
					onChange: (e) => setDailyWarningCredits(e.target.value)
				})]
			}),
			/* @__PURE__ */ jsxs("label", {
				className: "block text-sm",
				children: [STRINGS.credits.weeklyWarning, /* @__PURE__ */ jsx("input", {
					className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
					value: weeklyWarningCredits,
					onChange: (e) => setWeeklyWarningCredits(e.target.value)
				})]
			}),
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
	const policy = useOrgCreditPolicy(orgId);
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
	const [feeAmountCents, setFeeAmountCents] = useState("");
	const [capMeterSlug, setCapMeterSlug] = useState("");
	const [capWindow, setCapWindow] = useState(MeterCapWindowENUM.MONTH);
	const [capSoft, setCapSoft] = useState("");
	const [capHard, setCapHard] = useState("");
	const [capDimKey, setCapDimKey] = useState("");
	const [capDimVal, setCapDimVal] = useState("");
	const [capThresholds, setCapThresholds] = useState("");
	const [capEnforceHard, setCapEnforceHard] = useState(false);
	const [metered, setMetered] = useState(true);
	const [meteringReason, setMeteringReason] = useState("");
	const [meteringMsg, setMeteringMsg] = useState(null);
	const [meteringErr, setMeteringErr] = useState(null);
	const [grantAmount, setGrantAmount] = useState("");
	const [grantReason, setGrantReason] = useState("");
	const [actorUserId, setActorUserId] = useState(DEFAULT_ACTOR_ID);
	const [grantErr, setGrantErr] = useState(null);
	async function handleMeteringSubmit(e) {
		e.preventDefault();
		setMeteringErr(null);
		setMeteringMsg(null);
		try {
			await setMetering.mutateAsync({
				metered,
				reason: meteringReason.trim()
			});
			setMeteringReason("");
			setMeteringMsg(STRINGS.state.saved);
		} catch (err) {
			setMeteringErr(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	}
	async function handleGrantSubmit(e) {
		e.preventDefault();
		setGrantErr(null);
		try {
			await createGrant.mutateAsync({
				amountCredits: grantAmount.trim(),
				reason: grantReason.trim(),
				actorUserId: actorUserId.trim(),
				idempotencyKey: makeIdempotencyKey()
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
					initialPolicy: policy.data
				}, `${orgId}:${policy.dataUpdatedAt}`)
			] }),
			/* @__PURE__ */ jsxs(Card, { children: [
				/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.credits.meteringTitle }),
				/* @__PURE__ */ jsxs("form", {
					className: "flex flex-wrap items-end gap-3",
					onSubmit: (e) => void handleMeteringSubmit(e),
					children: [
						/* @__PURE__ */ jsxs("label", {
							className: "block text-sm",
							children: [STRINGS.fields.status, /* @__PURE__ */ jsxs("select", {
								className: "mt-1 block h-9 rounded-md border border-zinc-300 px-3",
								value: metered ? "metered" : "unmetered",
								onChange: (e) => setMetered(e.target.value === "metered"),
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
					className: "mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3",
					onSubmit: (e) => void handleGrantSubmit(e),
					children: [
						/* @__PURE__ */ jsxs("label", {
							className: "block text-sm",
							children: [STRINGS.credits.amountCredits, /* @__PURE__ */ jsx("input", {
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
						/* @__PURE__ */ jsxs("label", {
							className: "block text-sm",
							children: [STRINGS.credits.actorUserId, /* @__PURE__ */ jsx("input", {
								required: true,
								className: "mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3",
								value: actorUserId,
								onChange: (e) => setActorUserId(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "sm:col-span-3",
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
								className: "text-right",
								children: STRINGS.credits.amountCredits
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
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
								className: "text-right",
								children: g.amountCredits
							}),
							/* @__PURE__ */ jsx("td", { children: typeof g.metadata?.reason === "string" ? g.metadata.reason : "—" })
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
						createFee.mutateAsync({
							kind: feeKind,
							cadence: feeCadence,
							sku: feeSku.trim(),
							name: feeName.trim(),
							amountCents: feeAmountCents.trim(),
							effectiveFrom: (/* @__PURE__ */ new Date()).toISOString()
						}).then(() => {
							setFeeSku("");
							setFeeName("");
							setFeeAmountCents("");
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
							children: [/* @__PURE__ */ jsx("input", {
								required: true,
								placeholder: STRINGS.meters.amountCents,
								className: "h-9 w-full rounded-md border border-zinc-300 px-2 text-xs",
								value: feeAmountCents,
								onChange: (e) => setFeeAmountCents(e.target.value)
							}), /* @__PURE__ */ jsx(Button, {
								type: "submit",
								size: "sm",
								disabled: createFee.isPending,
								children: STRINGS.meters.addFee
							})]
						})
					]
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
							/* @__PURE__ */ jsxs("td", {
								className: "text-right",
								children: [f.amountCents, "¢"]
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("tr", {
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
			setLlmSlug("");
			setSlug("");
			setDisplayName("");
		} catch (err) {
			setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
		}
	};
	const modelRows = models.data?.items ?? [];
	return /* @__PURE__ */ jsxs(Card, { children: [
		/* @__PURE__ */ jsx(CardTitle, { children: STRINGS.catalog.modelsTitle }),
		/* @__PURE__ */ jsxs("div", {
			className: "mb-3 flex flex-wrap gap-2",
			children: [/* @__PURE__ */ jsx(Button, {
				size: "sm",
				variant: !filter ? "primary" : "ghost",
				onClick: () => setFilter(void 0),
				children: STRINGS.cta.all
			}), llms.data?.items.map((l) => /* @__PURE__ */ jsx(Button, {
				size: "sm",
				variant: filter === l.slug ? "primary" : "ghost",
				onClick: () => setFilter(l.slug),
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
			children: modelRows.map((m) => /* @__PURE__ */ jsxs("li", {
				className: "py-2",
				children: [/* @__PURE__ */ jsxs(NavLink, {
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
				}), !m.isActive && /* @__PURE__ */ jsx("span", {
					className: "ml-2 text-xs text-zinc-500",
					children: STRINGS.state.retired
				})]
			}, m.id))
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
		try {
			await setPrice.mutateAsync({
				...vals,
				audioSecondMicroCents: vals.audioSecondMicroCents || currentSpeechRates.audioSecondMicroCents,
				charMicroCents: vals.charMicroCents || currentSpeechRates.charMicroCents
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
			!history.isPending && !history.isError && priceRows.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("p", {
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
						/* @__PURE__ */ jsxs("td", {
							className: "text-right",
							children: [p.inputMicroCentsPerToken, STRINGS.catalog.microCents]
						}),
						/* @__PURE__ */ jsxs("td", {
							className: "text-right",
							children: [p.outputMicroCentsPerToken, STRINGS.catalog.microCents]
						}),
						/* @__PURE__ */ jsxs("td", {
							className: "text-right",
							children: [p.cacheWriteMicroCentsPerToken, STRINGS.catalog.microCents]
						}),
						/* @__PURE__ */ jsxs("td", {
							className: "text-right",
							children: [p.cacheReadMicroCentsPerToken, STRINGS.catalog.microCents]
						}),
						/* @__PURE__ */ jsxs("td", {
							className: "text-right",
							children: [p.audioSecondMicroCents ?? "0", STRINGS.catalog.microCents]
						}),
						/* @__PURE__ */ jsxs("td", {
							className: "text-right",
							children: [p.charMicroCents ?? "0", STRINGS.catalog.microCents]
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
							/* @__PURE__ */ jsx("input", {
								id: field,
								className: "mt-1 block w-full h-9 rounded-md border border-zinc-300 px-3",
								inputMode: "numeric",
								"aria-label": label,
								...form.register(field, {
									required: STRINGS.money.required,
									pattern: {
										value: /^\d+$/,
										message: STRINGS.money.wholeNumber
									}
								})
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
							/* @__PURE__ */ jsx("input", {
								id: field,
								className: "mt-1 block w-full h-9 rounded-md border border-zinc-300 px-3",
								inputMode: "numeric",
								"aria-label": label,
								placeholder: history.isSuccess ? STRINGS.catalog.keepsCurrentRate(currentSpeechRates[field]) : void 0,
								...form.register(field, { pattern: {
									value: /^\d+$/,
									message: STRINGS.money.wholeNumber
								} })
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
// src/components/admin/AdminConsole/CatalogTab/index.tsx
function CatalogTab({ basePath }) {
	return /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("nav", {
		className: "mb-4 flex gap-2 border-b border-zinc-200",
		"aria-label": STRINGS.nav.catalogSectionsLabel,
		children: [/* @__PURE__ */ jsx(NavLink, {
			to: `${basePath}/llms`,
			className: ({ isActive }) => `px-3 py-2 text-sm ${isActive ? "border-b-2 border-blue-600" : ""}`,
			children: STRINGS.catalog.llmsTitle
		}), /* @__PURE__ */ jsx(NavLink, {
			to: `${basePath}/models`,
			className: ({ isActive }) => `px-3 py-2 text-sm ${isActive ? "border-b-2 border-blue-600" : ""}`,
			children: STRINGS.catalog.modelsTitle
		})]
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
		})
	] })] });
}
// src/components/admin/AdminConsole/MetersTab/TierBracketsEditor.tsx
function decimalToMicroString(raw) {
	const trimmed = raw.trim();
	if (!trimmed) return null;
	const match = /^(\d+)(?:\.(\d{1,6}))?$/.exec(trimmed);
	if (!match) return null;
	const whole = BigInt(match[1]);
	const frac = BigInt((match[2] ?? "").padEnd(6, "0"));
	return (whole * 1000000n + frac).toString();
}
function tierRowsToDtos(rows) {
	return rows.map((r) => ({
		upToUnitsMicro: decimalToMicroString(r.upToUnits),
		unitPriceMicroCents: r.unitPriceMicroCents.trim() || "0",
		...r.flatFeeCents.trim() ? { flatFeeCents: r.flatFeeCents.trim() } : {}
	}));
}
function TierBracketsEditor({ rows, onChange }) {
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
			unitPriceMicroCents: "0",
			flatFeeCents: ""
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
						className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2 text-xs",
						placeholder: "e.g. 10",
						value: row.upToUnits,
						onChange: (e) => updateRow(idx, { upToUnits: e.target.value })
					})]
				}),
				/* @__PURE__ */ jsxs("label", {
					className: "block text-xs",
					children: [STRINGS.meters.unitPriceMicroCents, /* @__PURE__ */ jsx("input", {
						required: true,
						className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2 text-xs",
						value: row.unitPriceMicroCents,
						onChange: (e) => updateRow(idx, { unitPriceMicroCents: e.target.value })
					})]
				}),
				/* @__PURE__ */ jsxs("label", {
					className: "block text-xs",
					children: ["Flat fee (cents)", /* @__PURE__ */ jsx("input", {
						className: "mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2 text-xs",
						placeholder: "optional",
						value: row.flatFeeCents,
						onChange: (e) => updateRow(idx, { flatFeeCents: e.target.value })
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
// src/components/admin/AdminConsole/MetersTab/index.tsx
function MeterRateCardsPanel({ meterId }) {
	const cards = useMeterRateCards(meterId);
	const createCard = useCreateMeterRateCard(meterId);
	const publishCard = usePublishMeterRateCard(meterId);
	const retireCard = useRetireMeterRateCard(meterId);
	const simulate = useSimulateMeterRateCard();
	const [version, setVersion] = useState("1.0");
	const [pricingModel, setPricingModel] = useState(PricingModelENUM.PER_UNIT);
	const [unitPriceMicroCents, setUnitPriceMicroCents] = useState("100000000");
	const [packageSizeMicro, setPackageSizeMicro] = useState("");
	const [tierRows, setTierRows] = useState([{
		upToUnits: "",
		unitPriceMicroCents: "100000000",
		flatFeeCents: ""
	}]);
	const [simQty, setSimQty] = useState("10");
	const [error, setError] = useState(null);
	async function handleCreate(e) {
		e.preventDefault();
		setError(null);
		let tiers = null;
		if (pricingModel === PricingModelENUM.GRADUATED || pricingModel === PricingModelENUM.VOLUME) {
			tiers = tierRowsToDtos(tierRows);
			if (tiers.length === 0) {
				setError("Add at least one tier bracket");
				return;
			}
		}
		try {
			await createCard.mutateAsync({
				version: version.trim(),
				pricingModel,
				unitPriceMicroCents: unitPriceMicroCents.trim() || "0",
				packageSizeMicro: packageSizeMicro.trim() || null,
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
				/* @__PURE__ */ jsxs("label", {
					className: "block text-xs",
					children: [STRINGS.meters.unitPriceMicroCents, /* @__PURE__ */ jsx("input", {
						className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
						value: unitPriceMicroCents,
						onChange: (e) => setUnitPriceMicroCents(e.target.value)
					})]
				}),
				pricingModel === PricingModelENUM.PACKAGE && /* @__PURE__ */ jsxs("label", {
					className: "block text-xs",
					children: [STRINGS.meters.packageSizeMicro, /* @__PURE__ */ jsx("input", {
						className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
						value: packageSizeMicro,
						onChange: (e) => setPackageSizeMicro(e.target.value)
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
					simulate.data.totalUsd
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
// src/components/admin/AdminConsole/CreditPricingTab/index.tsx
function formatBpsPercent(bps) {
	if (bps === null) return "—";
	return `${(bps / 100).toFixed(1)}%`;
}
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
			className: "mb-2 flex items-center gap-2",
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
					formatBpsPercent(d.blendedMarginBps)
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
					formatBpsPercent(d.perTypeMarginBps.input)
				] }),
				/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("span", {
						className: "text-zinc-500",
						children: [STRINGS.fields.out, ":"]
					}),
					" ",
					formatBpsPercent(d.perTypeMarginBps.output)
				] }),
				/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("span", {
						className: "text-zinc-500",
						children: [STRINGS.fields.cr, ":"]
					}),
					" ",
					formatBpsPercent(d.perTypeMarginBps.cacheRead)
				] }),
				/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("span", {
						className: "text-zinc-500",
						children: [STRINGS.fields.cw, ":"]
					}),
					" ",
					formatBpsPercent(d.perTypeMarginBps.cacheWrite)
				] })
			]
		})]
	});
}
function CreditPricingTab() {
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
	const [inPerCredit, setInPerCredit] = useState("");
	const [outPerCredit, setOutPerCredit] = useState("");
	const [cacheReadPerCredit, setCacheReadPerCredit] = useState("");
	const [cacheWritePerCredit, setCacheWritePerCredit] = useState("");
	const [marginTargetBps, setMarginTargetBps] = useState("15000");
	const [marginFloorBps, setMarginFloorBps] = useState("12000");
	const [rateChangeNote, setRateChangeNote] = useState("");
	const defaultBounds = useMemo(() => periodBoundsUtc("month", /* @__PURE__ */ new Date()), []);
	const [reconFrom, setReconFrom] = useState(defaultBounds.start.toISOString());
	const [reconTo, setReconTo] = useState(defaultBounds.end.toISOString());
	const [groupBy, setGroupBy] = useState("model");
	const recon = useCreditReconciliation({
		from: reconFrom,
		to: reconTo,
		groupBy
	});
	async function handleSetPeg(e) {
		e.preventDefault();
		setPegError(null);
		try {
			await setPeg.mutateAsync({
				creditValueMicroCents: pegValue.trim(),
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
		try {
			await createCard.mutateAsync({
				slug: slug.trim(),
				version: version.trim(),
				llmSlug: llmSlug.trim(),
				modelSlug: modelSlug.trim(),
				inPerCredit: Number(inPerCredit),
				outPerCredit: Number(outPerCredit),
				cacheReadPerCredit: Number(cacheReadPerCredit),
				cacheWritePerCredit: Number(cacheWritePerCredit),
				marginTargetBps: Number(marginTargetBps),
				marginFloorBps: Number(marginFloorBps),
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
				!peg.isPending && !peg.isError && /* @__PURE__ */ jsx("p", {
					className: "mb-3 text-sm",
					children: peg.data ? `${peg.data.creditValueMicroCents} ${STRINGS.catalog.microCents}` : STRINGS.credits.noPegConfigured
				}),
				/* @__PURE__ */ jsxs("form", {
					className: "flex flex-wrap items-end gap-3",
					onSubmit: (e) => void handleSetPeg(e),
					children: [
						/* @__PURE__ */ jsxs("label", {
							className: "block text-sm",
							children: [STRINGS.credits.pegMicroCents, /* @__PURE__ */ jsx("input", {
								required: true,
								inputMode: "numeric",
								className: "mt-1 block h-9 rounded-md border border-zinc-300 px-3",
								value: pegValue,
								onChange: (e) => setPegValue(e.target.value)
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
				/* @__PURE__ */ jsxs("form", {
					className: "mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4",
					onSubmit: (e) => void handleCreateCard(e),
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
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.credits.inPerCredit, /* @__PURE__ */ jsx("input", {
								required: true,
								inputMode: "numeric",
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: inPerCredit,
								onChange: (e) => setInPerCredit(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.credits.outPerCredit, /* @__PURE__ */ jsx("input", {
								required: true,
								inputMode: "numeric",
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: outPerCredit,
								onChange: (e) => setOutPerCredit(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.credits.cacheReadPerCredit, /* @__PURE__ */ jsx("input", {
								required: true,
								inputMode: "numeric",
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: cacheReadPerCredit,
								onChange: (e) => setCacheReadPerCredit(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.credits.cacheWritePerCredit, /* @__PURE__ */ jsx("input", {
								required: true,
								inputMode: "numeric",
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: cacheWritePerCredit,
								onChange: (e) => setCacheWritePerCredit(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.credits.marginTargetBps, /* @__PURE__ */ jsx("input", {
								required: true,
								inputMode: "numeric",
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: marginTargetBps,
								onChange: (e) => setMarginTargetBps(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "block text-xs",
							children: [STRINGS.credits.marginFloorBps, /* @__PURE__ */ jsx("input", {
								required: true,
								inputMode: "numeric",
								className: "mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm",
								value: marginFloorBps,
								onChange: (e) => setMarginFloorBps(e.target.value)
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
							/* @__PURE__ */ jsx("td", { children: c.status }),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: formatBpsPercent(c.computedBlendedMarginBps)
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
										c.status === CreditRateCardStatusENUM.DRAFT && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Button, {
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
							/* @__PURE__ */ jsxs("th", {
								scope: "col",
								className: "text-right",
								children: [
									STRINGS.credits.revenue,
									" ",
									/* @__PURE__ */ jsxs("span", {
										className: "normal-case",
										children: [
											"(",
											STRINGS.catalog.microCents,
											")"
										]
									})
								]
							}),
							/* @__PURE__ */ jsxs("th", {
								scope: "col",
								className: "text-right",
								children: [
									STRINGS.credits.providerCost,
									" ",
									/* @__PURE__ */ jsxs("span", {
										className: "normal-case",
										children: [
											"(",
											STRINGS.catalog.microCents,
											")"
										]
									})
								]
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
								children: r.revenueMicroCents
							}),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: r.costMicroCents
							}),
							/* @__PURE__ */ jsx("td", {
								className: "text-right",
								children: formatBpsPercent(r.realizedMarginBps)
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
								children: s.totalCents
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("tr", {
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
		children: [envUrl !== null && /* @__PURE__ */ jsxs(Card, { children: [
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
		] }), /* @__PURE__ */ jsxs(Card, { children: [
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
		] })]
	});
}
// src/components/admin/AdminConsole/index.tsx
function AdminConsole({ basePath, className }) {
	const { config } = useTokenSvc();
	const topTabs = [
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
			className,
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
// src/index.ts
var tokenSvcUiVersion = version;
export { AdminConsole, BFF_ROUTES, BillingModeENUM, BillingSubmissionStatusENUM, BillingTargetCadenceENUM, BillingTargetTypeENUM, ChargeCadenceENUM, ChargeKindENUM, CostEstimator, CreditBillingPeriodENUM, CreditCapWindowENUM, CreditGrantSourceENUM, CreditRateCardStatusENUM, DIRECT_ROUTES, MappingTransformENUM, MeterAggregationENUM, MeterCapWindowENUM, MeterEventSourceENUM, MeterRateCardStatusENUM, ModelCatalogBrowser, MoneyInput, NotAuthorized, OrgCreditBalanceCard, OrgUsageHistory, PricingModelENUM, STRINGS, TokenAlertThresholdENUM, TokenApiKeyScopeENUM, TokenBillingExportStatusENUM, TokenBudgetBlockerENUM, TokenSvcErrorBoundary, TokenSvcProvider, WebhookDeliveryStatusENUM, WebhookEventTypeENUM, formatCredits, formatMoney, parseMoneyInput, parseTokenSvcError, periodBoundsUtc, resolveTokenSvcRoutes, tokenSvcUiVersion, useAdminUsage, useAdminUsageBreakdown, useAdminUsageRollups, useBillingExportRuns, useBillingSubmissions, useBillingSubmissionsInfinite, useBillingTargets, useCatalogLlms, useCatalogModels, useCreateBillingTarget, useCreateCreditRateCard, useCreateLlm, useCreateMeter, useCreateMeterRateCard, useCreateModel, useCreateOrg, useCreateOrgApiKey, useCreateOrgCreditGrant, useCreateOrgFeeSchedule, useCreateOrgMeterCap, useCreditPeg, useCreditRateCardMarginReadout, useCreditRateCards, useCreditReconciliation, useDeleteBillingTarget, useDeleteCreditRateCard, useDeleteOrgFeeSchedule, useDeleteOrgMeterCap, useDownloadExportCsv, useDownloadSubmissionCsv, useDownloadUsageCsv, useMeterRateCards, useMeters, useModelPriceHistory, useOrgApiKeys, useOrgCreditBalance, useOrgCreditEstimate, useOrgCreditGrants, useOrgCreditPolicy, useOrgFeeSchedules, useOrgMeterCaps, useOrgMeterEvents, useOrgRatingSummary, useOrgUsage, useOrgWebhookDeliveriesInfinite, useOrgWebhooks, usePreviewBillingTarget, usePublicCatalogLlms, usePublicCatalogModels, usePublishCreditRateCard, usePublishMeterRateCard, useReplayBillingSubmission, useReplayOrgWebhookDelivery, useRetireCreditRateCard, useRetireMeterRateCard, useRevokeOrgApiKey, useSetCreditPeg, useSetModelPrice, useSetOrgCreditMetering, useSimulateMeterRateCard, useSubmitBillingTarget, useSubmitMeterEvent, useTestOrgWebhook, useTokenSvc, useTokenSvcOrg, useTokenSvcOrgs, useTriggerBillingExport, useUpdateBillingTarget, useUpdateCreditRateCard, useUpdateMeter, useUpdateOrg, useUpdateOrgCreditPolicy, useUpdateOrgWebhooks, useVoidMeterEvent };

//# sourceMappingURL=index.js.map