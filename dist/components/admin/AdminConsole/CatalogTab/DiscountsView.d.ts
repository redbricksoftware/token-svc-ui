import { DiscountScopeTypeENUM, DiscountTypeENUM, DiscountScopeTargetsDTO } from '../../../../types';
export declare function discountValueSummary(d: {
    discountType: DiscountTypeENUM;
    percentBps: number | null;
    amountCents: string | null;
    bonusQuantityMicro: string | null;
    overrideUnitPriceMicroCents: string | null;
}): string;
export declare function discountScopeLabel(scopeType: DiscountScopeTypeENUM, targets?: DiscountScopeTargetsDTO): string;
export declare function DiscountsView(): import('react').JSX.Element;
//# sourceMappingURL=DiscountsView.d.ts.map