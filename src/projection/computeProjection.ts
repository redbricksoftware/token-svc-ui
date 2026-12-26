import type { CapBehaviorMode } from '../styling/types';

export interface LinearProjectionInput {
  used: number;
  limit: number | null;
  periodStart: Date;
  periodEnd: Date;
  now?: Date;
  minDaysForProjection?: number;
}

export interface LinearProjectionResult {
  unlimited: boolean;
  insufficientData: boolean;
  actualPercent: number;
  projectedUsed: number | null;
  projectedPercent: number | null;
  overagePercent: number;
  shortfall: number;
  hitDate: Date | null;
}

const MS_PER_DAY = 86_400_000;

/**
 * Computes end-of-period linear usage extrapolation with explicit handling for
 * unlimited plans (`limit === null` or `<= 0`) and Day-1 zero-usage guards.
 */
export function computeLinearProjection(input: LinearProjectionInput): LinearProjectionResult {
  const {
    used,
    limit,
    periodStart,
    periodEnd,
    now = new Date(),
    minDaysForProjection = 1,
  } = input;

  const safeUsed = Math.max(0, Number.isFinite(used) ? used : 0);

  if (limit === null || !Number.isFinite(limit) || limit <= 0) {
    return {
      unlimited: true,
      insufficientData: false,
      actualPercent: 0,
      projectedUsed: null,
      projectedPercent: null,
      overagePercent: 0,
      shortfall: 0,
      hitDate: null,
    };
  }

  const actualPercent = (safeUsed / limit) * 100;
  const totalMs = periodEnd.getTime() - periodStart.getTime();
  const elapsedMs = Math.max(0, Math.min(totalMs, now.getTime() - periodStart.getTime()));
  const elapsedDays = elapsedMs / MS_PER_DAY;

  if (
    !Number.isFinite(totalMs) ||
    !Number.isFinite(elapsedMs) ||
    totalMs <= 0 ||
    safeUsed === 0 ||
    elapsedDays < minDaysForProjection
  ) {
    return {
      unlimited: false,
      insufficientData: true,
      actualPercent,
      projectedUsed: null,
      projectedPercent: null,
      overagePercent: 0,
      shortfall: 0,
      hitDate: null,
    };
  }

  const elapsedFraction = elapsedMs / totalMs;
  const projectedUsed = safeUsed / elapsedFraction;
  const projectedPercent = (projectedUsed / limit) * 100;
  const overagePercent = Math.max(0, projectedPercent - 100);
  const shortfall = Math.max(0, projectedUsed - limit);

  let hitDate: Date | null = null;
  if (safeUsed >= limit) {
    hitDate = now;
  } else if (projectedUsed > limit) {
    const ratePerMs = safeUsed / elapsedMs;
    const msToLimit = (limit - safeUsed) / ratePerMs;
    const candidate = new Date(now.getTime() + msToLimit);
    hitDate = Number.isFinite(candidate.getTime()) ? candidate : null;
  }

  return {
    unlimited: false,
    insufficientData: false,
    actualPercent,
    projectedUsed,
    projectedPercent,
    overagePercent,
    shortfall,
    hitDate,
  };
}

export interface BarGeometryInput {
  actualPercent: number;
  reservedPercent?: number;
  projectedPercent?: number | null;
  showProjection?: boolean;
  capMode?: CapBehaviorMode;
  hitDateLabel?: string;
}

export interface BarGeometryResult {
  scale: number;
  limitPos: number;
  isHardStop: boolean;
  isHardStopClamped: boolean;
  isPastLimit: boolean;
  actualClamped: number;
  actualWidth: number;
  overageActualLeft: number;
  overageActualWidth: number;
  reservedLeft: number;
  reservedWidth: number;
  projectedWithinLeft: number;
  projectedWithinWidth: number;
  projectedOverageLeft: number;
  projectedOverageWidth: number;
  overagePercent: number;
  effectiveProjectedPercent: number;
  ariaValueNow: number;
  ariaValueText: string;
}

/**
 * Pure geometry calculator for multi-slice utilization bars:
 * 1. Solid actual usage
 * 2. Optional pulsing reserved / in-flight hold
 * 3. Optional diagonal-hatched projected usage
 *    - `overage` mode: track rescales past 100% with a crisp `100%` limit line
 *    - `hard_stop` mode: track clamps strictly at 100% with a hard-stop wall
 */
