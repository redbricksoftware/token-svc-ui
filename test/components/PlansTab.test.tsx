import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { PlansTab } from '../../src/components/admin/AdminConsole/PlansTab';
import { STRINGS } from '../../src/strings';

describe('PlansTab', () => {
  it('creates a plan with credit defaults, fee default, meter cap default, and entitlements', async () => {
    let createdPayload: unknown = null;
    let deletedId: string | null = null;
    let items: unknown[] = [];

    server.use(
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({
          items: [
            {
              id: 'm1',
              slug: 'seats',
              displayName: 'Seats',
              unit: 'seat',
              aggregation: 'UNIQUE_COUNT',
              description: null,
              isActive: true,
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({ items, nextCursor: null }),
      ),
      http.post('http://test.local/api/admin/token-svc/plans', async ({ request }) => {
        createdPayload = await request.json();
        const row = {
          id: 'p1',
          ...(createdPayload as Record<string, unknown>),
          isActive: true,
          createdAt: '2026-12-25T00:00:00Z',
          updatedAt: '2026-12-25T00:00:00Z',
        };
        items = [row];
        return HttpResponse.json(row, { status: 201 });
      }),
      http.delete('http://test.local/api/admin/token-svc/plans/:id', ({ params }) => {
        deletedId = String(params.id);
        items = [];
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderWithProviders(<PlansTab />);
    expect(await screen.findByText(STRINGS.state.empty)).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(STRINGS.plans.slug), 'pro');
    await userEvent.type(screen.getByLabelText(STRINGS.plans.name), 'Pro Plan');

    // Enable credit defaults (default MSW peg = $0.01/credit -> $50.00 = 5,000 credits)
    await userEvent.click(screen.getByLabelText(STRINGS.plans.creditDefaultsTitle));
    expect(await screen.findByText(/= 5,000 credits/)).toBeInTheDocument();

    // Add fee default in USD
    await userEvent.click(screen.getByRole('button', { name: STRINGS.plans.addFeeDefault }));
    await userEvent.type(screen.getByLabelText('Fee SKU 1'), 'platform:pro');
    await userEvent.type(screen.getByLabelText('Fee name 1'), 'Pro Base Fee');
    await userEvent.clear(screen.getByLabelText('Fee amount 1'));
    await userEvent.type(screen.getByLabelText('Fee amount 1'), '99.00');

    // Add meter cap default
    await userEvent.click(screen.getByRole('button', { name: STRINGS.plans.addCapDefault }));
    await userEvent.type(screen.getByLabelText('Cap hard 1'), '50');

    // Add feature entitlement
    await userEvent.click(screen.getByRole('button', { name: STRINGS.plans.addEntitlement }));
    await userEvent.type(screen.getByLabelText('Entitlement key 1'), 'sso');

    await userEvent.click(screen.getByRole('button', { name: STRINGS.plans.createPlan }));

    await waitFor(() => expect(createdPayload).not.toBeNull());
    expect(createdPayload).toMatchObject({
      slug: 'pro',
      name: 'Pro Plan',
      creditPolicyDefaults: {
        billingMode: 'PREPAID',
        billingPeriod: 'MONTHLY',
        allotmentCredits: '5000',
      },
      feeDefaults: [
        {
          kind: 'BASE_FEE',
          cadence: 'MONTHLY',
          sku: 'platform:pro',
          name: 'Pro Base Fee',
          amountCents: '9900',
        },
      ],
      meterCapDefaults: [
        {
          meterSlug: 'seats',
          window: 'MONTH',
          hardCap: '50',
          enforceHardCap: false,
        },
      ],
      entitlements: { sso: true },
    });

    expect(await screen.findByText('Pro Plan')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: STRINGS.cta.delete }));
    await waitFor(() => expect(deletedId).toBe('p1'));
  });

  it('falls back to raw credit inputs when no credit peg is configured', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json(null),
      ),
    );
    renderWithProviders(<PlansTab />);
    await userEvent.click(await screen.findByLabelText(STRINGS.plans.creditDefaultsTitle));
    expect(await screen.findByLabelText(STRINGS.credits.allotmentCredits)).toBeInTheDocument();
    expect(screen.getByText(STRINGS.credits.noPegConfigured)).toBeInTheDocument();
  });

  it('blocks submit when overage cap has invalid sub-penny USD instead of coercing to null', async () => {
    let posted = false;
    server.use(
      http.post('http://test.local/api/admin/token-svc/plans', () => {
        posted = true;
        return HttpResponse.json({ id: 'p-bad' }, { status: 201 });
      }),
    );
    renderWithProviders(<PlansTab />);
    await userEvent.type(await screen.findByLabelText(STRINGS.plans.slug), 'bad-plan');
    await userEvent.type(screen.getByLabelText(STRINGS.plans.name), 'Bad Plan');
    await userEvent.click(screen.getByLabelText(STRINGS.plans.creditDefaultsTitle));
    await userEvent.type(await screen.findByLabelText(STRINGS.credits.overageCap), '100.005');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.plans.createPlan }));

    expect(await screen.findAllByRole('alert')).not.toHaveLength(0);
    expect(posted).toBe(false);
  });

  it('preserves untouched non-exact legacy credit counts when editing a plan', async () => {
    let patchedBody: Record<string, unknown> | null = null;
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: '1350000' }),
      ),
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({
          items: [
            {
              id: 'p-leg',
              slug: 'legacy',
              name: 'Legacy Plan',
              description: null,
              isActive: true,
              creditPolicyDefaults: {
                billingMode: 'PREPAID',
                billingPeriod: 'MONTHLY',
                allotmentCredits: '3333',
                overageCapCredits: '777',
                rolloverPercent: 0,
                thresholdPercents: [80, 95],
              },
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
      http.patch('http://test.local/api/admin/token-svc/plans/p-leg', async ({ request }) => {
        patchedBody = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ id: 'p-leg', ...patchedBody, slug: 'legacy', isActive: true, createdAt: '', updatedAt: '' });
      }),
    );

    renderWithProviders(<PlansTab />);
    expect(await screen.findByText('Legacy Plan')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.editTarget }));
    const nameInput = screen.getByLabelText(STRINGS.plans.name);
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, 'Legacy Plan Renamed');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.saveChanges }));

    await waitFor(() => expect(patchedBody).not.toBeNull());
    expect(patchedBody).toMatchObject({
      name: 'Legacy Plan Renamed',
      creditPolicyDefaults: {
        allotmentCredits: '3333',
        overageCapCredits: '777',
      },
    });
  });
});
