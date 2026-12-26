import { AiModelSimInput } from '../WizardPricingCalculator';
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
    activePegMicroCents?: string | null;
    simQuantities?: Record<string, string>;
    onSimQtyChange?: (key: string, qty: string) => void;
    overageUsd?: string;
    onOverageUsdChange?: (val: string) => void;
    aiTokenSims?: Record<string, AiModelSimInput>;
    onAiTokenSimChange?: (key: string, next: AiModelSimInput) => void;
    onResetSimulations?: () => void;
}
export declare function Step5ReviewAndAssign({ draft, execution, isApplying, noOpCompleted, onBack, onJumpToStep, onApply, onReset, basePath, activePegMicroCents, simQuantities: controlledSimQuantities, onSimQtyChange: controlledOnSimQtyChange, overageUsd: controlledOverageUsd, onOverageUsdChange: controlledOnOverageUsdChange, aiTokenSims: controlledAiTokenSims, onAiTokenSimChange: controlledOnAiTokenSimChange, onResetSimulations: controlledOnResetSimulations, }: Step5ReviewAndAssignProps): import('react').JSX.Element;
//# sourceMappingURL=Step5ReviewAndAssign.d.ts.map