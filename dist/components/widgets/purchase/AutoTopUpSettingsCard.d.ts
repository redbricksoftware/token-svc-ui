import { CapBehaviorMode, StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface AutoTopUpRule {
    enabled: boolean;
    thresholdPercent: number;
    packCredits: number;
    monthlyCapUsd: number;
    overageMode: CapBehaviorMode;
}
export interface AutoTopUpSettingsCardProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    defaultEnabled?: boolean;
    defaultThresholdPercent?: number;
    defaultPackCredits?: number;
    defaultMonthlyCapUsd?: number;
    defaultOverageMode?: CapBehaviorMode;
    packOptions?: Array<{
        credits: number;
        priceUsd: number;
    }>;
    spentThisMonthUsd?: number;
    onSave?: (rule: AutoTopUpRule) => void;
}
export declare function AutoTopUpSettingsCard(props: AutoTopUpSettingsCardProps): import('react').JSX.Element;
//# sourceMappingURL=AutoTopUpSettingsCard.d.ts.map