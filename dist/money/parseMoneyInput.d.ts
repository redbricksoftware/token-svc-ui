export type ParsedMoney = {
    cents: bigint;
    currency: string;
} | {
    error: 'NOT_A_NUMBER' | 'TOO_MANY_DECIMALS';
};
export interface ParseMoneyOptions {
    /** Permit a leading minus sign. Defaults to false (budgets/caps are non-negative). */
    allowNegative?: boolean;
    /** Minor-unit digits for the currency. Defaults to 2; pass 0 for zero-decimal (e.g. JPY). */
    minorUnitDigits?: number;
    /**
     * Locale whose group/decimal separators the input was rendered with. When set,
     * the locale's separators are derived from Intl so the parse is the exact inverse
     * of {@link formatMoney} (e.g. de-DE `1.234,56` parses as 1234.56, not 1.23456).
     * When omitted, en-US conventions apply (`,` group, `.` decimal).
     */
    locale?: string;
}
export declare function parseMoneyInput(input: string, currency: string, options?: ParseMoneyOptions): ParsedMoney;
//# sourceMappingURL=parseMoneyInput.d.ts.map