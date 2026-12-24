export interface FormatMoneyArgs {
    cents: bigint | string;
    currency: string;
    locale?: string;
    /**
     * Minor-unit digits for the currency (0 for JPY, 3 for BHD, etc.). When
     * omitted, derived from the currency itself via Intl so the divisor and
     * fractional padding match the currency's real precision. Pass an explicit
     * value to override (e.g. to mirror a parseMoneyInput call that fixed it).
     */
    minorUnitDigits?: number;
}
/**
 * Format an integer cent amount as a localized currency string.
 *
 * The value is held as a {@link bigint} end-to-end. We never call
 * `Intl.NumberFormat.prototype.format(Number(...))` on the real amount, because
 * coercing a large cent value through a JS `Number` corrupts it above the
 * IEEE-754 safe-integer boundary (e.g. `Number('90071992547409.93')` rounds to
 * `...409.94`). Instead we ask the formatter to lay out a *sample* value, read
 * the locale's currency symbol / decimal separator / minus placement and the
 * symbol's placement from the resulting parts, group the exact BigInt whole part
 * via `Intl.NumberFormat` (BigInt-safe), and append the exact fractional digits.
 *
 * The output matches native `Intl.NumberFormat(locale, { style: 'currency',
 * currency }).format(amount)` for the exact amount, for every locale, without
 * ever Number-coercing the bigint.
 */
export declare function formatMoney({ cents, currency: rawCurrency, locale, minorUnitDigits, }: FormatMoneyArgs): string;
//# sourceMappingURL=formatMoney.d.ts.map