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

/** Resolve a currency's minor-unit digit count via Intl, defaulting to 2. */
function resolveMinorUnitDigits(locale: string, currency: string): number {
  try {
    const opts = new Intl.NumberFormat(locale, { style: 'currency', currency }).resolvedOptions();
    return opts.maximumFractionDigits ?? 2;
  } catch {
    return 2;
  }
}

/**
 * The locale/currency-derived pieces needed to reassemble the money string:
 * digit count, a grouping formatter for the (BigInt) whole part, the decimal
 * separator, and the literals that surround the numeric run — including, for a
 * negative amount, the minus sign glyph captured at its locale-correct position.
 */
interface CurrencyLayout {
  digits: number;
  wholeFormatter: Intl.NumberFormat;
  decimalSeparator: string;
  leading: string[];
  trailing: string[];
}

/**
 * Build the {@link CurrencyLayout} for a locale/currency. Constructing an
 * `Intl.NumberFormat` with a malformed currency (e.g. `'US'`) or invalid locale
 * throws `RangeError`; the caller guards this and falls back to a safe default.
 */
function buildCurrencyLayout(
  locale: string,
  currency: string,
  minorUnitDigits: number | undefined,
  negative: boolean,
): CurrencyLayout {
  const digits = minorUnitDigits ?? resolveMinorUnitDigits(locale, currency);
  const currencyFormatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  // `Intl.NumberFormat` accepts a BigInt and groups it EXACTLY + correctly for
  // every locale — including non-uniform systems like en-IN's 3-2-2 — with no
  // IEEE-754 risk. We format the whole part with this instead of hand-rolling
  // groups-of-three (which mis-grouped en-IN as 1,234,567 vs native 12,34,567).
  // maximumFractionDigits:0 is defensive; the whole part is always an integer.
  const wholeFormatter = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });

  // Lay out a SIGN-APPROPRIATE sample so the captured surrounding literals already
  // carry the minus sign at its locale-correct glyph and position (e.g. nl-NL
  // emits "€ -1.234,50" — minus AFTER the symbol, U+2212 in some locales). We
  // substitute our own exact numeric run for the sample's, keeping its symbol,
  // spacing, and (when negative) minus placement.
  const sampleParts = currencyFormatter.formatToParts(negative ? -1234.5 : 1234.5);

  let decimalSeparator = '.';
  const leading: string[] = [];
  const trailing: string[] = [];
  let seenNumber = false;

  for (const part of sampleParts) {
    switch (part.type) {
      case 'currency':
      case 'literal':
      case 'minusSign':
        // Symbol, spacing literals, and (for negatives) the minus glyph attach to
        // whichever side of the numeric run they appear on, preserving prefix vs
        // suffix placement and the exact sign glyph/position the locale uses.
        (seenNumber ? trailing : leading).push(part.value);
        break;
      case 'decimal':
        decimalSeparator = part.value;
        break;
      case 'integer':
      case 'fraction':
        seenNumber = true;
        break;
      case 'group':
      default:
        // Grouping is regenerated exactly by `wholeFormatter`; the sample's own
        // group separators (and any other structural parts) are noise here.
        break;
    }
  }

  return { digits, wholeFormatter, decimalSeparator, leading, trailing };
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
export function formatMoney({
  cents,
  currency: rawCurrency,
  locale = 'en-US',
  minorUnitDigits,
}: FormatMoneyArgs): string {
  const currency = rawCurrency || 'USD';
  const big = typeof cents === 'string' ? BigInt(cents) : cents;
  const negative = big < 0n;

  // The Intl formatters throw on a malformed currency (e.g. 'US') or invalid
  // locale. Guard construction and fall back to a safe default (en-US / USD /
  // 2 digits, honoring an explicit override) so the util is display-only-safe
  // and never throws — mirroring resolveMinorUnitDigits's soft fallback rather
  // than propagating a RangeError to the render path. (G-F3)
  let layout: CurrencyLayout;
  try {
    layout = buildCurrencyLayout(locale, currency, minorUnitDigits, negative);
  } catch {
    layout = buildCurrencyLayout('en-US', 'USD', minorUnitDigits ?? 2, negative);
  }

  const { digits, wholeFormatter, decimalSeparator, leading, trailing } = layout;
  const scale = 10n ** BigInt(digits);
  const abs = negative ? -big : big;
  const whole = abs / scale;
  const fractional = abs % scale;

  // Group the whole part via Intl (exact for a BigInt, correct for every locale);
  // append the exact fractional digits from the BigInt split with the harvested
  // decimal separator. The minus sign — when negative — already lives inside
  // `leading`/`trailing` at its locale-correct glyph and position.
  const groupedWhole = wholeFormatter.format(whole);
  const numberPart =
    digits > 0
      ? `${groupedWhole}${decimalSeparator}${fractional.toString().padStart(digits, '0')}`
      : groupedWhole;

  return `${leading.join('')}${numberPart}${trailing.join('')}`;
}
