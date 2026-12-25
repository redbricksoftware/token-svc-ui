import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface BillingHistoryRow {
    id: string;
    periodLabel: string;
    baseAndMetersUsd: string;
    overagesUsd: string;
    totalUsd: string;
    status: string;
    exportId?: string;
}
export interface BillingHistoryCardProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    periods?: number;
    allowCsvExport?: boolean;
    onOpenInvoice?: (periodId: string) => void;
    onDownloadCsv?: (periodId: string) => void;
    /** Controlled override — skips network fetch when provided. */
    items?: BillingHistoryRow[];
}
export declare function BillingHistoryCard(props: BillingHistoryCardProps): import('react').JSX.Element;
//# sourceMappingURL=BillingHistoryCard.d.ts.map