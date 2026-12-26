import { describe, expect, it } from 'vitest';
import {
  entitlementsToDrafts,
  makeUniquePlanSlug,
  planToCloneDraft,
} from '../../src/components/admin/AdminConsole/SetupWizard/planHelpers';
import {
  BillingModeENUM,
  ChargeCadenceENUM,
  ChargeKindENUM,
  CreditBillingPeriodENUM,
  type PlanDTO,
} from '../../src/types';

describe('SetupWizard planHelpers', () => {
  it('generates unique normalized plan slugs', () => {
    expect(makeUniquePlanSlug('Pro Plan!', [])).toBe('pro-plan');
    expect(makeUniquePlanSlug('pro', ['pro'])).toBe('pro-2');
    expect(makeUniquePlanSlug('pro', ['pro', 'pro-2', 'pro-3'])).toBe('pro-4');
    expect(makeUniquePlanSlug('   ', [])).toBe('plan');
  });

  it('converts entitlement maps to wizard drafts', () => {
    expect(
      entitlementsToDrafts({
        sso: true,
        seats: 25,
        tier: 'gold',
        regions: ['us', 'eu'],
      }),
    ).toEqual([
      { key: 'sso', kind: 'boolean', value: 'true' },
      { key: 'seats', kind: 'number', value: '25' },
      { key: 'tier', kind: 'string', value: 'gold' },
      { key: 'regions', kind: 'multi_select', value: 'us, eu', selectedValues: ['us', 'eu'] },
    ]);
  });

  it('clones a PlanDTO into a WizardPlanDraft with unique slug and USD conversion', () => {
    const plan: PlanDTO = {
      id: 'plan-1',
      slug: 'starter',
      name: 'Starter',
      description: 'Entry tier',
      isActive: true,
      creditPolicyDefaults: {
        billingMode: BillingModeENUM.PREPAID,
        billingPeriod: CreditBillingPeriodENUM.MONTHLY,
        allotmentCredits: '5000',
        overageCapCredits: null,
        rolloverPercent: 10,
        thresholdPercents: [80],
        dailyWarningCredits: null,
        dailyCutoffCredits: null,
        weeklyWarningCredits: null,
        weeklyCutoffCredits: null,
      },
      feeDefaults: [
        {
          kind: ChargeKindENUM.BASE_FEE,
          cadence: ChargeCadenceENUM.MONTHLY,
          sku: 'base',
          name: 'Base',
          amountCents: '4900',
        },
      ],
      meterCapDefaults: [],
      entitlements: { sso: false },
      createdAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-01T00:00:00.000Z',
    };

    const draft = planToCloneDraft(plan, '1000000', ['starter', 'starter-copy']);
    expect(draft.mode).toBe('clone');
    expect(draft.sourcePlanId).toBe('plan-1');
    expect(draft.slug).toBe('starter-copy-2');
    expect(draft.name).toBe('Starter (Copy)');
    expect(draft.allotmentUsd).toBe('50.00');
    expect(draft.fees).toEqual([
      {
        kind: ChargeKindENUM.BASE_FEE,
        cadence: ChargeCadenceENUM.MONTHLY,
        sku: 'base',
        name: 'Base',
        amountUsd: '49.00',
      },
    ]);
    expect(draft.entitlements).toEqual([{ key: 'sso', kind: 'boolean', value: 'false' }]);
  });
});
