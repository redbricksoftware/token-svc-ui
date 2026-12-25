import { EntitlementValue, PlanDTO } from '../../../../types';
import { WizardEntitlementDraft, WizardPlanDraft } from './types';
export declare function entitlementsToDrafts(map: Record<string, EntitlementValue>): WizardEntitlementDraft[];
export declare function planToCloneDraft(plan: PlanDTO, activePegMicroCents: string | null): WizardPlanDraft;
//# sourceMappingURL=planHelpers.d.ts.map