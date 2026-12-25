import { DisplayUnitMode, StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface ModelMixRow {
    model: string;
    calls: number;
    credits: number;
    usd: number;
    color?: string;
}
export interface ModelMixBreakdownCardProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    from?: string;
    to?: string;
    displayMode?: DisplayUnitMode;
    showOptimizationHint?: boolean;
    optimizationHintText?: string;
    /** Controlled override — skips network fetch when provided. */
    items?: ModelMixRow[];
}
export declare function ModelMixBreakdownCard(props: ModelMixBreakdownCardProps): import('react').JSX.Element;
//# sourceMappingURL=ModelMixBreakdownCard.d.ts.map