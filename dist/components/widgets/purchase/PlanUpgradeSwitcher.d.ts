import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface PlanSwitchOption {
    id?: string;
    slug: string;
    name: string;
    monthlyPriceUsd: number;
    annualDiscountPercent?: number;
    badge?: string;
    features: string[];
    ctaLabel?: string;
}
export interface PlanUpgradeSwitcherProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    currentPlanSlug?: string;
    plans?: PlanSwitchOption[];
    defaultBillingInterval?: 'monthly' | 'annual';
    applyPlanDirectly?: boolean;
    onSelectPlan?: (selection: {
        planSlug: string;
        billingInterval: 'monthly' | 'annual';
    }) => void;
}
export declare function PlanUpgradeSwitcher(props: PlanUpgradeSwitcherProps): import('react').JSX.Element;
//# sourceMappingURL=PlanUpgradeSwitcher.d.ts.map