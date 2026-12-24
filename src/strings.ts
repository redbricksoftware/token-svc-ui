/**
 * Default English copy for every string this library renders. Every
 * component imports the mutable `STRINGS` export (below) directly; host apps
 * that need different copy (localization, rebranding) pass a `strings`
 * override in `TokenSvcConfig`, which `TokenSvcProvider` applies to `STRINGS`
 * in place via `applyStringsOverride` on every render — see that function's
 * doc comment for why this is a shared mutable table rather than a React
 * Context value.
 */
const DEFAULT_STRINGS = {
  cta: {
    save: 'Save',
    cancel: 'Cancel',
    create: 'Create',
    delete: 'Delete',
    revoke: 'Revoke',
    issueKey: 'Issue key',
    triggerExport: 'Trigger billing export',
    setPrice: 'Set price',
    download: 'Download',
    copy: 'Copy',
    retry: 'Retry',
    done: 'Done',
    copied: 'Copied',
    loadMore: 'Load more',
    addLlm: 'Add LLM',
    addModel: 'Add model',
    newPrice: 'New price',
    select: 'Select',
    all: 'All',
  },
  state: {
    loading: 'Loading...',
    saving: 'Saving...',
    saved: 'Saved',
    empty: 'Nothing to show.',
    noneSoFar: 'Nothing found so far. Load more to look further.',
    notAuthorized: 'You don\'t have permission to view this.',
    networkError: 'Couldn\'t reach the service. Try again.',
    couldntRevoke: 'Couldn\'t revoke',
    couldntSave: 'Couldn\'t save. Your changes were restored.',
    notConfigured: 'Not yet configured',
    configured: 'Currently configured',
    retired: '(retired)',
    revoked: '(revoked)',
    copyFailed: 'Couldn\'t copy to clipboard.',
  },
  credits: {
    canProceed: 'Within your credit balance',
    /**
     * The verdict includes `boundWindow`, so a refusal can say WHICH
     * limit bound it — a daily/weekly velocity cap or the billing-period
     * allotment — instead of the flat "out of credits" the cents copy managed.
     */
    blocked: (window: 'DAY' | 'WEEK' | 'PERIOD' | null) =>
      window === 'DAY' ? 'Daily credit limit reached' : window === 'WEEK' ? 'Weekly credit limit reached' : window === 'PERIOD' ? 'Credit allotment exhausted for this billing period' : 'Out of credits',
    estimateUnavailable: 'Estimate unavailable right now.',
  },
  apiKey: {
    plaintextOnce: 'Copy this key now - it will not be shown again.',
  },
  errors: {
    unknown: 'Something went wrong.',
    unknownModel: 'That model isn\'t in the catalog.',
    idempotencyReplay: 'Already recorded.',
    missingPermission: (perm: string) => `Missing permission: ${perm}`,
  },
  nav: {
    organizations: 'Organizations',
    catalog: 'Catalog',
    billingExports: 'Billing exports',
    billing: 'Billing',
    system: 'System',
    adminNavLabel: 'Token-svc admin navigation',
    orgSectionsLabel: 'Org sections',
    catalogSectionsLabel: 'Catalog sections',
    overview: 'Overview',
    keys: 'Keys',
    webhooks: 'Webhooks',
    usage: 'Usage',
  },
  fields: {
    name: 'Name',
    slug: 'Slug',
    displayName: 'Display name',
    active: 'Active',
    inactive: 'Inactive',
    keyLabel: 'Key label',
    alertWebhookUrl: 'Alert webhook URL',
    alertWebhookSecret: 'Alert webhook secret (set to overwrite)',
    billingWebhookUrl: 'Billing webhook URL',
    billingWebhookSecret: 'Billing webhook secret (set to overwrite)',
    orgIdFilter: 'Org ID filter',
    period: 'Period',
    billingDay: 'Billing day',
    warning: 'Warning',
    cutoff: 'Cutoff',
    priceIn: 'In (per token)',
    priceOut: 'Out (per token)',
    priceCacheWrite: 'Cache write (per token)',
    priceCacheRead: 'Cache read (per token)',
    priceAudioSecond: 'Audio (per second)',
    priceChar: 'Characters (per character)',
    from: 'From',
    to: 'To',
    in: 'In',
    out: 'Out',
    cw: 'CW',
    cr: 'CR',
    as: 'A/s',
    ch: 'Ch',
    when: 'When',
    model: 'Model',
    org: 'Org',
    cost: 'Cost',
    status: 'Status',
    attempts: 'Attempts',
    total: 'Total',
    events: 'Events',
    csv: 'CSV',
  },
  money: {
    tooManyDecimals: 'Use at most 2 decimal places.',
    notANumber: 'Enter a number.',
    required: 'Required.',
    wholeNumber: 'Enter a whole number.',
  },
  placeholders: {
    newOrgName: 'New org name',
    keyLabel: 'Key label',
    periodYYYYMM: 'YYYY-MM',
    slug: 'slug',
    displayName: 'Display name',
    orgIdFilter: 'Filter by org id (optional)',
  },
  usage: {
    titleThisMonth: 'Usage (this month)',
    costUnknown: 'Cost unknown',
  },
  catalog: {
    llmsTitle: 'LLMs',
    modelsTitle: 'Models',
    priceHistory: 'Price history',
    pickLlm: 'Pick LLM…',
    current: '— current —',
    microCents: 'µ¢',
    currencyIso: 'Enter a 3-letter ISO currency code.',
    keepsCurrentRate: (rate: string) => `Blank keeps ${rate}`,
    costEstimateTitle: 'Cost estimate',
    modelCatalogTitle: 'Model catalog',
    inputPricePerMTok: (price: string) => `in: ${price} / 1M tok`,
  },
  billing: {
    tableTitle: 'Billing exports (all orgs)',
    statusPending: 'Pending',
    statusDelivered: 'Delivered',
    statusFailed: 'Failed',
    downloadNote: 'Rerun is out of scope for the all-orgs view (no per-org period selected); Download only.',
  },
  system: {
    envTitle: 'Environment',
    adminKeysTitle: 'Admin keys',
    tokenSvcBaseUrl: 'token-svc base URL',
    timeout: 'Timeout',
    lastUsed: 'last used',
    revoked: '(revoked)',
    msUnit: 'ms',
  },
} as const;

