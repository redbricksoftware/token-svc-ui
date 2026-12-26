import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test-utils';
import { UsageSubTab } from '../../src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/UsageSubTab';
import { STRINGS } from '../../src/strings';

const BASE = 'http://test.local/api';

// The usage hook hits /admin/token-svc/orgs/:orgId/usage with from/to query params.
// We match the base path only (MSW ignores unspecified params).
const usageUrl = `${BASE}/admin/token-svc/orgs/o1/usage`;

describe('UsageSubTab — loading state', () => {
  it('shows loading text while data is pending', () => {
    server.use(
      http.get(usageUrl, () => new Promise(() => { /* never resolves */ })),
    );

    renderWithProviders(<UsageSubTab orgId="o1" />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });
});

describe('UsageSubTab — empty state', () => {
  it('shows empty state text when there are no usage events', async () => {
    server.use(
      http.get(usageUrl, () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
    );

    renderWithProviders(<UsageSubTab orgId="o1" />);

    await waitFor(() => {
      expect(screen.getByText(/nothing to show/i)).toBeInTheDocument();
    });
  });
});

describe('UsageSubTab — data loaded', () => {
  it('shows an event whose model has no price as "Cost unknown" (D100)', async () => {
    const event = { id: 'ev1', orgId: 'o1', llm: 'anthropic', model: 'new-model', name: 'My flow', costCents: null, currency: 'USD', occurredAt: '2026-06-01T12:00:00Z' };
    server.use(http.get(usageUrl, () => HttpResponse.json({ items: [event, { ...event, id: 'ev2', costCents: '150' }], nextCursor: null })));
    renderWithProviders(<UsageSubTab orgId="o1" />);
    await screen.findByText('Cost unknown');
    expect(screen.getAllByRole('row').slice(1).map((row) => row.lastElementChild!.textContent)).toEqual(['Cost unknown', '$1.50']);
  });

  it('renders usage rows in a table', async () => {
    server.use(
      http.get(usageUrl, () =>
        HttpResponse.json({
          items: [
            {
              id: 'ev1',
              orgId: 'o1',
              llm: 'anthropic',
              model: 'claude-sonnet-4-6',
              name: 'My flow',
              costCents: '150',
              currency: 'USD',
              occurredAt: '2026-06-01T12:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
    );

    renderWithProviders(<UsageSubTab orgId="o1" />);

    await waitFor(() => {
      expect(screen.getByText('anthropic/claude-sonnet-4-6')).toBeInTheDocument();
    });
    expect(screen.getByText('My flow')).toBeInTheDocument();
  });
});

describe('UsageSubTab — error state', () => {
  it('shows role=alert when the GET returns 500', async () => {
    server.use(
      http.get(usageUrl, () =>
        HttpResponse.json({ message: 'Internal server error' }, { status: 500 }),
      ),
    );

    renderWithProviders(<UsageSubTab orgId="o1" />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/couldn't reach/i);
    });
  });
});

describe('UsageSubTab — rollups and breakdown', () => {
  it('renders rollup and breakdown cards when non-empty', async () => {
    server.use(
      http.get(usageUrl, () => HttpResponse.json({ items: [], nextCursor: null })),
      http.get(`${usageUrl}/rollups`, () =>
        HttpResponse.json({
          items: [{ day: '2026-06-01', totalCostCents: '250', totalCreditsMicro: '1000000', eventCount: '2', unknownCostEventCount: '0' }],
          from: '2026-06-01',
          to: '2026-07-01',
          granularity: 'day',
        }),
      ),
      http.get(`${usageUrl}/breakdown`, () =>
        HttpResponse.json({
          items: [{ key: 'anthropic/claude-sonnet-4', totalCostCents: '250', totalCreditsMicro: '1000000', eventCount: '2', unknownCostEventCount: '0' }],
          from: '2026-06-01',
          to: '2026-07-01',
          by: 'MODEL',
        }),
      ),
    );
    renderWithProviders(<UsageSubTab orgId="o1" />);
    expect(await screen.findByText('Daily rollups')).toBeInTheDocument();
    expect(await screen.findByText('anthropic/claude-sonnet-4')).toBeInTheDocument();
  });
});

describe('UsageSubTab — meter events submission and voiding', () => {
  it('submits meter usage, lists submitted events, and voids a billable event', async () => {
    let submittedBody: unknown = null;
    let voided = false;
    let voidBody: unknown = null;

    server.use(
      http.get(usageUrl, () => HttpResponse.json({ items: [], nextCursor: null })),
      http.get(`${BASE}/admin/token-svc/orgs/o1/meter-events`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'me-1',
              orgId: 'o1',
              meterId: 'm1',
              meterSlug: 'pro-services',
              occurredAt: '2026-06-01T12:00:00Z',
              quantityMicro: '2500000',
              quantityDecimal: '2.5',
              subjectId: 'eng-1',
              source: 'MANUAL',
              description: 'Onboarding hours',
              actorId: 'admin-1',
              dimensions: {},
              billable: !voided,
              createdAt: '2026-06-01T12:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.post(`${BASE}/admin/token-svc/meter-events`, async ({ request }) => {
        submittedBody = await request.json();
        return HttpResponse.json({ id: 'me-2', quantityMicro: '1500000', quantityDecimal: '1.5' });
      }),
      http.post(`${BASE}/admin/token-svc/orgs/o1/meter-events/me-1/void`, async ({ request }) => {
        voidBody = await request.json();
        voided = true;
        return HttpResponse.json({
          id: 'me-1',
          orgId: 'o1',
          meterId: 'm1',
          meterSlug: 'pro-services',
          occurredAt: '2026-06-01T12:00:00Z',
          quantityMicro: '2500000',
          quantityDecimal: '2.5',
          subjectId: 'eng-1',
          source: 'MANUAL',
          description: 'Onboarding hours',
          actorId: 'admin-1',
          dimensions: {},
          billable: false,
          createdAt: '2026-06-01T12:00:00Z',
        });
      }),
    );

    renderWithProviders(<UsageSubTab orgId="o1" />);
    expect(await screen.findByText('Onboarding hours')).toBeInTheDocument();
    expect(screen.getByText('Billable')).toBeInTheDocument();

    // Submit a new meter usage event
    await userEvent.type(screen.getByLabelText(STRINGS.meters.meterSlug), 'outcomes');
    await userEvent.clear(screen.getByLabelText(STRINGS.meters.quantity));
    await userEvent.type(screen.getByLabelText(STRINGS.meters.quantity), '1.5');
    await userEvent.type(screen.getByLabelText(STRINGS.meters.description), 'Ticket resolved');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.meters.submitUsage }));
    expect(await screen.findByText(STRINGS.state.saved)).toBeInTheDocument();
    expect(submittedBody).toMatchObject({
      orgId: 'o1',
      meterSlug: 'outcomes',
      quantity: '1.5',
      description: 'Ticket resolved',
    });

    // Void the existing event
    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.voidEvent }));
    expect(await screen.findByText(STRINGS.targets.voided)).toBeInTheDocument();
    expect(voidBody).toMatchObject({ reason: 'Admin void' });
  });

  it('shows rating summary lines and surfaces submit meter usage error', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(usageUrl, () => HttpResponse.json({ items: [], nextCursor: null })),
      http.get(`${BASE}/admin/token-svc/orgs/o1/rating-summary`, () =>
        HttpResponse.json({
          orgId: 'o1', orgName: 'Acme', currency: 'USD', from: '2026-06-01', to: '2026-07-01',
          totalCents: '4500', totalUsd: '$45.00', totalCreditsMicro: '0',
          lines: [
            { kind: 'METER', sku: 'docs', name: 'Documents', unit: 'doc', quantityDecimal: '100', totalCents: '4500', totalUsd: '$45.00' },
          ],
        }),
      ),
      http.post(`${BASE}/admin/token-svc/meter-events`, () =>
        HttpResponse.json({ message: 'Unknown meter' }, { status: 400 }),
      ),
    );

    renderWithProviders(<UsageSubTab orgId="o1" />);
    expect(await screen.findByText('Documents')).toBeInTheDocument();
    expect(screen.getAllByText('$45.00').length).toBeGreaterThanOrEqual(1);

    await user.type(screen.getByLabelText(STRINGS.meters.meterSlug), 'bad-meter');
    await user.click(screen.getByRole('button', { name: STRINGS.meters.submitUsage }));
    expect(await screen.findByText(/Unknown meter/i)).toBeInTheDocument();
  });
});
