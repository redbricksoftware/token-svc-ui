import { WizardDraft } from './types';
export interface AiModelSimInput {
    inputM: string;
    outputM: string;
}
export interface WizardPricingCalculatorProps {
    draft: WizardDraft;
    activePegMicroCents: string | null;
    simQuantities: Record<string, string>;
    onSimQtyChange: (key: string, qty: string) => void;
    overageUsd: string;
    onOverageUsdChange: (val: string) => void;
    aiTokenSims: Record<string, AiModelSimInput>;
    onAiTokenSimChange: (key: string, next: AiModelSimInput) => void;
    onResetSimulations: () => void;
    variant?: 'card' | 'drawer';
}
export declare function WizardPricingCalculator({ draft, activePegMicroCents, simQuantities, onSimQtyChange, overageUsd, onOverageUsdChange, aiTokenSims, onAiTokenSimChange, onResetSimulations, variant, }: WizardPricingCalculatorProps): import('react').JSX.Element;
export interface WizardPricingCalculatorDrawerProps extends Omit<WizardPricingCalculatorProps, 'variant'> {
    open: boolean;
    onClose: () => void;
}
export declare function WizardPricingCalculatorDrawer({ open, onClose, ...calcProps }: WizardPricingCalculatorDrawerProps): import('react').JSX.Element | null;
//# sourceMappingURL=WizardPricingCalculator.d.ts.map