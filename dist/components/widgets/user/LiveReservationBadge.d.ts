import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface LiveReservationBadgeProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    reservationId: string;
    heldCredits: number | bigint | string;
    settledCredits: number | bigint | string;
    ttlSeconds?: number;
    extendTtlMs?: number;
    showBar?: boolean;
    showTtl?: boolean;
    actualPercent?: number;
    projectedPercent?: number;
    onExtendTtl?: (reservationId: string) => void;
    onSettle?: (reservationId: string) => void;
}
export declare function LiveReservationBadge(props: LiveReservationBadgeProps): import('react').JSX.Element;
//# sourceMappingURL=LiveReservationBadge.d.ts.map