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
        readonly organizations: "Organizations";
        readonly catalog: "Catalog";
        readonly billingExports: "Billing exports";
        readonly billing: "Billing";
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
        readonly priceIn: "In (per token)";
        readonly priceOut: "Out (per token)";
        readonly priceCacheWrite: "Cache write (per token)";
        readonly priceCacheRead: "Cache read (per token)";
        readonly priceAudioSecond: "Audio (per second)";
        readonly priceChar: "Characters (per character)";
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
        readonly notANumber: "Enter a number.";
        readonly required: "Required.";
        readonly wholeNumber: "Enter a whole number.";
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
    };
    readonly catalog: {
        readonly llmsTitle: "LLMs";
        readonly modelsTitle: "Models";
        readonly priceHistory: "Price history";
        readonly pickLlm: "Pick LLM…";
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