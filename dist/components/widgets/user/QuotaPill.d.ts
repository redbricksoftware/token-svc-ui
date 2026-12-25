import { CapBehaviorMode, DisplayUnitMode, StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { CreditVerdictDTO } from '../../../types';
export interface QuotaPillProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    subjectId?: string;
    metric?: 'credits' | string;
    showProjection?: boolean;
    capMode?: CapBehaviorMode;
    displayMode?: DisplayUnitMode;
    reservedPercent?: number;
    projectedPercent?: number;
    variant?: 'light' | 'dark';
    creditsPerUsd?: number;
    onTopUp?: (ctx: {
        orgId: string;
        subjectId?: string;
        metric: string;
    }) => void;
    /** Controlled override — skips network fetch when provided. */
    balance?: CreditVerdictDTO;
}
export declare function QuotaPill(props: QuotaPillProps): import('react').JSX.Element;
//# sourceMappingURL=QuotaPill.d.ts.map