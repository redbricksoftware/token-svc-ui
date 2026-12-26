import { BillingModeENUM, ChargeCadenceENUM, ChargeKindENUM, CreditBillingPeriodENUM, PricingModelENUM, MeterRateCardDTO, PlanDTO } from '../../../../types';
import { TierDraftRow } from '../MetersTab/TierBracketsEditor';
import { WizardDraft, WizardNewMeterDraft } from './types';
export interface PeriodTotals {
    monthlyCents: bigint;
    quarterlyCents: bigint;
    annualCents: bigint;
}
export declare const ZERO_PERIOD_TOTALS: PeriodTotals;
export declare function addPeriodTotals(...items: PeriodTotals[]): PeriodTotals;
export declare function scaleMonthlyToPeriod(monthlyCents: bigint): PeriodTotals;
export declare function projectFeeCadence(amountCents: bigint, cadence: ChargeCadenceENUM): {
    recurring: PeriodTotals;
    oneTimeCents: bigint;
};
export declare function projectCreditPeriod(allotmentCents: bigint, period: CreditBillingPeriodENUM): PeriodTotals;
export declare function formatFeeCadenceLabel(cadence: ChargeCadenceENUM): string;
export declare function formatFeeDisplayLabel(fee: {
    kind: ChargeKindENUM;
    name?: string;
    sku?: string;
}): string;
export declare function estimateAiTokenChargeCents(millionsRaw: string, usdPer1MRaw: string): bigint | null;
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
export declare function computeFeesSummary(fees: FeeLineInput[]): FeesSummary;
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
export declare function resolvePlanFeesAndCredits(draft: WizardDraft, reusedPlan: PlanDTO | null, activePegMicroCents: string | null): ResolvedPlanPricing;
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
export declare function rateCardToReadOnlyFields(card: MeterRateCardDTO): RateCardReadOnlyFields;
export declare function estimateNewMeterCents(meter: WizardNewMeterDraft, qty: string): bigint | null;
export declare function estimateRateCardCents(card: MeterRateCardDTO, qty: string): bigint | null;
//# sourceMappingURL=pricingCalculator.d.ts.map