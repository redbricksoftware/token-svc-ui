import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface UsageTrendPoint {
    label: string;
    credits: number;
    usd: number;
    events: number;
}
export interface OrgUsageTrendsChartProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    metric?: 'credits' | 'usd' | 'events';
    presets?: Array<'7d' | '30d' | 'month'>;
    /** Controlled override — skips network fetch when provided. */
    series?: UsageTrendPoint[];
}
export declare function OrgUsageTrendsChart(props: OrgUsageTrendsChartProps): import('react').JSX.Element;
//# sourceMappingURL=OrgUsageTrendsChart.d.ts.map