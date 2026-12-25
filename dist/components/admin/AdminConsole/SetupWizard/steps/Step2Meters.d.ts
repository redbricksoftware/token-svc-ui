import { WizardDraft } from '../types';
export interface Step2MetersProps {
    draft: WizardDraft;
    onChange: (patch: Partial<WizardDraft>) => void;
    onBack: () => void;
    onNext: () => void;
}
export declare function Step2Meters({ draft, onChange, onBack, onNext }: Step2MetersProps): import('react').JSX.Element;
//# sourceMappingURL=Step2Meters.d.ts.map