import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface CapacityRequestPayload {
    orgId: string;
    subjectId?: string;
    meterSlug: string;
    amount: string;
    justification: string;
}
export interface CapacityRequestFormProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    subjectId?: string;
    defaultMeter?: string;
    meterOptions?: Array<{
        slug: string;
        label: string;
    }>;
    approverName?: string;
    onSubmitRequest: (req: CapacityRequestPayload) => void | Promise<void>;
}
export declare function CapacityRequestForm(props: CapacityRequestFormProps): import('react').JSX.Element;
//# sourceMappingURL=CapacityRequestForm.d.ts.map