import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { OrgWebhooksDTO, WebhookDeliveryRowDTO } from '../../../types';
export interface OrgWebhookAlertsCardProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    allowTestPing?: boolean;
    allowReplay?: boolean;
    webhooks?: OrgWebhooksDTO;
    deliveries?: WebhookDeliveryRowDTO[];
    onRotateSecret?: () => void;
    onSendTestPing?: () => void | Promise<void>;
    onReplayDelivery?: (deliveryId: string) => void;
}
export declare function OrgWebhookAlertsCard(props: OrgWebhookAlertsCardProps): import('react').JSX.Element;
//# sourceMappingURL=OrgWebhookAlertsCard.d.ts.map