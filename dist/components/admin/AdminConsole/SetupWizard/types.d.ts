import { BillingModeENUM, CreditBillingPeriodENUM, MeterAggregationENUM, MeterCapWindowENUM, PricingModelENUM, ChargeCadenceENUM, ChargeKindENUM } from '../../../../types';
import { TierDraftRow } from '../MetersTab/TierBracketsEditor';
export type WizardStep = 1 | 2 | 3 | 4 | 5 | 6;
export interface WizardProviderCostDraft {
    inUsd: string;
    outUsd: string;
    cacheReadUsd: string;
    cacheWriteUsd: string;
}
export interface WizardNewProviderDraft {
    slug: string;
    displayName: string;
}
export interface WizardClientRateDraft {
    inUsd: string;
    outUsd: string;
    cacheReadUsd: string;
    cacheWriteUsd: string;
    targetMarkupPct: string;
    floorMarkupPct: string;
    pricingMode?: 'flat_markup' | 'custom';
    flatMarkupPct?: string;
    rateCardSlug?: string;
}
export interface WizardProfileRateCardDraft {
    tempId: string;
    slug: string;
    label?: string;
    existingVersion?: string;
    rate: WizardClientRateDraft;
}
export interface WizardModelSelection {
    modelId: string;
    llmSlug: string;
    modelSlug: string;
    displayName: string;
    mode: 'reuse' | 'configure' | 'reprice';
    existingRateCardVersion?: string;
    existingRateCardSlug?: string;
    providerCostDraft?: WizardProviderCostDraft;
    clientRateDraft?: WizardClientRateDraft;
    extraRateCards?: WizardProfileRateCardDraft[];
}
export interface WizardNewModelDraft {
    tempId: string;
    llmMode: 'existing' | 'new';
    llmSlug: string;
    llmDisplayName: string;
    modelSlug: string;
    modelDisplayName: string;
    providerCost: WizardProviderCostDraft;
    clientRate: WizardClientRateDraft;
}
export interface WizardNewMeterDraft {
    tempId: string;
    slug: string;
    displayName: string;
    unit: string;
    aggregation: MeterAggregationENUM;
    pricingModel: PricingModelENUM;
    pricePerUnits?: number;
    unitPriceUsd: string;
    packageSize: string;
    includedQuantity: string;
    minChargeUsd: string;
    maxChargeUsd: string;
    tiers: TierDraftRow[];
}
export interface WizardFeeDraft {
    kind: ChargeKindENUM;
    cadence: ChargeCadenceENUM;
    sku: string;
    name: string;
    amountUsd: string;
}
export interface WizardEntitlementDraft {
    key: string;
    kind: 'boolean' | 'number' | 'string' | 'single_select' | 'multi_select';
    value: string;
    selectedValues?: string[];
}
export interface WizardCapDraft {
    meterSlug: string;
    window: MeterCapWindowENUM;
    softCap: string;
    hardCap: string;
    dimensionKey: string;
    dimensionValue: string;
    thresholdPercentsRaw: string;
    enforceHardCap: boolean;
}
export interface WizardPlanDraft {
    mode: 'create' | 'reuse' | 'clone' | 'skip';
    sourcePlanId?: string;
    slug: string;
    name: string;
    description: string;
    includeCreditDefaults: boolean;
    billingMode: BillingModeENUM;
    billingPeriod: CreditBillingPeriodENUM;
    allotmentUsd: string;
    overageCapUsd: string;
    rolloverPercent: string;
    thresholdPercentsRaw: string;
    dailyWarningUsd: string;
    dailyCutoffUsd: string;
    weeklyWarningUsd: string;
    weeklyCutoffUsd: string;
    fees: WizardFeeDraft[];
    entitlements: WizardEntitlementDraft[];
}
export interface WizardClientAssignmentDraft {
    enabled: boolean;
    mode: 'existing' | 'new';
    existingOrgId: string;
    newOrgName: string;
    billingExportDayOfMonth: string;
    applyDefaults: boolean;
    applyAllowedModelsAsClientOverride: boolean;
    entitlementOverrides: WizardEntitlementDraft[];
    grantAmountUsd: string;
    grantReason: string;
    issueApiKey: boolean;
    apiKeyLabel: string;
}
export interface WizardDraft {
    pegMode: 'keep' | 'set';
    pendingPegUsd: string;
    aiEnabled?: boolean;
    selectedProviderSlugs?: string[];
    newProviders?: WizardNewProviderDraft[];
    selectedModels: WizardModelSelection[];
    newModels: WizardNewModelDraft[];
    saveAllowedModels: boolean;
    selectedMeterSlugs: string[];
    newMeters: WizardNewMeterDraft[];
    plan: WizardPlanDraft;
    caps: WizardCapDraft[];
    capsInitialized?: boolean;
    clientAssignment: WizardClientAssignmentDraft;
}
export interface WizardExecItemRecord {
    key: string;
    label: string;
    status: 'pending' | 'running' | 'done' | 'failed';
    createdId?: string;
    error?: string;
}
export interface WizardCreatedIds {
    pegSet?: boolean;
    llmIdsBySlug: Record<string, string>;
    modelIdsByKey: Record<string, string>;
    rateCardIdsByKey: Record<string, string>;
    rateCardRevisionsByKey: Record<string, number>;
    meterIdsBySlug: Record<string, string>;
    meterRateCardIdsBySlug: Record<string, string>;
    planId?: string;
    orgId?: string;
    planAssigned?: boolean;
    grantIssued?: boolean;
    apiKeyIssued?: boolean;
}
export interface WizardExecutionState {
    items: Record<string, WizardExecItemRecord>;
    grantIdempotencyKey?: string;
    createdIds: WizardCreatedIds;
}
export declare function isAiEnabled(draft: WizardDraft): boolean;
export declare function createEmptyDraft(): WizardDraft;
export declare function createEmptyExecutionState(): WizardExecutionState;
export declare function makeDefaultNewMeter(tempId: string): WizardNewMeterDraft;
export declare function makeDefaultCap(meterSlug: string): WizardCapDraft;
//# sourceMappingURL=types.d.ts.map