import { CapBehaviorMode, StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { OrgMeterCapEntitlementDTO } from '../../../types';
export interface ResourceQuotaBarProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    meterSlug: string;
    subjectId?: string;
    dimensionKey?: string;
    dimensionValue?: string;
    showProjection?: boolean;
    capMode?: CapBehaviorMode;
    showResetDate?: boolean;
    resetDateLabel?: string;
    reservedPercent?: number;
    projectedPercent?: number;
    softCapPercent?: number;
    shortfallLabel?: string;
    overageLabel?: string;
    hitDateLabel?: string;
    insufficientProjectionData?: boolean;
    onPurchase?: (meterSlug: string) => void;
    onRequestMore?: (meterSlug: string) => void;
    /** Controlled override — skips network fetch when provided. */
    cap?: OrgMeterCapEntitlementDTO;
}
export declare function ResourceQuotaBar(props: ResourceQuotaBarProps): import('react').JSX.Element;
//# sourceMappingURL=ResourceQuotaBar.d.ts.map