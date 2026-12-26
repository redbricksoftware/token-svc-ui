import { WizardDraft, WizardStep } from '../types';
export interface Step2AiModelsProps {
    draft: WizardDraft;
    onChange: (patch: Partial<WizardDraft>) => void;
    onBack: () => void;
    onJumpToStep: (step: WizardStep) => void;
    onNext: () => void;
}
export declare function Step2AiModels({ draft, onChange, onBack, onJumpToStep, onNext }: Step2AiModelsProps): import('react').JSX.Element;
//# sourceMappingURL=Step2AiModels.d.ts.map