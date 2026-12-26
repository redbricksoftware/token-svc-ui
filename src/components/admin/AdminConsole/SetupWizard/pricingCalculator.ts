import {
  MICROS_PER_UNIT,
  centsToUsdInput,
  creditsToUsdCents,
  decimalToMicroString,
  estimateMeterUsdCents,
  microCentsToUsdInputExact,
  microToDecimalString,
  parseUsdToCents,
  roundDivBigInt,
} from '../../../../money/usdConfig';
import {
  BillingModeENUM,
  ChargeCadenceENUM,
  ChargeKindENUM,
  CreditBillingPeriodENUM,
  PricingModelENUM,
  type MeterRateCardDTO,
  type PlanDTO,
} from '../../../../types';
import type { TierDraftRow } from '../MetersTab/TierBracketsEditor';
import type { WizardDraft, WizardNewMeterDraft } from './types';

export interface PeriodTotals {
  monthlyCents: bigint;
  quarterlyCents: bigint;
  annualCents: bigint;
}

export const ZERO_PERIOD_TOTALS: PeriodTotals = {
  monthlyCents: 0n,
  quarterlyCents: 0n,
  annualCents: 0n,
};

export function addPeriodTotals(...items: PeriodTotals[]): PeriodTotals {
  let monthlyCents = 0n;
  let quarterlyCents = 0n;
  let annualCents = 0n;
  for (const item of items) {
    monthlyCents += item.monthlyCents;
    quarterlyCents += item.quarterlyCents;
    annualCents += item.annualCents;
  }
  return { monthlyCents, quarterlyCents, annualCents };
}

export function scaleMonthlyToPeriod(monthlyCents: bigint): PeriodTotals {
  return {
    monthlyCents,
    quarterlyCents: monthlyCents * 3n,
    annualCents: monthlyCents * 12n,
  };
}

export function projectFeeCadence(
  amountCents: bigint,
  cadence: ChargeCadenceENUM,
): { recurring: PeriodTotals; oneTimeCents: bigint } {
  switch (cadence) {
    case ChargeCadenceENUM.MONTHLY:
      return {
        recurring: {
          monthlyCents: amountCents,
          quarterlyCents: amountCents * 3n,
          annualCents: amountCents * 12n,
        },
        oneTimeCents: 0n,
      };
    case ChargeCadenceENUM.QUARTERLY:
      return {
        recurring: {
          monthlyCents: roundDivBigInt(amountCents, 3n),
          quarterlyCents: amountCents,
          annualCents: amountCents * 4n,
        },
        oneTimeCents: 0n,
      };
    case ChargeCadenceENUM.ANNUALLY:
      return {
        recurring: {
          monthlyCents: roundDivBigInt(amountCents, 12n),
          quarterlyCents: roundDivBigInt(amountCents, 4n),
          annualCents: amountCents,
        },
        oneTimeCents: 0n,
      };
    case ChargeCadenceENUM.ONE_TIME:
    default:
      return {
        recurring: ZERO_PERIOD_TOTALS,
        oneTimeCents: amountCents,
      };
  }
}

export function projectCreditPeriod(
  allotmentCents: bigint,
  period: CreditBillingPeriodENUM,
): PeriodTotals {
  switch (period) {
    case CreditBillingPeriodENUM.QUARTERLY:
      return {
        monthlyCents: roundDivBigInt(allotmentCents, 3n),
        quarterlyCents: allotmentCents,
        annualCents: allotmentCents * 4n,
      };
    case CreditBillingPeriodENUM.ANNUALLY:
      return {
        monthlyCents: roundDivBigInt(allotmentCents, 12n),
        quarterlyCents: roundDivBigInt(allotmentCents, 4n),
        annualCents: allotmentCents,
      };
    case CreditBillingPeriodENUM.MONTHLY:
    default:
      return {
        monthlyCents: allotmentCents,
        quarterlyCents: allotmentCents * 3n,
        annualCents: allotmentCents * 12n,
      };
  }
}

export function formatFeeCadenceLabel(cadence: ChargeCadenceENUM): string {
  switch (cadence) {
    case ChargeCadenceENUM.ONE_TIME:
      return 'one-time';
    case ChargeCadenceENUM.MONTHLY:
      return 'monthly';
    case ChargeCadenceENUM.QUARTERLY:
      return 'quarterly';
    case ChargeCadenceENUM.ANNUALLY:
    default:
      return 'annually';
  }
}

