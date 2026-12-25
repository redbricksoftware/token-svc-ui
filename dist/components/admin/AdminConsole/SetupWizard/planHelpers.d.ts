import { EntitlementValue, PlanDTO } from '../../../../types';
import { WizardEntitlementDraft, WizardPlanDraft } from './types';
export declare function makeUniquePlanSlug(base: string, existingSlugs: Iterable<string>): string;
export declare function entitlementsToDrafts(map: Record<string, EntitlementValue>): WizardEntitlementDraft[];
export declare function planToCloneDraft(plan: PlanDTO, activePegMicroCents: string | null, existingSlugs?: Iterable<string>): WizardPlanDraft;
//# sourceMappingURL=planHelpers.d.ts.map