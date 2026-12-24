export declare const cacheKeys: {
    readonly all: readonly ["tokenSvc"];
    readonly admin: {
        readonly all: readonly ["tokenSvc", "admin"];
        readonly orgs: readonly ["tokenSvc", "admin", "orgs"];
        readonly org: (id: string) => readonly ["tokenSvc", "admin", "orgs", string];
        readonly apiKeys: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "api-keys"];
        readonly webhooks: (orgId: string) => readonly ["tokenSvc", "admin", "orgs", string, "webhooks"];
        readonly usage: (orgId: string, range: {
            from: string;
            to: string;
        }) => readonly ["tokenSvc", "admin", "orgs", string, "usage", string, string];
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
    };
    readonly catalog: {
        readonly publicLlms: readonly ["tokenSvc", "catalog", "llms"];
        readonly publicModels: (llm?: string) => readonly ["tokenSvc", "catalog", "models", string];
        readonly publicModelsPrefix: readonly ["tokenSvc", "catalog", "models"];
    };
};
//# sourceMappingURL=cacheKeys.d.ts.map