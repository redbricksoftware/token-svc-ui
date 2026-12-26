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
    balanceTitle: 'Credit balance',
    policyTitle: 'Credit policy & caps',
    meteringTitle: 'Metering',
    grantsTitle: 'Credit grants & clawbacks',
    pegTitle: 'Credit-to-Currency Ratio settings',
    rateCardsTitle: 'Token-to-credit rate cards',
    reconciliationTitle: 'Realized margin reconciliation',
    billingMode: 'Billing mode',
    billingPeriod: 'Billing period',
    allotment: 'Period budget / allotment ($)',
    allotmentCredits: 'Period budget / allotment (credits)',
    granted: 'Granted',
    spent: 'Spent',
    remaining: 'Remaining',
    overageCap: 'Overage cap ($, blank = unlimited)',
    overageCapCredits: 'Overage cap (credits, blank = unlimited)',
    effectiveLimit: 'Effective limit',
    rolloverPercent: 'Rollover %',
    thresholdPercents: 'Alert thresholds % (comma-separated)',
    dailyCutoff: 'Daily cutoff ($)',
    weeklyCutoff: 'Weekly cutoff ($)',
    dailyWarning: 'Daily warning ($)',
    weeklyWarning: 'Weekly warning ($)',
    dailyCutoffCredits: 'Daily cutoff (credits)',
    weeklyCutoffCredits: 'Weekly cutoff (credits)',
    dailyWarningCredits: 'Daily warning (credits)',
    weeklyWarningCredits: 'Weekly warning (credits)',
    metered: 'Metered',
    unmetered: 'Unmetered',
    reason: 'Reason',
    amountCredits: 'Amount ($, negative = clawback)',
    amountCreditsRaw: 'Amount (credits, negative = clawback)',
    actorUserId: 'Actor user ID',
    issueGrant: 'Issue grant',
    pegMicroCents: 'Credit value ($ per credit)',
    effectiveFrom: 'Effective from',
    setPeg: 'Save ratio',
    noPegConfigured: 'No credit-to-currency ratio configured yet.',
    subCentPegNote: 'Exact value configured via API (rounded to nearest cent for display).',
    inPerCredit: 'Input ($ / 1M tokens)',
    outPerCredit: 'Output ($ / 1M tokens)',
    cacheReadPerCredit: 'Cache read ($ / 1M tokens)',
    cacheWritePerCredit: 'Cache write ($ / 1M tokens)',
    marginTargetBps: 'Target margin alert (%)',
    marginFloorBps: 'Minimum margin floor (%)',
    setPegFirst: 'Set a credit-to-currency ratio ($ / credit) above before creating token rate cards.',
    belowFloorWarning: 'Warning: one or more token rates fall below your minimum markup floor.',
    rateChangeNote: 'Rate change note',
    createDraft: 'Create draft',
    publish: 'Publish',
    retire: 'Retire',
    marginReadout: 'Margin readout',
    hideMargin: 'Hide margin',
    admissible: 'Admissible',
    belowFloor: 'Below floor',
    blendedMargin: 'Blended margin',
    revenue: 'Revenue',
    providerCost: 'Provider cost',
    realizedMargin: 'Realized margin',
    groupBy: 'Group by',
    llmSlug: 'Provider slug',
    modelSlug: 'Model slug',
    rateCardSlugLabel: 'Profile / rate card slug (rateCardSlug)',
    rateCardSlugHint: 'Create multiple live pricing profiles per model (e.g. ai-assistant-opus, doc-agent-opus) and pass rateCardSlug from your app.',
    version: 'Version',
    source: 'Source',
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
    wizard: 'Setup Wizard',
    organizations: 'Organizations',
    catalog: 'Catalog',
    meters: 'Meters',
    plans: 'Plans',
    creditPricing: 'Credit pricing',
    billingTargets: 'Billing targets',
    billingExports: 'Billing exports',
    billing: 'Billing',
    credits: 'Credits',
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
    priceIn: 'In ($ / 1M tokens)',
    priceOut: 'Out ($ / 1M tokens)',
    priceCacheWrite: 'Cache write ($ / 1M tokens)',
    priceCacheRead: 'Cache read ($ / 1M tokens)',
    priceAudioSecond: 'Audio ($ / sec)',
    priceChar: 'Characters ($ / 1M chars)',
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
    tooManyDecimalsN: (max: number) => `Use at most ${max} decimal places.`,
    notANumber: 'Enter a number.',
    nonNegative: 'Enter $0.00 or more.',
    minAmount: (min: string) => `Enter at least $${min}.`,
    required: 'Required.',
    wholeNumber: 'Enter a whole number.',
    exceedsPeg: 'Rate exceeds the current credit value. Raise the credit value or lower this rate.',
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
    dailyRollupsTitle: 'Daily rollups',
    breakdownTitle: 'Breakdown',
    byVendor: 'Vendor',
    byModel: 'Model',
    preset7d: '7d',
    preset30d: '30d',
    presetMonth: 'This month',
    presetCustom: 'Custom',
    eventCount: 'Events',
    creditsUsed: 'Credits',
    unknownEvents: 'Unpriced',
  },
  catalog: {
    llmsTitle: 'Providers',
    modelsTitle: 'Models',
    priceHistory: 'Price history',
    pickLlm: 'Pick provider…',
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
    crossOrgRatingTitle: 'Cross-org rating summary',
  },
  meters: {
    title: 'Billable meters',
    rateCardsTitle: 'Meter rate cards',
    simulatorTitle: 'Rate simulator',
    createMeter: 'Create meter',
    unit: 'Unit',
    aggregation: 'Aggregation',
    pricingModel: 'Pricing model',
    pricingModelPerUnit: 'Per unit',
    pricingModelPackage: 'Package',
    pricingModelGraduated: 'Tiered',
    pricingModelVolume: 'Volume',
    tieredFreeTierHint: 'For included free units, add a first tier priced at $0.00 (e.g. up to 1000 units at $0.00).',
    onlyLastTierBlank: 'Only the last tier can be blank (∞).',
    pricePerUnits: 'Price per',
    unitPriceMicroCents: 'Unit price ($)',
    packagePriceUsd: 'Package price ($)',
    packageSizeMicro: 'Package size (units)',
    packageRoundsUpHint: 'Rounds up to whole blocks',
    includedQuantity: 'Included free units',
    minChargeCents: 'Min charge ($)',
    maxChargeCents: 'Max charge ($)',
    breakdownTitle: 'Meter usage breakdown',
    tiersJson: 'Tiers JSON',
    simulate: 'Simulate',
    quantity: 'Quantity',
    submitUsageTitle: 'Submit meter usage',
    meterSlug: 'Meter slug',
    subjectId: 'Subject ID (seats/user)',
    description: 'Description',
    submitUsage: 'Submit usage',
    ratingSummaryTitle: 'Period rating summary',
    feeSchedulesTitle: 'Base & flat fee schedules',
    meterCapsTitle: 'Meter soft & hard caps',
    addFee: 'Add fee',
    addCap: 'Add cap',
    kind: 'Kind',
    cadence: 'Cadence',
    sku: 'SKU',
    amountCents: 'Amount ($)',
    window: 'Window',
    softCap: 'Soft cap',
    hardCap: 'Hard cap',
    dimensionKey: 'Dimension key',
    dimensionValue: 'Dimension value',
    thresholdPercents: 'Thresholds (%)',
    enforceHardCap: 'Enforce hard cap (429)',
    enforced: 'Enforced',
  },
  targets: {
    title: 'Billing submission targets',
    submissionsTitle: 'Submissions history',
    type: 'Type',
    cadence: 'Cadence',
    configJson: 'Config JSON',
    createTarget: 'Create target',
    editTarget: 'Edit',
    saveChanges: 'Save changes',
    cancelEdit: 'Cancel',
    secretConfiguredHint: 'Secret configured — leave blank to keep existing',
    activate: 'Activate',
    deactivate: 'Deactivate',
    preview: 'Preview',
    submit: 'Submit',
    replay: 'Replay',
    downloadCsv: 'Download CSV',
    inspect: 'Inspect',
    hideOutput: 'Hide',
    rawJson: 'Raw JSON',
    visualBuilder: 'Visual builder',
    addColumn: 'Add column',
    addMapping: 'Add mapping',
    addTier: 'Add tier',
    remove: 'Remove',
    voidEvent: 'Void',
    voided: 'Voided',
    submittedEventsTitle: 'Submitted meter events',
    softCapWarningsTitle: 'Soft cap warnings',
    orgId: 'Org ID',
    externalRef: 'External ref',
    lines: 'Lines',
  },
  webhooks: {
    eventFilterLabel: 'Alert event filter',
    eventFilterHint: 'Leave all unchecked to deliver every alert event type.',
    sendTest: 'Send test webhook',
    sendingTest: 'Sending…',
    deliveriesTitle: 'Recent webhook deliveries',
    eventType: 'Event type',
    httpStatus: 'HTTP',
    latency: 'Latency',
    payload: 'Payload',
    replay: 'Replay',
  },
  plans: {
    title: 'Plans & entitlement templates',
    createPlan: 'Create plan',
    editPlan: 'Edit plan',
    slug: 'Plan slug',
    name: 'Plan name',
    description: 'Description',
    creditDefaultsTitle: 'Credit policy defaults',
    feeDefaultsTitle: 'Fee defaults',
    capDefaultsTitle: 'Meter cap defaults',
    entitlementsTitle: 'Feature entitlements',
    addFeeDefault: 'Add fee default',
    addCapDefault: 'Add cap default',
    addEntitlement: 'Add entitlement',
    assignTitle: 'Plan & entitlements',
    assignedPlan: 'Assigned plan',
    noPlanAssigned: 'No plan assigned',
    assignPlan: 'Assign plan',
    unassignPlan: 'Unassign',
    applyDefaults: 'Apply plan defaults (credit policy, fees, meter caps)',
    overridesJson: 'Entitlement overrides (JSON)',
  },
  entitlements: {
    title: 'Plan & entitlements',
    featuresTitle: 'Features',
    meterCapsTitle: 'Meter caps',
    usageSummaryTitle: 'Period usage & charges',
    noFeatures: 'No feature entitlements configured.',
    noCaps: 'No meter caps configured.',
  },
  wizard: {
    title: 'Setup Wizard',
    subtitle: 'Configure your setup goal, credit-to-currency ratio, optional AI models, meters, plans, and caps in one guided flow.',
    stepsNavLabel: 'Setup wizard steps',
    stepSetupGoal: 'Setup & Goal',
    stepAi: 'AI',
    stepMeters: 'Meters',
    stepPlanFees: 'Plan & Fees',
    stepCaps: 'Caps',
    stepReviewAssign: 'Review & Apply',
    back: 'Back',
    next: 'Next',
    reset: 'Start over',
    apply: 'Apply setup',
    applying: 'Applying setup…',
    retryRemaining: 'Retry remaining',
    startAnother: 'Start another setup',
    badgeReusing: 'Reusing',
    badgeWillCreate: 'Will create',
    badgeWillPublish: 'Will create & publish',
    badgeWillReprice: 'Will reprice',
    badgeReady: 'Ready',
    badgeNeedsPricing: 'Needs client pricing',
    badgeNeedsCost: 'Needs provider cost',
    badgeSkipped: 'Skipped',
    planHeaderTitle: 'Setup goal & plan',
    modeCreatePlan: 'Create new plan',
    modeReusePlan: 'Reuse existing plan as-is',
    modeClonePlan: 'Clone & customize existing plan',
    modeSkipPlan: 'Catalog & pricing only (no plan)',
    skipPlanNotice: 'Only credit-to-currency ratio, AI models, rate cards, and meters will be applied. No plan will be created.',
    providersTitle: 'AI Providers',
    providersSubtitle: 'Select which hosting providers (e.g. Anthropic, AWS Bedrock, Google Vertex) you use, or add a new one. The same model can have different vendor costs and client rates per provider.',
    pricingModeFlat: 'Flat % markup',
    pricingModeCustom: 'Custom per-token rates (Advanced)',
    guardrailsNote: 'Guardrails check safety before publishing; they do not change the client rates above.',
    addPricingProfile: '+ Add pricing profile',
    pricingProfileHint: 'Your app passes rateCardSlug on usage requests to bill each feature/agent at its own rate while keeping other profiles live.',
    pegBlastRadiusWarning: 'Changing the credit-to-currency ratio shifts the effective $/1M rate and markup of existing published rate cards and the dollar value of existing plan and org credit balances.',
    saveAllowedModels: "Save selected models to this plan's allowedModels entitlement",
    allowedModelsReuseNotice: 'You selected "Reuse as-is" for this plan, so the shared plan will not be modified. Clone the plan to save allowedModels on it, or configure per-client overrides under Organizations.',
    cloneToCustomize: 'Clone & customize',
    applyAllowedModelsAsOverride: 'Apply allowedModels as per-client override in Step 5',
    noPegCreditBudgetPrompt: 'Set a credit-to-currency ratio ($ / credit) in Step 1 to configure a USD credit budget.',
    goToStep1: 'Go to Step 1',
    completeTitle: 'Setup complete',
    completeSubtitle: 'Your configuration is live. You can inspect or fine-tune everything in the Advanced Mode tabs.',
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
