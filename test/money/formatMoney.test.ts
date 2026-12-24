import { describe, it, expect } from 'vitest';
import { formatMoney } from '../../src/money/formatMoney';

describe('formatMoney', () => {
  it('formats USD cents as $X.XX', () => {
    expect(formatMoney({ cents: 12345n, currency: 'USD' })).toBe('$123.45');
  });

  it('accepts string cents', () => {
    expect(formatMoney({ cents: '12345', currency: 'USD' })).toBe('$123.45');
  });

  it('formats EUR with euro sign in en-US locale', () => {
    expect(formatMoney({ cents: 100n, currency: 'EUR' })).toBe('€1.00');
  });

  it('respects an explicit locale', () => {
    expect(formatMoney({ cents: 100000n, currency: 'EUR', locale: 'de-DE' }))
      .toMatch(/1\.000,00/);
  });

  it('handles negative cents', () => {
    expect(formatMoney({ cents: -50n, currency: 'USD' })).toBe('-$0.50');
  });

  it('handles huge bigint values without precision loss', () => {
    const cents = 12_345_678_901_234n;
    expect(formatMoney({ cents, currency: 'USD' })).toBe('$123,456,789,012.34');
  });

  it('formats values above the IEEE-754 safe-integer boundary exactly (no Number() coercion)', () => {
    // 9_007_199_254_740_993 cents = $90,071,992,547,409.93.
    // Number('90071992547409.93') rounds to ...409.94 — this asserts the BigInt path stays exact.
    const cents = 9_007_199_254_740_993n;
    expect(formatMoney({ cents, currency: 'USD' })).toBe('$90,071,992,547,409.93');
  });

  it('formats a negative value above the safe-integer boundary exactly', () => {
    const cents = -9_007_199_254_740_993n;
    expect(formatMoney({ cents, currency: 'USD' })).toBe('-$90,071,992,547,409.93');
  });

  it('formats a zero-decimal currency (JPY) with no fractional part', () => {
    // 1500 minor units of JPY are whole yen — must not render a spurious .00 nor divide by 100.
    expect(formatMoney({ cents: 1500n, currency: 'JPY' })).toBe('¥1,500');
  });

  it('honors an explicit minorUnitDigits override', () => {
    // Force 0-decimal rendering even though the default would infer 2 for USD.
    expect(formatMoney({ cents: 1500n, currency: 'USD', minorUnitDigits: 0 })).toBe('$1,500');
  });

  // Each locale case below pins formatMoney to ICU truth: we assert EQUALITY with
  // native Intl.NumberFormat(...).format(exactMajorUnit), where the sample is
  // small enough to be Number-exact, rather than a hand-typed string. This makes
  // the assertion environment-agnostic (symbol/glyph differences track ICU) while
  // still catching the hand-rolled-reassembly divergences F1–F3.
  const nativeCurrency = (locale: string, currency: string, cents: bigint, digits: number): string => {
    const major = Number(cents) / 10 ** digits; // Number-exact for these small samples.
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(major);
  };

  it('matches native Intl for en-IN/INR 3-2-2 grouping (F1)', () => {
    // Hand-rolled groups-of-three yields ₹1,234,567.50; native yields ₹12,34,567.50.
    const cents = 123456750n; // ₹12,34,567.50
    const native = nativeCurrency('en-IN', 'INR', cents, 2);
    expect(formatMoney({ cents, currency: 'INR', locale: 'en-IN' })).toBe(native);
    // Guard the specific 3-2-2 shape so a regression to groups-of-three fails loudly.
    expect(native).toMatch(/12,34,567/);
  });

  it('matches native Intl for nl-NL negative — interior minus after a suffix-adjacent symbol (F2)', () => {
    // nl-NL emits "€ -1.234,50": minus AFTER the symbol+space, not a leading ASCII '-'.
    const cents = -123450n;
    const native = nativeCurrency('nl-NL', 'EUR', cents, 2);
    expect(formatMoney({ cents, currency: 'EUR', locale: 'nl-NL' })).toBe(native);
    // The minus must sit inside the string (after the symbol), not at position 0.
    expect(native.indexOf('−') > 0 || native.indexOf('-') > 0).toBe(true);
  });

  it('matches native Intl for nl-NL positive symbol/spacing', () => {
    const cents = 123450n;
    expect(formatMoney({ cents, currency: 'EUR', locale: 'nl-NL' })).toBe(
      nativeCurrency('nl-NL', 'EUR', cents, 2),
    );
  });

  it('matches native Intl for a 3-decimal currency (BHD)', () => {
    // BHD has 3 minor-unit digits; 1234.125 is Number-exact (.125 = 1/8).
    const cents = 1234125n;
    expect(formatMoney({ cents, currency: 'BHD', locale: 'en-US' })).toBe(
      nativeCurrency('en-US', 'BHD', cents, 3),
    );
  });

  it('falls back to USD when currency is empty (|| USD)', () => {
    expect(formatMoney({ cents: 12345n, currency: '' })).toBe('$123.45');
  });

  it('fails soft (no throw) on a malformed currency, falling back to USD (F3)', () => {
    // 'US' is not a valid ISO-4217 code — the primary formatter throws RangeError;
    // formatMoney must catch and render a safe default instead of propagating it.
    expect(() => formatMoney({ cents: 12345n, currency: 'US' })).not.toThrow();
    expect(formatMoney({ cents: 12345n, currency: 'US' })).toBe('$123.45');
  });

  it('fails soft (no throw) on an invalid locale', () => {
    expect(() => formatMoney({ cents: 12345n, currency: 'USD', locale: '!!' })).not.toThrow();
    expect(formatMoney({ cents: 12345n, currency: 'USD', locale: '!!' })).toBe('$123.45');
  });
});
