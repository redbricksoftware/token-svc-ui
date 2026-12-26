export declare const cacheKeys: {
    readonly all: readonly ["tokenSvc"];
    readonly admin: {
        readonly all: readonly ["tokenSvc", "admin"];
        readonly orgs: readonly ["tokenSvc", "admin", "orgs"];
        readonly org: (id: string) => readonly ["tokenSvc", "admin", "orgs", string];
        readonly orgTree: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "tree"];
        readonly orgDescendants: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "descendants"];
        readonly orgEncryptionKey: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "encryption-key"];
        readonly apiKeys: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "api-keys"];
        readonly webhooks: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "webhooks"];
        readonly webhookDeliveries: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "webhook-deliveries"];
        readonly usage: (orgId: string, range: {
            from: string;
            to: string;
        }) => readonly ["tokenSvc", "admin", "orgs", string, "usage", string, string];
        readonly usageRollups: (orgId: string, range: {
            from: string;
            to: string;
        }) => readonly ["tokenSvc", "admin", "orgs", string, "usage-rollups", string, string];
        readonly usageBreakdown: (orgId: string, range: {
            from: string;
            to: string;
            by: "VENDOR" | "MODEL";
        }) => readonly ["tokenSvc", "admin", "orgs", string, "usage-breakdown", string, string, "VENDOR" | "MODEL"];
        readonly creditPolicy: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "credit-policy"];
        readonly creditGrants: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "credit-grants"];
        readonly creditPeg: readonly ["tokenSvc", "admin", "credit", "peg"];
        readonly creditRateCards: (status?: string) => readonly ["tokenSvc", "admin", "credit", "rate-cards", string];
        readonly creditRateCardsPrefix: readonly ["tokenSvc", "admin", "credit", "rate-cards"];
        readonly creditRateCardMargin: (id: string) => readonly ["tokenSvc", "admin", "credit", "rate-cards", string, "margin"];
        readonly creditRateCardMarginsPrefix: readonly ["tokenSvc", "admin", "credit", "rate-cards"];
        readonly creditReconciliation: (args: {
            orgId?: string;
            from: string;
            to: string;
            groupBy: string;
        }) => readonly ["tokenSvc", "admin", "credit", "reconciliation", string, string, string, string];
        readonly meters: readonly ["tokenSvc", "admin", "meters"];
        readonly meterRateCards: (meterId: string) => readonly ["tokenSvc", "admin", "meters", string, "rate-cards"];
        readonly orgMeterEvents: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "meter-events"];
        readonly orgRatingSummary: (orgId: string, range: {
            from: string;
            to: string;
        }) => readonly ["tokenSvc", "admin", "orgs", string, "rating-summary", string, string];
        readonly orgFeeSchedules: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "fee-schedules"];
        readonly orgMeterCaps: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "meter-caps"];
        readonly orgMeterBreakdown: (orgId: string, args: {
            meterSlug: string;
            from: string;
            to: string;
            granularity: string;
            groupBy?: string;
        }) => readonly ["tokenSvc", "admin", "orgs", string, "meter-breakdown", string, string, string, string, string];
        readonly crossOrgRatingSummary: (args: {
            from: string;
            to: string;
            onlyActive?: boolean;
        }) => readonly ["tokenSvc", "admin", "rating", "cross-org-summary", string, string, string];
        readonly crossOrgCostSummary: (args?: {
            asOf?: string;
        }) => readonly ["tokenSvc", "admin", "cost", "cross-org-summary", string];
        readonly plans: readonly ["tokenSvc", "admin", "plans"];
        readonly features: readonly ["tokenSvc", "admin", "features"];
        readonly discounts: readonly ["tokenSvc", "admin", "discounts"];
        readonly orgDiscounts: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "discounts"];
        readonly orgDiscountApplications: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "discount-applications"];
        readonly orgPlan: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "plan"];
        readonly orgEntitlements: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "entitlements"];
        readonly billingTargets: readonly ["tokenSvc", "admin", "billing-targets"];
        readonly billingSubmissions: readonly ["tokenSvc", "admin", "billing-submissions"];
        readonly catalog: {
            readonly llms: readonly ["tokenSvc", "admin", "catalog", "llms"];
            readonly models: (llm?: string) => readonly ["tokenSvc", "admin", "catalog", "models", string];
            readonly modelsPrefix: readonly ["tokenSvc", "admin", "catalog", "models"];
            readonly modelPrices: (modelId: string) => readonly ["tokenSvc", "admin", "catalog", "models", string, "prices"];
        };
        readonly system: {
            readonly adminKeys: readonly ["tokenSvc", "admin", "system", "admin-keys"];
            readonly env: readonly ["tokenSvc", "admin", "system", "env"];
        };
        readonly billingExports: readonly ["tokenSvc", "admin", "billing-exports"];
        readonly aiSettings: readonly ["tokenSvc", "admin", "ai", "settings"];
    };
    readonly ai: {
        readonly status: readonly ["tokenSvc", "ai", "status"];
    };
    readonly org: {
        readonly all: readonly ["tokenSvc", "org"];
        readonly creditBalance: (orgId: string) => readonly ["tokenSvc", "org", string, "credit-balance"];
        readonly creditEstimate: (orgId: string, args: {
            llm: string;
            model: string;
            estimateHash: string;
        }) => readonly ["tokenSvc", "org", string, "credit-estimate", string, string, string];
        readonly usage: (orgId: string, range: {
            from: string;
            to: string;
        }) => readonly ["tokenSvc", "org", string, "usage", string, string];
        readonly entitlements: (orgId: string) => readonly ["tokenSvc", "org", string, "entitlements"];
        readonly meterUsageSummary: (orgId: string, range: {
            from: string;
            to: string;
        }) => readonly ["tokenSvc", "org", string, "meter-usage-summary", string, string];
        readonly meterUsageBreakdown: (orgId: string, args: {
            meterSlug: string;
            from: string;
            to: string;
            granularity: string;
            groupBy?: string;
        }) => readonly ["tokenSvc", "org", string, "meter-usage-breakdown", string, string, string, string, string];
    };
    readonly catalog: {
        readonly publicLlms: readonly ["tokenSvc", "catalog", "llms"];
        readonly publicModels: (llm?: string) => readonly ["tokenSvc", "catalog", "models", string];
        readonly publicModelsPrefix: readonly ["tokenSvc", "catalog", "models"];
    };
};
//# sourceMappingURL=cacheKeys.d.ts.map