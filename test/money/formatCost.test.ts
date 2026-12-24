import { describe, it, expect } from 'vitest';
import { formatCost } from '../../src/money/formatCost';

describe('formatCost', () => {
  it('returns "Cost unknown" for null cents', () => {
    expect(formatCost({ cents: null, currency: 'USD' })).toBe('Cost unknown');
  });

  it('formats zero cents', () => {
    expect(formatCost({ cents: 0n, currency: 'USD' })).toBe('$0.00');
  });

  it('formats positive amounts', () => {
    expect(formatCost({ cents: 12345n, currency: 'USD' })).toBe('$123.45');
    expect(formatCost({ cents: '500', currency: 'USD' })).toBe('$5.00');
  });
});
