import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { CreditPolicyDTO, UpdateCreditPolicyDTO } from '../../../types';
export interface OrgSpendControlsCardProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    allowVelocityCaps?: boolean;
    allowAlertThresholds?: boolean;
    policy?: CreditPolicyDTO;
    onSaved?: (updated: UpdateCreditPolicyDTO) => void;
}
export declare function OrgSpendControlsCard(props: OrgSpendControlsCardProps): import('react').JSX.Element;
//# sourceMappingURL=OrgSpendControlsCard.d.ts.map