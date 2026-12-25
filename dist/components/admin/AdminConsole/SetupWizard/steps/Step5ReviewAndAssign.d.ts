import { WizardDraft, WizardExecutionState, WizardStep } from '../types';
export interface Step5ReviewAndAssignProps {
    draft: WizardDraft;
    execution: WizardExecutionState;
    activePegMicroCents: string | null;
    actorUserId: string;
    onActorUserIdChange?: (value: string) => void;
    isApplying: boolean;
    noOpCompleted?: boolean;
    issuedApiKeyPlaintext?: string;
    onChange: (patch: Partial<WizardDraft>) => void;
    onBack: () => void;
    onJumpToStep: (step: WizardStep) => void;
    onApply: () => void;
    onReset: () => void;
    basePath?: string;
}
export declare function Step5ReviewAndAssign({ draft, execution, activePegMicroCents, actorUserId, onActorUserIdChange, isApplying, noOpCompleted, issuedApiKeyPlaintext, onChange, onBack, onJumpToStep, onApply, onReset, basePath, }: Step5ReviewAndAssignProps): import('react').JSX.Element;
//# sourceMappingURL=Step5ReviewAndAssign.d.ts.map