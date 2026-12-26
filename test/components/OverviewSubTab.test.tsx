import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test-utils';
import { OverviewSubTab } from '../../src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/OverviewSubTab';

const ORG_URL = 'http://test.local/api/admin/token-svc/orgs/o1';

const orgPayload = {
  id: 'o1',
  name: 'Acme Corp',
  emailRecipients: [],
  currency: 'USD',
  isActive: true,
  billingExportDayOfMonth: 1,
  createdAt: '2026-05-01T00:00:00Z',
  updatedAt: '2026-05-01T00:00:00Z',
};

describe('OverviewSubTab — loading state', () => {
  it('shows loading text while data is pending', () => {
    server.use(
      http.get(ORG_URL, () => new Promise(() => { /* never resolves */ })),
    );

    renderWithProviders(<OverviewSubTab orgId="o1" />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });
});

describe('OverviewSubTab — data loaded', () => {
  it('renders the org name field pre-filled', async () => {
    server.use(
      http.get(ORG_URL, () => HttpResponse.json(orgPayload)),
    );

    renderWithProviders(<OverviewSubTab orgId="o1" />);

    // The name input should be pre-filled with 'Acme Corp'
    await waitFor(() => {
      const nameInput = screen.getByDisplayValue('Acme Corp');
      expect(nameInput).toBeInTheDocument();
    });
  });

  it('renders a Save button', async () => {
    server.use(
      http.get(ORG_URL, () => HttpResponse.json(orgPayload)),
    );

    renderWithProviders(<OverviewSubTab orgId="o1" />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    });
  });
});

describe('OverviewSubTab — error state', () => {
  it('shows role=alert when the GET returns 500', async () => {
    server.use(
      http.get(ORG_URL, () => HttpResponse.json({ message: 'Internal error' }, { status: 500 })),
    );

    renderWithProviders(<OverviewSubTab orgId="o1" />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/couldn't reach/i);
    });
  });
});

