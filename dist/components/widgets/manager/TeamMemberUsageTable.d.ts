import { CapBehaviorMode, StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface TeamMemberUsageRow {
    subjectId: string;
    name: string;
    utilizationPercent: number;
    projectedPercent?: number | null;
    creditsUsed?: number;
    meterUsed?: string;
    sharePercent?: number;
    status: 'healthy' | 'warning' | 'blocked';
    hitDateLabel?: string;
    shortfallLabel?: string;
}
export interface TeamMemberUsageTableProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    dimensionKey?: string;
    dimensionValue?: string;
    meterSlug?: string;
    groupBy?: string;
    showProjection?: boolean;
    capMode?: CapBehaviorMode;
    members?: TeamMemberUsageRow[];
    onEditUserCap?: (subjectId: string) => void;
    onClickUser?: (subjectId: string) => void;
}
export declare function TeamMemberUsageTable(props: TeamMemberUsageTableProps): import('react').JSX.Element;
//# sourceMappingURL=TeamMemberUsageTable.d.ts.map