import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router';
import { renderWithProviders } from '../test-utils';
import { AdminConsole } from '../../src/components/admin/AdminConsole';
import { STRINGS } from '../../src/strings';

const orgHandler = http.get('http://test.local/api/admin/token-svc/orgs', () =>
  HttpResponse.json({
    items: [
      {
        id: 'o1',
        name: 'Acme',
        emailRecipients: [],
        currency: 'USD',
        isActive: true,
        billingExportDayOfMonth: 1,
        createdAt: '2026-05-09T00:00:00Z',
        updatedAt: '2026-05-09T00:00:00Z',
      },
    ],
    nextCursor: null,
  }),
);

const orgDetailHandler = http.get('http://test.local/api/admin/token-svc/orgs/o1', () =>
  HttpResponse.json({
    id: 'o1',
    name: 'Acme',
    emailRecipients: [],
    currency: 'USD',
    isActive: true,
    billingExportDayOfMonth: 1,
    createdAt: '2026-05-09T00:00:00Z',
    updatedAt: '2026-05-09T00:00:00Z',
  }),
);

describe('OrgDetail / KeysSubTab', () => {
  it('shows plaintext key once + clears after Done', async () => {
    server.use(
      orgHandler,
      orgDetailHandler,
      http.get('http://test.local/api/admin/token-svc/orgs/o1/api-keys', () =>
        HttpResponse.json({ items: [] }),
      ),
      http.post('http://test.local/api/admin/token-svc/orgs/o1/api-keys', () =>
        HttpResponse.json({
          id: 'k1',
          keyPrefix: 'tok_live_AB',
          plaintext: 'tok_live_FULLSECRET',
          name: 'primary',
          scope: 'ORG',
          createdAt: '2026-05-09T00:00:00Z',
        }),
      ),
    );

    renderWithProviders(
      <Routes>
        <Route path="/admin/token-svc/*" element={<AdminConsole basePath="/admin/token-svc" />} />
      </Routes>,
      { initialEntries: ['/admin/token-svc/orgs/o1/keys'] },
    );

    const input = await screen.findByPlaceholderText(STRINGS.placeholders.keyLabel);
    await userEvent.type(input, 'primary');
    await userEvent.click(screen.getByRole('button', { name: /issue key/i }));
    expect(await screen.findByText('tok_live_FULLSECRET')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /done/i }));
    expect(screen.queryByText('tok_live_FULLSECRET')).not.toBeInTheDocument();
  });
});

describe('OrgDetail nav', () => {
  it('renders org sections as a <nav> (role=navigation), not a tablist', async () => {
    server.use(
      orgHandler,
      orgDetailHandler,
      http.get('http://test.local/api/admin/token-svc/orgs/o1/api-keys', () =>
        HttpResponse.json({ items: [] }),
      ),
    );

    renderWithProviders(
      <Routes>
        <Route path="/admin/token-svc/*" element={<AdminConsole basePath="/admin/token-svc" />} />
      </Routes>,
      { initialEntries: ['/admin/token-svc/orgs/o1/keys'] },
    );

    // Wait for org sections nav to appear
    await screen.findByRole('navigation', { name: STRINGS.nav.orgSectionsLabel });
    const orgNav = screen.getByRole('navigation', { name: STRINGS.nav.orgSectionsLabel });
    expect(orgNav.tagName).toBe('NAV');
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
  });
});
