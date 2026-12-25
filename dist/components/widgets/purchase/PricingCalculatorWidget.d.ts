import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface CalculatorSliderConfig {
    key: string;
    label: string;
    min: number;
    max: number;
    step: number;
    defaultValue: number;
    unitLabel: string;
    overagePricePerUnitUsd: number;
}
export interface CalculatorPlanTier {
    slug: string;
    name: string;
    basePriceUsd: number;
    included: Record<string, number>;
    savingsNote?: string;
}
export interface PricingCalculatorWidgetProps extends StylableWidgetProps<WidgetSlotName> {
    sliders?: CalculatorSliderConfig[];
    plans?: CalculatorPlanTier[];
    onSelectPlan?: (selection: {
        planSlug: string;
        estimatedMonthlyUsd: number;
        inputs: Record<string, number>;
    }) => void;
}
export declare function PricingCalculatorWidget(props: PricingCalculatorWidgetProps): import('react').JSX.Element;
//# sourceMappingURL=PricingCalculatorWidget.d.ts.map