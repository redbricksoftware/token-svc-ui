import { PricingModelENUM } from '../types';
import { STRINGS } from '../strings';
import { formatMoney } from './formatMoney';
import { parseMoneyInput } from './parseMoneyInput';

export const MICROS_PER_CENT = 1_000_000n;
export const MICRO_CENTS_PER_DOLLAR = 100_000_000n;
export const METER_UNIT_PRICE_MAX_DECIMALS = 4;
export const MICROS_PER_UNIT = 1_000_000n;
export const UNBILLED_TOKENS_PER_CREDIT = 2_000_000_000;
export const METER_PRICE_PER_UNITS_OPTIONS = [1, 100, 1_000, 10_000, 1_000_000] as const;
export type MeterPricePerUnits = (typeof METER_PRICE_PER_UNITS_OPTIONS)[number];

export function pricingModelLabel(model: PricingModelENUM): string {
  switch (model) {
    case PricingModelENUM.PER_UNIT:
      return STRINGS.meters.pricingModelPerUnit;
    case PricingModelENUM.PACKAGE:
      return STRINGS.meters.pricingModelPackage;
    case PricingModelENUM.GRADUATED:
      return STRINGS.meters.pricingModelGraduated;
    case PricingModelENUM.VOLUME:
      return STRINGS.meters.pricingModelVolume;
    default:
      return model;
  }
}

export function isZeroUsd(raw: string | undefined | null): boolean {
  if (!raw?.trim()) return true;
  const parsed = parseUsdToCents(raw);
  return !('error' in parsed) && parsed.cents === 0n;
}

export function isZeroMicroCents(raw: string | undefined | null): boolean {
  if (!raw?.trim()) return true;
  return /^0+$/.test(raw.trim());
}

export type ParseUsdError = 'NOT_A_NUMBER' | 'TOO_MANY_DECIMALS' | 'NEGATIVE';

export type ParseUsdResult =
  | { cents: bigint }
  | { error: ParseUsdError };

export type ParseUsdMicroCentsResult =
  | { microCents: bigint }
  | { error: ParseUsdError };

export function usdParseErrorMessage(error: ParseUsdError, maxDecimals = 2): string {
  if (error === 'TOO_MANY_DECIMALS') {
    return maxDecimals === 2 ? STRINGS.money.tooManyDecimals : STRINGS.money.tooManyDecimalsN(maxDecimals);
  }
  if (error === 'NEGATIVE') return STRINGS.money.nonNegative;
  return STRINGS.money.notANumber;
}

export function roundDivBigInt(numer: bigint, denom: bigint): bigint {
  if (denom <= 0n) throw new Error('denom must be positive');
  if (numer < 0n) {
    const abs = -numer;
    return -((abs + denom / 2n) / denom);
  }
  return (numer + denom / 2n) / denom;
}

export function parseUsdToCents(
  raw: string,
  opts: { allowNegative?: boolean } = {},
): ParseUsdResult {
  const { allowNegative = false } = opts;
  const parsed = parseMoneyInput(raw, 'USD', { allowNegative: true });
  if ('error' in parsed) {
    return { error: parsed.error };
  }
  if (!allowNegative && parsed.cents < 0n) {
    return { error: 'NEGATIVE' };
  }
  return { cents: parsed.cents };
}

export function parseUsdToMicroCents(
  raw: string,
  opts: { allowNegative?: boolean; maxDecimals?: number } = {},
): ParseUsdMicroCentsResult {
  const { allowNegative = false, maxDecimals = METER_UNIT_PRICE_MAX_DECIMALS } = opts;
  if (!Number.isInteger(maxDecimals) || maxDecimals < 0 || maxDecimals > 8) {
    return { error: 'NOT_A_NUMBER' };
  }
  const parsed = parseMoneyInput(raw, 'USD', { allowNegative: true, minorUnitDigits: maxDecimals });
  if ('error' in parsed) {
    return { error: parsed.error };
  }
  if (!allowNegative && parsed.cents < 0n) {
    return { error: 'NEGATIVE' };
  }
  const scale = 10n ** BigInt(8 - maxDecimals);
  return { microCents: parsed.cents * scale };
}

