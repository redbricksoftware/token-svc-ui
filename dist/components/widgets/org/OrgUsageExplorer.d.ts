import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { UsageEventRowDTO } from '../../../types';
export interface OrgUsageExplorerProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    from?: string;
    to?: string;
    pageSize?: number;
    allowExport?: boolean;
    /** Controlled override — skips network fetch when provided. */
    rows?: UsageEventRowDTO[];
}
export declare function OrgUsageExplorer(props: OrgUsageExplorerProps): import('react').JSX.Element;
//# sourceMappingURL=OrgUsageExplorer.d.ts.map