import { WizardDraft } from './types';
export interface SavedWizardSetup {
    id: string;
    title: string;
    savedAt: string;
    status: 'applied' | 'draft';
    draft: WizardDraft;
    appliedLabels: string[];
}
export declare function savedSetupsStorageKey(baseUrl: string): string;
export declare function deriveSetupTitle(draft: WizardDraft): string;
export declare function loadSavedSetups(baseUrl: string): SavedWizardSetup[];
export declare function saveSetupSnapshot(baseUrl: string, entry: Omit<SavedWizardSetup, 'id' | 'savedAt'>): SavedWizardSetup[];
export declare function deleteSavedSetup(baseUrl: string, id: string): SavedWizardSetup[];
//# sourceMappingURL=savedSetups.d.ts.map