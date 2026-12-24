/** Micro-credits per whole credit. token-svc: `credit.helpers.MICRO_CREDITS_PER_CREDIT`. */
const MICRO_CREDITS_PER_CREDIT = 1_000_000n;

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
export function formatCredits(input: bigint | string | FormatCreditsArgs): string {
  const args: FormatCreditsArgs = typeof input === 'bigint' || typeof input === 'string' ? { microCredits: input } : input;
  const { locale = 'en-US', fractionDigits = 2 } = args;

  const micro = typeof args.microCredits === 'string' ? BigInt(args.microCredits) : args.microCredits;
  const negative = micro < 0n;
  const abs = negative ? -micro : micro;

  // Scale micro-credits down to `fractionDigits` places, rounding half-up.
  const divisor = MICRO_CREDITS_PER_CREDIT / 10n ** BigInt(fractionDigits);
  const scaled = divisor > 0n ? (abs + divisor / 2n) / divisor : abs * (10n ** BigInt(fractionDigits) / MICRO_CREDITS_PER_CREDIT);
  const scale = 10n ** BigInt(fractionDigits);
  const whole = scaled / scale;
  const fractional = scaled % scale;

  const { groupSeparator, decimalSeparator } = separatorsFor(locale);
  const groupedWhole = groupDigits(whole.toString(), groupSeparator);
  const numberPart = fractionDigits > 0 ? `${groupedWhole}${decimalSeparator}${fractional.toString().padStart(fractionDigits, '0')}` : groupedWhole;

  // Singular only for exactly one whole credit and no remainder.
  const unit = whole === 1n && fractional === 0n ? 'credit' : 'credits';
  return `${negative ? '-' : ''}${numberPart} ${unit}`;
}

function separatorsFor(locale: string): { groupSeparator: string; decimalSeparator: string } {
  let groupSeparator = '';
  let decimalSeparator = '.';
  try {
    for (const part of new Intl.NumberFormat(locale, { minimumFractionDigits: 2 }).formatToParts(1234.5)) {
      if (part.type === 'group') groupSeparator = part.value;
      if (part.type === 'decimal') decimalSeparator = part.value;
    }
  } catch {
    /* keep the ASCII defaults */
  }
  return { groupSeparator, decimalSeparator };
}

/** Insert `separator` every three digits from the right of a non-negative integer string. */
function groupDigits(digits: string, separator: string): string {
  if (!separator || digits.length <= 3) return digits;
  let out = '';
  for (let i = 0; i < digits.length; i += 1) {
    if (i > 0 && (digits.length - i) % 3 === 0) out += separator;
    out += digits[i];
  }
  return out;
}