export function computeBarGeometry(input: BarGeometryInput): BarGeometryResult {
  const actual = Math.max(0, Number.isFinite(input.actualPercent) ? input.actualPercent : 0);
  const reserved = Math.max(0, Number.isFinite(input.reservedPercent ?? 0) ? (input.reservedPercent ?? 0) : 0);
  const rawProjected = input.projectedPercent ?? actual;
  const projected = Math.max(actual + reserved, Number.isFinite(rawProjected) ? rawProjected : actual + reserved);
  const showProj = Boolean(input.showProjection);
  const isHardStop = (input.capMode ?? 'overage') === 'hard_stop';

  const actualClamped = isHardStop ? Math.min(actual, 100) : actual;
  const reservedEnd = isHardStop ? Math.min(actualClamped + reserved, 100) : actualClamped + reserved;
  const isPastLimit = showProj
    ? projected > 100
    : isHardStop
      ? actual >= 100 || actual + reserved >= 100
      : actual > 100 || actual + reserved > 100;
  const isHardStopClamped = isHardStop && showProj && projected > 100;

  let scale = 100;
  if (showProj && !isHardStop && projected > 100) {
    scale = Math.max(125, Math.ceil(projected / 10) * 10 + 10);
  } else if (!isHardStop && reservedEnd > 100) {
    scale = Math.max(120, Math.ceil(reservedEnd / 10) * 10 + 10);
  }

  const toTrack = (pct: number): number => Math.max(0, Math.min(100, (pct / scale) * 100));
  const limitPos = toTrack(100);

  const actualBasePct = Math.min(actualClamped, 100);
  const actualWidth = toTrack(actualBasePct);

  const overageActualLeft = !isHardStop && actualClamped > 100 ? limitPos : 0;
  const overageActualWidth = !isHardStop && actualClamped > 100 ? toTrack(actualClamped) - limitPos : 0;

  const reservedLeft = reserved > 0 && reservedEnd > actualClamped ? toTrack(actualClamped) : 0;
  const reservedWidth = reserved > 0 && reservedEnd > actualClamped ? toTrack(reservedEnd) - reservedLeft : 0;

  const projStart = reservedEnd;
  let projectedWithinLeft = 0;
  let projectedWithinWidth = 0;
  let projectedOverageLeft = 0;
  let projectedOverageWidth = 0;

  if (showProj) {
    if (isHardStop) {
      const projClamped = Math.min(projected, 100);
      if (projClamped > projStart) {
        projectedWithinLeft = toTrack(projStart);
        projectedWithinWidth = toTrack(projClamped) - projectedWithinLeft;
      }
    } else {
      if (projStart < 100 && projected > projStart) {
        const withinEnd = Math.min(projected, 100);
        projectedWithinLeft = toTrack(projStart);
        projectedWithinWidth = toTrack(withinEnd) - projectedWithinLeft;
      }
      if (projected > Math.max(100, projStart)) {
        projectedOverageLeft = toTrack(Math.max(100, projStart));
        projectedOverageWidth = toTrack(projected) - projectedOverageLeft;
      }
    }
  }

  const ariaParts = [`${Math.round(actualClamped)}% used`];
  if (reserved > 0) ariaParts.push(`${Math.round(reserved)}% reserved in flight`);
  if (showProj) {
    if (isHardStopClamped) {
      ariaParts.push(
        `projected ${Math.round(projected)}%, hits 100% hard stop${input.hitDateLabel ? ` ${input.hitDateLabel}` : ''}`,
      );
    } else if (projected > 100) {
      ariaParts.push(`projected ${Math.round(projected)}% (${Math.round(projected - 100)}% overage)`);
    } else {
      ariaParts.push(`projected ${Math.round(projected)}%`);
    }
  }

  return {
    scale,
    limitPos,
    isHardStop,
    isHardStopClamped,
    isPastLimit,
    actualClamped,
    actualWidth,
    overageActualLeft,
    overageActualWidth,
    reservedLeft,
    reservedWidth,
    projectedWithinLeft,
    projectedWithinWidth,
    projectedOverageLeft,
    projectedOverageWidth,
    overagePercent: Math.max(0, Math.round(projected - 100)),
    effectiveProjectedPercent: Math.round(projected),
    ariaValueNow: Math.round(Math.min(100, actualClamped)),
    ariaValueText: ariaParts.join(', '),
  };
}