export function microCentsToUsdInputExact(microCents: string | bigint, minDecimals = 2): string {
  const mc = typeof microCents === 'string' ? BigInt(microCents) : microCents;
  const negative = mc < 0n;
  const abs = negative ? -mc : mc;
  const whole = abs / MICRO_CENTS_PER_DOLLAR;
  const frac8 = (abs % MICRO_CENTS_PER_DOLLAR).toString().padStart(8, '0');
  let frac = frac8.replace(/0+$/, '');
  if (frac.length < minDecimals) frac = frac.padEnd(minDecimals, '0');
  return `${negative ? '-' : ''}${whole.toString()}${frac ? `.${frac}` : ''}`;
}

export function usdToCentsString(
  raw: string,
  opts: { allowNegative?: boolean } = {},
): string | null {
  const parsed = parseUsdToCents(raw, opts);
  if ('error' in parsed) return null;
  return parsed.cents.toString();
}

export function centsToUsdInput(cents: string | bigint): string {
  const big = typeof cents === 'string' ? BigInt(cents) : cents;
  const negative = big < 0n;
  const abs = negative ? -big : big;
  const whole = abs / 100n;
  const frac = (abs % 100n).toString().padStart(2, '0');
  return `${negative ? '-' : ''}${whole.toString()}.${frac}`;
}

export function centsToUsdDisplay(cents: string | bigint): string {
  return formatMoney({ cents, currency: 'USD' });
}

export function usdToMicroCentsString(raw: string): string | null {
  const parsed = parseUsdToCents(raw);
  if ('error' in parsed) return null;
  return (parsed.cents * MICROS_PER_CENT).toString();
}

export function usdPerUnitsToMicroCentsString(
  raw: string,
  pricePerUnits = 1,
  maxDecimals = METER_UNIT_PRICE_MAX_DECIMALS,
): string | null {
  if (!Number.isInteger(pricePerUnits) || pricePerUnits < 1) return null;
  const parsed = parseUsdToMicroCents(raw, { maxDecimals });
  if ('error' in parsed) return null;
  return roundDivBigInt(parsed.microCents, BigInt(pricePerUnits)).toString();
}

export function formatExactMicroCentsPerUnit(microCents: string | bigint): string {
  const mc = typeof microCents === 'string' ? BigInt(microCents) : microCents;
  const negative = mc < 0n;
  const abs = negative ? -mc : mc;
  const microCentsPerDollar = 100_000_000n;
  const whole = abs / microCentsPerDollar;
  const frac8 = (abs % microCentsPerDollar).toString().padStart(8, '0');
  let frac = frac8.replace(/0+$/, '');
  if (frac.length < 2) frac = frac.padEnd(2, '0');
  return `${negative ? '-' : ''}$${whole.toString()}.${frac}`;
}

export function formatMeterUnitRate(microCents: string | bigint): string {
  const mc = typeof microCents === 'string' ? BigInt(microCents) : microCents;
  if (mc % MICROS_PER_CENT === 0n) {
    return centsToUsdDisplay(mc / MICROS_PER_CENT);
  }
  const abs = mc < 0n ? -mc : mc;
  for (const scale of [1_000, 10_000, 1_000_000, 100]) {
    const scaled = abs * BigInt(scale);
    if (scaled % MICROS_PER_CENT === 0n && scaled / MICROS_PER_CENT >= 1n) {
      return `${centsToUsdDisplay((mc * BigInt(scale)) / MICROS_PER_CENT)} / ${scale.toLocaleString('en-US')}`;
    }
  }
  return formatExactMicroCentsPerUnit(mc);
}

export function microCentsToCentsRounded(microCents: string | bigint): bigint {
  const mc = typeof microCents === 'string' ? BigInt(microCents) : microCents;
  return roundDivBigInt(mc, MICROS_PER_CENT);
}

