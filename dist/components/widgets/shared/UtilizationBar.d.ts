import { CapBehaviorMode, StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface UtilizationBarProps extends StylableWidgetProps<WidgetSlotName> {
    actualPercent: number;
    reservedPercent?: number;
    projectedPercent?: number | null;
    showProjection?: boolean;
    capMode?: CapBehaviorMode;
    unlimited?: boolean;
    unlimitedLabel?: string;
    insufficientProjectionData?: boolean;
    insufficientProjectionLabel?: string;
    softCapPercent?: number;
    size?: 'pill' | 'sm' | 'md' | 'lg';
    compact?: boolean;
    hideCaption?: boolean;
    limitLabel?: string;
    shortfallLabel?: string;
    overageLabel?: string;
    hitDateLabel?: string;
    ctaLabel?: string;
    onCtaClick?: () => void;
    label?: string;
}
/**
 * BYOS-native multi-slice progress bar supporting:
 * - Solid actual usage
 * - Optional pulsing reserved / in-flight hold slice
 * - Optional hatched projected usage (rescaled >100% overage vs 100% hard-stop clamp)
 * - Unlimited (`∞`) and insufficient Day-1 projection edge states
 * - Full `role="progressbar"` + descriptive `aria-valuetext`
 */
export declare function UtilizationBar(props: UtilizationBarProps): import('react').JSX.Element;
//# sourceMappingURL=UtilizationBar.d.ts.map