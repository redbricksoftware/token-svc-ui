export const cacheKeys = {
  all: ['tokenSvc'] as const,
  admin: {
    all: ['tokenSvc', 'admin'] as const,
    orgs: ['tokenSvc', 'admin', 'orgs'] as const,
    org: (id: string) => ['tokenSvc', 'admin', 'orgs', id] as const,
    orgTree: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'tree'] as const,
    orgDescendants: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'descendants'] as const,
    orgEncryptionKey: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'encryption-key'] as const,
    apiKeys: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'api-keys'] as const,
    webhooks: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'webhooks'] as const,
    webhookDeliveries: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'webhook-deliveries'] as const,
    usage: (orgId: string, range: { from: string; to: string }) =>
      ['tokenSvc', 'admin', 'orgs', orgId, 'usage', range.from, range.to] as const,
    usageRollups: (orgId: string, range: { from: string; to: string }) =>
      ['tokenSvc', 'admin', 'orgs', orgId, 'usage-rollups', range.from, range.to] as const,
    usageBreakdown: (orgId: string, range: { from: string; to: string; by: 'VENDOR' | 'MODEL' }) =>
      ['tokenSvc', 'admin', 'orgs', orgId, 'usage-breakdown', range.from, range.to, range.by] as const,
    creditPolicy: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'credit-policy'] as const,
    creditGrants: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'credit-grants'] as const,
    creditPeg: ['tokenSvc', 'admin', 'credit', 'peg'] as const,
    creditRateCards: (status?: string) => ['tokenSvc', 'admin', 'credit', 'rate-cards', status ?? 'all'] as const,
    creditRateCardsPrefix: ['tokenSvc', 'admin', 'credit', 'rate-cards'] as const,
    creditRateCardMargin: (id: string) => ['tokenSvc', 'admin', 'credit', 'rate-cards', id, 'margin'] as const,
    creditRateCardMarginsPrefix: ['tokenSvc', 'admin', 'credit', 'rate-cards'] as const,
    creditReconciliation: (args: { orgId?: string; from: string; to: string; groupBy: string }) =>
      ['tokenSvc', 'admin', 'credit', 'reconciliation', args.orgId ?? 'all', args.from, args.to, args.groupBy] as const,
    meters: ['tokenSvc', 'admin', 'meters'] as const,
    meterRateCards: (meterId: string) => ['tokenSvc', 'admin', 'meters', meterId, 'rate-cards'] as const,
    orgMeterEvents: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'meter-events'] as const,
    orgRatingSummary: (orgId: string, range: { from: string; to: string }) =>
      ['tokenSvc', 'admin', 'orgs', orgId, 'rating-summary', range.from, range.to] as const,
    orgFeeSchedules: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'fee-schedules'] as const,
    orgMeterCaps: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'meter-caps'] as const,
    orgMeterBreakdown: (orgId: string, args: { meterSlug: string; from: string; to: string; granularity: string; groupBy?: string }) =>
      ['tokenSvc', 'admin', 'orgs', orgId, 'meter-breakdown', args.meterSlug, args.from, args.to, args.granularity, args.groupBy ?? ''] as const,
    crossOrgRatingSummary: (args: { from: string; to: string; onlyActive?: boolean }) =>
      ['tokenSvc', 'admin', 'rating', 'cross-org-summary', args.from, args.to, String(args.onlyActive ?? true)] as const,
    crossOrgCostSummary: (args?: { asOf?: string }) =>
      ['tokenSvc', 'admin', 'cost', 'cross-org-summary', args?.asOf ?? 'now'] as const,
    plans: ['tokenSvc', 'admin', 'plans'] as const,
    features: ['tokenSvc', 'admin', 'features'] as const,
    discounts: ['tokenSvc', 'admin', 'discounts'] as const,
    orgDiscounts: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'discounts'] as const,
    orgDiscountApplications: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'discount-applications'] as const,
    orgPlan: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'plan'] as const,
    orgEntitlements: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'entitlements'] as const,
    billingTargets: ['tokenSvc', 'admin', 'billing-targets'] as const,
    billingSubmissions: ['tokenSvc', 'admin', 'billing-submissions'] as const,
    catalog: {
      llms: ['tokenSvc', 'admin', 'catalog', 'llms'] as const,
      models: (llm?: string) => ['tokenSvc', 'admin', 'catalog', 'models', llm ?? 'all'] as const,
      // Broadcast prefix for invalidation — matches every models(llm) variant (and the modelPrices subtree).
      modelsPrefix: ['tokenSvc', 'admin', 'catalog', 'models'] as const,
      modelPrices: (modelId: string) => ['tokenSvc', 'admin', 'catalog', 'models', modelId, 'prices'] as const,
    },
    system: {
      adminKeys: ['tokenSvc', 'admin', 'system', 'admin-keys'] as const,
      env: ['tokenSvc', 'admin', 'system', 'env'] as const,
    },
    billingExports: ['tokenSvc', 'admin', 'billing-exports'] as const,
    aiSettings: ['tokenSvc', 'admin', 'ai', 'settings'] as const,
  },
  ai: {
    status: ['tokenSvc', 'ai', 'status'] as const,
  },
  org: {
    all: ['tokenSvc', 'org'] as const,
    creditBalance: (orgId: string) => ['tokenSvc', 'org', orgId, 'credit-balance'] as const,
    creditEstimate: (orgId: string, args: { llm: string; model: string; estimateHash: string }) =>
      ['tokenSvc', 'org', orgId, 'credit-estimate', args.llm, args.model, args.estimateHash] as const,
    usage: (orgId: string, range: { from: string; to: string }) =>
      ['tokenSvc', 'org', orgId, 'usage', range.from, range.to] as const,
    entitlements: (orgId: string) => ['tokenSvc', 'org', orgId, 'entitlements'] as const,
    meterUsageSummary: (orgId: string, range: { from: string; to: string }) =>
      ['tokenSvc', 'org', orgId, 'meter-usage-summary', range.from, range.to] as const,
    meterUsageBreakdown: (orgId: string, args: { meterSlug: string; from: string; to: string; granularity: string; groupBy?: string }) =>
      ['tokenSvc', 'org', orgId, 'meter-usage-breakdown', args.meterSlug, args.from, args.to, args.granularity, args.groupBy ?? ''] as const,
  },
  catalog: {
    publicLlms: ['tokenSvc', 'catalog', 'llms'] as const,
    publicModels: (llm?: string) => ['tokenSvc', 'catalog', 'models', llm ?? 'all'] as const,
    // Broadcast prefix for invalidation — matches every publicModels(llm) variant.
    publicModelsPrefix: ['tokenSvc', 'catalog', 'models'] as const,
  },
} as const;
