import { WizardDraft, WizardStep } from '../types';
export interface Step3PlanAndFeesProps {
    draft: WizardDraft;
    activePegMicroCents: string | null;
    onChange: (patch: Partial<WizardDraft>) => void;
    onBack: () => void;
    onJumpToStep: (step: WizardStep) => void;
    onNext: () => void;
}
export declare function Step3PlanAndFees({ draft, activePegMicroCents, onChange, onBack, onJumpToStep, onNext, }: Step3PlanAndFeesProps): import('react').JSX.Element;
//# sourceMappingURL=Step3PlanAndFees.d.ts.map