import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface CapacityOrderItemConfig {
    meterSlug: string;
    label: string;
    unitPriceUsd: number;
    unitLabel: string;
    stepSize?: number;
    currentLabel?: string;
    initialQty?: number;
    existingCapId?: string;
    existingHardCap?: number;
}
export interface ResourceCapacityOrdererProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    items?: CapacityOrderItemConfig[];
    showPricingPreview?: boolean;
    applyCapsDirectly?: boolean;
    onOrder?: (order: {
        items: Array<{
            meterSlug: string;
            quantity: number;
            subtotalUsd: number;
        }>;
        totalUsd: number;
    }) => void;
}
export declare function ResourceCapacityOrderer(props: ResourceCapacityOrdererProps): import('react').JSX.Element;
//# sourceMappingURL=ResourceCapacityOrderer.d.ts.map