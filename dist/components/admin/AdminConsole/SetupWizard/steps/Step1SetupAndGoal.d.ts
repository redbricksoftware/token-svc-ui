import { WizardDraft } from '../types';
export interface Step1SetupAndGoalProps {
    draft: WizardDraft;
    onChange: (patch: Partial<WizardDraft>) => void;
    onNext: () => void;
}
export declare function Step1SetupAndGoal({ draft, onChange, onNext }: Step1SetupAndGoalProps): import('react').JSX.Element;
//# sourceMappingURL=Step1SetupAndGoal.d.ts.map