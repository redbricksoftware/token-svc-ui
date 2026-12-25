import { DisplayUnitMode } from '../../../styling/types';
export declare function parseNumeric(value: string | number | bigint | null | undefined, fallback?: number): number;
export declare function formatCompactNumber(value: number): string;
export declare function formatUsd(amount: number): string;
/**
 * Formats credit / USD amounts honoring `displayMode: 'credits' | 'usd' | 'both'`.
 * When `creditsPerUsd` is absent, falls back gracefully to credits only.
 */
export declare function formatDisplayValue(args: {
    credits: number;
    usd?: number | null;
    displayMode: DisplayUnitMode;
    unitSuffix?: string;
}): string;
export declare function formatRatioDisplayValue(args: {
    used: number;
    limit: number | null;
    usdUsed?: number | null;
    usdLimit?: number | null;
    displayMode: DisplayUnitMode;
    unitSuffix?: string;
}): string;
//# sourceMappingURL=formatDisplayValue.d.ts.map