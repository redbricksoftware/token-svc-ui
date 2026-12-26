import { PricingModelENUM } from '../types';
export declare const MICROS_PER_CENT = 1000000n;
export declare const MICRO_CENTS_PER_DOLLAR = 100000000n;
export declare const METER_UNIT_PRICE_MAX_DECIMALS = 4;
export declare const MICROS_PER_UNIT = 1000000n;
export declare const UNBILLED_TOKENS_PER_CREDIT = 2000000000;
export declare const METER_PRICE_PER_UNITS_OPTIONS: readonly [1, 100, 1000, 10000, 1000000];
export type MeterPricePerUnits = (typeof METER_PRICE_PER_UNITS_OPTIONS)[number];
export declare function pricingModelLabel(model: PricingModelENUM): string;
export declare function isZeroUsd(raw: string | undefined | null): boolean;
export declare function isZeroMicroCents(raw: string | undefined | null): boolean;
export type ParseUsdError = 'NOT_A_NUMBER' | 'TOO_MANY_DECIMALS' | 'NEGATIVE';
export type ParseUsdResult = {
    cents: bigint;
} | {
    error: ParseUsdError;
};
export type ParseUsdMicroCentsResult = {
    microCents: bigint;
} | {
    error: ParseUsdError;
};
export declare function usdParseErrorMessage(error: ParseUsdError, maxDecimals?: number): string;
export declare function roundDivBigInt(numer: bigint, denom: bigint): bigint;
export declare function parseUsdToCents(raw: string, opts?: {
    allowNegative?: boolean;
}): ParseUsdResult;
export declare function parseUsdToMicroCents(raw: string, opts?: {
    allowNegative?: boolean;
    maxDecimals?: number;
}): ParseUsdMicroCentsResult;
export declare function microCentsToUsdInputExact(microCents: string | bigint, minDecimals?: number): string;
export declare function usdToCentsString(raw: string, opts?: {
    allowNegative?: boolean;
}): string | null;
export declare function centsToUsdInput(cents: string | bigint): string;
export declare function centsToUsdDisplay(cents: string | bigint): string;
export declare function usdToMicroCentsString(raw: string): string | null;
export declare function usdPerUnitsToMicroCentsString(raw: string, pricePerUnits?: number, maxDecimals?: number): string | null;
export declare function formatExactMicroCentsPerUnit(microCents: string | bigint): string;
export declare function formatMeterUnitRate(microCents: string | bigint): string;
export declare function microCentsToCentsRounded(microCents: string | bigint): bigint;
export declare function hasSubCentMicroRemainder(microCents: string | bigint): boolean;
export declare function microCentsToUsdDisplay(microCents: string | bigint): string;
export declare function microCentsToUsdInput(microCents: string | bigint): string;
export declare function usdPer1MToMicroCentsPerToken(raw: string): string | null;
export declare function microCentsPerTokenToUsdPer1MDisplay(raw: string | bigint): string;
export declare function usdPer1MToTokensPerCredit(clientUsdPer1M: string, pegMicroCents: string | bigint, opts?: {
    allowZero?: boolean;
}): {
    tokensPerCredit: number;
    effectiveCentsPer1M: bigint;
} | {
    error: 'INVALID_USD' | 'ZERO_RATE' | 'EXCEEDS_PEG';
};
export declare function tokensPerCreditToUsdPer1M(tokensPerCredit: number, pegMicroCents: string | bigint): bigint;
export declare function markupPctToBps(markupPct: number): number;
export declare function bpsToMarkupPct(bps: number): number;
export declare function formatMarginReadout(bps: number | null): string;
export declare function usdToCreditsString(rawUsd: string, pegMicroCents: string | bigint, opts?: {
    allowNegative?: boolean;
}): string | null;
export declare function creditsToUsdCents(credits: string | bigint, pegMicroCents: string | bigint): bigint;
export declare function decimalToMicroString(raw: string): string | null;
export declare function microToDecimalString(micro: string | bigint): string;
export declare function formatMicroUnitsDisplay(micro: string | bigint): string;
export interface MeterEstimateTierInput {
    upToUnits: string;
    unitPriceUsd: string;
    flatFeeUsd?: string;
}
export interface MeterEstimateInput {
    pricingModel: PricingModelENUM;
    quantity: string;
    unitPriceUsd: string;
    pricePerUnits?: number;
    packageSize?: string;
    includedQuantity?: string;
    minChargeUsd?: string;
    maxChargeUsd?: string;
    tiers?: MeterEstimateTierInput[];
}
export declare function estimateMeterUsdCents(input: MeterEstimateInput): bigint | null;
export declare function bumpVersionString(version: string): string;
export declare function slugify(input: string): string;
//# sourceMappingURL=usdConfig.d.ts.map