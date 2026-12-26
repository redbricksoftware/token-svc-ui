import { WizardDraft } from '../types';
export interface Step2MetersProps {
    draft: WizardDraft;
    onChange: (patch: Partial<WizardDraft>) => void;
    onBack: () => void;
    onNext: () => void;
    simQuantities?: Record<string, string>;
    onSimQtyChange?: (key: string, qty: string) => void;
}
export declare function Step2Meters({ draft, onChange, onBack, onNext, simQuantities: controlledSimQuantities, onSimQtyChange: controlledOnSimQtyChange, }: Step2MetersProps): import('react').JSX.Element;
//# sourceMappingURL=Step2Meters.d.ts.map