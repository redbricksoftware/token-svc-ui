import { CapBehaviorMode, DisplayUnitMode, StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface TeamRollupMeterItem {
    slug: string;
    label: string;
    used: number;
    limit: number | null;
    unit: string;
    usdUsed?: number | null;
    usdLimit?: number | null;
    reservedPercent?: number;
    projectedPercent?: number | null;
    insufficientProjectionData?: boolean;
    shortfallLabel?: string;
    overageLabel?: string;
    hitDateLabel?: string;
}
export interface TeamRollupSummary {
    activeUsers: number;
    allocatedCredits: number;
    consumedCredits: number;
    runOutEstimate?: string;
    meters: TeamRollupMeterItem[];
    dailyBurn?: number[];
}
export interface TeamUsageRollupCardProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    teamName?: string;
    dimensionKey?: string;
    dimensionValue?: string;
    meterSlug?: string;
    period?: 'month' | 'week' | 'day';
    showProjection?: boolean;
    capMode?: CapBehaviorMode;
    displayMode?: DisplayUnitMode;
    showBurnRate?: boolean;
    creditsPerUsd?: number;
    summary?: TeamRollupSummary;
}
export declare function TeamUsageRollupCard(props: TeamUsageRollupCardProps): import('react').JSX.Element;
//# sourceMappingURL=TeamUsageRollupCard.d.ts.map