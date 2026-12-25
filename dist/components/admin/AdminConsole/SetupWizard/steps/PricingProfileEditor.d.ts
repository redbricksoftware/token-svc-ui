import { WizardProfileRateCardDraft, WizardProviderCostDraft } from '../types';
export interface PricingProfileEditorProps {
    modelDisplayName: string;
    cost: WizardProviderCostDraft | undefined;
    pegMicroCents: string | null;
    existingSlugs: string[];
    onAdd: (profile: WizardProfileRateCardDraft) => void;
    onCancel: () => void;
}
export declare function PricingProfileEditor({ modelDisplayName, cost, pegMicroCents, existingSlugs, onAdd, onCancel, }: PricingProfileEditorProps): import('react').JSX.Element;
//# sourceMappingURL=PricingProfileEditor.d.ts.map