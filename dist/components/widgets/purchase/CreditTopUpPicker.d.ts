import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface CreditPackOption {
    id?: string;
    credits: number;
    priceUsd: number;
    badge?: string;
    description?: string;
}
export interface CreditTopUpPickerProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    packs: CreditPackOption[];
    allowCustomAmount?: boolean;
    customRateUsdPerCredit?: number;
    currentBalanceCredits?: number;
    applyGrantDirectly?: boolean;
    actorUserId?: string;
    onCheckout?: (selection: {
        credits: number;
        priceUsd: number;
        packId?: string;
    }) => void;
}
export declare function CreditTopUpPicker(props: CreditTopUpPickerProps): import('react').JSX.Element;
//# sourceMappingURL=CreditTopUpPicker.d.ts.map