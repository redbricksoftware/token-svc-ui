import { describe, expect, it } from 'vitest';
import { computeBarGeometry, computeLinearProjection } from '../../src/projection/computeProjection';

describe('computeLinearProjection', () => {
  const start = new Date('2026-12-01T00:00:00Z');
  const end = new Date('2026-12-31T00:00:00Z');

  it('handles unlimited limit === null without NaN', () => {
    const res = computeLinearProjection({ used: 5000, limit: null, periodStart: start, periodEnd: end });
    expect(res.unlimited).toBe(true);
    expect(res.projectedPercent).toBeNull();
    expect(res.shortfall).toBe(0);
  });

  it('guards Day-1 and zero-usage against noisy projections', () => {
    const dayHalf = new Date('2026-12-01T12:00:00Z');
    const r1 = computeLinearProjection({ used: 100, limit: 1000, periodStart: start, periodEnd: end, now: dayHalf, minDaysForProjection: 1 });
    expect(r1.insufficientData).toBe(true);
    expect(r1.projectedPercent).toBeNull();

    const mid = new Date('2026-12-16T00:00:00Z');
    const r2 = computeLinearProjection({ used: 0, limit: 1000, periodStart: start, periodEnd: end, now: mid });
    expect(r2.insufficientData).toBe(true);
  });

  it('extrapolates overage and shortfall linearly', () => {
    const mid = new Date('2026-12-16T00:00:00Z'); // 15 / 30 days elapsed
    const res = computeLinearProjection({ used: 620, limit: 1000, periodStart: start, periodEnd: end, now: mid });
    expect(res.unlimited).toBe(false);
    expect(res.insufficientData).toBe(false);
    expect(Math.round(res.actualPercent)).toBe(62);
    expect(Math.round(res.projectedPercent!)).toBe(124);
    expect(Math.round(res.overagePercent)).toBe(24);
    expect(Math.round(res.shortfall)).toBe(240);
    expect(res.hitDate).not.toBeNull();
  });
});

describe('computeBarGeometry', () => {
  it('rescales past 100% in overage mode with a clear 100% limit marker', () => {
    const g = computeBarGeometry({
      actualPercent: 62,
      reservedPercent: 6,
      projectedPercent: 128,
      showProjection: true,
      capMode: 'overage',
    });
    expect(g.scale).toBeGreaterThan(100);
    expect(g.limitPos).toBeLessThan(100);
    expect(g.isHardStopClamped).toBe(false);
    expect(g.reservedWidth).toBeGreaterThan(0);
    expect(g.projectedWithinWidth).toBeGreaterThan(0);
    expect(g.projectedOverageWidth).toBeGreaterThan(0);
    expect(g.ariaValueText).toContain('62% used');
    expect(g.ariaValueText).toContain('6% reserved in flight');
    expect(g.ariaValueText).toContain('28% overage');
  });

  it('clamps strictly at 100% in hard_stop mode', () => {
    const g = computeBarGeometry({
      actualPercent: 62,
      projectedPercent: 128,
      showProjection: true,
      capMode: 'hard_stop',
      hitDateLabel: 'Dec 27',
    });
    expect(g.scale).toBe(100);
    expect(g.isHardStopClamped).toBe(true);
    expect(g.projectedOverageWidth).toBe(0);
    expect(Math.round(g.actualWidth + g.projectedWithinWidth)).toBe(100);
    expect(g.ariaValueText).toContain('hard stop Dec 27');
  });

  it('flags isPastLimit accurately in hard_stop mode when showProjection is false', () => {
    const g = computeBarGeometry({
      actualPercent: 100,
      showProjection: false,
      capMode: 'hard_stop',
    });
    expect(g.isPastLimit).toBe(true);
    expect(g.actualClamped).toBe(100);

    const under = computeBarGeometry({
      actualPercent: 80,
      showProjection: false,
      capMode: 'hard_stop',
    });
    expect(under.isPastLimit).toBe(false);
  });

  it('handles Invalid Date inputs without propagating NaN', () => {
    const bad = computeLinearProjection({
      used: 100,
      limit: 1000,
      periodStart: new Date('invalid'),
      periodEnd: new Date('2026-12-31T00:00:00Z'),
    });
    expect(bad.insufficientData).toBe(true);
    expect(bad.projectedUsed).toBeNull();
    expect(bad.hitDate).toBeNull();
  });
});
