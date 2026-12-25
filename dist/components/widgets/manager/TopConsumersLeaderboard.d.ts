import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface LeaderboardItem {
    label: string;
    valueLabel: string;
    percent: number;
    tone?: 'healthy' | 'warning' | 'blocked';
}
export interface TopConsumersLeaderboardProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    meterSlug?: string;
    from?: string;
    to?: string;
    groupBy?: string;
    switchableDimensions?: Array<{
        key: string;
        label: string;
    }>;
    limit?: number;
    dataByDimension?: Record<string, LeaderboardItem[]>;
}
export declare function TopConsumersLeaderboard(props: TopConsumersLeaderboardProps): import('react').JSX.Element;
//# sourceMappingURL=TopConsumersLeaderboard.d.ts.map