export type AiProviderENUM = 'anthropic' | 'openai' | 'google' | 'openai-compatible';
export interface AiStatusDTO {
    enabled: boolean;
    configured: boolean;
    provider: AiProviderENUM | null;
    model: string | null;
    mcpEnabled: boolean;
}
export interface AiSettingsDTO extends AiStatusDTO {
    source: 'db' | 'env' | 'none';
    hasApiKey: boolean;
    baseUrl: string | null;
    encryptionKeyConfigured: boolean;
    updatedAt: string | null;
}
export interface UpdateAiSettingsDTO {
    enabled?: boolean;
    provider?: AiProviderENUM | null;
    model?: string | null;
    apiKey?: string | null;
    baseUrl?: string | null;
}
export interface AiProposalDTO {
    id: string;
    action: string;
    status: 'pending_confirmation' | 'executed' | 'cancelled';
    targetOrgId: string | null;
    summary: string;
    dryRunDiff: Record<string, unknown>;
    createdAt: string;
    expiresAt: string;
    confirmEndpoint: string;
    cancelEndpoint: string;
}
export interface AiProposalConfirmResultDTO {
    proposalId: string;
    action: string;
    status: 'executed';
    result: unknown;
}
//# sourceMappingURL=ai.d.ts.map