import { CapBehaviorMode, StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { CreditVerdictDTO } from '../../../types';
export interface QuotaStatusBannerProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    subjectId?: string;
    showProjection?: boolean;
    capMode?: CapBehaviorMode;
    projectedPercent?: number;
    shortfallLabel?: string;
    overageEstimateLabel?: string;
    hitDateLabel?: string;
    showWhenHealthy?: boolean;
    dismissible?: boolean;
    onDismiss?: () => void;
    onPurchase?: () => void;
    onRequestIncrease?: () => void;
    /** Controlled override — skips network fetch when provided. */
    balance?: CreditVerdictDTO;
}
export declare function QuotaStatusBanner(props: QuotaStatusBannerProps): import('react').JSX.Element;
//# sourceMappingURL=QuotaStatusBanner.d.ts.map