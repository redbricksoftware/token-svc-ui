import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { screen, waitFor } from '@testing-library/react';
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
