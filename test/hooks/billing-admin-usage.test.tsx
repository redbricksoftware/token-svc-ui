import { describe, it, expect } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { makeWrapper } from '../test-utils';
import { useBillingExportRuns } from '../../src/hooks/admin/useBillingExportRuns';
import { useTriggerBillingExport } from '../../src/hooks/admin/useTriggerBillingExport';
import { useAdminUsage } from '../../src/hooks/admin/useAdminUsage';

const EXPORT_ROW = {
  id: 'exp1',
  orgId: 'o1',
  periodStart: '2026-04-01T00:00:00Z',
  periodEnd: '2026-04-30T23:59:59Z',
  totalCostCents: '500000',
  currency: 'USD',
  eventCount: 42,
  status: 'DELIVERED',
  attempts: 1,
  lastError: null,
  deliveredAt: '2026-05-01T00:00:00Z',
  payloadHash: 'abc123',
  createdAt: '2026-05-01T00:00:00Z',
};

const USAGE_ROW = {
  id: 'evt1',
  orgId: 'o1',
  occurredAt: '2026-05-01T00:00:00Z',
  name: 'test-usage',
  description: null,
  modelId: 'mdl1',
  modelPriceId: 'prc1',
  llm: 'openai',
  model: 'gpt-4o',
  inputTokens: '1000',
  outputTokens: '500',
  cacheWriteTokens: '0',
  cacheReadTokens: '0',
  costCents: '200',
  currency: 'USD',
  idempotencyKey: null,
  metadata: null,
  createdAt: '2026-05-01T00:00:00Z',
};

