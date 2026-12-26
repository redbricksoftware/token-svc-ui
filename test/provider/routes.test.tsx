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

  it('builds valid encoded paths for every DIRECT_ROUTES and BFF_ROUTES entry', () => {
    const checkAll = (routes: typeof DIRECT_ROUTES, isDirect: boolean) => {
      const prefix = isDirect ? '/v1/' : '/';
      expect(routes.adminOrgs().startsWith(prefix)).toBe(true);
      expect(routes.adminOrg('a/b')).toContain('a%2Fb');
      expect(routes.adminOrgTree('o/1')).toContain('o%2F1/tree');
      expect(routes.adminOrgDescendants('o/1')).toContain('o%2F1/descendants');
      expect(routes.adminOrgReparent('o/1')).toContain('o%2F1/reparent');
      expect(routes.adminOrgEncryptionKey('o/1')).toContain('o%2F1/encryption-key');
      expect(routes.adminOrgEncryptionKeyRotate('o/1')).toContain('o%2F1/encryption-key/rotate');
      expect(routes.adminOrgApiKeys('o/1')).toContain('o%2F1');
      expect(routes.adminOrgApiKey('o/1', 'k/2')).toContain('k%2F2');
      expect(routes.adminOrgWebhooks('o1')).toContain('webhooks');
      expect(routes.adminOrgWebhookDeliveries('o1')).toContain('deliveries');
      expect(routes.adminOrgWebhookDeliveryReplay('o1', 'd/1')).toContain('d%2F1/replay');
      expect(routes.adminOrgWebhookTest('o1')).toContain('webhooks/test');
      expect(routes.adminOrgUsage('o1')).toContain('usage');
      expect(routes.adminOrgUsageRollups('o1')).toContain('rollups');
      expect(routes.adminOrgUsageBreakdown('o1')).toContain('breakdown');
      expect(routes.adminOrgCreditPolicy('o1')).toContain('credit/policy');
      expect(routes.adminOrgCreditMetering('o1')).toContain('credit/metering');
      expect(routes.adminOrgCreditGrants('o1')).toContain('credit/grants');
      expect(routes.adminOrgCreditReserve('o1')).toContain('credit/reserve');
      expect(routes.adminOrgCreditExtend('o1')).toContain('credit/extend');
      expect(routes.adminOrgCreditConsume('o1')).toContain('credit/consume');
      expect(routes.adminOrgCreditRelease('o1')).toContain('credit/release');
      expect(routes.adminCreditPeg()).toContain('credit/peg');
      expect(routes.adminCreditRateCards()).toContain('credit/rate-cards');
      expect(routes.adminCreditRateCard('rc/1')).toContain('rc%2F1');
      expect(routes.adminCreditRateCardPublish('rc1')).toContain('rc1/publish');
      expect(routes.adminCreditRateCardRetire('rc1')).toContain('rc1/retire');
      expect(routes.adminCreditRateCardMarginReadout('rc1')).toContain('rc1/margin-readout');
      expect(routes.adminCreditReconciliation()).toContain('credit/reconciliation');
      expect(routes.publicCreditRateCards()).toContain('credit/rate-cards');
      expect(routes.adminMeters()).toContain('meters');
      expect(routes.adminMeter('m/1')).toContain('m%2F1');
      expect(routes.adminMeterRateCards('m1')).toContain('m1/rate-cards');
      expect(routes.adminMeterRateCardPublish('mrc1')).toContain('mrc1/publish');
      expect(routes.adminMeterRateCardRetire('mrc1')).toContain('mrc1/retire');
      expect(routes.adminMeterRateCardSimulate('mrc1')).toContain('mrc1/simulate');
      expect(routes.adminMeterEvents()).toContain('meter-events');
      expect(routes.adminOrgMeterEvents('o1')).toContain('o1/meter-events');
      expect(routes.adminOrgVoidMeterEvent('o1', 'e/1')).toContain('e%2F1/void');
      expect(routes.adminOrgRatingSummary('o1')).toContain('rating-summary');
      expect(routes.adminOrgFeeSchedules('o1')).toContain('fee-schedules');
      expect(routes.adminOrgFeeSchedule('o1', 'f/1')).toContain('f%2F1');
      expect(routes.adminOrgMeterCaps('o1')).toContain('meter-caps');
      expect(routes.adminOrgMeterCap('o1', 'c/1')).toContain('c%2F1');
      expect(routes.adminOrgMeterBreakdown('o1')).toContain('meter-usage/breakdown');
      expect(routes.adminCrossOrgRatingSummary()).toContain('cross-org-summary');
      expect(routes.adminCrossOrgCostSummary()).toContain('cost/cross-org-summary');
      expect(routes.adminPlans()).toContain('plans');
      expect(routes.adminPlan('p/1')).toContain('p%2F1');
      expect(routes.adminFeatures()).toContain('features');
      expect(routes.adminFeature('ft/1')).toContain('ft%2F1');
      expect(routes.adminOrgPlan('o1')).toContain('o1/plan');
      expect(routes.adminOrgEntitlements('o1')).toContain('o1/entitlements');
      expect(routes.adminBillingTargets()).toContain('billing-targets');
      expect(routes.adminBillingTarget('t/1')).toContain('t%2F1');
      expect(routes.adminBillingTargetPreview('t1')).toContain('t1/preview');
      expect(routes.adminBillingTargetSubmit('t1')).toContain('t1/submit');
      expect(routes.adminBillingSubmissions()).toContain('billing-submissions');
      expect(routes.adminBillingSubmissionCsv('s1')).toContain('s1/csv');
      expect(routes.adminBillingSubmissionReplay('s1')).toContain('s1/replay');
      expect(routes.adminOrgTriggerBillingExport('o1')).toContain('billing-export/run');
      expect(routes.adminOrgExportCsv('o1', 'x/1')).toContain('x%2F1.csv');
      expect(routes.adminBillingExports()).toContain('billing-exports');
      expect(routes.adminCatalogLlms()).toContain('catalog/llms');
      expect(routes.adminCatalogListLlms()).toContain('catalog/llms');
      expect(routes.adminCatalogModels()).toContain('catalog/models');
      expect(routes.adminCatalogListModels()).toContain('catalog/models');
      expect(routes.adminModelPrices('mod/1')).toContain('mod%2F1/prices');
      expect(routes.adminSystemAdminKeys()).toContain('keys');
      expect(routes.orgUsage('o1')).toContain('usage');
      expect(routes.orgUsageCsv('o1')).toContain('usage.csv');
      expect(routes.orgCreditBalance('o1')).toContain('credit/balance');
      expect(routes.orgCreditEstimate('o1')).toContain('credit/estimate');
      expect(routes.orgEntitlements('o1')).toContain('entitlements');
      expect(routes.orgMeterUsageSummary('o1')).toContain('meter-usage/summary');
      expect(routes.orgMeterUsageBreakdown('o1')).toContain('meter-usage/breakdown');
      expect(routes.publicCatalogLlms()).toContain('catalog/llms');
      expect(routes.publicCatalogModels()).toContain('catalog/models');
      expect(routes.aiStatus()).toContain('ai/status');
      expect(routes.adminAiSettings()).toContain('ai/settings');
      expect(routes.adminAiChat()).toContain('ai/chat');
      expect(routes.orgAiChat()).toContain('ai/chat');
      expect(routes.adminAiProposalConfirm('pr/1')).toContain('pr%2F1/confirm');
      expect(routes.adminAiProposalCancel('pr/1')).toContain('pr%2F1');
    };

    checkAll(DIRECT_ROUTES, true);
    checkAll(BFF_ROUTES, false);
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
      http.get('http://test.local/api/v1/admin/ai/settings', () =>
        HttpResponse.json({
          enabled: false,
          provider: 'anthropic',
          model: null,
          baseUrl: null,
          hasApiKey: false,
          source: 'none',
          encryptionKeyConfigured: false,
        }),
      ),
      http.get('http://test.local/api/v1/admin/rating/cross-org-summary', () =>
        HttpResponse.json({
          from: '',
          to: '',
          orgCount: 0,
          llmTotalCents: '0',
          meterTotalCents: '0',
          feeTotalCents: '0',
          totalCents: '0',
          totalUsd: '$0.00',
          totalCreditsMicro: '0',
          orgs: [],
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
