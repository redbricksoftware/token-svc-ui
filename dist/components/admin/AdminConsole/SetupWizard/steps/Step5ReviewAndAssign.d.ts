import { WizardDraft, WizardExecutionState, WizardStep } from '../types';
export interface Step5ReviewAndAssignProps {
    draft: WizardDraft;
    execution: WizardExecutionState;
    isApplying: boolean;
    noOpCompleted?: boolean;
    onBack: () => void;
    onJumpToStep: (step: WizardStep) => void;
    onApply: () => void;
    onReset: () => void;
    basePath?: string;
}
export declare function Step5ReviewAndAssign({ draft, execution, isApplying, noOpCompleted, onBack, onJumpToStep, onApply, onReset, basePath, }: Step5ReviewAndAssignProps): import('react').JSX.Element;
//# sourceMappingURL=Step5ReviewAndAssign.d.ts.map