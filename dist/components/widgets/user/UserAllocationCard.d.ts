import { CapBehaviorMode, DisplayUnitMode, StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface UserAllocationItem {
    slug: string;
    label: string;
    used: number;
    limit: number | null;
    unit: string;
    usdUsed?: number | null;
    usdLimit?: number | null;
    reservedPercent?: number;
    projectedPercent?: number | null;
    capMode?: CapBehaviorMode;
    shortfallLabel?: string;
    overageLabel?: string;
    hitDateLabel?: string;
}
export interface UserAllocationCardProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    subjectId?: string;
    userName?: string;
    subtitle?: string;
    meters?: string[];
    showProjection?: boolean;
    capMode?: CapBehaviorMode;
    displayMode?: DisplayUnitMode;
    velocitySummary?: {
        today: string;
        avg7d: string;
    };
    onRequestMore?: (ctx: {
        orgId: string;
        subjectId?: string;
    }) => void;
    onPurchase?: (meterSlug: string) => void;
    /** Controlled override — skips network fetches when provided. */
    allocations?: UserAllocationItem[];
}
export declare function UserAllocationCard(props: UserAllocationCardProps): import('react').JSX.Element;
//# sourceMappingURL=UserAllocationCard.d.ts.map