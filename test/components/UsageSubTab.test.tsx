import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../test-utils';
import { UsageSubTab } from '../../src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/UsageSubTab';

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
