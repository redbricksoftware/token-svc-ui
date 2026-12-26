import { describe, it, expect } from 'vitest';
import {
  MICROS_PER_CENT,
  UNBILLED_TOKENS_PER_CREDIT,
  bpsToMarkupPct,
  bumpVersionString,
  centsToUsdDisplay,
  centsToUsdInput,
  creditsToUsdCents,
  decimalToMicroString,
  estimateMeterUsdCents,
  formatExactMicroCentsPerUnit,
  formatMarginReadout,
  formatMeterUnitRate,
  formatMicroUnitsDisplay,
  hasSubCentMicroRemainder,
  isZeroMicroCents,
  isZeroUsd,
  markupPctToBps,
  microCentsPerTokenToUsdPer1MDisplay,
  microCentsToCentsRounded,
  microCentsToUsdDisplay,
  microCentsToUsdInput,
  microCentsToUsdInputExact,
  microToDecimalString,
  parseUsdToCents,
  parseUsdToMicroCents,
  pricingModelLabel,
  roundDivBigInt,
  slugify,
  tokensPerCreditToUsdPer1M,
  usdPer1MToMicroCentsPerToken,
  usdPer1MToTokensPerCredit,
  usdPerUnitsToMicroCentsString,
  usdToCentsString,
  usdToCreditsString,
  usdToMicroCentsString,
} from '../../src/money/usdConfig';
import { PricingModelENUM } from '../../src/types';

