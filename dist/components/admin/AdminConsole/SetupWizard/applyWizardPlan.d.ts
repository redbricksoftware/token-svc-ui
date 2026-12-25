import { AssignOrgPlanDTO, CreateCreditGrantDTO, CreateCreditRateCardDTO, CreateLlmDTO, CreateMeterDTO, CreateMeterRateCardDTO, CreateModelDTO, CreateOrgApiKeyDTO, CreateOrgDTO, CreatePlanDTO, CreditRateCardDTO, LlmRowDTO, MeterDTO, MeterRateCardDTO, ModelPriceRowDTO, ModelRowDTO, OrgApiKeyIssuedDTO, OrgRowDTO, PlanDTO, PublishCreditRateCardDTO, SetCreditPegDTO, SetModelPriceDTO, UpdateOrgDTO } from '../../../../types';
import { WizardDraft, WizardExecItemRecord, WizardExecutionState } from './types';
export interface WizardApiClients {
    setPeg: (body: SetCreditPegDTO) => Promise<{
        creditValueMicroCents: string;
    }>;
    createLlm: (body: CreateLlmDTO) => Promise<LlmRowDTO>;
    createModel: (body: CreateModelDTO) => Promise<ModelRowDTO>;
    setModelPrice: (modelId: string, body: SetModelPriceDTO) => Promise<ModelPriceRowDTO>;
    createCreditRateCard: (body: CreateCreditRateCardDTO) => Promise<CreditRateCardDTO>;
    publishCreditRateCard: (id: string, body: PublishCreditRateCardDTO) => Promise<unknown>;
    createMeter: (body: CreateMeterDTO) => Promise<MeterDTO>;
    createMeterRateCard: (meterId: string, body: CreateMeterRateCardDTO) => Promise<MeterRateCardDTO>;
    publishMeterRateCard: (id: string) => Promise<unknown>;
    createPlan: (body: CreatePlanDTO) => Promise<PlanDTO>;
    createOrg: (body: CreateOrgDTO) => Promise<OrgRowDTO>;
    updateOrg?: (orgId: string, body: UpdateOrgDTO) => Promise<OrgRowDTO>;
    assignOrgPlan: (orgId: string, body: AssignOrgPlanDTO) => Promise<unknown>;
    createCreditGrant: (orgId: string, body: CreateCreditGrantDTO) => Promise<unknown>;
    createOrgApiKey: (orgId: string, body: CreateOrgApiKeyDTO) => Promise<OrgApiKeyIssuedDTO>;
}
export declare function buildAllowedModelsValue(draft: WizardDraft): string;
export declare function effectivePlanAllowedModelsMode(draft: WizardDraft): 'none' | 'plan_entitlement' | 'client_override' | 'needs_choice';
export declare function applyWizardPlan(args: {
    draft: WizardDraft;
    execution: WizardExecutionState;
    activePegMicroCents: string | null;
    actorUserId: string;
    api: WizardApiClients;
    onProgress: (nextExec: WizardExecutionState) => void;
}): Promise<{
    execution: WizardExecutionState;
    issuedApiKeyPlaintext?: string;
    failedItem?: WizardExecItemRecord;
}>;
//# sourceMappingURL=applyWizardPlan.d.ts.map