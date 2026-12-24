export interface FormatCreditsArgs {
    microCredits: bigint | string;
    locale?: string;
    /**
     * Fractional credit digits to show. Two is enough to keep a small per-call
     * estimate from collapsing to "0 credits" without implying more precision
     * than the figure has.
     */
    fractionDigits?: number;
}
/**
 * Format micro-credits as a localized credit amount.
 *
 * BigInt end-to-end for the same reason {@link formatMoney} is: routing the
 * real value through a JS `Number` corrupts it past the IEEE-754 safe-integer
 * boundary. A credit is not a currency, so `Intl.NumberFormat` is asked only
 * for the locale's separators — never to lay out the amount itself.
 *
 * Rounds HALF-UP, matching token-svc's `roundDiv` (and svc's mirror of it), so
 * a displayed figure never disagrees with the charge in the last place.
 */
export declare function formatCredits(input: bigint | string | FormatCreditsArgs): string;
//# sourceMappingURL=formatCredits.d.ts.map