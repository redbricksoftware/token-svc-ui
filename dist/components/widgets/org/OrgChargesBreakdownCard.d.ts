import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { OrgPeriodRatingSummaryDTO } from '../../../types';
export interface OrgChargesBreakdownCardProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    from?: string;
    to?: string;
    allowExport?: boolean;
    onExportCsv?: () => void;
    /** Controlled override — skips network fetch when provided. */
    summary?: OrgPeriodRatingSummaryDTO;
}
export declare function OrgChargesBreakdownCard(props: OrgChargesBreakdownCardProps): import('react').JSX.Element;
//# sourceMappingURL=OrgChargesBreakdownCard.d.ts.map