import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { CreditGrantRowDTO } from '../../../types';
export interface CreditBucketItem {
    id: string;
    label: string;
    remainingCredits: number;
    totalCredits: number;
    expiresLabel?: string;
    expiringSoon?: boolean;
}
export interface CreditGrantLedgerProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    showBurnOrder?: boolean;
    burnOrderLabel?: string;
    showExpiringSoon?: boolean;
    buckets?: CreditBucketItem[];
    /** Controlled override — skips network fetch when provided. */
    grants?: CreditGrantRowDTO[];
}
export declare function CreditGrantLedger(props: CreditGrantLedgerProps): import('react').JSX.Element;
//# sourceMappingURL=CreditGrantLedger.d.ts.map