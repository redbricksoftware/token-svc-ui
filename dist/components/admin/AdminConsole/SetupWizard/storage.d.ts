import { WizardDraft, WizardExecutionState, WizardStep } from './types';
export interface PersistedWizardState {
    draft: WizardDraft;
    execution: WizardExecutionState;
    step: WizardStep;
}
export declare function wizardStorageKey(baseUrl: string): string;
export declare function loadWizardState(baseUrl: string): PersistedWizardState | null;
export declare function saveWizardState(baseUrl: string, state: PersistedWizardState): void;
export declare function clearWizardState(baseUrl: string): void;
//# sourceMappingURL=storage.d.ts.map