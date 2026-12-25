import { http, HttpResponse } from 'msw';

export const baseUrl = 'http://test.local/api';

export const defaultHandlers = [
  http.get(`${baseUrl}/admin/token-svc/orgs`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  // Public catalog — envelope shape
  http.get(`${baseUrl}/token-svc/catalog/llms`, () =>
    HttpResponse.json({ items: [] }),
  ),
  http.get(`${baseUrl}/token-svc/catalog/models`, () =>
    HttpResponse.json({ items: [] }),
  ),
  // Admin catalog — envelope shape with nextCursor
  http.get(`${baseUrl}/admin/token-svc/catalog/llms`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${baseUrl}/admin/token-svc/catalog/models`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${baseUrl}/admin/token-svc/catalog/models/:id/prices`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  // Admin usage analytics defaults (empty so raw-usage table tests keep a single table)
  http.get(`${baseUrl}/admin/token-svc/orgs/:orgId/usage/rollups`, () =>
    HttpResponse.json({ items: [], from: '', to: '', granularity: 'day' }),
  ),
  http.get(`${baseUrl}/admin/token-svc/orgs/:orgId/usage/breakdown`, () =>
    HttpResponse.json({ items: [], from: '', to: '', by: 'MODEL' }),
  ),
  // Admin credits defaults
  http.get(`${baseUrl}/admin/token-svc/orgs/:orgId/credit/policy`, () =>
    HttpResponse.json({
      orgId: 'o1',
      billingMode: 'PREPAID',
      billingPeriod: 'MONTHLY',
      allotmentCredits: '0',
      overageCapCredits: null,
      rolloverPercent: 0,
      thresholdPercents: [80, 95],
      negotiatedOverageRateMicroCents: null,
      dailyCutoffCredits: null,
      weeklyCutoffCredits: null,
      dailyWarningCredits: null,
      weeklyWarningCredits: null,
    }),
  ),
  http.get(`${baseUrl}/admin/token-svc/orgs/:orgId/credit/grants`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${baseUrl}/admin/token-svc/credit/peg`, () =>
    HttpResponse.json({ creditValueMicroCents: '1000000' }),
  ),
  http.get(`${baseUrl}/admin/token-svc/credit/rate-cards`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${baseUrl}/admin/token-svc/credit/reconciliation`, () =>
    HttpResponse.json({ from: '', to: '', groupBy: 'model', creditValueMicroCents: '1000000', items: [] }),
  ),
  // Phase 2-4 defaults
  http.get(`${baseUrl}/admin/token-svc/meters`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${baseUrl}/admin/token-svc/orgs/:orgId/meter-events`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${baseUrl}/admin/token-svc/orgs/:orgId/rating-summary`, () =>
    HttpResponse.json({ orgId: 'o1', orgName: 'Acme', currency: 'USD', from: '', to: '', totalCents: '0', totalUsd: '$0.00', totalCreditsMicro: '0', lines: [] }),
  ),
  http.get(`${baseUrl}/admin/token-svc/orgs/:orgId/fee-schedules`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${baseUrl}/admin/token-svc/orgs/:orgId/meter-caps`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${baseUrl}/admin/token-svc/orgs/:orgId/webhooks/deliveries`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${baseUrl}/admin/token-svc/billing-targets`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${baseUrl}/admin/token-svc/billing-submissions`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
];
