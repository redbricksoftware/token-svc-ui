import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface AlertActivityItem {
    id: string;
    eventType: string;
    message: string;
    timestampLabel: string;
    severity: 'info' | 'warning' | 'critical';
    deliveryId?: string;
}
export interface AlertActivityFeedProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    limit?: number;
    onAdjustCap?: (event: AlertActivityItem) => void;
    onReplayDelivery?: (deliveryId: string) => void;
    /** Controlled override — skips network fetch when provided. */
    items?: AlertActivityItem[];
}
export declare function AlertActivityFeed(props: AlertActivityFeedProps): import('react').JSX.Element;
//# sourceMappingURL=AlertActivityFeed.d.ts.map