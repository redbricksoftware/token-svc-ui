/**
 * Default English copy for every string this library renders. Every
 * component imports the mutable `STRINGS` export (below) directly; host apps
 * that need different copy (localization, rebranding) pass a `strings`
 * override in `TokenSvcConfig`, which `TokenSvcProvider` applies to `STRINGS`
 * in place via `applyStringsOverride` on every render — see that function's
 * doc comment for why this is a shared mutable table rather than a React
 * Context value.
 */
declare const DEFAULT_STRINGS: {
    readonly cta: {
        readonly save: "Save";
        readonly cancel: "Cancel";
        readonly create: "Create";
        readonly delete: "Delete";
        readonly revoke: "Revoke";
        readonly issueKey: "Issue key";
        readonly triggerExport: "Trigger billing export";
        readonly setPrice: "Set price";
        readonly download: "Download";
        readonly copy: "Copy";
        readonly retry: "Retry";
        readonly done: "Done";
        readonly copied: "Copied";
        readonly loadMore: "Load more";
        readonly addLlm: "Add LLM";
        readonly addModel: "Add model";
        readonly newPrice: "New price";
        readonly select: "Select";
        readonly all: "All";
    };
    readonly state: {
        readonly loading: "Loading...";
        readonly saving: "Saving...";
        readonly saved: "Saved";
        readonly empty: "Nothing to show.";
        readonly noneSoFar: "Nothing found so far. Load more to look further.";
        readonly notAuthorized: "You don't have permission to view this.";
        readonly networkError: "Couldn't reach the service. Try again.";
        readonly couldntRevoke: "Couldn't revoke";
        readonly couldntSave: "Couldn't save. Your changes were restored.";
        readonly notConfigured: "Not yet configured";
        readonly configured: "Currently configured";
        readonly retired: "(retired)";
        readonly revoked: "(revoked)";
        readonly copyFailed: "Couldn't copy to clipboard.";
    };
    readonly credits: {
        readonly canProceed: "Within your credit balance";
        /**
         * The verdict includes `boundWindow`, so a refusal can say WHICH
         * limit bound it — a daily/weekly velocity cap or the billing-period
         * allotment — instead of the flat "out of credits" the cents copy managed.
         */
        readonly blocked: (window: "DAY" | "WEEK" | "PERIOD" | null) => "Daily credit limit reached" | "Weekly credit limit reached" | "Credit allotment exhausted for this billing period" | "Out of credits";
        readonly estimateUnavailable: "Estimate unavailable right now.";
        readonly balanceTitle: "Credit balance";
        readonly policyTitle: "Credit policy & caps";
        readonly meteringTitle: "Metering";
        readonly grantsTitle: "Credit grants & clawbacks";
        readonly pegTitle: "Credit-to-Currency Ratio settings";
        readonly rateCardsTitle: "Token-to-credit rate cards";
        readonly reconciliationTitle: "Realized margin reconciliation";
        readonly billingMode: "Billing mode";
        readonly billingPeriod: "Billing period";
        readonly allotment: "Period budget / allotment ($)";
        readonly allotmentCredits: "Period budget / allotment (credits)";
        readonly granted: "Granted";
        readonly spent: "Spent";
        readonly remaining: "Remaining";
        readonly overageCap: "Overage cap ($, blank = unlimited)";
        readonly overageCapCredits: "Overage cap (credits, blank = unlimited)";
        readonly effectiveLimit: "Effective limit";
        readonly rolloverPercent: "Rollover %";
        readonly thresholdPercents: "Alert thresholds % (comma-separated)";
        readonly dailyCutoff: "Daily cutoff ($)";
        readonly weeklyCutoff: "Weekly cutoff ($)";
        readonly dailyWarning: "Daily warning ($)";
        readonly weeklyWarning: "Weekly warning ($)";
        readonly dailyCutoffCredits: "Daily cutoff (credits)";
        readonly weeklyCutoffCredits: "Weekly cutoff (credits)";
        readonly dailyWarningCredits: "Daily warning (credits)";
        readonly weeklyWarningCredits: "Weekly warning (credits)";
        readonly metered: "Metered";
        readonly unmetered: "Unmetered";
        readonly reason: "Reason";
        readonly amountCredits: "Amount ($, negative = clawback)";
        readonly amountCreditsRaw: "Amount (credits, negative = clawback)";
        readonly actorUserId: "Actor user ID";
        readonly issueGrant: "Issue grant";
        readonly pegMicroCents: "Credit value ($ per credit)";
        readonly effectiveFrom: "Effective from";
        readonly setPeg: "Save ratio";
        readonly noPegConfigured: "No credit-to-currency ratio configured yet.";
        readonly subCentPegNote: "Exact value configured via API (rounded to nearest cent for display).";
        readonly inPerCredit: "Input ($ / 1M tokens)";
        readonly outPerCredit: "Output ($ / 1M tokens)";
        readonly cacheReadPerCredit: "Cache read ($ / 1M tokens)";
        readonly cacheWritePerCredit: "Cache write ($ / 1M tokens)";
        readonly marginTargetBps: "Target margin alert (%)";
        readonly marginFloorBps: "Minimum margin floor (%)";
        readonly setPegFirst: "Set a credit-to-currency ratio ($ / credit) above before creating token rate cards.";
        readonly belowFloorWarning: "Warning: one or more token rates fall below your minimum markup floor.";
        readonly rateChangeNote: "Rate change note";
        readonly createDraft: "Create draft";
        readonly publish: "Publish";
        readonly retire: "Retire";
        readonly marginReadout: "Margin readout";
        readonly hideMargin: "Hide margin";
        readonly admissible: "Admissible";
        readonly belowFloor: "Below floor";
        readonly blendedMargin: "Blended margin";
        readonly revenue: "Revenue";
        readonly providerCost: "Provider cost";
        readonly realizedMargin: "Realized margin";
        readonly groupBy: "Group by";
        readonly llmSlug: "Provider slug";
        readonly modelSlug: "Model slug";
        readonly rateCardSlugLabel: "Profile / rate card slug (rateCardSlug)";
        readonly rateCardSlugHint: "Create multiple live pricing profiles per model (e.g. ai-assistant-opus, doc-agent-opus) and pass rateCardSlug from your app.";
        readonly version: "Version";
        readonly source: "Source";
    };
    readonly apiKey: {
        readonly plaintextOnce: "Copy this key now - it will not be shown again.";
    };
    readonly errors: {
        readonly unknown: "Something went wrong.";
        readonly unknownModel: "That model isn't in the catalog.";
        readonly idempotencyReplay: "Already recorded.";
        readonly missingPermission: (perm: string) => string;
    };
    readonly nav: {
        readonly wizard: "Setup Wizard";
        readonly organizations: "Organizations";
        readonly catalog: "Catalog";
        readonly meters: "Meters";
        readonly plans: "Plans";
        readonly creditPricing: "Credit pricing";
        readonly billingTargets: "Billing targets";
        readonly billingExports: "Billing exports";
        readonly billing: "Billing";
        readonly credits: "Credits";
        readonly system: "System";
        readonly adminNavLabel: "Token-svc admin navigation";
        readonly orgSectionsLabel: "Org sections";
        readonly catalogSectionsLabel: "Catalog sections";
        readonly overview: "Overview";
        readonly keys: "Keys";
        readonly webhooks: "Webhooks";
        readonly usage: "Usage";
    };
    readonly fields: {
        readonly name: "Name";
        readonly slug: "Slug";
        readonly displayName: "Display name";
        readonly active: "Active";
        readonly inactive: "Inactive";
        readonly keyLabel: "Key label";
        readonly alertWebhookUrl: "Alert webhook URL";
        readonly alertWebhookSecret: "Alert webhook secret (set to overwrite)";
        readonly billingWebhookUrl: "Billing webhook URL";
        readonly billingWebhookSecret: "Billing webhook secret (set to overwrite)";
        readonly orgIdFilter: "Org ID filter";
        readonly period: "Period";
        readonly billingDay: "Billing day";
        readonly warning: "Warning";
        readonly cutoff: "Cutoff";
        readonly priceIn: "In ($ / 1M tokens)";
        readonly priceOut: "Out ($ / 1M tokens)";
        readonly priceCacheWrite: "Cache write ($ / 1M tokens)";
        readonly priceCacheRead: "Cache read ($ / 1M tokens)";
        readonly priceAudioSecond: "Audio ($ / sec)";
        readonly priceChar: "Characters ($ / 1M chars)";
        readonly from: "From";
        readonly to: "To";
        readonly in: "In";
        readonly out: "Out";
        readonly cw: "CW";
        readonly cr: "CR";
        readonly as: "A/s";
        readonly ch: "Ch";
        readonly when: "When";
        readonly model: "Model";
        readonly org: "Org";
        readonly cost: "Cost";
        readonly status: "Status";
        readonly attempts: "Attempts";
        readonly total: "Total";
        readonly events: "Events";
        readonly csv: "CSV";
    };
    readonly money: {
        readonly tooManyDecimals: "Use at most 2 decimal places.";
        readonly tooManyDecimalsN: (max: number) => string;
        readonly notANumber: "Enter a number.";
        readonly nonNegative: "Enter $0.00 or more.";
        readonly minAmount: (min: string) => string;
        readonly required: "Required.";
        readonly wholeNumber: "Enter a whole number.";
        readonly exceedsPeg: "Rate exceeds the current credit value. Raise the credit value or lower this rate.";
    };
    readonly placeholders: {
        readonly newOrgName: "New org name";
        readonly keyLabel: "Key label";
        readonly periodYYYYMM: "YYYY-MM";
        readonly slug: "slug";
        readonly displayName: "Display name";
        readonly orgIdFilter: "Filter by org id (optional)";
    };
    readonly usage: {
        readonly titleThisMonth: "Usage (this month)";
        readonly costUnknown: "Cost unknown";
        readonly dailyRollupsTitle: "Daily rollups";
        readonly breakdownTitle: "Breakdown";
        readonly byVendor: "Vendor";
        readonly byModel: "Model";
        readonly preset7d: "7d";
        readonly preset30d: "30d";
        readonly presetMonth: "This month";
        readonly presetCustom: "Custom";
        readonly eventCount: "Events";
        readonly creditsUsed: "Credits";
        readonly unknownEvents: "Unpriced";
    };
    readonly catalog: {
        readonly llmsTitle: "Providers";
        readonly modelsTitle: "Models";
        readonly priceHistory: "Price history";
        readonly pickLlm: "Pick provider…";
        readonly current: "— current —";
        readonly microCents: "µ¢";
        readonly currencyIso: "Enter a 3-letter ISO currency code.";
        readonly keepsCurrentRate: (rate: string) => string;
        readonly costEstimateTitle: "Cost estimate";
        readonly modelCatalogTitle: "Model catalog";
        readonly inputPricePerMTok: (price: string) => string;
    };
    readonly billing: {
        readonly tableTitle: "Billing exports (all orgs)";
        readonly statusPending: "Pending";
        readonly statusDelivered: "Delivered";
        readonly statusFailed: "Failed";
        readonly downloadNote: "Rerun is out of scope for the all-orgs view (no per-org period selected); Download only.";
    };
    readonly system: {
        readonly envTitle: "Environment";
        readonly adminKeysTitle: "Admin keys";
        readonly tokenSvcBaseUrl: "token-svc base URL";
        readonly timeout: "Timeout";
        readonly lastUsed: "last used";
        readonly revoked: "(revoked)";
        readonly msUnit: "ms";
        readonly crossOrgRatingTitle: "Cross-org rating summary";
    };
    readonly meters: {
        readonly title: "Billable meters";
        readonly rateCardsTitle: "Meter rate cards";
        readonly simulatorTitle: "Rate simulator";
        readonly createMeter: "Create meter";
        readonly unit: "Unit";
        readonly aggregation: "Aggregation";
        readonly pricingModel: "Pricing model";
        readonly pricingModelPerUnit: "Per unit";
        readonly pricingModelPackage: "Package";
        readonly pricingModelGraduated: "Tiered";
        readonly pricingModelVolume: "Volume";
        readonly tieredFreeTierHint: "For included free units, add a first tier priced at $0.00 (e.g. up to 1000 units at $0.00).";
        readonly onlyLastTierBlank: "Only the last tier can be blank (∞).";
        readonly pricePerUnits: "Price per";
        readonly unitPriceMicroCents: "Unit price ($)";
        readonly packagePriceUsd: "Package price ($)";
        readonly packageSizeMicro: "Package size (units)";
        readonly packageRoundsUpHint: "Rounds up to whole blocks";
        readonly includedQuantity: "Included free units";
        readonly minChargeCents: "Min charge ($)";
        readonly maxChargeCents: "Max charge ($)";
        readonly breakdownTitle: "Meter usage breakdown";
        readonly tiersJson: "Tiers JSON";
        readonly simulate: "Simulate";
        readonly quantity: "Quantity";
        readonly submitUsageTitle: "Submit meter usage";
        readonly meterSlug: "Meter slug";
        readonly subjectId: "Subject ID (seats/user)";
        readonly description: "Description";
        readonly submitUsage: "Submit usage";
        readonly ratingSummaryTitle: "Period rating summary";
        readonly feeSchedulesTitle: "Base & flat fee schedules";
        readonly meterCapsTitle: "Meter soft & hard caps";
        readonly addFee: "Add fee";
        readonly addCap: "Add cap";
        readonly kind: "Kind";
        readonly cadence: "Cadence";
        readonly sku: "SKU";
        readonly amountCents: "Amount ($)";
        readonly window: "Window";
        readonly softCap: "Soft cap";
        readonly hardCap: "Hard cap";
        readonly dimensionKey: "Dimension key";
        readonly dimensionValue: "Dimension value";
        readonly thresholdPercents: "Thresholds (%)";
        readonly enforceHardCap: "Enforce hard cap (429)";
        readonly enforced: "Enforced";
    };
    readonly targets: {
        readonly title: "Billing submission targets";
        readonly submissionsTitle: "Submissions history";
        readonly type: "Type";
        readonly cadence: "Cadence";
        readonly configJson: "Config JSON";
        readonly createTarget: "Create target";
        readonly editTarget: "Edit";
        readonly saveChanges: "Save changes";
        readonly cancelEdit: "Cancel";
        readonly secretConfiguredHint: "Secret configured — leave blank to keep existing";
        readonly activate: "Activate";
        readonly deactivate: "Deactivate";
        readonly preview: "Preview";
        readonly submit: "Submit";
        readonly replay: "Replay";
        readonly downloadCsv: "Download CSV";
        readonly inspect: "Inspect";
        readonly hideOutput: "Hide";
        readonly rawJson: "Raw JSON";
        readonly visualBuilder: "Visual builder";
        readonly addColumn: "Add column";
        readonly addMapping: "Add mapping";
        readonly addTier: "Add tier";
        readonly remove: "Remove";
        readonly voidEvent: "Void";
        readonly voided: "Voided";
        readonly submittedEventsTitle: "Submitted meter events";
        readonly softCapWarningsTitle: "Soft cap warnings";
        readonly orgId: "Org ID";
        readonly externalRef: "External ref";
        readonly lines: "Lines";
    };
    readonly webhooks: {
        readonly eventFilterLabel: "Alert event filter";
        readonly eventFilterHint: "Leave all unchecked to deliver every alert event type.";
        readonly sendTest: "Send test webhook";
        readonly sendingTest: "Sending…";
        readonly deliveriesTitle: "Recent webhook deliveries";
        readonly eventType: "Event type";
        readonly httpStatus: "HTTP";
        readonly latency: "Latency";
        readonly payload: "Payload";
        readonly replay: "Replay";
    };
    readonly plans: {
        readonly title: "Plans & entitlement templates";
        readonly createPlan: "Create plan";
        readonly editPlan: "Edit plan";
        readonly slug: "Plan slug";
        readonly name: "Plan name";
        readonly description: "Description";
        readonly creditDefaultsTitle: "Credit policy defaults";
        readonly feeDefaultsTitle: "Fee defaults";
        readonly capDefaultsTitle: "Meter cap defaults";
        readonly entitlementsTitle: "Feature entitlements";
        readonly addFeeDefault: "Add fee default";
        readonly addCapDefault: "Add cap default";
        readonly addEntitlement: "Add entitlement";
        readonly assignTitle: "Plan & entitlements";
        readonly assignedPlan: "Assigned plan";
        readonly noPlanAssigned: "No plan assigned";
        readonly assignPlan: "Assign plan";
        readonly unassignPlan: "Unassign";
        readonly applyDefaults: "Apply plan defaults (credit policy, fees, meter caps)";
        readonly overridesJson: "Entitlement overrides (JSON)";
    };
    readonly entitlements: {
        readonly title: "Plan & entitlements";
        readonly featuresTitle: "Features";
        readonly meterCapsTitle: "Meter caps";
        readonly usageSummaryTitle: "Period usage & charges";
        readonly noFeatures: "No feature entitlements configured.";
        readonly noCaps: "No meter caps configured.";
    };
    readonly wizard: {
        readonly title: "Setup Wizard";
        readonly subtitle: "Configure your setup goal, credit-to-currency ratio, optional AI models, meters, plans, and caps in one guided flow.";
        readonly stepsNavLabel: "Setup wizard steps";
        readonly stepSetupGoal: "Setup & Goal";
        readonly stepAi: "AI";
        readonly stepMeters: "Meters";
        readonly stepPlanFees: "Plan & Fees";
        readonly stepCaps: "Caps";
        readonly stepReviewAssign: "Review & Apply";
        readonly back: "Back";
        readonly next: "Next";
        readonly reset: "Start over";
        readonly apply: "Apply setup";
        readonly applying: "Applying setup…";
        readonly retryRemaining: "Retry remaining";
        readonly startAnother: "Start another setup";
        readonly badgeReusing: "Reusing";
        readonly badgeWillCreate: "Will create";
        readonly badgeWillPublish: "Will create & publish";
        readonly badgeWillReprice: "Will reprice";
        readonly badgeReady: "Ready";
        readonly badgeNeedsPricing: "Needs client pricing";
        readonly badgeNeedsCost: "Needs provider cost";
        readonly badgeSkipped: "Skipped";
        readonly planHeaderTitle: "Setup goal & plan";
        readonly modeCreatePlan: "Create new plan";
        readonly modeReusePlan: "Reuse existing plan as-is";
        readonly modeClonePlan: "Clone & customize existing plan";
        readonly modeSkipPlan: "Catalog & pricing only (no plan)";
        readonly skipPlanNotice: "Only credit-to-currency ratio, AI models, rate cards, and meters will be applied. No plan will be created.";
        readonly providersTitle: "AI Providers";
        readonly providersSubtitle: "Select which hosting providers (e.g. Anthropic, AWS Bedrock, Google Vertex) you use, or add a new one. The same model can have different vendor costs and client rates per provider.";
        readonly pricingModeFlat: "Flat % markup";
        readonly pricingModeCustom: "Custom per-token rates (Advanced)";
        readonly guardrailsNote: "Guardrails check safety before publishing; they do not change the client rates above.";
        readonly addPricingProfile: "+ Add pricing profile";
        readonly pricingProfileHint: "Your app passes rateCardSlug on usage requests to bill each feature/agent at its own rate while keeping other profiles live.";
        readonly pegBlastRadiusWarning: "Changing the credit-to-currency ratio shifts the effective $/1M rate and markup of existing published rate cards and the dollar value of existing plan and org credit balances.";
        readonly saveAllowedModels: "Save selected models to this plan's allowedModels entitlement";
        readonly allowedModelsReuseNotice: "You selected \"Reuse as-is\" for this plan, so the shared plan will not be modified. Clone the plan to save allowedModels on it, or configure per-client overrides under Organizations.";
        readonly cloneToCustomize: "Clone & customize";
        readonly applyAllowedModelsAsOverride: "Apply allowedModels as per-client override in Step 5";
        readonly noPegCreditBudgetPrompt: "Set a credit-to-currency ratio ($ / credit) in Step 1 to configure a USD credit budget.";
        readonly goToStep1: "Go to Step 1";
        readonly completeTitle: "Setup complete";
        readonly completeSubtitle: "Your configuration is live. You can inspect or fine-tune everything in the Advanced Mode tabs.";
    };
};
type WidenLeaf<V> = V extends (...args: infer A) => string ? (...args: A) => string : string;
type Widen<NS> = {
    -readonly [K in keyof NS]: WidenLeaf<NS[K]>;
};
export type Strings = {
    -readonly [N in keyof typeof DEFAULT_STRINGS]: Widen<(typeof DEFAULT_STRINGS)[N]>;
};
/** Per-namespace partial override, as supplied via `TokenSvcConfig.strings`. */
export type StringsOverride = {
    [N in keyof Strings]?: Partial<Strings[N]>;
};
/**
 * The live string table every component reads from (imported directly, not via
 * context — see the module doc comment above). This is a mutable clone of
 * `DEFAULT_STRINGS`; `TokenSvcProvider` reconciles it against `config.strings`
 * on every render via `applyStringsOverride`, below.
 */
export declare const STRINGS: Strings;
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
export declare function applyStringsOverride(overrides?: StringsOverride): void;
export {};
//# sourceMappingURL=strings.d.ts.map