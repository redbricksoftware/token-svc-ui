export const cacheKeys = {
  all: ['tokenSvc'] as const,
  admin: {
    all: ['tokenSvc', 'admin'] as const,
    orgs: ['tokenSvc', 'admin', 'orgs'] as const,
    org: (id: string) => ['tokenSvc', 'admin', 'orgs', id] as const,
    apiKeys: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'api-keys'] as const,
    webhooks: (orgId: string) => ['tokenSvc', 'admin', 'orgs', orgId, 'webhooks'] as const,
    usage: (orgId: string, range: { from: string; to: string }) =>
      ['tokenSvc', 'admin', 'orgs', orgId, 'usage', range.from, range.to] as const,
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
  },
  org: {
    all: ['tokenSvc', 'org'] as const,
    creditBalance: (orgId: string) => ['tokenSvc', 'org', orgId, 'credit-balance'] as const,
    creditEstimate: (orgId: string, args: { llm: string; model: string; estimateHash: string }) =>
      ['tokenSvc', 'org', orgId, 'credit-estimate', args.llm, args.model, args.estimateHash] as const,
    usage: (orgId: string, range: { from: string; to: string }) =>
      ['tokenSvc', 'org', orgId, 'usage', range.from, range.to] as const,
  },
  catalog: {
    publicLlms: ['tokenSvc', 'catalog', 'llms'] as const,
    publicModels: (llm?: string) => ['tokenSvc', 'catalog', 'models', llm ?? 'all'] as const,
    // Broadcast prefix for invalidation — matches every publicModels(llm) variant.
    publicModelsPrefix: ['tokenSvc', 'catalog', 'models'] as const,
  },
} as const;