export function formatFeeDisplayLabel(fee: {
  kind: ChargeKindENUM;
  name?: string;
  sku?: string;
}): string {
  const name = fee.name?.trim();
  if (name) return name;
  const sku = fee.sku?.trim();
  if (sku) return sku;
  return fee.kind === ChargeKindENUM.BASE_FEE ? 'Base fee' : 'Flat fee';
}

export function estimateAiTokenChargeCents(
  millionsRaw: string,
  usdPer1MRaw: string,
): bigint | null {
  const trimmed = millionsRaw.trim();
  if (!trimmed) return 0n;
  const microMillions = decimalToMicroString(trimmed);
  if (microMillions === null) return null;
  const parsed = parseUsdToCents(usdPer1MRaw.trim() || '0');
  if ('error' in parsed) return null;
  return roundDivBigInt(BigInt(microMillions) * parsed.cents, MICROS_PER_UNIT);
}

export interface FeeLineInput {
  kind: ChargeKindENUM;
  cadence: ChargeCadenceENUM;
  name: string;
  sku: string;
  amountCents: bigint;
}

export interface FeeSummaryRow {
  label: string;
  cadence: ChargeCadenceENUM;
  amountCents: bigint;
  recurring: PeriodTotals;
  oneTimeCents: bigint;
}

export interface FeesSummary {
  rows: FeeSummaryRow[];
  recurringTotal: PeriodTotals;
  oneTimeTotalCents: bigint;
}

export function computeFeesSummary(fees: FeeLineInput[]): FeesSummary {
  const rows: FeeSummaryRow[] = [];
  let recurringTotal: PeriodTotals = ZERO_PERIOD_TOTALS;
  let oneTimeTotalCents = 0n;

  for (const fee of fees) {
    const projected = projectFeeCadence(fee.amountCents, fee.cadence);
    rows.push({
      label: formatFeeDisplayLabel(fee),
      cadence: fee.cadence,
      amountCents: fee.amountCents,
      recurring: projected.recurring,
      oneTimeCents: projected.oneTimeCents,
    });
    recurringTotal = addPeriodTotals(recurringTotal, projected.recurring);
    oneTimeTotalCents += projected.oneTimeCents;
  }

  return { rows, recurringTotal, oneTimeTotalCents };
}

export interface ResolvedPlanCreditBudget {
  billingMode: BillingModeENUM;
  billingPeriod: CreditBillingPeriodENUM;
  allotmentCents: bigint | null;
  overageCapCents: bigint | null;
  totals: PeriodTotals | null;
  missingPeg: boolean;
}

export interface ResolvedPlanPricing {
  fees: FeeLineInput[];
  creditBudget: ResolvedPlanCreditBudget | null;
  billingMode: BillingModeENUM | null;
  planName: string | null;
}

export function resolvePlanFeesAndCredits(
  draft: WizardDraft,
  reusedPlan: PlanDTO | null,
  activePegMicroCents: string | null,
): ResolvedPlanPricing {
  const p = draft.plan;

  if (p.mode === 'skip') {
    return { fees: [], creditBudget: null, billingMode: null, planName: null };
  }

  if (p.mode === 'reuse') {
    if (!reusedPlan) {
      return {
        fees: [],
        creditBudget: null,
        billingMode: null,
        planName: p.name || p.slug || null,
      };
    }

    const fees: FeeLineInput[] = (reusedPlan.feeDefaults ?? []).map((f) => ({
      kind: f.kind,
      cadence: f.cadence,
      name: f.name,
      sku: f.sku,
      amountCents: BigInt(f.amountCents),
    }));

    const cpd = reusedPlan.creditPolicyDefaults;
    if (!cpd) {
      return {
        fees,
        creditBudget: null,
        billingMode: null,
        planName: reusedPlan.name || reusedPlan.slug,
      };
    }

    const billingMode = cpd.billingMode ?? BillingModeENUM.PREPAID;
    const billingPeriod = cpd.billingPeriod ?? CreditBillingPeriodENUM.MONTHLY;
    const hasAllotment = Boolean(cpd.allotmentCredits);
    const missingPeg = Boolean((hasAllotment || cpd.overageCapCredits) && !activePegMicroCents);
    const allotmentCents =
      hasAllotment && activePegMicroCents
        ? creditsToUsdCents(cpd.allotmentCredits!, activePegMicroCents)
        : null;
    const overageCapCents =
      cpd.overageCapCredits && activePegMicroCents
        ? creditsToUsdCents(cpd.overageCapCredits, activePegMicroCents)
        : null;

    return {
      fees,
      creditBudget: {
        billingMode,
        billingPeriod,
        allotmentCents,
        overageCapCents,
        totals: allotmentCents !== null ? projectCreditPeriod(allotmentCents, billingPeriod) : null,
        missingPeg,
      },
      billingMode,
      planName: reusedPlan.name || reusedPlan.slug,
    };
  }

  // create | clone
  const fees: FeeLineInput[] = [];
  for (const f of p.fees) {
    const raw = f.amountUsd.trim() === '' ? '0' : f.amountUsd;
    const parsed = parseUsdToCents(raw);
    if ('error' in parsed) continue;
    fees.push({
      kind: f.kind,
      cadence: f.cadence,
      name: f.name,
      sku: f.sku,
      amountCents: parsed.cents,
    });
  }

  let creditBudget: ResolvedPlanCreditBudget | null = null;
  let billingMode: BillingModeENUM | null = null;

  if (p.includeCreditDefaults) {
    billingMode = p.billingMode;
    const allotmentParsed = parseUsdToCents(p.allotmentUsd.trim() === '' ? '0' : p.allotmentUsd);
    const allotmentCents = 'error' in allotmentParsed ? null : allotmentParsed.cents;
    const overageCapRaw = p.overageCapUsd.trim();
    const overageCapParsed = overageCapRaw ? parseUsdToCents(overageCapRaw) : null;
    const overageCapCents =
      overageCapParsed && !('error' in overageCapParsed) ? overageCapParsed.cents : null;

    creditBudget = {
      billingMode: p.billingMode,
      billingPeriod: p.billingPeriod,
      allotmentCents,
      overageCapCents,
      totals: allotmentCents !== null ? projectCreditPeriod(allotmentCents, p.billingPeriod) : null,
      missingPeg: false,
    };
  }

  return {
    fees,
    creditBudget,
    billingMode,
    planName: p.name.trim() || p.slug.trim() || null,
  };
}