export function hasSubCentMicroRemainder(microCents: string | bigint): boolean {
  const mc = typeof microCents === 'string' ? BigInt(microCents) : microCents;
  const abs = mc < 0n ? -mc : mc;
  return abs % MICROS_PER_CENT !== 0n;
}

export function microCentsToUsdDisplay(microCents: string | bigint): string {
  return formatMoney({ cents: microCentsToCentsRounded(microCents), currency: 'USD' });
}

export function microCentsToUsdInput(microCents: string | bigint): string {
  return centsToUsdInput(microCentsToCentsRounded(microCents));
}

export function usdPer1MToMicroCentsPerToken(raw: string): string | null {
  return usdToCentsString(raw);
}

export function microCentsPerTokenToUsdPer1MDisplay(raw: string | bigint): string {
  return `${centsToUsdDisplay(raw)} / 1M`;
}

export function usdPer1MToTokensPerCredit(
  clientUsdPer1M: string,
  pegMicroCents: string | bigint,
  opts: { allowZero?: boolean } = {},
): { tokensPerCredit: number; effectiveCentsPer1M: bigint } | { error: 'INVALID_USD' | 'ZERO_RATE' | 'EXCEEDS_PEG' } {
  const parsed = parseUsdToCents(clientUsdPer1M);
  if ('error' in parsed) return { error: 'INVALID_USD' };
  if (parsed.cents <= 0n) {
    if (parsed.cents === 0n && opts.allowZero) {
      return { tokensPerCredit: UNBILLED_TOKENS_PER_CREDIT, effectiveCentsPer1M: 0n };
    }
    return { error: 'ZERO_RATE' };
  }
  const peg = typeof pegMicroCents === 'string' ? BigInt(pegMicroCents) : pegMicroCents;
  if (peg <= 0n || parsed.cents > peg) return { error: 'EXCEEDS_PEG' };
  const tokensPerCreditBig = roundDivBigInt(peg, parsed.cents);
  if (tokensPerCreditBig < 1n || tokensPerCreditBig >= BigInt(UNBILLED_TOKENS_PER_CREDIT)) {
    return { error: 'EXCEEDS_PEG' };
  }
  const tokensPerCredit = Number(tokensPerCreditBig);
  const effectiveCentsPer1M = roundDivBigInt(peg, tokensPerCreditBig);
  return { tokensPerCredit, effectiveCentsPer1M };
}

export function tokensPerCreditToUsdPer1M(
  tokensPerCredit: number,
  pegMicroCents: string | bigint,
): bigint {
  if (tokensPerCredit <= 0) return 0n;
  const peg = typeof pegMicroCents === 'string' ? BigInt(pegMicroCents) : pegMicroCents;
  return roundDivBigInt(peg, BigInt(Math.trunc(tokensPerCredit)));
}

export function markupPctToBps(markupPct: number): number {
  return Math.round((100 + markupPct) * 100);
}

export function bpsToMarkupPct(bps: number): number {
  return bps / 100 - 100;
}

export function formatMarginReadout(bps: number | null): string {
  if (bps === null || !Number.isFinite(bps) || bps >= Number.MAX_SAFE_INTEGER || bps <= 0) {
    return '—';
  }
  const markupPct = bpsToMarkupPct(bps);
  const sign = markupPct >= 0 ? '+' : '';
  const multiplier = bps / 10_000;
  const grossMarginPct = (1 - 10_000 / bps) * 100;
  return `${sign}${markupPct.toFixed(1)}% markup (${multiplier.toFixed(1)}x · ${grossMarginPct.toFixed(1)}% gross margin)`;
}

export function usdToCreditsString(
  rawUsd: string,
  pegMicroCents: string | bigint,
  opts: { allowNegative?: boolean } = {},
): string | null {
  const parsed = parseUsdToCents(rawUsd, opts);
  if ('error' in parsed) return null;
  const peg = typeof pegMicroCents === 'string' ? BigInt(pegMicroCents) : pegMicroCents;
  if (peg <= 0n) return null;
  return roundDivBigInt(parsed.cents * MICROS_PER_CENT, peg).toString();
}

