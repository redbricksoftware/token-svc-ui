import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { DiscountsView, discountScopeLabel, discountValueSummary } from '../../src/components/admin/AdminConsole/CatalogTab/DiscountsView';
import {
  useOrgDiscountApplications,
  usePreviewOrgDiscounts,
} from '../../src/hooks/admin/useDiscounts';
import {
  OrgActiveDiscountsCard,
  PlanDiscountDraftEditor,
} from '../../src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/OrgDiscountsPanel';
import { OverviewSubTab } from '../../src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/OverviewSubTab';
import { DIRECT_ROUTES, BFF_ROUTES } from '../../src/provider/routes';
import {
  BillingModeENUM,
  ChargeCadenceENUM,
  ChargeKindENUM,
  CreditBillingPeriodENUM,
  DiscountCompoundModeENUM,
  DiscountCreditImpactENUM,
  DiscountDurationTypeENUM,
  DiscountScopeTypeENUM,
  DiscountStackingModeENUM,
  DiscountTypeENUM,
  OrgBillingModeENUM,
  OrgDiscountStatusENUM,
  type AssignOrgDiscountInputDTO,
  type DiscountTemplateDTO,
  type OrgDiscountDTO,
  type PlanDTO,
} from '../../src/types';

const SAMPLE_TPL: DiscountTemplateDTO = {
  id: 'tpl-1',
  code: 'PARTNER_20',
  name: 'Partner 20%',
  description: '20% off for partners',
  discountType: DiscountTypeENUM.PERCENTAGE,
  percentBps: 2000,
  amountCents: null,
  bonusQuantityMicro: null,
  overrideUnitPriceMicroCents: null,
  currency: 'USD',
  scopeType: DiscountScopeTypeENUM.FEATURE_TAG,
  scopeTargets: { featureKeys: ['doc_ai'] },
  maxDiscountCentsPerPeriod: null,
  maxTotalDiscountCents: null,
  minSubtotalCents: null,
  stackingMode: DiscountStackingModeENUM.STACKABLE,
  compoundMode: DiscountCompoundModeENUM.COMPOUND,
  applyOrder: 30,
  appliesToCustomRates: false,
  creditImpact: DiscountCreditImpactENUM.BILLING_ONLY,
  durationType: DiscountDurationTypeENUM.FOREVER,
  durationPeriods: null,
  eligiblePlanSlugs: null,
  isActive: true,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

const SAMPLE_ORG_DISC: OrgDiscountDTO = {
  ...SAMPLE_TPL,
  id: 'od-1',
  orgId: 'org-1',
  templateId: 'tpl-1',
  planAssignmentId: null,
  keepOnPlanChange: false,
  effectiveFrom: '2026-12-01T00:00:00Z',
  effectiveTo: null,
  status: OrgDiscountStatusENUM.ACTIVE,
  reason: 'Q4 commit',
  externalRef: null,
  createdBy: null,
  revokedAt: null,
  revokedBy: null,
  revokedReason: null,
  lifetimeAppliedCents: '2500',
};

const SAMPLE_PLAN: PlanDTO = {
  id: 'plan-1',
  slug: 'pro',
  name: 'Pro Plan',
  description: 'Pro tier',
  isActive: true,
  creditPolicyDefaults: {
    billingMode: BillingModeENUM.PREPAID,
    billingPeriod: CreditBillingPeriodENUM.MONTHLY,
    allotmentCredits: '10000', // $100/mo at $0.01/credit
  },
  feeDefaults: [
    {
      kind: ChargeKindENUM.BASE_FEE,
      cadence: ChargeCadenceENUM.ANNUALLY,
      sku: 'fee:base',
      name: 'Base Fee',
      amountCents: '240000', // $2,400/yr = $200/mo
    },
  ],
  meterCapDefaults: [],
  entitlements: {},
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

describe('Discounts routes and label helpers', () => {
  it('defines both direct and BFF discount routes', () => {
    expect(DIRECT_ROUTES.adminDiscounts()).toBe('/v1/admin/discounts');
    expect(DIRECT_ROUTES.adminDiscount('d1')).toBe('/v1/admin/discounts/d1');
    expect(DIRECT_ROUTES.adminOrgDiscounts('o1')).toBe('/v1/admin/organizations/o1/discounts');
    expect(DIRECT_ROUTES.adminOrgDiscountPreview('o1')).toBe('/v1/admin/organizations/o1/discounts/preview');
    expect(DIRECT_ROUTES.adminOrgDiscountApplications('o1')).toBe('/v1/admin/organizations/o1/discount-applications');
    expect(DIRECT_ROUTES.orgDiscounts('o1')).toBe('/v1/discounts');

    expect(BFF_ROUTES.adminDiscounts()).toBe('/admin/token-svc/discounts');
    expect(BFF_ROUTES.adminOrgDiscounts('o1')).toBe('/admin/token-svc/orgs/o1/discounts');
    expect(BFF_ROUTES.adminOrgDiscount('o1', 'd1')).toBe('/admin/token-svc/orgs/o1/discounts/d1');
    expect(BFF_ROUTES.adminOrgDiscountRevoke('o1', 'd1')).toBe('/admin/token-svc/orgs/o1/discounts/d1/revoke');
    expect(BFF_ROUTES.adminOrgDiscountPreview('o1')).toBe('/admin/token-svc/orgs/o1/discounts/preview');
    expect(BFF_ROUTES.adminOrgDiscountApplications('o1')).toBe('/admin/token-svc/orgs/o1/discount-applications');
    expect(BFF_ROUTES.orgDiscounts('o1')).toBe('/organizations/o1/token-svc/discounts');
  });

  it('formats discount value summaries and scope labels', () => {
    expect(discountValueSummary(SAMPLE_TPL)).toBe('20% off');
    expect(discountValueSummary({ ...SAMPLE_TPL, discountType: DiscountTypeENUM.FIXED_AMOUNT, amountCents: '5000' })).toBe('$50.00 off');
    expect(discountValueSummary({ ...SAMPLE_TPL, discountType: DiscountTypeENUM.BONUS_UNITS, bonusQuantityMicro: '1000000000' })).toBe('+1000 free units');
    expect(discountValueSummary({ ...SAMPLE_TPL, discountType: DiscountTypeENUM.FIXED_UNIT_PRICE, overrideUnitPriceMicroCents: '2000000' })).toBe('$0.02/unit');

    expect(discountScopeLabel(DiscountScopeTypeENUM.ALL_CHARGES)).toBe('All charges');
    expect(discountScopeLabel(DiscountScopeTypeENUM.FEATURE_TAG, { featureKeys: ['doc_ai'] })).toBe('Feature: doc_ai');
    expect(discountScopeLabel(DiscountScopeTypeENUM.METER, { meterSlugs: ['api-calls'] })).toBe('Meter: api-calls');
    expect(discountScopeLabel(DiscountScopeTypeENUM.FEE_SKU, { feeSkus: ['fee:base'] })).toBe('Fee SKU: fee:base');
    expect(discountScopeLabel(DiscountScopeTypeENUM.LLM_MODEL, { llmSlug: 'anthropic', modelSlug: 'claude' })).toBe('AI: anthropic/claude');
    expect(discountScopeLabel(DiscountScopeTypeENUM.CREDIT_OVERAGE)).toBe('Credit overage');
  });
});

describe('DiscountsView', () => {
  it('lists, creates, edits, toggles active, and deletes discount templates', async () => {
    const user = userEvent.setup();
    let createdBody: unknown = null;
    let deletedId: string | null = null;
    server.use(
      http.get('http://test.local/api/admin/token-svc/discounts', () =>
        HttpResponse.json({ items: [SAMPLE_TPL], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/features', () =>
        HttpResponse.json({ items: [{ id: 'f1', key: 'doc_ai', name: 'Doc AI' }], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({ items: [{ id: 'm1', slug: 'api-calls', displayName: 'API Calls' }], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({ items: [SAMPLE_PLAN], nextCursor: null }),
      ),
      http.post('http://test.local/api/admin/token-svc/discounts', async ({ request }) => {
        createdBody = await request.json();
        return HttpResponse.json({ ...SAMPLE_TPL, id: 'tpl-2' }, { status: 201 });
      }),
      http.patch('http://test.local/api/admin/token-svc/discounts/tpl-1', () =>
        HttpResponse.json({ ...SAMPLE_TPL, isActive: false }),
      ),
      http.delete('http://test.local/api/admin/token-svc/discounts/tpl-1', () => {
        deletedId = 'tpl-1';
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderWithProviders(<DiscountsView />);
    expect(await screen.findByText('Partner 20%')).toBeInTheDocument();

    // Create a new template
    await user.type(screen.getByLabelText(/^Name$/i), 'Launch 15 Off');
    expect(screen.getByLabelText(/^Code$/i)).toHaveValue('LAUNCH_15_OFF');
    await user.click(screen.getByRole('button', { name: /Create discount template/i }));
    await waitFor(() => {
      expect(createdBody).toMatchObject({
        code: 'LAUNCH_15_OFF',
        name: 'Launch 15 Off',
        discountType: DiscountTypeENUM.PERCENTAGE,
        percentBps: 2000,
      });
    });

    // Edit existing, then cancel
    await user.click(screen.getByRole('button', { name: 'Edit' }));
    expect(screen.getByText('Edit discount template')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    // Deactivate & delete
    await user.click(screen.getByRole('button', { name: 'Deactivate' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(deletedId).toBe('tpl-1'));
  });

  it('covers FIXED_AMOUNT, BONUS_UNITS, FIXED_UNIT_PRICE, scopes, duration, and edit save', async () => {
    const user = userEvent.setup();
    let patchedBody: unknown = null;
    const createdBodies: unknown[] = [];
    server.use(
      http.get('http://test.local/api/admin/token-svc/discounts', () =>
        HttpResponse.json({ items: [SAMPLE_TPL], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/features', () =>
        HttpResponse.json({ items: [{ id: 'f1', key: 'doc_ai', name: 'Doc AI' }], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({ items: [{ id: 'm1', slug: 'api-calls', displayName: 'API Calls' }], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({ items: [SAMPLE_PLAN], nextCursor: null }),
      ),
      http.post('http://test.local/api/admin/token-svc/discounts', async ({ request }) => {
        createdBodies.push(await request.json());
        return HttpResponse.json({ ...SAMPLE_TPL, id: `tpl-${createdBodies.length}` }, { status: 201 });
      }),
      http.patch('http://test.local/api/admin/token-svc/discounts/tpl-1', async ({ request }) => {
        patchedBody = await request.json();
        return HttpResponse.json({ ...SAMPLE_TPL, name: 'Partner 20 Updated' });
      }),
    );

    renderWithProviders(<DiscountsView />);
    expect(await screen.findByText('Partner 20%')).toBeInTheDocument();

    // Edit & save
    await user.click(screen.getByRole('button', { name: 'Edit' }));
    const nameInput = screen.getByLabelText(/^Name$/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Partner 20 Updated');
    await user.click(screen.getByRole('button', { name: /Save changes/i }));
    await waitFor(() => expect(patchedBody).toMatchObject({ name: 'Partner 20 Updated' }));

    // FIXED_AMOUNT + FEE_SKU + FIXED_PERIODS
    await user.type(screen.getByLabelText(/^Name$/i), 'Waive Onboarding');
    await user.selectOptions(screen.getByLabelText(/Discount type/i), DiscountTypeENUM.FIXED_AMOUNT);
    await user.type(screen.getByLabelText('Discount amount off ($)'), '50');
    await user.selectOptions(screen.getByLabelText(/^Scope$/i), DiscountScopeTypeENUM.FEE_SKU);
    await user.type(screen.getByLabelText(/Fee SKU/i), 'fee:onboarding');
    await user.selectOptions(screen.getByLabelText(/^Duration$/i), DiscountDurationTypeENUM.FIXED_PERIODS);
    await user.type(screen.getByLabelText(/Duration periods/i), '6');
    await user.click(screen.getByRole('button', { name: /Create discount template/i }));
    await waitFor(() =>
      expect(createdBodies[0]).toMatchObject({
        discountType: DiscountTypeENUM.FIXED_AMOUNT,
        amountCents: '5000',
        scopeType: DiscountScopeTypeENUM.FEE_SKU,
        scopeTargets: { feeSkus: ['fee:onboarding'] },
        durationPeriods: 6,
      }),
    );

    // BONUS_UNITS + FEATURE_TAG
    await user.type(screen.getByLabelText(/^Name$/i), 'Bonus Docs');
    await user.selectOptions(screen.getByLabelText(/Discount type/i), DiscountTypeENUM.BONUS_UNITS);
    await user.type(screen.getByLabelText(/Bonus free units/i), '100');
    await user.selectOptions(screen.getByLabelText(/^Scope$/i), DiscountScopeTypeENUM.FEATURE_TAG);
    await user.type(screen.getByLabelText(/Feature key/i), 'doc_ai');
    await user.click(screen.getByRole('button', { name: /Create discount template/i }));
    await waitFor(() =>
      expect(createdBodies[1]).toMatchObject({
        discountType: DiscountTypeENUM.BONUS_UNITS,
        bonusQuantityMicro: '100000000',
        scopeTargets: { featureKeys: ['doc_ai'] },
      }),
    );

    // FIXED_UNIT_PRICE + LLM_MODEL (plus meter & llm inputs)
    await user.type(screen.getByLabelText(/^Name$/i), 'Custom Unit');
    await user.selectOptions(screen.getByLabelText(/Discount type/i), DiscountTypeENUM.FIXED_UNIT_PRICE);
    await user.type(screen.getByLabelText('Override unit price ($)'), '0.02');
    await user.selectOptions(screen.getByLabelText(/^Scope$/i), DiscountScopeTypeENUM.LLM_MODEL);
    await user.type(screen.getByLabelText(/Provider slug/i), 'anthropic');
    await user.type(screen.getByLabelText(/Model slug/i), 'claude-opus');
    await user.click(screen.getByRole('button', { name: /Create discount template/i }));
    await waitFor(() =>
      expect(createdBodies[2]).toMatchObject({
        discountType: DiscountTypeENUM.FIXED_UNIT_PRICE,
        overrideUnitPriceMicroCents: '2000000',
        scopeTargets: { llmSlug: 'anthropic', modelSlug: 'claude-opus' },
      }),
    );
  });
});

describe('PlanDiscountDraftEditor & OrgActiveDiscountsCard', () => {
  it('shows roll-up warning, adds template & bespoke discounts, and previews Gross->Discount->Net', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('http://test.local/api/admin/token-svc/discounts', () =>
        HttpResponse.json({ items: [SAMPLE_TPL], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/features', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
    );

    function Harness() {
      const [drafts, setDrafts] = useState<AssignOrgDiscountInputDTO[]>([]);
      return (
        <PlanDiscountDraftEditor
          orgBillingMode={OrgBillingModeENUM.ROLL_UP_TO_PARENT}
          billingOrgId="parent-1"
          selectedPlan={SAMPLE_PLAN}
          activePegMicroCents="1000000"
          value={drafts}
          onChange={setDrafts}
        />
      );
    }

    renderWithProviders(<Harness />);
    expect(await screen.findByText(/rolls billing up to its parent/i)).toBeInTheDocument();
    // Base fee $200/mo + $100/mo credit = $300/mo, $3,600/yr
    expect(screen.getByTestId('org-plan-net-monthly')).toHaveTextContent('$300.00');
    expect(screen.getByTestId('org-plan-net-annual')).toHaveTextContent('$3,600.00');

    // Add catalog template (20% off -> $60/mo off -> $240/mo net)
    await waitFor(() => expect(screen.getByLabelText('Add discount template')).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Add template' }));
    expect(screen.getByTestId('org-plan-net-monthly')).toHaveTextContent('$240.00');
    expect(screen.getByTestId('org-plan-net-annual')).toHaveTextContent('$2,880.00');

    // Add bespoke fixed discount
    await user.click(screen.getByRole('button', { name: /\+ Custom discount/i }));
    await user.type(screen.getByLabelText(/Discount name/i), 'Exec Courtesy');
    await user.click(screen.getByRole('button', { name: 'Add custom discount' }));
    expect(screen.getByText('Exec Courtesy')).toBeInTheDocument();
  });

  it('lists org discounts with lifetime cap and supports pause and revoke', async () => {
    const user = userEvent.setup();
    let patchedBody: unknown = null;
    let revoked = false;
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs/org-1/discounts', () =>
        HttpResponse.json({ items: [SAMPLE_ORG_DISC], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/discounts', () =>
        HttpResponse.json({ items: [SAMPLE_TPL], nextCursor: null }),
      ),
      http.patch('http://test.local/api/admin/token-svc/orgs/org-1/discounts/od-1', async ({ request }) => {
        patchedBody = await request.json();
        return HttpResponse.json({ ...SAMPLE_ORG_DISC, status: OrgDiscountStatusENUM.PAUSED });
      }),
      http.post('http://test.local/api/admin/token-svc/orgs/org-1/discounts/od-1/revoke', () => {
        revoked = true;
        return HttpResponse.json({ ...SAMPLE_ORG_DISC, status: OrgDiscountStatusENUM.REVOKED });
      }),
    );

    renderWithProviders(<OrgActiveDiscountsCard orgId="org-1" />);
    expect(await screen.findByText('Partner 20%')).toBeInTheDocument();
    expect(screen.getByText('$25.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Pause' }));
    await waitFor(() => expect(patchedBody).toEqual({ status: OrgDiscountStatusENUM.PAUSED }));

    await user.click(screen.getByRole('button', { name: 'Revoke' }));
    await waitFor(() => expect(revoked).toBe(true));

    // Also open + Add discount and apply a template directly on the org
    let assignedDirect: unknown = null;
    server.use(
      http.post('http://test.local/api/admin/token-svc/orgs/org-1/discounts', async ({ request }) => {
        assignedDirect = await request.json();
        return HttpResponse.json(SAMPLE_ORG_DISC, { status: 201 });
      }),
    );
    await user.click(screen.getByRole('button', { name: '+ Add discount' }));
    await user.click(screen.getByRole('button', { name: 'Add template' }));
    await user.click(screen.getByRole('button', { name: /Apply 1 discount/i }));
    await waitFor(() => expect(assignedDirect).toMatchObject({ templateCode: 'PARTNER_20' }));
  });

  it('supports useOrgDiscountApplications and usePreviewOrgDiscounts hooks', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs/org-1/discount-applications', () =>
        HttpResponse.json({ items: [{ id: 'app-1', discountCents: '500' }], nextCursor: null }),
      ),
      http.post('http://test.local/api/admin/token-svc/orgs/org-1/discounts/preview', () =>
        HttpResponse.json({ totalCents: '8000', totalDiscountCents: '2000', lines: [] }),
      ),
    );
    function HookProbe() {
      const apps = useOrgDiscountApplications('org-1');
      const preview = usePreviewOrgDiscounts('org-1');
      return (
        <div>
          <span data-testid="apps-count">{apps.data?.items.length ?? 0}</span>
          <button
            type="button"
            onClick={() =>
              void preview.mutateAsync({ from: '2026-12-01T00:00:00Z', to: '2027-01-01T00:00:00Z' })
            }
          >
            Preview
          </button>
          <span data-testid="preview-total">{preview.data?.totalCents ?? ''}</span>
        </div>
      );
    }
    renderWithProviders(<HookProbe />);
    await waitFor(() => expect(screen.getByTestId('apps-count')).toHaveTextContent('1'));
    await user.click(screen.getByRole('button', { name: 'Preview' }));
    await waitFor(() => expect(screen.getByTestId('preview-total')).toHaveTextContent('8000'));
  });

  it('sends attached discounts when assigning a plan from OverviewSubTab', async () => {
    const user = userEvent.setup();
    let assignedBody: unknown = null;
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs/org-1', () =>
        HttpResponse.json({
          id: 'org-1',
          name: 'Acme',
          isActive: true,
          billingExportDayOfMonth: 1,
          billingMode: OrgBillingModeENUM.INDEPENDENT,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/orgs', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/orgs/org-1/tree', () =>
        HttpResponse.json({ id: 'org-1', name: 'Acme', depth: 0, children: [] }),
      ),
      http.get('http://test.local/api/admin/token-svc/orgs/org-1/encryption-key', () =>
        HttpResponse.json({ configured: false }),
      ),
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({ items: [SAMPLE_PLAN], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
      http.get('http://test.local/api/admin/token-svc/orgs/org-1/plan', () => HttpResponse.json(null)),
      http.get('http://test.local/api/admin/token-svc/orgs/org-1/entitlements', () =>
        HttpResponse.json({ orgId: 'org-1', plan: null, entitlements: {}, meterCaps: [], credits: {} }),
      ),
      http.get('http://test.local/api/admin/token-svc/discounts', () =>
        HttpResponse.json({ items: [SAMPLE_TPL], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/orgs/org-1/discounts', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/features', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
      http.put('http://test.local/api/admin/token-svc/orgs/org-1/plan', async ({ request }) => {
        assignedBody = await request.json();
        return HttpResponse.json({ id: 'assign-1', plan: SAMPLE_PLAN, entitlementOverrides: {} });
      }),
    );

    renderWithProviders(<OverviewSubTab orgId="org-1" />);
    await waitFor(() => expect(screen.getByLabelText('Add discount template')).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Add template' }));
    await user.click(screen.getByRole('button', { name: /Assign plan/i }));

    await waitFor(() => {
      expect(assignedBody).toMatchObject({
        planSlug: 'pro',
        applyDefaults: true,
        discounts: [expect.objectContaining({ templateCode: 'PARTNER_20' })],
      });
    });
  });
});
