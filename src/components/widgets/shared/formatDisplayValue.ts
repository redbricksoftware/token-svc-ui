import type { DisplayUnitMode } from '../../../styling/types';

export function parseNumeric(value: string | number | bigint | null | undefined, fallback = 0): number {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'bigint') return Number(value);
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value);
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formats credit / USD amounts honoring `displayMode: 'credits' | 'usd' | 'both'`.
 * When `creditsPerUsd` is absent, falls back gracefully to credits only.
 */
export function formatDisplayValue(args: {
  credits: number;
  usd?: number | null;
  displayMode: DisplayUnitMode;
  unitSuffix?: string;
}): string {
  const suffix = args.unitSuffix ?? 'cr';
  const crText = `${formatCompactNumber(args.credits)} ${suffix}`;
  const usdText = args.usd !== undefined && args.usd !== null ? formatUsd(args.usd) : null;

  if (args.displayMode === 'usd' && usdText) return usdText;
  if (args.displayMode === 'both' && usdText) return `${crText} (${usdText})`;
  return crText;
}

export function formatRatioDisplayValue(args: {
  used: number;
  limit: number | null;
  usdUsed?: number | null;
  usdLimit?: number | null;
  displayMode: DisplayUnitMode;
  unitSuffix?: string;
}): string {
  const suffix = args.unitSuffix ?? 'cr';
  const crPart =
    args.limit === null
      ? `${formatCompactNumber(args.used)} ${suffix} / ∞`
      : `${formatCompactNumber(args.used)} / ${formatCompactNumber(args.limit)} ${suffix}`;

  const hasUsd = args.usdUsed !== undefined && args.usdUsed !== null;
  const usdPart = hasUsd
    ? args.usdLimit !== undefined && args.usdLimit !== null
      ? `${formatUsd(args.usdUsed!)} / ${formatUsd(args.usdLimit)}`
      : formatUsd(args.usdUsed!)
    : null;

  if (args.displayMode === 'usd' && usdPart) return usdPart;
  if (args.displayMode === 'both' && usdPart) return `${crPart} (${usdPart})`;
  return crPart;
}