export function creditsToUsdCents(
  credits: string | bigint,
  pegMicroCents: string | bigint,
): bigint {
  const c = typeof credits === 'string' ? BigInt(credits) : credits;
  const peg = typeof pegMicroCents === 'string' ? BigInt(pegMicroCents) : pegMicroCents;
  return roundDivBigInt(c * peg, MICROS_PER_CENT);
}

export function decimalToMicroString(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const match = /^(\d+)(?:\.(\d{1,6}))?$/.exec(trimmed);
  if (!match) return null;
  const whole = BigInt(match[1]!);
  const frac = BigInt((match[2] ?? '').padEnd(6, '0'));
  return (whole * MICROS_PER_UNIT + frac).toString();
}

export function microToDecimalString(micro: string | bigint): string {
  const big = typeof micro === 'string' ? BigInt(micro) : micro;
  const negative = big < 0n;
  const abs = negative ? -big : big;
  const whole = abs / MICROS_PER_UNIT;
  const frac = abs % MICROS_PER_UNIT;
  if (frac === 0n) return `${negative ? '-' : ''}${whole.toString()}`;
  const fracStr = frac.toString().padStart(6, '0').replace(/0+$/, '');
  return `${negative ? '-' : ''}${whole.toString()}.${fracStr}`;
}

export function formatMicroUnitsDisplay(micro: string | bigint): string {
  const dec = microToDecimalString(micro);
  const [whole = '0', frac] = dec.split('.');
  const formattedWhole = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return frac ? `${formattedWhole}.${frac}` : formattedWhole;
}

export interface MeterEstimateTierInput {
  upToUnits: string;
  unitPriceUsd: string;
  flatFeeUsd?: string;
}

export interface MeterEstimateInput {
  pricingModel: PricingModelENUM;
  quantity: string;
  unitPriceUsd: string;
  pricePerUnits?: number;
  packageSize?: string;
  includedQuantity?: string;
  minChargeUsd?: string;
  maxChargeUsd?: string;
  tiers?: MeterEstimateTierInput[];
}

function ceilDivBigInt(numer: bigint, denom: bigint): bigint {
  if (numer <= 0n) return 0n;
  return (numer + denom - 1n) / denom;
}

