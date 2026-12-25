import { DisplayUnitMode, StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { CreditVerdictDTO } from '../../../types';
export interface PreFlightCostEstimateProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    llm: string;
    model: string;
    estimate: {
        inputTokens: bigint;
        outputTokens: bigint;
        cacheWriteTokens?: bigint;
        cacheReadTokens?: bigint;
    };
    displayMode?: DisplayUnitMode;
    creditsPerUsd?: number;
    onVerdict?: (verdict: CreditVerdictDTO) => void;
    onTopUp?: () => void;
    /** Controlled overrides — skip network calls when both provided. */
    estimatedCreditsMicro?: string | bigint | null;
    balance?: CreditVerdictDTO;
}
export declare function PreFlightCostEstimate(props: PreFlightCostEstimateProps): import('react').JSX.Element;
//# sourceMappingURL=PreFlightCostEstimate.d.ts.map