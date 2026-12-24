import { describe, it, expect } from 'vitest';
import { periodBoundsUtc } from '../../src/period/periodBoundsUtc';

describe('periodBoundsUtc', () => {
  const at = new Date('2026-05-09T15:23:45.000Z'); // Saturday

  it('day: midnight to next midnight UTC', () => {
    const { start, end } = periodBoundsUtc('day', at);
    expect(start.toISOString()).toBe('2026-05-09T00:00:00.000Z');
    expect(end.toISOString()).toBe('2026-05-10T00:00:00.000Z');
  });

  it('week: ISO week starts Monday', () => {
    const { start, end } = periodBoundsUtc('week', at);
    expect(start.toISOString()).toBe('2026-05-04T00:00:00.000Z');
    expect(end.toISOString()).toBe('2026-05-11T00:00:00.000Z');
  });

  it('month: 1st to next 1st', () => {
    const { start, end } = periodBoundsUtc('month', at);
    expect(start.toISOString()).toBe('2026-05-01T00:00:00.000Z');
    expect(end.toISOString()).toBe('2026-06-01T00:00:00.000Z');
  });

  it('year: Jan 1 to next Jan 1', () => {
    const { start, end } = periodBoundsUtc('year', at);
    expect(start.toISOString()).toBe('2026-01-01T00:00:00.000Z');
    expect(end.toISOString()).toBe('2027-01-01T00:00:00.000Z');
  });
});