export function estimateMeterUsdCents(input: MeterEstimateInput): bigint | null {
  const qtyStr = decimalToMicroString(input.quantity);
  if (qtyStr === null) return null;
  const qtyMicro = BigInt(qtyStr);

  const includedStr =
    input.pricingModel === PricingModelENUM.GRADUATED
      ? '0'
      : input.includedQuantity?.trim()
        ? decimalToMicroString(input.includedQuantity)
        : '0';
  if (includedStr === null) return null;
  const includedMicro = BigInt(includedStr);

  const billableMicro = qtyMicro > includedMicro ? qtyMicro - includedMicro : 0n;

  const pricePerUnits = input.pricePerUnits ?? 1;
  let totalMicroCents = 0n;

  if (input.pricingModel === PricingModelENUM.PER_UNIT) {
    const unitMicroCentsStr = usdPerUnitsToMicroCentsString(input.unitPriceUsd || '0', pricePerUnits);
    if (unitMicroCentsStr === null) return null;
    totalMicroCents = roundDivBigInt(billableMicro * BigInt(unitMicroCentsStr), MICROS_PER_UNIT);
  } else if (input.pricingModel === PricingModelENUM.PACKAGE) {
    const unitMicroCentsStr = usdToMicroCentsString(input.unitPriceUsd || '0');
    const pkgStr = input.packageSize?.trim() ? decimalToMicroString(input.packageSize) : null;
    if (unitMicroCentsStr === null || pkgStr === null) return null;
    const pkgMicro = BigInt(pkgStr);
    if (pkgMicro <= 0n) return null;
    const packages = ceilDivBigInt(billableMicro, pkgMicro);
    totalMicroCents = packages * BigInt(unitMicroCentsStr);
  } else if (input.pricingModel === PricingModelENUM.GRADUATED) {
    const tiers = input.tiers ?? [];
    if (tiers.some((t, i) => i < tiers.length - 1 && t.upToUnits.trim() === '')) {
      return null;
    }
    let remaining = billableMicro;
    let prevCap = 0n;
    for (const tier of tiers) {
      if (remaining <= 0n) break;
      const tierUnitStr = usdPerUnitsToMicroCentsString(tier.unitPriceUsd || '0', pricePerUnits);
      if (tierUnitStr === null) return null;
      const flatCentsStr = tier.flatFeeUsd?.trim() ? usdToCentsString(tier.flatFeeUsd) : '0';
      if (flatCentsStr === null) return null;
      const hasCap = tier.upToUnits.trim() !== '';
      let capMicro: bigint | null = null;
      if (hasCap) {
        const capStr = decimalToMicroString(tier.upToUnits);
        if (capStr === null) return null;
        capMicro = BigInt(capStr);
      }
      const bandWidth = capMicro === null ? remaining : capMicro > prevCap ? capMicro - prevCap : 0n;
      const usedInTier = remaining < bandWidth ? remaining : bandWidth;
      if (usedInTier > 0n) {
        totalMicroCents +=
          roundDivBigInt(usedInTier * BigInt(tierUnitStr), MICROS_PER_UNIT) +
          BigInt(flatCentsStr) * MICROS_PER_CENT;
        remaining -= usedInTier;
      }
      if (capMicro !== null && capMicro > prevCap) prevCap = capMicro;
    }
  } else if (input.pricingModel === PricingModelENUM.VOLUME) {
    const tiers = input.tiers ?? [];
    if (tiers.some((t, i) => i < tiers.length - 1 && t.upToUnits.trim() === '')) {
      return null;
    }
    if (billableMicro > 0n && tiers.length > 0) {
      let chosen = tiers[tiers.length - 1]!;
      for (const tier of tiers) {
        if (tier.upToUnits.trim() === '') {
          chosen = tier;
          break;
        }
        const capStr = decimalToMicroString(tier.upToUnits);
        if (capStr === null) return null;
        if (billableMicro <= BigInt(capStr)) {
          chosen = tier;
          break;
        }
      }
      const tierUnitStr = usdPerUnitsToMicroCentsString(chosen.unitPriceUsd || '0', pricePerUnits);
      if (tierUnitStr === null) return null;
      const flatCentsStr = chosen.flatFeeUsd?.trim() ? usdToCentsString(chosen.flatFeeUsd) : '0';
      if (flatCentsStr === null) return null;
      totalMicroCents =
        roundDivBigInt(billableMicro * BigInt(tierUnitStr), MICROS_PER_UNIT) +
        BigInt(flatCentsStr) * MICROS_PER_CENT;
    }
  }

  let totalCents = ceilDivBigInt(totalMicroCents, MICROS_PER_CENT);

  if (input.minChargeUsd?.trim()) {
    const minStr = usdToCentsString(input.minChargeUsd);
    if (minStr === null) return null;
    const minCents = BigInt(minStr);
    if (totalCents < minCents) totalCents = minCents;
  }
  if (input.maxChargeUsd?.trim()) {
    const maxStr = usdToCentsString(input.maxChargeUsd);
    if (maxStr === null) return null;
    const maxCents = BigInt(maxStr);
    if (totalCents > maxCents) totalCents = maxCents;
  }

  return totalCents;
}

export function bumpVersionString(version: string): string {
  const trimmed = version.trim();
  const match = /^(.*?)(\d+)$/.exec(trimmed);
  if (!match) return `${trimmed}.1`;
  const prefix = match[1]!;
  const num = Number(match[2]!);
  if (prefix.includes('.') && Number.isFinite(num)) {
    return `${prefix}${num + 1}`;
  }
  return `${trimmed}.1`;
}

export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
