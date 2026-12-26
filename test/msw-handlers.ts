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
  // Phase 5 defaults
  http.get(`${baseUrl}/admin/token-svc/plans`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${baseUrl}/admin/token-svc/orgs/:orgId/plan`, () =>
    HttpResponse.json(null),
  ),
  http.get(`${baseUrl}/admin/token-svc/orgs/:orgId/entitlements`, () =>
    HttpResponse.json({
      orgId: 'o1',
      plan: null,
      assignedAt: null,
      effectiveFrom: null,
      entitlements: {},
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
  http.get(`${baseUrl}/admin/token-svc/orgs/:orgId/meter-usage/breakdown`, () =>
    HttpResponse.json({
      orgId: 'o1',
      meterSlug: '',
      unit: 'unit',
      from: '',
      to: '',
      granularity: 'day',
      totalQuantityMicro: '0',
      totalQuantityDecimal: '0',
      totalEvents: 0,
      buckets: [],
      groupBy: null,
      groups: [],
    }),
  ),
  http.get(`${baseUrl}/admin/token-svc/rating/cross-org-summary`, () =>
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
  http.get(`${baseUrl}/admin/token-svc/features`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.post(`${baseUrl}/admin/token-svc/features`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json(
      {
        id: 'feat-1',
        key: String(body.key ?? ''),
        name: String(body.name ?? ''),
        description: (body.description as string | null | undefined) ?? null,
        valueType: String(body.valueType ?? 'boolean'),
        options: Array.isArray(body.options) ? body.options : [],
        defaultValue: body.defaultValue ?? null,
        isActive: true,
        createdAt: '2026-12-25T00:00:00Z',
        updatedAt: '2026-12-25T00:00:00Z',
      },
      { status: 201 },
    );
  }),
  http.patch(`${baseUrl}/admin/token-svc/features/:id`, async ({ params, request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({
      id: String(params.id),
      key: String(body.key ?? 'feat'),
      name: String(body.name ?? 'Feature'),
      description: (body.description as string | null | undefined) ?? null,
      valueType: String(body.valueType ?? 'boolean'),
      options: Array.isArray(body.options) ? body.options : [],
      defaultValue: body.defaultValue ?? null,
      isActive: typeof body.isActive === 'boolean' ? body.isActive : true,
      createdAt: '2026-12-25T00:00:00Z',
      updatedAt: '2026-12-25T00:00:00Z',
    });
  }),
  http.delete(`${baseUrl}/admin/token-svc/features/:id`, () => new HttpResponse(null, { status: 204 })),
  http.get(`${baseUrl}/organizations/:orgId/token-svc/entitlements`, () =>
    HttpResponse.json({
      orgId: 'o1',
      plan: null,
      assignedAt: null,
      effectiveFrom: null,
      entitlements: {},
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
  http.get(`${baseUrl}/organizations/:orgId/token-svc/meter-usage/summary`, () =>
    HttpResponse.json({
      orgId: 'o1',
      orgName: 'Acme',
      currency: 'USD',
      from: '',
      to: '',
      totalCents: '0',
      totalUsd: '$0.00',
      totalCreditsMicro: '0',
      lines: [],
    }),
  ),
  http.get(`${baseUrl}/organizations/:orgId/token-svc/meter-usage/breakdown`, () =>
    HttpResponse.json({
      orgId: 'o1',
      meterSlug: '',
      unit: 'unit',
      from: '',
      to: '',
      granularity: 'day',
      totalQuantityMicro: '0',
      totalQuantityDecimal: '0',
      totalEvents: 0,
      buckets: [],
      groupBy: null,
      groups: [],
    }),
  ),
  // AI copilot & settings defaults
  http.get(`${baseUrl}/token-svc/ai/status`, () =>
    HttpResponse.json({
      enabled: false,
      provider: null,
      model: null,
      encryptionKeyConfigured: false,
    }),
  ),
  http.get(`${baseUrl}/admin/token-svc/ai/settings`, () =>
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
  // Org hierarchy & encryption key defaults
  http.get(`${baseUrl}/admin/token-svc/orgs/:orgId/tree`, ({ params }) =>
    HttpResponse.json({
      id: String(params.orgId),
      name: 'Acme Corp',
      parentOrgId: null,
      rootOrgId: String(params.orgId),
      depth: 0,
      billingMode: 'INDEPENDENT',
      billingOrgId: String(params.orgId),
      creditPoolMode: 'ISOLATED',
      creditPoolOrgId: String(params.orgId),
      erpEntityCode: null,
      costCenterCode: null,
      externalBillingId: null,
      emailRecipients: [],
      currency: 'USD',
      isActive: true,
      billingExportDayOfMonth: 1,
      createdAt: '2026-05-01T00:00:00Z',
      updatedAt: '2026-05-01T00:00:00Z',
      children: [],
    }),
  ),
  http.get(`${baseUrl}/admin/token-svc/orgs/:orgId/descendants`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${baseUrl}/admin/token-svc/orgs/:orgId/encryption-key`, ({ params }) =>
    HttpResponse.json({
      orgId: String(params.orgId),
      keyVersion: 1,
      kekId: 'kek-default',
      status: 'active',
      createdAt: '2026-05-01T00:00:00Z',
      rotatedAt: null,
    }),
  ),
];
