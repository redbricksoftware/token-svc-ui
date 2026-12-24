import { describe, it, expect } from 'vitest';
import { formatCredits } from '../../src/money/formatCredits';

describe('formatCredits', () => {
  it('formats zero credits', () => {
    expect(formatCredits(0n)).toBe('0.00 credits');
    expect(formatCredits('0')).toBe('0.00 credits');
  });

  it('uses singular only for exactly 1.00 credit', () => {
    expect(formatCredits(1_000_000n)).toBe('1.00 credit');
    expect(formatCredits(1_010_000n)).toBe('1.01 credits');
    expect(formatCredits(990_000n)).toBe('0.99 credits');
  });

  it('formats negative amounts', () => {
    expect(formatCredits(-1_000_000n)).toBe('-1.00 credit');
    expect(formatCredits(-2_500_000n)).toBe('-2.50 credits');
  });

  it('rounds half-up matching server roundDiv', () => {
    // 0.005 credit = 5_000 micro-credits -> rounds up to 0.01
    expect(formatCredits(5_000n)).toBe('0.01 credits');
    // 0.004999 credit = 4_999 micro-credits -> rounds down to 0.00
    expect(formatCredits(4_999n)).toBe('0.00 credits');
  });

  it('handles BigInt values above Number.MAX_SAFE_INTEGER without drift', () => {
    const huge = 9_007_199_254_740_993_000_000n; // 9,007,199,254,740,993 credits
    expect(formatCredits(huge)).toBe('9,007,199,254,740,993.00 credits');
  });

  it('supports custom fractionDigits and locale', () => {
    expect(formatCredits({ microCredits: 1_234_567n, fractionDigits: 4 })).toBe('1.2346 credits');
    expect(formatCredits({ microCredits: 1_234_567n, fractionDigits: 0 })).toBe('1 credit');
    expect(formatCredits({ microCredits: 1_234_500_000n, locale: 'de-DE' })).toContain('1');
  });
});
