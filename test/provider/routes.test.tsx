import { describe, it, expect, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { DIRECT_ROUTES, BFF_ROUTES, resolveTokenSvcRoutes } from '../../src/provider/routes';
import { SystemTab } from '../../src/components/admin/AdminConsole/SystemTab';
import { renderWithProviders } from '../test-utils';

describe('resolveTokenSvcRoutes', () => {
  it('defaults to DIRECT_ROUTES when apiStyle is omitted', () => {
    const routes = resolveTokenSvcRoutes({});
    expect(routes.adminOrgs()).toBe('/v1/admin/organizations');
    expect(routes.adminOrg('a/b')).toBe('/v1/admin/organizations/a%2Fb');
    expect(routes.adminSystemAdminKeys()).toBe('/v1/admin/api-keys');
    expect(routes.adminSystemEnv()).toBeNull();
    expect(routes.orgCreditEstimate('org1')).toBe('/v1/organizations/org1/credit/estimate');
    expect(routes.publicCatalogLlms()).toBe('/v1/catalog/llms');
    expect(routes.adminCatalogListLlms()).toBe('/v1/catalog/llms');
    expect(routes.adminCatalogListModels()).toBe('/v1/catalog/models');
    expect(routes).toEqual(DIRECT_ROUTES);
  });

  it('uses BFF_ROUTES when apiStyle is bff', () => {
    const routes = resolveTokenSvcRoutes({ apiStyle: 'bff' });
    expect(routes.adminOrgs()).toBe('/admin/token-svc/orgs');
    expect(routes.adminSystemEnv()).toBe('/admin/token-svc/system/env');
    expect(routes.orgCreditEstimate('org1')).toBe('/organizations/org1/token-svc/credit/estimate');
    expect(routes.adminCatalogListLlms()).toBe('/admin/token-svc/catalog/llms');
    expect(routes.adminCatalogListModels()).toBe('/admin/token-svc/catalog/models');
    expect(routes).toEqual(BFF_ROUTES);
  });

  it('merges custom route overrides over the selected preset', () => {
    const routes = resolveTokenSvcRoutes({
      apiStyle: 'bff',
      routes: {
        adminSystemEnv: () => null,
        adminOrgs: () => '/custom/orgs',
      },
    });
    expect(routes.adminOrgs()).toBe('/custom/orgs');
    expect(routes.adminSystemEnv()).toBeNull();
    expect(routes.adminBillingExports()).toBe('/admin/token-svc/billing-exports');
  });
});

describe('SystemTab in direct mode', () => {
  beforeEach(() => {
    server.use(
      http.get('http://test.local/api/v1/admin/api-keys', () =>
        HttpResponse.json({
          items: [
            {
              id: 'k1',
              keyPrefix: 'tok_admin_abc',
              name: 'bootstrap',
              scope: 'ADMIN',
              createdAt: '2026-01-01T00:00:00Z',
              lastUsedAt: null,
              revokedAt: null,
            },
          ],
        }),
      ),
    );
  });

  it('hides the Environment card when adminSystemEnv returns null and loads keys from /v1/admin/api-keys', async () => {
    renderWithProviders(<SystemTab />, {
      config: {
        baseUrl: 'http://test.local/api',
        auth: { mode: 'cookie' },
        apiStyle: 'direct',
      },
    });

    await waitFor(() => {
      expect(screen.getByText('tok_admin_abc')).toBeInTheDocument();
    });
    expect(screen.queryByText('Environment')).not.toBeInTheDocument();
  });
});
