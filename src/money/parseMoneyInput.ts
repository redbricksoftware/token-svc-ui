export type ParsedMoney =
  | { cents: bigint; currency: string }
  | { error: 'NOT_A_NUMBER' | 'TOO_MANY_DECIMALS' };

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

/** Read a locale's group + decimal separators from Intl (en-US fallback on failure). */
function localeSeparators(locale: string, currency: string): { group: string; decimal: string } {
  try {
    const parts = new Intl.NumberFormat(locale, { style: 'currency', currency }).formatToParts(1234.5);
    const group = parts.find((p) => p.type === 'group')?.value ?? ',';
    const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';
    return { group, decimal };
  } catch {
    return { group: ',', decimal: '.' };
  }
}

export function parseMoneyInput(input: string, currency: string, options: ParseMoneyOptions = {}): ParsedMoney {
  const { allowNegative = false, minorUnitDigits = 2, locale } = options;
  // Currency symbols + whitespace are always noise. Group/decimal separators are
  // locale-specific: in a non-en-US locale, strip the group separator and normalize
  // the decimal separator to '.' so the numeric pattern below is locale-agnostic.
  let cleaned = input.trim().replace(/[$€£¥\s]/g, '');
  if (locale) {
    const { group, decimal } = localeSeparators(locale, currency);
    if (group) cleaned = cleaned.split(group).join('');
    if (decimal && decimal !== '.') cleaned = cleaned.split(decimal).join('.');
    // Any stray '.' that was actually a group separator in this locale is removed above;
    // the remaining '.' (if any) is the normalized decimal point.
  } else {
    cleaned = cleaned.replace(/,/g, '');
  }
  const trimmed = cleaned;
  const pattern = allowNegative ? /^-?\d+(\.\d+)?$/ : /^\d+(\.\d+)?$/;
  if (trimmed === '' || !pattern.test(trimmed)) {
    return { error: 'NOT_A_NUMBER' };
  }
  const negative = trimmed.startsWith('-');
  const unsigned = negative ? trimmed.slice(1) : trimmed;
  // The regex above guarantees a leading \d+, so `whole` is always present;
  // the '0' default only satisfies noUncheckedIndexedAccess and never triggers.
  const [whole = '0', frac = ''] = unsigned.split('.');
  if (frac.length > minorUnitDigits) return { error: 'TOO_MANY_DECIMALS' };
  const scale = 10n ** BigInt(minorUnitDigits);
  const padded = frac.padEnd(minorUnitDigits, '0');
  const cents = BigInt(whole) * scale + (padded === '' ? 0n : BigInt(padded));
  return { cents: negative ? -cents : cents, currency };
}
