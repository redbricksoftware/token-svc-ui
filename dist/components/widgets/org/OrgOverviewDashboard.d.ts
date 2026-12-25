import { CapBehaviorMode, DisplayUnitMode, StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { CreditVerdictDTO, OrgEntitlementsSnapshotDTO } from '../../../types';
export interface OrgOverviewDashboardProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    orgName?: string;
    showProjection?: boolean;
    capMode?: CapBehaviorMode;
    displayMode?: DisplayUnitMode;
    reservedPercent?: number;
    projectedPercent?: number;
    runOutEstimate?: string;
    creditsPerUsd?: number;
    onTopUp?: () => void;
    onManagePlan?: () => void;
    balance?: CreditVerdictDTO;
    entitlements?: OrgEntitlementsSnapshotDTO;
}
export declare function OrgOverviewDashboard(props: OrgOverviewDashboardProps): import('react').JSX.Element;
//# sourceMappingURL=OrgOverviewDashboard.d.ts.map