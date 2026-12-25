import { CapBehaviorMode } from '../styling/types';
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
/**
 * Computes end-of-period linear usage extrapolation with explicit handling for
 * unlimited plans (`limit === null` or `<= 0`) and Day-1 zero-usage guards.
 */
export declare function computeLinearProjection(input: LinearProjectionInput): LinearProjectionResult;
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
export declare function computeBarGeometry(input: BarGeometryInput): BarGeometryResult;
//# sourceMappingURL=computeProjection.d.ts.map