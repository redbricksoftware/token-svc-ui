import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface CapacityApprovalRequest {
    id: string;
    requesterName: string;
    subjectId?: string;
    meterSlug?: string;
    teamName?: string;
    currentPercent: number;
    projectedPercent?: number;
    requestedAmount: string;
    resourceLabel: string;
    justification: string;
}
export interface CapacityApprovalQueueProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    dimensionKey?: string;
    dimensionValue?: string;
    actorUserId?: string;
    applyOnApprove?: boolean;
    requests: CapacityApprovalRequest[];
    onApprove?: (req: CapacityApprovalRequest, approvedAmount: string) => void | Promise<void>;
    onDeny?: (req: CapacityApprovalRequest) => void | Promise<void>;
}
export declare function CapacityApprovalQueue(props: CapacityApprovalQueueProps): import('react').JSX.Element;
//# sourceMappingURL=CapacityApprovalQueue.d.ts.map