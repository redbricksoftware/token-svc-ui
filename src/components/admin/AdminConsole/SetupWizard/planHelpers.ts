import { centsToUsdInput, creditsToUsdCents } from '../../../../money/usdConfig';
import {
  BillingModeENUM,
  CreditBillingPeriodENUM,
  type EntitlementValue,
  type PlanDTO,
} from '../../../../types';
import type { WizardEntitlementDraft, WizardPlanDraft } from './types';

export function entitlementsToDrafts(
  map: Record<string, EntitlementValue>,
): WizardEntitlementDraft[] {
  return Object.entries(map).map(([key, val]) => ({
    key,
    kind: typeof val === 'boolean' ? 'boolean' : typeof val === 'number' ? 'number' : 'string',
    value: String(val),
  }));
}

export function planToCloneDraft(
  plan: PlanDTO,
  activePegMicroCents: string | null,
): WizardPlanDraft {
  const cpd = plan.creditPolicyDefaults;
  const toUsd = (raw: string | null | undefined) =>
    raw && activePegMicroCents ? centsToUsdInput(creditsToUsdCents(raw, activePegMicroCents)) : '';
  return {
    mode: 'clone',
    sourcePlanId: plan.id,
    slug: `${plan.slug}-copy`,
    name: `${plan.name} (Copy)`,
    description: plan.description ?? '',
    includeCreditDefaults: Boolean(cpd),
    billingMode: cpd?.billingMode ?? BillingModeENUM.PREPAID,
    billingPeriod: cpd?.billingPeriod ?? CreditBillingPeriodENUM.MONTHLY,
    allotmentUsd: cpd ? (toUsd(cpd.allotmentCredits) || '50.00') : '50.00',
    overageCapUsd: toUsd(cpd?.overageCapCredits),
    rolloverPercent: String(cpd?.rolloverPercent ?? 0),
    thresholdPercentsRaw: (cpd?.thresholdPercents ?? [80, 95]).join(','),
    dailyWarningUsd: toUsd(cpd?.dailyWarningCredits),
    dailyCutoffUsd: toUsd(cpd?.dailyCutoffCredits),
    weeklyWarningUsd: toUsd(cpd?.weeklyWarningCredits),
    weeklyCutoffUsd: toUsd(cpd?.weeklyCutoffCredits),
    fees: (plan.feeDefaults ?? []).map((f) => ({
      kind: f.kind,
      cadence: f.cadence,
      sku: f.sku,
      name: f.name,
      amountUsd: centsToUsdInput(f.amountCents),
    })),
    entitlements: entitlementsToDrafts(plan.entitlements ?? {}),
  };
}
