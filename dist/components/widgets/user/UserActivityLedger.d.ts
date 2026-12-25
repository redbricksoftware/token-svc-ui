import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface UserActivityItem {
    id: string;
    occurredAt: string;
    resourceKind: string;
    label: string;
    quantityLabel: string;
    consumedLabel: string;
}
export interface UserActivityLedgerProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    subjectId?: string;
    period?: 'month' | 'week' | 'day';
    from?: string;
    to?: string;
    pageSize?: number;
    resourceFilters?: string[];
    /** Controlled override — skips network fetch when provided. */
    items?: UserActivityItem[];
}
export declare function UserActivityLedger(props: UserActivityLedgerProps): import('react').JSX.Element;
//# sourceMappingURL=UserActivityLedger.d.ts.map