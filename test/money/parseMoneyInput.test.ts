import { describe, it, expect } from 'vitest';
import { parseMoneyInput } from '../../src/money/parseMoneyInput';
import { formatMoney } from '../../src/money/formatMoney';

describe('parseMoneyInput', () => {
  it('parses a simple dollar amount', () => {
    expect(parseMoneyInput('123.45', 'USD')).toEqual({ cents: 12345n, currency: 'USD' });
  });

  it('parses with thousands separators', () => {
    expect(parseMoneyInput('1,234.50', 'USD')).toEqual({ cents: 123450n, currency: 'USD' });
  });

  it('parses without decimals', () => {
    expect(parseMoneyInput('100', 'USD')).toEqual({ cents: 10000n, currency: 'USD' });
  });

  it('parses with $ sign', () => {
    expect(parseMoneyInput('$100.00', 'USD')).toEqual({ cents: 10000n, currency: 'USD' });
  });

  it('rejects more than 2 decimals', () => {
    expect(parseMoneyInput('1.234', 'USD')).toEqual({ error: 'TOO_MANY_DECIMALS' });
  });

  it('rejects garbage', () => {
    expect(parseMoneyInput('abc', 'USD')).toEqual({ error: 'NOT_A_NUMBER' });
  });

  it('rejects negative amounts by default', () => {
    expect(parseMoneyInput('-5', 'USD')).toEqual({ error: 'NOT_A_NUMBER' });
    expect(parseMoneyInput('-1.00', 'USD')).toEqual({ error: 'NOT_A_NUMBER' });
  });

  it('parses negative amounts when allowNegative is set', () => {
    expect(parseMoneyInput('-5', 'USD', { allowNegative: true })).toEqual({ cents: -500n, currency: 'USD' });
    expect(parseMoneyInput('-1.00', 'USD', { allowNegative: true })).toEqual({ cents: -100n, currency: 'USD' });
  });

  it('supports zero-decimal currencies via minorUnitDigits', () => {
    // JPY has no minor unit: '500' -> 500, not 50000.
    expect(parseMoneyInput('500', 'JPY', { minorUnitDigits: 0 })).toEqual({ cents: 500n, currency: 'JPY' });
    // A fractional input is rejected for a zero-decimal currency.
    expect(parseMoneyInput('500.5', 'JPY', { minorUnitDigits: 0 })).toEqual({ error: 'TOO_MANY_DECIMALS' });
  });

  it('parses a non-en-US locale string using that locale\'s separators', () => {
    // de-DE renders "1.234,56" (group '.', decimal ','). Without locale awareness the
    // thousands '.' would be misread as a decimal point.
    expect(parseMoneyInput('1.234,56', 'EUR', { locale: 'de-DE' })).toEqual({ cents: 123456n, currency: 'EUR' });
  });

  it('is the exact inverse of formatMoney for a non-en-US locale (round-trip)', () => {
    const cents = 123456n;
    const rendered = formatMoney({ cents, currency: 'EUR', locale: 'de-DE' });
    expect(parseMoneyInput(rendered, 'EUR', { locale: 'de-DE' })).toEqual({ cents, currency: 'EUR' });
  });

  it('parses a value above the IEEE-754 safe-integer boundary without precision loss', () => {
    expect(parseMoneyInput('90071992547409.93', 'USD')).toEqual({
      cents: 9_007_199_254_740_993n,
      currency: 'USD',
    });
  });
});
