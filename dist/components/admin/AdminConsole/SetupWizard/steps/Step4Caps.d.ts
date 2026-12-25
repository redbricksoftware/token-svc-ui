import { WizardDraft } from '../types';
export interface Step4CapsProps {
    draft: WizardDraft;
    onChange: (patch: Partial<WizardDraft>) => void;
    onBack: () => void;
    onNext: () => void;
}
export declare function Step4Caps({ draft, onChange, onBack, onNext }: Step4CapsProps): import('react').JSX.Element;
//# sourceMappingURL=Step4Caps.d.ts.map