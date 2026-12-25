import { CapBehaviorMode, StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface CrossOrgMatrixRow {
    orgId: string;
    orgName: string;
    planName?: string;
    utilizationPercent?: number;
    projectedPercent?: number | null;
    totalUsd: number;
    marginPercent?: number;
    status?: 'healthy' | 'warning' | 'blocked';
}
export interface CrossOrgConsumptionMatrixProps extends StylableWidgetProps<WidgetSlotName> {
    from?: string;
    to?: string;
    onlyActive?: boolean;
    sortBy?: 'totalUsd' | 'orgName' | 'utilization';
    showProjection?: boolean;
    capMode?: CapBehaviorMode;
    showMargin?: boolean;
    showCapAlerts?: boolean;
    onSelectOrg?: (orgId: string) => void;
    /** Controlled override — skips network fetch when provided. */
    rows?: CrossOrgMatrixRow[];
}
export declare function CrossOrgConsumptionMatrix(props: CrossOrgConsumptionMatrixProps): import('react').JSX.Element;
//# sourceMappingURL=CrossOrgConsumptionMatrix.d.ts.map