// Widen the `as const` literal types (e.g. `'Save'`) to `string` so overrides
// aren't forced to reuse the exact default text, while keeping every
// function leaf's parameter list intact.
type WidenLeaf<V> = V extends (...args: infer A) => string ? (...args: A) => string : string;
type Widen<NS> = { -readonly [K in keyof NS]: WidenLeaf<NS[K]> };
export type Strings = { -readonly [N in keyof typeof DEFAULT_STRINGS]: Widen<(typeof DEFAULT_STRINGS)[N]> };

/** Per-namespace partial override, as supplied via `TokenSvcConfig.strings`. */
export type StringsOverride = { [N in keyof Strings]?: Partial<Strings[N]> };

/**
 * Namespace names read off `DEFAULT_STRINGS` itself, so a namespace added to
 * the table above is merged by `buildStrings` without any second list needing
 * to be extended in step. A hand-written list of assignments here would drop
 * a forgotten namespace's host overrides silently and permanently.
 */
const NAMESPACE_NAMES = Object.keys(DEFAULT_STRINGS) as (keyof Strings)[];

/**
 * Rebuilds one namespace from its defaults with the host's overrides for that
 * same namespace merged on top. Generic in `N` so both halves of the merge —
 * and the slot they land in — are pinned to the same namespace, which is what
 * lets the caller loop over the key list without an assertion.
 */
function assignNamespace<N extends keyof Strings>(target: Strings, ns: N, overrides?: StringsOverride): void {
  target[ns] = { ...DEFAULT_STRINGS[ns], ...overrides?.[ns] };
}

/** A fresh table: every namespace at its defaults, with `overrides` merged in. */
function buildStrings(overrides?: StringsOverride): Strings {
  const built = {} as Strings;
  for (const ns of NAMESPACE_NAMES) assignNamespace(built, ns, overrides);
  return built;
}

/**
 * The live string table every component reads from (imported directly, not via
 * context — see the module doc comment above). This is a mutable clone of
 * `DEFAULT_STRINGS`; `TokenSvcProvider` reconciles it against `config.strings`
 * on every render via `applyStringsOverride`, below.
 */
export const STRINGS: Strings = buildStrings();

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
export function applyStringsOverride(overrides?: StringsOverride): void {
  for (const ns of NAMESPACE_NAMES) assignNamespace(STRINGS, ns, overrides);
}
