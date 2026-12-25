import { CapBehaviorMode, StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface DimensionHierarchyChild {
    id: string;
    label: string;
    utilizationPercent: number;
    projectedPercent?: number | null;
    creditsUsed: number;
    outcomesUsed?: number;
    usd: number;
    status: 'healthy' | 'warning' | 'blocked';
}
export interface DimensionHierarchyGroup {
    id: string;
    label: string;
    memberCount?: number;
    utilizationPercent: number;
    projectedPercent?: number | null;
    creditsUsed: number;
    outcomesUsed?: number;
    usd: number;
    status: 'healthy' | 'warning' | 'blocked';
    children: DimensionHierarchyChild[];
}
export interface OrgDimensionBreakdownProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    meterSlug?: string;
    from?: string;
    to?: string;
    groupBy?: string;
    drilldownBy?: string;
    period?: 'month' | 'week';
    showProjection?: boolean;
    capMode?: CapBehaviorMode;
    defaultExpandedIds?: string[];
    groups?: DimensionHierarchyGroup[];
}
export declare function OrgDimensionBreakdown(props: OrgDimensionBreakdownProps): import('react').JSX.Element;
//# sourceMappingURL=OrgDimensionBreakdown.d.ts.map