describe('usdConfig', () => {
  it('exports MICROS_PER_CENT = 1_000_000n and roundDivBigInt half-up', () => {
    expect(MICROS_PER_CENT).toBe(1_000_000n);
    expect(roundDivBigInt(5n, 2n)).toBe(3n);
    expect(roundDivBigInt(4n, 2n)).toBe(2n);
    expect(roundDivBigInt(10n, 3n)).toBe(3n);
    expect(roundDivBigInt(11n, 3n)).toBe(4n);
    expect(roundDivBigInt(-5n, 2n)).toBe(-3n);
  });

  it('parses USD strings to exact cents and rejects invalid/sub-penny/negative values', () => {
    expect(parseUsdToCents('$29.00')).toEqual({ cents: 2900n });
    expect(parseUsdToCents('1,234.5')).toEqual({ cents: 123450n });
    expect(parseUsdToCents('50')).toEqual({ cents: 5000n });
    expect(parseUsdToCents('$0.005')).toEqual({ error: 'TOO_MANY_DECIMALS' });
    expect(parseUsdToCents('-5.00')).toEqual({ error: 'NEGATIVE' });
    expect(parseUsdToCents('-5.00', { allowNegative: true })).toEqual({ cents: -500n });
    expect(parseUsdToCents('abc')).toEqual({ error: 'NOT_A_NUMBER' });
    expect(parseUsdToCents('')).toEqual({ error: 'NOT_A_NUMBER' });
  });

  it('converts USD to/from cents strings and displays', () => {
    expect(usdToCentsString('$29.00')).toBe('2900');
    expect(usdToCentsString('-10.00')).toBeNull();
    expect(usdToCentsString('-10.00', { allowNegative: true })).toBe('-1000');
    expect(centsToUsdInput('2900')).toBe('29.00');
    expect(centsToUsdInput(5n)).toBe('0.05');
    expect(centsToUsdInput(-125n)).toBe('-1.25');
    expect(centsToUsdDisplay('15000')).toBe('$150.00');
  });

  it('converts USD to/from micro-cents and detects sub-cent remainders', () => {
    expect(usdToMicroCentsString('$1.00')).toBe('100000000');
    expect(usdToMicroCentsString('$0.01')).toBe('1000000');
    expect(microCentsToCentsRounded('1350000')).toBe(1n);
    expect(microCentsToCentsRounded('1500000')).toBe(2n);
    expect(hasSubCentMicroRemainder('1350000')).toBe(true);
    expect(hasSubCentMicroRemainder('1000000')).toBe(false);
    expect(microCentsToUsdDisplay('1350000')).toBe('$0.01');
    expect(microCentsToUsdInput('100000000')).toBe('1.00');
  });

  it('maps LLM $/1M tokens 1:1 to micro-cents per token', () => {
    expect(usdPer1MToMicroCentsPerToken('$6.25')).toBe('625');
    expect(usdPer1MToMicroCentsPerToken('$5.00')).toBe('500');
    expect(usdPer1MToMicroCentsPerToken('$0.005')).toBeNull();
    expect(microCentsPerTokenToUsdPer1MDisplay('500')).toBe('$5.00 / 1M');
    expect(microCentsPerTokenToUsdPer1MDisplay('625')).toBe('$6.25 / 1M');
  });

  it('converts client $/1M tokens to/from integer tokensPerCredit', () => {
    expect(usdPer1MToTokensPerCredit('$10.00', '1000000')).toEqual({
      tokensPerCredit: 1000,
      effectiveCentsPer1M: 1000n,
    });
    expect(usdPer1MToTokensPerCredit('$3.00', '1000000')).toEqual({
      tokensPerCredit: 3333,
      effectiveCentsPer1M: 300n,
    });
    expect(usdPer1MToTokensPerCredit('$0.00', '1000000')).toEqual({ error: 'ZERO_RATE' });
    expect(usdPer1MToTokensPerCredit('$0.00', '1000000', { allowZero: true })).toEqual({
      tokensPerCredit: UNBILLED_TOKENS_PER_CREDIT,
      effectiveCentsPer1M: 0n,
    });
    expect(UNBILLED_TOKENS_PER_CREDIT).toBe(2_000_000_000);
    expect(tokensPerCreditToUsdPer1M(UNBILLED_TOKENS_PER_CREDIT, '1000000')).toBe(0n);
    expect(isZeroUsd('')).toBe(true);
    expect(isZeroUsd('0.00')).toBe(true);
    expect(isZeroUsd('$0')).toBe(true);
    expect(isZeroUsd('0.01')).toBe(false);
    expect(isZeroMicroCents('')).toBe(true);
    expect(isZeroMicroCents('0')).toBe(true);
    expect(isZeroMicroCents('000')).toBe(true);
    expect(isZeroMicroCents('100')).toBe(false);
    expect(usdPer1MToTokensPerCredit('$15000.00', '1000000')).toEqual({ error: 'EXCEEDS_PEG' });
    expect(usdPer1MToTokensPerCredit('bad', '1000000')).toEqual({ error: 'INVALID_USD' });
    expect(tokensPerCreditToUsdPer1M(1000, '1000000')).toBe(1000n);
  });

  it('converts markup % to/from bps and formats margin readouts', () => {
    expect(markupPctToBps(50)).toBe(15000);
    expect(markupPctToBps(20)).toBe(12000);
    expect(bpsToMarkupPct(12000)).toBe(20);
    expect(formatMarginReadout(15000)).toBe('+50.0% markup (1.5x · 33.3% gross margin)');
    expect(formatMarginReadout(null)).toBe('—');
    expect(formatMarginReadout(Number.MAX_SAFE_INTEGER)).toBe('—');
  });

  it('converts USD to/from credit counts using peg', () => {
    expect(usdToCreditsString('$50.00', '1000000')).toBe('5000');
    expect(usdToCreditsString('-$1.00', '1000000', { allowNegative: true })).toBe('-100');
    expect(usdToCreditsString('-$1.00', '1000000')).toBeNull();
    expect(creditsToUsdCents('5000', '1000000')).toBe(5000n);
  });

  it('converts decimal quantities to/from micro-unit strings', () => {
    expect(decimalToMicroString('10.5')).toBe('10500000');
    expect(decimalToMicroString('')).toBeNull();
    expect(decimalToMicroString('abc')).toBeNull();
    expect(microToDecimalString('1000000000')).toBe('1000');
    expect(microToDecimalString('10500000')).toBe('10.5');
    expect(microToDecimalString('0')).toBe('0');
    expect(formatMicroUnitsDisplay('8000000000')).toBe('8,000');
    expect(formatMicroUnitsDisplay('2000000000')).toBe('2,000');
    expect(formatMicroUnitsDisplay('10500000')).toBe('10.5');
    expect(formatMicroUnitsDisplay('0')).toBe('0');
  });

  it('estimates meter USD totals for PER_UNIT, PACKAGE, GRADUATED, and VOLUME models', () => {
    // PER_UNIT with minimum charge
    expect(
      estimateMeterUsdCents({
        pricingModel: PricingModelENUM.PER_UNIT,
        quantity: '2',
        unitPriceUsd: '15.00',
        minChargeUsd: '75.00',
      }),
    ).toBe(7500n);
    expect(
      estimateMeterUsdCents({
        pricingModel: PricingModelENUM.PER_UNIT,
        quantity: '10',
        unitPriceUsd: '15.00',
        minChargeUsd: '75.00',
      }),
    ).toBe(15000n);

    // PACKAGE: ceil(2500 / 1000) * $5.00 = $15.00
    expect(
      estimateMeterUsdCents({
        pricingModel: PricingModelENUM.PACKAGE,
        quantity: '2500',
        unitPriceUsd: '5.00',
        packageSize: '1000',
      }),
    ).toBe(1500n);

    // GRADUATED ignores includedQuantity — free tiers are modeled via a $0.00 first tier
    // First 1000 at $0.00 = $0, next 9000 at $0.01 = $90.00, remaining 5000 at $0.02 = $100.00 -> $190.00
    expect(
      estimateMeterUsdCents({
        pricingModel: PricingModelENUM.GRADUATED,
        quantity: '15000',
        unitPriceUsd: '0.00',
        includedQuantity: '1000',
        tiers: [
          { upToUnits: '1000', unitPriceUsd: '0.00' },
          { upToUnits: '10000', unitPriceUsd: '0.01' },
          { upToUnits: '', unitPriceUsd: '0.02' },
        ],
      }),
    ).toBe(19000n);

    // VOLUME with max charge cap: 200 * $3.00 = $600.00 capped at $500.00
    expect(
      estimateMeterUsdCents({
        pricingModel: PricingModelENUM.VOLUME,
        quantity: '200',
        unitPriceUsd: '0.00',
        maxChargeUsd: '500.00',
        tiers: [
          { upToUnits: '100', unitPriceUsd: '4.00' },
          { upToUnits: '', unitPriceUsd: '3.00' },
        ],
      }),
    ).toBe(50000n);
  });

  it('converts and formats meter rates scaled per N units', () => {
    expect(usdPerUnitsToMicroCentsString('10.00', 1)).toBe('1000000000');
    expect(usdPerUnitsToMicroCentsString('10.00', 1000)).toBe('1000000');
    expect(usdPerUnitsToMicroCentsString('5.00', 1000)).toBe('500000');
    expect(usdPerUnitsToMicroCentsString('0.50', 1000)).toBe('50000');
    expect(usdPerUnitsToMicroCentsString('bad', 1000)).toBeNull();
    expect(usdPerUnitsToMicroCentsString('5.00', 0)).toBeNull();

    expect(formatExactMicroCentsPerUnit('0')).toBe('$0.00');
    expect(formatExactMicroCentsPerUnit('1000000')).toBe('$0.01');
    expect(formatExactMicroCentsPerUnit('500000')).toBe('$0.005');
    expect(formatExactMicroCentsPerUnit('50000')).toBe('$0.0005');
    expect(formatExactMicroCentsPerUnit('1')).toBe('$0.00000001');
    expect(formatExactMicroCentsPerUnit('1500000000')).toBe('$15.00');

    expect(formatMeterUnitRate('1500000000')).toBe('$15.00');
    expect(formatMeterUnitRate('1000000')).toBe('$0.01');
    expect(formatMeterUnitRate('0')).toBe('$0.00');
    expect(formatMeterUnitRate('500000')).toBe('$5.00 / 1,000');
    expect(formatMeterUnitRate('50000')).toBe('$0.50 / 1,000');
    expect(formatMeterUnitRate('500')).toBe('$0.05 / 10,000');

    // Scenario 5 API Calls directly at pricePerUnits=1 with 4-decimal precision and $0.00 free tier:
    // ≤1,000 @ $0.00, ≤10,000 @ $0.01, ∞ @ $0.005 for 15,000 calls = $90 + $25 = $115.00
    expect(
      estimateMeterUsdCents({
        pricingModel: PricingModelENUM.GRADUATED,
        quantity: '15000',
        unitPriceUsd: '0.00',
        pricePerUnits: 1,
        includedQuantity: '5000', // must be ignored for GRADUATED
        tiers: [
          { upToUnits: '1000', unitPriceUsd: '0.00' },
          { upToUnits: '10000', unitPriceUsd: '0.01' },
          { upToUnits: '', unitPriceUsd: '0.005' },
        ],
      }),
    ).toBe(11500n);

    // Scenario 5 API Calls scaled at pricePerUnits=1000: ≤1,000 @ $0.00, ≤10,000 @ $10/1,000, ∞ @ $5/1,000 = $115.00
    expect(
      estimateMeterUsdCents({
        pricingModel: PricingModelENUM.GRADUATED,
        quantity: '15000',
        unitPriceUsd: '0.00',
        pricePerUnits: 1000,
        tiers: [
          { upToUnits: '1000', unitPriceUsd: '0.00' },
          { upToUnits: '10000', unitPriceUsd: '10.00' },
          { upToUnits: '', unitPriceUsd: '5.00' },
        ],
      }),
    ).toBe(11500n);

    // PER_UNIT: $0.50 / 1,000 for 10,000 calls = $5.00
    expect(
      estimateMeterUsdCents({
        pricingModel: PricingModelENUM.PER_UNIT,
        quantity: '10000',
        unitPriceUsd: '0.50',
        pricePerUnits: 1000,
      }),
    ).toBe(500n);
  });

  it('parses and formats up to 4 decimals for unit prices and maps pricing model labels', () => {
    expect(parseUsdToMicroCents('0.005')).toEqual({ microCents: 500_000n });
    expect(parseUsdToMicroCents('0.0001')).toEqual({ microCents: 10_000n });
    expect(parseUsdToMicroCents('0.00005')).toEqual({ error: 'TOO_MANY_DECIMALS' });
    expect(parseUsdToMicroCents('-0.005')).toEqual({ error: 'NEGATIVE' });

    expect(microCentsToUsdInputExact(0n)).toBe('0.00');
    expect(microCentsToUsdInputExact(1_000_000n)).toBe('0.01');
    expect(microCentsToUsdInputExact(500_000n)).toBe('0.005');
    expect(microCentsToUsdInputExact(10_000n)).toBe('0.0001');
    expect(microCentsToUsdInputExact(100_000_000n)).toBe('1.00');
    expect(microCentsToUsdInputExact(-500_000n)).toBe('-0.005');

    expect(usdPerUnitsToMicroCentsString('0.005', 1)).toBe('500000');
    expect(usdPerUnitsToMicroCentsString('0.0001', 1)).toBe('10000');
    expect(usdPerUnitsToMicroCentsString('0.00005', 1)).toBeNull();

    expect(pricingModelLabel(PricingModelENUM.PER_UNIT)).toBe('Per unit');
    expect(pricingModelLabel(PricingModelENUM.PACKAGE)).toBe('Package');
    expect(pricingModelLabel(PricingModelENUM.GRADUATED)).toBe('Tiered');
    expect(pricingModelLabel(PricingModelENUM.VOLUME)).toBe('Volume');
  });

  it('bumps versions and slugifies display names', () => {
    expect(bumpVersionString('1.0')).toBe('1.1');
    expect(bumpVersionString('2.9')).toBe('2.10');
    expect(bumpVersionString('v1')).toBe('v1.1');
    expect(slugify('Claude Opus 5.6')).toBe('claude-opus-5-6');
    expect(slugify('  API Calls / Month  ')).toBe('api-calls-month');
  });

  it('rejects tokensPerCredit colliding with UNBILLED sentinel and prevents decreasing prevCap on unsorted graduated tiers', () => {
    // Huge peg (2_000_000_000n cents * 1n?) -> 20_000_000_000n micro-cents peg with $0.01/1M (1n cent) => 20B tokens/credit >= sentinel
    expect(usdPer1MToTokensPerCredit('0.01', '2000000000')).toEqual({ error: 'EXCEEDS_PEG' });

    // Unsorted tiers (1000 then 500 then unbounded): prevCap must never move backwards from 1000 to 500.
    const total = estimateMeterUsdCents({
      pricingModel: PricingModelENUM.GRADUATED,
      quantity: '1500',
      unitPriceUsd: '0.00',
      tiers: [
        { upToUnits: '1000', unitPriceUsd: '1.00' }, // 1000 * $1 = $1000
        { upToUnits: '500', unitPriceUsd: '10.00' }, // bandWidth 0 (must not rewind prevCap!)
        { upToUnits: '', unitPriceUsd: '2.00' }, // remaining 500 * $2 = $1000 -> total $2000
      ],
    });
    expect(total).toBe(200_000n);

    // Non-last blank (∞) tier must return null so preview shows — instead of misleading $0.00
    expect(
      estimateMeterUsdCents({
        pricingModel: PricingModelENUM.GRADUATED,
        quantity: '15000',
        unitPriceUsd: '0.00',
        tiers: [
          { upToUnits: '', unitPriceUsd: '0.00' },
          { upToUnits: '10000', unitPriceUsd: '0.01' },
          { upToUnits: '', unitPriceUsd: '0.005' },
        ],
      }),
    ).toBeNull();
    expect(
      estimateMeterUsdCents({
        pricingModel: PricingModelENUM.VOLUME,
        quantity: '15000',
        unitPriceUsd: '0.00',
        tiers: [
          { upToUnits: '', unitPriceUsd: '0.01' },
          { upToUnits: '', unitPriceUsd: '0.005' },
        ],
      }),
    ).toBeNull();
  });
});
