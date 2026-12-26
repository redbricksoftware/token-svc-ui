import { createContext, useCallback, useContext } from "react";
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
	adminOrgTree: (orgId) => `/v1/admin/organizations/${enc(orgId)}/tree`,
	adminOrgDescendants: (orgId) => `/v1/admin/organizations/${enc(orgId)}/descendants`,
	adminOrgReparent: (orgId) => `/v1/admin/organizations/${enc(orgId)}/reparent`,
	adminOrgEncryptionKey: (orgId) => `/v1/organizations/${enc(orgId)}/encryption-key`,
	adminOrgEncryptionKeyRotate: (orgId) => `/v1/organizations/${enc(orgId)}/encryption-key/rotate`,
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
	adminCrossOrgCostSummary: () => "/v1/admin/cost/cross-org-summary",
	adminPlans: () => "/v1/admin/plans",
	adminPlan: (id) => `/v1/admin/plans/${enc(id)}`,
	adminFeatures: () => "/v1/admin/features",
	adminFeature: (id) => `/v1/admin/features/${enc(id)}`,
	adminDiscounts: () => "/v1/admin/discounts",
	adminDiscount: (id) => `/v1/admin/discounts/${enc(id)}`,
	adminOrgDiscounts: (orgId) => `/v1/admin/organizations/${enc(orgId)}/discounts`,
	adminOrgDiscount: (orgId, discountId) => `/v1/admin/organizations/${enc(orgId)}/discounts/${enc(discountId)}`,
	adminOrgDiscountRevoke: (orgId, discountId) => `/v1/admin/organizations/${enc(orgId)}/discounts/${enc(discountId)}/revoke`,
	adminOrgDiscountPreview: (orgId) => `/v1/admin/organizations/${enc(orgId)}/discounts/preview`,
	adminOrgDiscountApplications: (orgId) => `/v1/admin/organizations/${enc(orgId)}/discount-applications`,
	orgDiscounts: () => "/v1/discounts",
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
	adminOrgTree: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/tree`,
	adminOrgDescendants: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/descendants`,
	adminOrgReparent: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/reparent`,
	adminOrgEncryptionKey: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/encryption-key`,
	adminOrgEncryptionKeyRotate: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/encryption-key/rotate`,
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
	adminCrossOrgCostSummary: () => "/admin/token-svc/cost/cross-org-summary",
	adminPlans: () => "/admin/token-svc/plans",
	adminPlan: (id) => `/admin/token-svc/plans/${enc(id)}`,
	adminFeatures: () => "/admin/token-svc/features",
	adminFeature: (id) => `/admin/token-svc/features/${enc(id)}`,
	adminDiscounts: () => "/admin/token-svc/discounts",
	adminDiscount: (id) => `/admin/token-svc/discounts/${enc(id)}`,
	adminOrgDiscounts: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/discounts`,
	adminOrgDiscount: (orgId, discountId) => `/admin/token-svc/orgs/${enc(orgId)}/discounts/${enc(discountId)}`,
	adminOrgDiscountRevoke: (orgId, discountId) => `/admin/token-svc/orgs/${enc(orgId)}/discounts/${enc(discountId)}/revoke`,
	adminOrgDiscountPreview: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/discounts/preview`,
	adminOrgDiscountApplications: (orgId) => `/admin/token-svc/orgs/${enc(orgId)}/discount-applications`,
	orgDiscounts: (orgId) => `/organizations/${enc(orgId)}/token-svc/discounts`,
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
// src/styling/useWidgetStyling.ts
/**
* Safely reads `TokenSvcContext` without throwing when rendered outside a
* `<TokenSvcProvider>`. Useful for widgets supporting controlled/BYOS usage.
*/
function useOptionalTokenSvc() {
	return useContext(TokenSvcContext);
}
/**
* Shared BYOS styling helper for every embeddable widget.
* When `unstyled` is true (via prop or `config.appearance.unstyled`), default
* visual classes are omitted completely while semantic `data-tsui-*` attributes,
* global/local `classNames`, and `styles` remain applied.
*/
function useWidgetStyling(widgetName, props, overrides) {
	const appearance = useOptionalTokenSvc()?.config.appearance;
	const unstyled = props.unstyled ?? appearance?.unstyled ?? false;
	const theme = appearance?.theme;
	const displayMode = overrides?.displayMode ?? appearance?.displayMode ?? "credits";
	const globalClassNames = appearance?.classNames;
	const propClassNames = props.classNames;
	const propStyles = props.styles;
	const rootProps = (defaultClass = "", extraData) => {
		const mergedClass = unstyled ? cn(globalClassNames?.root, propClassNames?.root, props.className) : cn(defaultClass, globalClassNames?.root, propClassNames?.root, props.className);
		const mergedStyle = appearance?.variables && Object.keys(appearance.variables).length > 0 || propStyles?.root || props.style ? {
			...appearance?.variables,
			...propStyles?.root,
			...props.style
		} : void 0;
		return {
			className: mergedClass || void 0,
			style: mergedStyle,
			"data-tsui-widget": widgetName,
			"data-tsui-slot": "root",
			...theme ? { "data-tsui-theme": theme } : {},
			...unstyled ? { "data-tsui-unstyled": "true" } : {},
			...overrides?.stateAttr ? { "data-tsui-state": overrides.stateAttr } : {},
			...extraData
		};
	};
	const slotProps = (slot, defaultClass = "", extraData) => {
		return {
			className: (unstyled ? cn(globalClassNames?.[slot], propClassNames?.[slot]) : cn(defaultClass, globalClassNames?.[slot], propClassNames?.[slot])) || void 0,
			style: propStyles?.[slot],
			"data-tsui-slot": slot,
			...extraData
		};
	};
	return {
		unstyled,
		theme,
		displayMode,
		rootProps,
		slotProps
	};
}
// src/projection/computeProjection.ts
var MS_PER_DAY = 864e5;
/**
* Computes end-of-period linear usage extrapolation with explicit handling for
* unlimited plans (`limit === null` or `<= 0`) and Day-1 zero-usage guards.
*/
function computeLinearProjection(input) {
	const { used, limit, periodStart, periodEnd, now = /* @__PURE__ */ new Date(), minDaysForProjection = 1 } = input;
	const safeUsed = Math.max(0, Number.isFinite(used) ? used : 0);
	if (limit === null || !Number.isFinite(limit) || limit <= 0) return {
		unlimited: true,
		insufficientData: false,
		actualPercent: 0,
		projectedUsed: null,
		projectedPercent: null,
		overagePercent: 0,
		shortfall: 0,
		hitDate: null
	};
	const actualPercent = safeUsed / limit * 100;
	const totalMs = periodEnd.getTime() - periodStart.getTime();
	const elapsedMs = Math.max(0, Math.min(totalMs, now.getTime() - periodStart.getTime()));
	const elapsedDays = elapsedMs / MS_PER_DAY;
	if (!Number.isFinite(totalMs) || !Number.isFinite(elapsedMs) || totalMs <= 0 || safeUsed === 0 || elapsedDays < minDaysForProjection) return {
		unlimited: false,
		insufficientData: true,
		actualPercent,
		projectedUsed: null,
		projectedPercent: null,
		overagePercent: 0,
		shortfall: 0,
		hitDate: null
	};
	const projectedUsed = safeUsed / (elapsedMs / totalMs);
	const projectedPercent = projectedUsed / limit * 100;
	const overagePercent = Math.max(0, projectedPercent - 100);
	const shortfall = Math.max(0, projectedUsed - limit);
	let hitDate = null;
	if (safeUsed >= limit) hitDate = now;
	else if (projectedUsed > limit) {
		const ratePerMs = safeUsed / elapsedMs;
		const msToLimit = (limit - safeUsed) / ratePerMs;
		const candidate = new Date(now.getTime() + msToLimit);
		hitDate = Number.isFinite(candidate.getTime()) ? candidate : null;
	}
	return {
		unlimited: false,
		insufficientData: false,
		actualPercent,
		projectedUsed,
		projectedPercent,
		overagePercent,
		shortfall,
		hitDate
	};
}
/**
* Pure geometry calculator for multi-slice utilization bars:
* 1. Solid actual usage
* 2. Optional pulsing reserved / in-flight hold
* 3. Optional diagonal-hatched projected usage
*    - `overage` mode: track rescales past 100% with a crisp `100%` limit line
*    - `hard_stop` mode: track clamps strictly at 100% with a hard-stop wall
*/
function computeBarGeometry(input) {
	const actual = Math.max(0, Number.isFinite(input.actualPercent) ? input.actualPercent : 0);
	const reserved = Math.max(0, Number.isFinite(input.reservedPercent ?? 0) ? input.reservedPercent ?? 0 : 0);
	const rawProjected = input.projectedPercent ?? actual;
	const projected = Math.max(actual + reserved, Number.isFinite(rawProjected) ? rawProjected : actual + reserved);
	const showProj = Boolean(input.showProjection);
	const isHardStop = (input.capMode ?? "overage") === "hard_stop";
	const actualClamped = isHardStop ? Math.min(actual, 100) : actual;
	const reservedEnd = isHardStop ? Math.min(actualClamped + reserved, 100) : actualClamped + reserved;
	const isPastLimit = showProj ? projected > 100 : isHardStop ? actual >= 100 || actual + reserved >= 100 : actual > 100 || actual + reserved > 100;
	const isHardStopClamped = isHardStop && showProj && projected > 100;
	let scale = 100;
	if (showProj && !isHardStop && projected > 100) scale = Math.max(125, Math.ceil(projected / 10) * 10 + 10);
	else if (!isHardStop && reservedEnd > 100) scale = Math.max(120, Math.ceil(reservedEnd / 10) * 10 + 10);
	const toTrack = (pct) => Math.max(0, Math.min(100, pct / scale * 100));
	const limitPos = toTrack(100);
	const actualWidth = toTrack(Math.min(actualClamped, 100));
	const overageActualLeft = !isHardStop && actualClamped > 100 ? limitPos : 0;
	const overageActualWidth = !isHardStop && actualClamped > 100 ? toTrack(actualClamped) - limitPos : 0;
	const reservedLeft = reserved > 0 && reservedEnd > actualClamped ? toTrack(actualClamped) : 0;
	const reservedWidth = reserved > 0 && reservedEnd > actualClamped ? toTrack(reservedEnd) - reservedLeft : 0;
	const projStart = reservedEnd;
	let projectedWithinLeft = 0;
	let projectedWithinWidth = 0;
	let projectedOverageLeft = 0;
	let projectedOverageWidth = 0;
	if (showProj) {
		if (isHardStop) {
			const projClamped = Math.min(projected, 100);
			if (projClamped > projStart) {
				projectedWithinLeft = toTrack(projStart);
				projectedWithinWidth = toTrack(projClamped) - projectedWithinLeft;
			}
		} else {
			if (projStart < 100 && projected > projStart) {
				const withinEnd = Math.min(projected, 100);
				projectedWithinLeft = toTrack(projStart);
				projectedWithinWidth = toTrack(withinEnd) - projectedWithinLeft;
			}
			if (projected > Math.max(100, projStart)) {
				projectedOverageLeft = toTrack(Math.max(100, projStart));
				projectedOverageWidth = toTrack(projected) - projectedOverageLeft;
			}
		}
	}
	const ariaParts = [`${Math.round(actualClamped)}% used`];
	if (reserved > 0) ariaParts.push(`${Math.round(reserved)}% reserved in flight`);
	if (showProj) {
		if (isHardStopClamped) ariaParts.push(`projected ${Math.round(projected)}%, hits 100% hard stop${input.hitDateLabel ? ` ${input.hitDateLabel}` : ""}`);
		else if (projected > 100) ariaParts.push(`projected ${Math.round(projected)}% (${Math.round(projected - 100)}% overage)`);
		else ariaParts.push(`projected ${Math.round(projected)}%`);
	}
	return {
		scale,
		limitPos,
		isHardStop,
		isHardStopClamped,
		isPastLimit,
		actualClamped,
		actualWidth,
		overageActualLeft,
		overageActualWidth,
		reservedLeft,
		reservedWidth,
		projectedWithinLeft,
		projectedWithinWidth,
		projectedOverageLeft,
		projectedOverageWidth,
		overagePercent: Math.max(0, Math.round(projected - 100)),
		effectiveProjectedPercent: Math.round(projected),
		ariaValueNow: Math.round(Math.min(100, actualClamped)),
		ariaValueText: ariaParts.join(", ")
	};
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
		orgTree: (orgId) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"tree"
		],
		orgDescendants: (orgId) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"descendants"
		],
		orgEncryptionKey: (orgId) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"encryption-key"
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
		crossOrgCostSummary: (args) => [
			"tokenSvc",
			"admin",
			"cost",
			"cross-org-summary",
			args?.asOf ?? "now"
		],
		plans: [
			"tokenSvc",
			"admin",
			"plans"
		],
		features: [
			"tokenSvc",
			"admin",
			"features"
		],
		discounts: [
			"tokenSvc",
			"admin",
			"discounts"
		],
		orgDiscounts: (orgId) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"discounts"
		],
		orgDiscountApplications: (orgId) => [
			"tokenSvc",
			"admin",
			"orgs",
			orgId,
			"discount-applications"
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
	const safeName = filename.split(/[/\\]/).pop()?.replace(/^[.\s]+/, "").trim() || "download";
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = safeName;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	setTimeout(() => {
		URL.revokeObjectURL(url);
	}, 1e3);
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
var MAX_FILENAME_LENGTH = 200;
function sanitizeDownloadFilename(raw) {
	const base = raw.split(/[/\\]/).pop() ?? "";
	let cleaned = "";
	for (let i = 0; i < base.length; i += 1) {
		const code = base.charCodeAt(i);
		const ch = base.charAt(i);
		if (code <= 31 || code === 127 || ":*?\"<>|".includes(ch)) cleaned += "_";
		else cleaned += ch;
	}
	cleaned = cleaned.replace(/^[.\s]+/, "").trim();
	if (!cleaned) return null;
	if (cleaned.length > MAX_FILENAME_LENGTH) {
		const dot = cleaned.lastIndexOf(".");
		const ext = dot > 0 && cleaned.length - dot <= 16 ? cleaned.slice(dot) : "";
		cleaned = cleaned.slice(0, MAX_FILENAME_LENGTH - ext.length) + ext;
	}
	return cleaned;
}
/**
* Extract a sanitized filename from a `Content-Disposition` response header,
* preferring the RFC 5987 `filename*=UTF-8''...` extended form over the plain
* `filename="..."` form. Returns null if the header is absent, unparsable, or
* empty after sanitization.
*/
function parseContentDispositionFilename(header) {
	if (!header) return null;
	const extended = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(header);
	if (extended?.[1]) try {
		return sanitizeDownloadFilename(decodeURIComponent(extended[1]));
	} catch {
		return null;
	}
	const plain = /filename\s*=\s*"?([^";]+)"?/i.exec(header);
	return plain?.[1] ? sanitizeDownloadFilename(plain[1]) : null;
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
// src/hooks/admin/useOrgHierarchy.ts
function useOrgTree(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(orgId),
		queryKey: cacheKeys.admin.orgTree(orgId ?? ""),
		queryFn: async () => {
			return (await http.get(routes.adminOrgTree(orgId ?? ""))).data;
		}
	});
}
function useOrgDescendants(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(orgId),
		queryKey: cacheKeys.admin.orgDescendants(orgId ?? ""),
		queryFn: async () => {
			return (await http.get(routes.adminOrgDescendants(orgId ?? ""))).data;
		}
	});
}
function useReparentOrg(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => {
			if (!orgId) throw new Error("useReparentOrg: orgId cannot be empty");
			return (await http.post(routes.adminOrgReparent(orgId), input)).data;
		},
		onSuccess: (data) => {
			qc.setQueryData(cacheKeys.admin.org(orgId), data);
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgs });
			qc.invalidateQueries({ queryKey: cacheKeys.admin.org(orgId) });
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgTree(orgId) });
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgDescendants(orgId) });
		}
	});
}
// src/hooks/admin/useOrgEncryptionKey.ts
function useOrgEncryptionKey(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		enabled: Boolean(orgId),
		queryKey: cacheKeys.admin.orgEncryptionKey(orgId ?? ""),
		queryFn: async () => {
			return (await http.get(routes.adminOrgEncryptionKey(orgId ?? ""))).data;
		}
	});
}
function useRotateOrgEncryptionKey(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async () => {
			if (!orgId) throw new Error("useRotateOrgEncryptionKey: orgId cannot be empty");
			return (await http.post(routes.adminOrgEncryptionKeyRotate(orgId))).data;
		},
		onSuccess: (data) => {
			qc.setQueryData(cacheKeys.admin.orgEncryptionKey(orgId), data);
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgEncryptionKey(orgId) });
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
		queryFn: async () => {
			const data = (await http.get(routes.adminOrgPlan(orgId))).data;
			return data && typeof data === "object" && "plan" in data && data.plan ? data : null;
		},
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
// src/hooks/admin/useFeatures.ts
function useFeatures() {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.features,
		queryFn: async () => (await http.get(routes.adminFeatures())).data
	});
}
function useCreateFeature() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (body) => (await http.post(routes.adminFeatures(), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.features });
		}
	});
}
function useUpdateFeature() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ id, body }) => (await http.patch(routes.adminFeature(id), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.features });
		}
	});
}
function useDeleteFeature() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (id) => {
			await http.delete(routes.adminFeature(id));
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.features });
		}
	});
}
// src/hooks/admin/useDiscounts.ts
function useDiscounts(params) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: params?.isActive === void 0 ? cacheKeys.admin.discounts : [...cacheKeys.admin.discounts, String(params.isActive)],
		queryFn: async () => (await http.get(routes.adminDiscounts(), { params: params?.isActive !== void 0 ? { isActive: String(params.isActive) } : void 0 })).data
	});
}
function useCreateDiscount() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (body) => (await http.post(routes.adminDiscounts(), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.discounts });
		}
	});
}
function useUpdateDiscount() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ id, body }) => (await http.patch(routes.adminDiscount(id), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.discounts });
		}
	});
}
function useDeleteDiscount() {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (id) => {
			await http.delete(routes.adminDiscount(id));
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.discounts });
		}
	});
}
function useOrgDiscounts(orgId, params) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: params?.status ? [...cacheKeys.admin.orgDiscounts(orgId), params.status] : cacheKeys.admin.orgDiscounts(orgId),
		enabled: Boolean(orgId),
		queryFn: async () => (await http.get(routes.adminOrgDiscounts(orgId), { params: params?.status ? { status: params.status } : void 0 })).data
	});
}
function useAssignOrgDiscount(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (body) => (await http.post(routes.adminOrgDiscounts(orgId), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgDiscounts(orgId) });
		}
	});
}
function useUpdateOrgDiscount(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ discountId, body }) => (await http.patch(routes.adminOrgDiscount(orgId, discountId), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgDiscounts(orgId) });
		}
	});
}
function useRevokeOrgDiscount(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ discountId, body }) => (await http.post(routes.adminOrgDiscountRevoke(orgId, discountId), body ?? {})).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgDiscounts(orgId) });
		}
	});
}
function useOrgDiscountApplications(orgId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.orgDiscountApplications(orgId),
		enabled: Boolean(orgId),
		queryFn: async () => (await http.get(routes.adminOrgDiscountApplications(orgId))).data
	});
}
function usePreviewOrgDiscounts(orgId) {
	const { http, routes } = useTokenSvc();
	return useMutation({ mutationFn: async (body) => (await http.post(routes.adminOrgDiscountPreview(orgId), body)).data });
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
	const { config, http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => {
			if (!orgId) throw new Error("useCreateOrgCreditGrant: orgId cannot be empty");
			const payload = config.apiStyle === "bff" ? (() => {
				const { actorUserId: _omit, ...bffBody } = input;
				return bffBody;
			})() : input;
			return (await http.post(routes.adminOrgCreditGrants(orgId), payload)).data;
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
			qc.invalidateQueries({ queryKey: cacheKeys.org.entitlements(orgId) });
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgEntitlements(orgId) });
		}
	});
}
function useUpdateOrgMeterCap(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ capId, body }) => (await http.patch(routes.adminOrgMeterCap(orgId, capId), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgMeterCaps(orgId) });
			qc.invalidateQueries({ queryKey: cacheKeys.org.entitlements(orgId) });
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgEntitlements(orgId) });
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
			qc.invalidateQueries({ queryKey: cacheKeys.org.entitlements(orgId) });
			qc.invalidateQueries({ queryKey: cacheKeys.admin.orgEntitlements(orgId) });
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
function useCrossOrgCostSummary(params) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.crossOrgCostSummary({ asOf: params?.asOf }),
		queryFn: async () => (await http.get(routes.adminCrossOrgCostSummary(), { params: {
			...params?.asOf ? { asOf: params.asOf } : {},
			...params?.limit !== void 0 ? { limit: params.limit } : {}
		} })).data,
		enabled: params?.enabled ?? true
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
// src/hooks/admin/useCatalogLlms.ts
function useCatalogLlms() {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.catalog.llms,
		staleTime: 3e5,
		queryFn: async () => (await http.get(routes.adminCatalogListLlms())).data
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
// src/hooks/admin/useModelPriceHistory.ts
function useModelPriceHistory(modelId) {
	const { http, routes } = useTokenSvc();
	return useQuery({
		queryKey: cacheKeys.admin.catalog.modelPrices(modelId),
		queryFn: async () => (await http.get(routes.adminModelPrices(modelId))).data,
		enabled: !!modelId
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
// src/hooks/admin/useCreditReservations.ts
function useReserveCredit(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (body) => (await http.post(routes.adminOrgCreditReserve(orgId), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.org.creditBalance(orgId) });
		}
	});
}
function useExtendCreditReservation(orgId) {
	const { http, routes } = useTokenSvc();
	return useMutation({ mutationFn: async (body) => (await http.post(routes.adminOrgCreditExtend(orgId), body)).data });
}
function useConsumeCreditReservation(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (body) => (await http.post(routes.adminOrgCreditConsume(orgId), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.org.creditBalance(orgId) });
		}
	});
}
function useReleaseCreditReservation(orgId) {
	const { http, routes } = useTokenSvc();
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (body) => (await http.post(routes.adminOrgCreditRelease(orgId), body)).data,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: cacheKeys.org.creditBalance(orgId) });
		}
	});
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
// src/hooks/useInvalidateTokenSvc.ts
/**
* Convenience invalidation hook for host apps that want to refresh token-svc
* widgets immediately after an AI call settles, a top-up succeeds, or a plan
* changes (complementing `refetchInterval`).
*/
function useInvalidateTokenSvc() {
	const qc = useQueryClient();
	return {
		invalidateAll: useCallback(() => qc.invalidateQueries({ queryKey: cacheKeys.all }), [qc]),
		invalidateOrg: useCallback((orgId) => Promise.all([qc.invalidateQueries({ queryKey: [
			"tokenSvc",
			"org",
			orgId
		] }), qc.invalidateQueries({ queryKey: [
			"tokenSvc",
			"admin",
			"orgs",
			orgId
		] })]), [qc]),
		invalidateAdmin: useCallback(() => qc.invalidateQueries({ queryKey: cacheKeys.admin.all }), [qc]),
		invalidateCatalog: useCallback(() => Promise.all([qc.invalidateQueries({ queryKey: cacheKeys.catalog.publicLlms }), qc.invalidateQueries({ queryKey: cacheKeys.catalog.publicModelsPrefix })]), [qc])
	};
}
export { useSetOrgCreditMetering as $, useConfirmAiProposal as $t, useCreditRateCards as A, useFeatures as At, useVoidMeterEvent as B, useUpdatePlan as Bt, useSetCreditPeg as C, useOrgDiscounts as Ct, useModelPriceHistory as D, useUpdateOrgDiscount as Dt, useCreateLlm as E, useUpdateDiscount as Et, useCrossOrgRatingSummary as F, useCreatePlan as Ft, useCreateOrgMeterCap as G, useReparentOrg as Gt, useAdminUsageRollups as H, useRotateOrgEncryptionKey as Ht, useOrgMeterBreakdown as I, useDeletePlan as It, useOrgFeeSchedules as J, useCreateOrg as Jt, useDeleteOrgFeeSchedule as K, useUpdateOrg as Kt, useOrgMeterEvents as L, useOrgPlan as Lt, useTriggerBillingExport as M, useCreditPeg as Mt, useBillingExportRuns as N, useAdminOrgEntitlements as Nt, useCatalogModels as O, useCreateFeature as Ot, useCrossOrgCostSummary as P, useAssignOrgPlan as Pt, useOrgCreditGrants as Q, useCancelAiProposal as Qt, useOrgRatingSummary as R, usePlans as Rt, useCreateCreditRateCard as S, resolveTokenSvcRoutes as Sn, useOrgDiscountApplications as St, useCreateModel as T, useRevokeOrgDiscount as Tt, useAdminUsage as U, useOrgDescendants as Ut, useAdminUsageBreakdown as V, useOrgEncryptionKey as Vt, useCreateOrgFeeSchedule as W, useOrgTree as Wt, useUpdateOrgMeterCap as X, useAdminAiSettings as Xt, useOrgMeterCaps as Y, useTokenSvcOrgs as Yt, useCreateOrgCreditGrant as Z, useAiStatus as Zt, useCreditReconciliation as _, clsx as _n, useUpdateMeter as _t, useReleaseCreditReservation as a, useOrgUsage as an, useUpdateOrgWebhooks as at, usePublishCreditRateCard as b, BFF_ROUTES as bn, useDeleteDiscount as bt, useBillingSubmissionsInfinite as c, useOrgCreditBalance as cn, useCreateOrgApiKey as ct, useDeleteBillingTarget as d, parseTokenSvcError as dn, useCreateMeterRateCard as dt, useUpdateAdminAiSettings as en, useUpdateOrgCreditPolicy as et, useDownloadSubmissionCsv as f, computeBarGeometry as fn, useMeterRateCards as ft, useUpdateBillingTarget as g, cn as gn, useSimulateMeterRateCard as gt, useSubmitBillingTarget as h, useWidgetStyling as hn, useRetireMeterRateCard as ht, useExtendCreditReservation as i, useDownloadUsageCsv as in, useTestOrgWebhook as it, useDownloadExportCsv as j, useUpdateFeature as jt, useCatalogLlms as k, useDeleteFeature as kt, useBillingTargets as l, useOrgCreditEstimate as ln, useOrgApiKeys as lt, useReplayBillingSubmission as m, useOptionalTokenSvc as mn, usePublishMeterRateCard as mt, useUpdateCreditRateCard as n, useOrgMeterUsageSummary as nn, useOrgWebhookDeliveriesInfinite as nt, useReserveCredit as o, usePublicCatalogModels as on, useOrgWebhooks as ot, usePreviewBillingTarget as p, computeLinearProjection as pn, useMeters as pt, useDeleteOrgMeterCap as q, useTokenSvcOrg as qt, useConsumeCreditReservation as r, useOrgEntitlements as rn, useReplayOrgWebhookDelivery as rt, useBillingSubmissions as s, usePublicCatalogLlms as sn, useRevokeOrgApiKey as st, useInvalidateTokenSvc as t, useOrgMeterUsageBreakdown as tn, useOrgCreditPolicy as tt, useCreateBillingTarget as u, cacheKeys as un, useCreateMeter as ut, useCreditRateCardMarginReadout as v, TokenSvcContext as vn, useAssignOrgDiscount as vt, useSetModelPrice as w, usePreviewOrgDiscounts as wt, useDeleteCreditRateCard as x, DIRECT_ROUTES as xn, useDiscounts as xt, useRetireCreditRateCard as y, useTokenSvc as yn, useCreateDiscount as yt, useSubmitMeterEvent as z, useUnassignOrgPlan as zt };

//# sourceMappingURL=useInvalidateTokenSvc-D0PU3clK.js.map