import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { AdminConsole } from '../../src/components/admin/AdminConsole';
import { Routes, Route } from 'react-router';
import userEvent from '@testing-library/user-event';
import { STRINGS } from '../../src/strings';

describe('AdminConsole', () => {
  it('redirects /admin/token-svc -> /admin/token-svc/orgs', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/admin/token-svc/*" element={<AdminConsole basePath="/admin/token-svc" />} />
      </Routes>,
      { initialEntries: ['/admin/token-svc'] },
    );
    expect(await screen.findByPlaceholderText(/new org name/i)).toBeInTheDocument();
  });

  it('deep-links to catalog tab', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/admin/token-svc/*" element={<AdminConsole basePath="/admin/token-svc" />} />
      </Routes>,
      { initialEntries: ['/admin/token-svc/catalog/models'] },
    );
    expect(await screen.findByRole('button', { name: 'All' })).toBeInTheDocument();
  });

  it('renders admin nav as a <nav> element (role=navigation), not a tablist', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/admin/token-svc/*" element={<AdminConsole basePath="/admin/token-svc" />} />
      </Routes>,
      { initialEntries: ['/admin/token-svc/orgs'] },
    );
    // Wait for the nav to appear
    await screen.findByPlaceholderText(/new org name/i);
    const nav = screen.getByRole('navigation', { name: STRINGS.nav.adminNavLabel });
    expect(nav.tagName).toBe('NAV');
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
  });

  it('shows error state when GET /admin/token-svc/orgs returns 500', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs', () =>
        HttpResponse.json(null, { status: 500 }),
      ),
    );
    renderWithProviders(
      <Routes>
        <Route path="/admin/token-svc/*" element={<AdminConsole basePath="/admin/token-svc" />} />
      </Routes>,
      { initialEntries: ['/admin/token-svc/orgs'] },
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(STRINGS.state.networkError);
  });

  it('shows role=alert on create-org failure', async () => {
    server.use(
      http.post('http://test.local/api/admin/token-svc/orgs', () =>
        HttpResponse.json({ message: 'Name already taken' }, { status: 409 }),
      ),
    );
    renderWithProviders(
      <Routes>
        <Route path="/admin/token-svc/*" element={<AdminConsole basePath="/admin/token-svc" />} />
      </Routes>,
      { initialEntries: ['/admin/token-svc/orgs'] },
    );
    const input = await screen.findByPlaceholderText(STRINGS.placeholders.newOrgName);
    await userEvent.type(input, 'Acme');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.cta.create }));
    const alert = await screen.findByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveTextContent(/name already taken/i);
  });

  it('reflects runtime config.strings overrides on top-level nav labels', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/admin/token-svc/*" element={<AdminConsole basePath="/admin/token-svc" />} />
      </Routes>,
      {
        initialEntries: ['/admin/token-svc/orgs'],
        config: {
          baseUrl: 'http://test.local/api',
          apiStyle: 'bff',
          auth: { mode: 'cookie' },
          strings: { nav: { organizations: 'Tenants', creditPricing: 'Rate cards' } },
        },
      },
    );
    expect(await screen.findByRole('link', { name: 'Tenants' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Rate cards' })).toBeInTheDocument();
  });

  it('lists Setup Wizard as the first top-level nav tab and routes /wizard', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/admin/token-svc/*" element={<AdminConsole basePath="/admin/token-svc" />} />
      </Routes>,
      { initialEntries: ['/admin/token-svc/wizard'] },
    );
    const nav = await screen.findByRole('navigation', { name: STRINGS.nav.adminNavLabel });
    const links = Array.from(nav.querySelectorAll('a'));
    expect(links[0]?.textContent).toBe(STRINGS.nav.wizard);
    expect(await screen.findByRole('navigation', { name: STRINGS.wizard.stepsNavLabel })).toBeInTheDocument();
  });

  it('toggles the Admin AI Copilot drawer from the nav button', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/admin/token-svc/*" element={<AdminConsole basePath="/admin/token-svc" />} />
      </Routes>,
      { initialEntries: ['/admin/token-svc/orgs'] },
    );

    const copilotBtn = await screen.findByRole('button', { name: 'AI Copilot' });
    expect(screen.queryByRole('dialog', { name: 'Admin AI Copilot' })).not.toBeInTheDocument();

    await user.click(copilotBtn);
    expect(await screen.findByRole('dialog', { name: 'Admin AI Copilot' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog', { name: 'Admin AI Copilot' })).not.toBeInTheDocument();
  });
});