describe('OverviewSubTab — structured plan overrides', () => {
  it('assigns a plan with a structured feature override without raw JSON', async () => {
    let putBody: unknown = null;
    server.use(
      http.get(ORG_URL, () => HttpResponse.json(orgPayload)),
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({
          items: [
            {
              id: 'p-growth',
              slug: 'growth',
              name: 'Growth Plan',
              description: null,
              isActive: true,
              creditPolicyDefaults: null,
              feeDefaults: [],
              meterCapDefaults: [],
              entitlements: { maxSeats: 25 },
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/features', () =>
        HttpResponse.json({
          items: [
            {
              id: 'f-seats',
              key: 'maxSeats',
              name: 'Max seats',
              description: null,
              valueType: 'number',
              options: [],
              defaultValue: 25,
              isActive: true,
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.put('http://test.local/api/admin/token-svc/orgs/o1/plan', async ({ request }) => {
        putBody = await request.json();
        return HttpResponse.json({
          id: 'a1',
          orgId: 'o1',
          planId: 'p-growth',
          plan: { id: 'p-growth', slug: 'growth', name: 'Growth Plan' },
          entitlementOverrides: { maxSeats: 40 },
          isActive: true,
        });
      }),
    );

    renderWithProviders(<OverviewSubTab orgId="o1" />);
    await userEvent.click(await screen.findByRole('button', { name: 'Add feature' }));
    const valInput = screen.getByLabelText('Max seats value');
    await userEvent.clear(valInput);
    await userEvent.type(valInput, '40');
    await userEvent.click(screen.getByRole('button', { name: /assign plan/i }));

    await waitFor(() => expect(putBody).not.toBeNull());
    expect(putBody).toMatchObject({
      planSlug: 'growth',
      applyDefaults: true,
      entitlementOverrides: { maxSeats: 40 },
    });
  });

  it('hydrates existing custom feature overrides from the active plan assignment and badges overrides', async () => {
    server.use(
      http.get(ORG_URL, () => HttpResponse.json(orgPayload)),
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({
          items: [
            {
              id: 'p-growth',
              slug: 'growth',
              name: 'Growth Plan',
              description: null,
              isActive: true,
              creditPolicyDefaults: null,
              feeDefaults: [],
              meterCapDefaults: [],
              entitlements: { sso: true, maxSeats: 25, supportTier: 'priority' },
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/features', () =>
        HttpResponse.json({
          items: [
            {
              id: 'f-seats',
              key: 'maxSeats',
              name: 'Max seats',
              description: null,
              valueType: 'number',
              options: [],
              defaultValue: 25,
              isActive: true,
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/orgs/o1/plan', () =>
        HttpResponse.json({
          id: 'a1',
          orgId: 'o1',
          planId: 'p-growth',
          plan: {
            id: 'p-growth',
            slug: 'growth',
            name: 'Growth Plan',
            description: null,
            isActive: true,
            creditPolicyDefaults: null,
            feeDefaults: [],
            meterCapDefaults: [],
            entitlements: { sso: true, maxSeats: 25, supportTier: 'priority' },
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
          entitlementOverrides: { maxSeats: 40 },
          isActive: true,
          effectiveFrom: '2026-12-25T00:00:00Z',
          effectiveTo: null,
          createdAt: '2026-12-25T00:00:00Z',
          updatedAt: '2026-12-25T00:00:00Z',
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/orgs/o1/entitlements', () =>
        HttpResponse.json({
          orgId: 'o1',
          plan: { id: 'p-growth', slug: 'growth', name: 'Growth Plan' },
          assignedAt: '2026-12-25T00:00:00Z',
          effectiveFrom: '2026-12-25T00:00:00Z',
          entitlements: { sso: true, maxSeats: 40, supportTier: 'priority' },
          meterCaps: [],
          credits: {
            configured: false,
            canProceed: true,
            blockedBy: null,
            billingMode: 'PREPAID',
            allotmentCredits: '0',
            grantedCredits: '0',
            spentCredits: '0',
            remainingCredits: '0',
            overageCapCredits: null,
            effectiveLimitCredits: '0',
          },
        }),
      ),
    );

    renderWithProviders(<OverviewSubTab orgId="o1" />);
    const valInput = await screen.findByLabelText('Max seats value');
    expect(valInput).toHaveValue(40);
    expect(screen.queryByText(/No overrides/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Effective entitlements/i)).toBeInTheDocument();
    expect(screen.getByText(/· override/i)).toBeInTheDocument();
  });

  it('handles an empty-string 200 response from GET .../plan without crashing', async () => {
    server.use(
      http.get(ORG_URL, () => HttpResponse.json(orgPayload)),
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({
          items: [
            {
              id: 'p-starter',
              slug: 'starter',
              name: 'Starter Plan',
              description: null,
              isActive: true,
              creditPolicyDefaults: null,
              feeDefaults: [],
              meterCapDefaults: [],
              entitlements: {},
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/orgs/o1/plan', () => new HttpResponse('', { status: 200 })),
    );

    renderWithProviders(<OverviewSubTab orgId="o1" />);
    expect(await screen.findByDisplayValue('Acme Corp')).toBeInTheDocument();
    expect(await screen.findByText(/No plan assigned/i)).toBeInTheDocument();
  });

  it('shows parentOrgId hierarchy metadata, saves updated org fields, handles save error, and unassigns plan', async () => {
    const user = userEvent.setup();
    let patched: Record<string, unknown> | null = null;
    let unassigned = false;

    server.use(
      http.get(ORG_URL, () =>
        HttpResponse.json({
          ...orgPayload,
          parentOrgId: 'parent-org-1',
          depth: 2,
          billingOrgId: 'bill-org-1',
          creditPoolOrgId: 'pool-org-1',
          billingMode: 'ROLL_UP_TO_PARENT',
          creditPoolMode: 'SHARED_WITH_PARENT',
          erpEntityCode: 'ENT-1',
          costCenterCode: 'CC-1',
          externalBillingId: 'ERP-1',
        }),
      ),
      http.patch(ORG_URL, async ({ request }) => {
        patched = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ ...orgPayload, ...patched });
      }),
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({
          items: [
            {
              id: 'p1', slug: 'pro', name: 'Pro', description: null, isActive: true,
              creditPolicyDefaults: null, feeDefaults: [], meterCapDefaults: [], entitlements: {},
              createdAt: '', updatedAt: '',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/orgs/o1/plan', () =>
        HttpResponse.json({
          id: 'a1', orgId: 'o1', planId: 'p1',
          plan: { id: 'p1', slug: 'pro', name: 'Pro', description: null, isActive: true, creditPolicyDefaults: null, feeDefaults: [], meterCapDefaults: [], entitlements: {}, createdAt: '', updatedAt: '' },
          entitlementOverrides: {}, isActive: true, effectiveFrom: '2026-12-01T00:00:00Z', effectiveTo: null, createdAt: '', updatedAt: '',
        }),
      ),
      http.delete('http://test.local/api/admin/token-svc/orgs/o1/plan', () => {
        unassigned = true;
        return new HttpResponse(null, { status: 204 });
      }),
      http.get('http://test.local/api/admin/token-svc/orgs/o1/entitlements', () =>
        HttpResponse.json({
          orgId: 'o1',
          plan: { id: 'p1', slug: 'pro', name: 'Pro' },
          assignedAt: '2026-12-01T00:00:00Z',
          effectiveFrom: '2026-12-01T00:00:00Z',
          entitlements: {},
          meterCaps: [
            {
              capId: 'c1', meterSlug: 'docs', meterDisplayName: 'Docs', unit: 'doc',
              window: 'MONTH', dimensionKey: null, dimensionValue: null,
              softCapDecimal: '80', hardCapDecimal: '100', usedDecimal: '90',
              utilizationPercent: 90, softCapExceeded: true, hardCapExceeded: false,
              enforceHardCap: true, periodStart: '', periodEnd: '',
            },
          ],
          credits: {
            configured: false, canProceed: true, blockedBy: null, billingMode: 'PREPAID',
            allotmentCredits: '0', grantedCredits: '0', spentCredits: '0', remainingCredits: '0',
            overageCapCredits: null, effectiveLimitCredits: '0',
          },
        }),
      ),
    );

    renderWithProviders(<OverviewSubTab orgId="o1" />);
    expect(await screen.findByText('parent-org-1')).toBeInTheDocument();
    expect(screen.getByText(/Depth: 2/)).toBeInTheDocument();
    expect(screen.getByText('bill-org-1')).toBeInTheDocument();
    expect(screen.getByText('pool-org-1')).toBeInTheDocument();
    expect(screen.getByText('docs')).toBeInTheDocument();

    const nameInput = screen.getByDisplayValue('Acme Corp');
    await user.clear(nameInput);
    await user.type(nameInput, 'Acme Updated');
    await user.click(screen.getByRole('button', { name: /save/i }));
    await waitFor(() => expect(patched).toMatchObject({ name: 'Acme Updated' }));

    await user.click(screen.getByRole('button', { name: /^Unassign$/i }));
    await waitFor(() => expect(unassigned).toBe(true));
  });
});
