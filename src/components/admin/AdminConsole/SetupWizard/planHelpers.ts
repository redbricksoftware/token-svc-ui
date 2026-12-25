import { centsToUsdInput, creditsToUsdCents, slugify } from '../../../../money/usdConfig';
import {
  BillingModeENUM,
  CreditBillingPeriodENUM,
  type EntitlementValue,
  type PlanDTO,
} from '../../../../types';
import type { WizardEntitlementDraft, WizardPlanDraft } from './types';

export function makeUniquePlanSlug(base: string, existingSlugs: Iterable<string>): string {
  const taken = existingSlugs instanceof Set ? existingSlugs : new Set(existingSlugs);
  const normalized = slugify(base) || 'plan';
  if (!taken.has(normalized)) return normalized;
  let i = 2;
  while (taken.has(`${normalized}-${i}`)) {
    i += 1;
  }
  return `${normalized}-${i}`;
}

export function entitlementsToDrafts(
  map: Record<string, EntitlementValue>,
): WizardEntitlementDraft[] {
  return Object.entries(map).map(([key, val]) => {
    if (Array.isArray(val)) {
      return {
        key,
        kind: 'multi_select',
        value: val.join(', '),
        selectedValues: val.map(String),
      };
    }
    return {
      key,
      kind: typeof val === 'boolean' ? 'boolean' : typeof val === 'number' ? 'number' : 'string',
      value: String(val),
    };
  });
}

export function planToCloneDraft(
  plan: PlanDTO,
  activePegMicroCents: string | null,
  existingSlugs?: Iterable<string>,
): WizardPlanDraft {
  const cpd = plan.creditPolicyDefaults;
  const toUsd = (raw: string | null | undefined) =>
    raw && activePegMicroCents ? centsToUsdInput(creditsToUsdCents(raw, activePegMicroCents)) : '';
  return {
    mode: 'clone',
    sourcePlanId: plan.id,
    slug: makeUniquePlanSlug(`${plan.slug}-copy`, existingSlugs ?? [plan.slug]),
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