describe('billing-export + admin-usage hooks', () => {
  it('useBillingExportRuns returns items (no filter)', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/billing-exports', () =>
        HttpResponse.json({ items: [EXPORT_ROW], nextCursor: null }),
      ),
    );
    const { result } = renderHook(() => useBillingExportRuns(), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    const items = result.current.data?.pages.flatMap((p) => p.items) ?? [];
    expect(items).toHaveLength(1);
    expect(items[0]!.id).toBe('exp1');
    expect(result.current.hasNextPage).toBe(false);
  });

  it('useBillingExportRuns({ orgId: "o1" }) filters out other orgs client-side (TOKUI-ARCH-005)', async () => {
    // svc's listBillingExports ignores any orgId query param and always returns
    // every org's runs — the mock reproduces that real contract (no server-side
    // filtering) so this test actually exercises the client-side filter rather
    // than asserting a param the server would silently discard.
    const foreignRow = { ...EXPORT_ROW, id: 'exp-foreign', orgId: 'o2' };
    server.use(
      http.get('http://test.local/api/admin/token-svc/billing-exports', () =>
        HttpResponse.json({ items: [EXPORT_ROW, foreignRow], nextCursor: null }),
      ),
    );
    const { result } = renderHook(() => useBillingExportRuns({ orgId: 'o1' }), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    const items = result.current.data?.pages.flatMap((p) => p.items) ?? [];
    expect(items).toHaveLength(1);
    expect(items[0]!.id).toBe('exp1');
    expect(items.every((row) => row.orgId === 'o1')).toBe(true);
  });

  it('useBillingExportRuns paginates when nextCursor is present', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/billing-exports', ({ request }) => {
        const url = new URL(request.url);
        const cursor = url.searchParams.get('cursor');
        if (!cursor) {
          return HttpResponse.json({ items: [EXPORT_ROW], nextCursor: 'page2' });
        }
        return HttpResponse.json({ items: [{ ...EXPORT_ROW, id: 'exp2' }], nextCursor: null });
      }),
    );
    const { result } = renderHook(() => useBillingExportRuns(), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.hasNextPage).toBe(true);

    await act(async () => { await result.current.fetchNextPage(); });

    await waitFor(() => expect(result.current.data?.pages).toHaveLength(2));
    const allItems = result.current.data?.pages.flatMap((p) => p.items) ?? [];
    expect(allItems).toHaveLength(2);
    expect(allItems[1]!.id).toBe('exp2');
    expect(result.current.hasNextPage).toBe(false);
  });

  it('useTriggerBillingExport sends period as a query param, with no request body (matches svc @Query contract)', async () => {
    let bodySeen = '';
    let seenUrl = '';
    server.use(
      http.post(
        'http://test.local/api/admin/token-svc/orgs/o1/billing-export/run',
        async ({ request }) => {
          seenUrl = request.url;
          bodySeen = await request.text();
          const period = new URL(request.url).searchParams.get('period');
          // Mirrors svc's triggerBillingExport: 400 when the query param is absent —
          // this is the regression guard for the old body-only shape.
          if (!period) {
            return HttpResponse.json({ message: 'period must be YYYY-MM' }, { status: 400 });
          }
          return HttpResponse.json(EXPORT_ROW);
        },
      ),
    );
    const { result } = renderHook(() => useTriggerBillingExport('o1'), { wrapper: makeWrapper() });
    let data: unknown;
    await act(async () => {
      data = await result.current.mutateAsync({ period: '2026-04' });
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    // period belongs in the query string only (svc has no @Body() for this route);
    // it must NOT be sent as a JSON body.
    expect(new URL(seenUrl).searchParams.get('period')).toBe('2026-04');
    expect(bodySeen).toBe('');
    expect((data as typeof EXPORT_ROW).id).toBe('exp1');
  });

  it('useTriggerBillingExport rejects when the mock 400s an empty period query param (mirrors svc validation)', async () => {
    server.use(
      http.post(
        'http://test.local/api/admin/token-svc/orgs/o1/billing-export/run',
        ({ request }) => {
          const period = new URL(request.url).searchParams.get('period');
          if (!period) return HttpResponse.json({ message: 'period must be YYYY-MM' }, { status: 400 });
          return HttpResponse.json(EXPORT_ROW);
        },
      ),
    );
    const { result } = renderHook(() => useTriggerBillingExport('o1'), { wrapper: makeWrapper() });
    await expect(result.current.mutateAsync({ period: '' })).rejects.toBeDefined();
  });

  it('useTriggerBillingExport("") does NOT throw at hook-call time; mutateAsync rejects instead', async () => {
    // Guard moved into mutationFn — rendering with empty orgId must NOT throw.
    const { result } = renderHook(() => useTriggerBillingExport(''), { wrapper: makeWrapper() });
    expect(result.current).toBeDefined();
    await expect(result.current.mutateAsync({ period: '2026-04' })).rejects.toThrow(/cannot be empty/);
  });

  it('useAdminUsage returns first page + paginates via fetchNextPage()', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs/o1/usage', ({ request }) => {
        const url = new URL(request.url);
        const cursor = url.searchParams.get('cursor');
        if (!cursor) {
          return HttpResponse.json({ items: [USAGE_ROW], nextCursor: 'cursor-page2' });
        }
        return HttpResponse.json({ items: [{ ...USAGE_ROW, id: 'evt2' }], nextCursor: null });
      }),
    );

    const { result } = renderHook(
      () => useAdminUsage({ orgId: 'o1', from: '2026-05-01', to: '2026-05-31' }),
      { wrapper: makeWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.pages).toHaveLength(1);
    expect(result.current.data?.pages[0]!.items[0]!.id).toBe('evt1');
    expect(result.current.hasNextPage).toBe(true);

    await act(async () => {
      await result.current.fetchNextPage();
    });

    await waitFor(() => expect(result.current.data?.pages).toHaveLength(2));
    expect(result.current.data?.pages[1]!.items[0]!.id).toBe('evt2');
    expect(result.current.hasNextPage).toBe(false);
  });

  it('useAdminUsage is idle when orgId is empty', async () => {
    const { result } = renderHook(
      () => useAdminUsage({ orgId: '', from: '2026-05-01', to: '2026-05-31' }),
      { wrapper: makeWrapper() },
    );
    expect(result.current.fetchStatus).toBe('idle');
    expect(result.current.status).toBe('pending');
  });
});