export interface RateCardReadOnlyFields {
  pricingModel: PricingModelENUM;
  pricePerUnits: number;
  unitPriceUsd: string;
  packageSize: string;
  includedQuantity: string;
  minChargeUsd: string;
  maxChargeUsd: string;
  tiers: TierDraftRow[];
}

export function rateCardToReadOnlyFields(card: MeterRateCardDTO): RateCardReadOnlyFields {
  return {
    pricingModel: card.pricingModel,
    pricePerUnits: 1,
    unitPriceUsd: card.unitPriceMicroCents ? microCentsToUsdInputExact(card.unitPriceMicroCents, 2) : '0.00',
    packageSize: card.packageSizeMicro ? microToDecimalString(card.packageSizeMicro) : '',
    includedQuantity:
      card.includedQuantityDecimal ||
      (card.includedQuantityMicro ? microToDecimalString(card.includedQuantityMicro) : ''),
    minChargeUsd: card.minimumChargeCents ? centsToUsdInput(card.minimumChargeCents) : '',
    maxChargeUsd: card.maximumChargeCents ? centsToUsdInput(card.maximumChargeCents) : '',
    tiers: (card.tiers ?? []).map((t) => ({
      upToUnits: t.upToUnitsMicro ? microToDecimalString(t.upToUnitsMicro) : '',
      unitPriceUsd: microCentsToUsdInputExact(t.unitPriceMicroCents, 2),
      flatFeeUsd: t.flatFeeCents ? centsToUsdInput(t.flatFeeCents) : '',
    })),
  };
}

export function estimateNewMeterCents(meter: WizardNewMeterDraft, qty: string): bigint | null {
  const isGraduated = meter.pricingModel === PricingModelENUM.GRADUATED;
  return estimateMeterUsdCents({
    pricingModel: meter.pricingModel,
    quantity: qty,
    unitPriceUsd: meter.unitPriceUsd,
    pricePerUnits: meter.pricePerUnits ?? 1,
    packageSize: meter.packageSize,
    includedQuantity: isGraduated ? '' : meter.includedQuantity,
    minChargeUsd: meter.minChargeUsd,
    maxChargeUsd: meter.maxChargeUsd,
    tiers: meter.tiers,
  });
}

export function estimateRateCardCents(card: MeterRateCardDTO, qty: string): bigint | null {
  const fields = rateCardToReadOnlyFields(card);
  return estimateMeterUsdCents({
    pricingModel: fields.pricingModel,
    quantity: qty,
    unitPriceUsd: fields.unitPriceUsd,
    pricePerUnits: fields.pricePerUnits,
    packageSize: fields.packageSize,
    includedQuantity:
      fields.pricingModel === PricingModelENUM.GRADUATED ? '' : fields.includedQuantity,
    minChargeUsd: fields.minChargeUsd,
    maxChargeUsd: fields.maxChargeUsd,
    tiers: fields.tiers,
  });
}
