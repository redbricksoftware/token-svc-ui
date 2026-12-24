import { describe, it, expect } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { makeWrapper, makeCreditVerdict } from '../test-utils';
import { useOrgCreditEstimate } from '../../src/hooks/org/useOrgCreditEstimate';
import { useOrgCreditBalance } from '../../src/hooks/org/useOrgCreditBalance';
import { useOrgUsage } from '../../src/hooks/org/useOrgUsage';

const USAGE_ROW = {
  id: 'evt1',
  orgId: 'org1',
  occurredAt: '2026-05-01T00:00:00Z',
  name: 'test-usage',
  description: null,
  modelId: 'mdl1',
  modelPriceId: 'prc1',
  llm: 'anthropic',
  model: 'claude-3-5-sonnet',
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

describe('org hooks', () => {
  it('useOrgCreditEstimate POSTs estimate as strings', async () => {
    let bodySeen: unknown = null;
    server.use(
      http.post('http://test.local/api/organizations/org1/token-svc/credit/estimate', async ({ request }) => {
        bodySeen = await request.json();
        return HttpResponse.json({ modelKnown: true, estimatedCreditsMicro: '2500000' });
      }),
    );

    const { result } = renderHook(
      () =>
        useOrgCreditEstimate('org1', {
          llm: 'anthropic',
          model: 'claude-3-5-sonnet',
          estimate: {
            inputTokens: 100n,
            outputTokens: 50n,
          },
        }),
      { wrapper: makeWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.estimatedCreditsMicro).toBe('2500000');
    expect((bodySeen as { estimate: { inputTokens: string; outputTokens: string } }).estimate.inputTokens).toBe('100');
    expect((bodySeen as { estimate: { inputTokens: string; outputTokens: string } }).estimate.outputTokens).toBe('50');
  });

  it('useOrgCreditEstimate is idle when orgId is empty', () => {
    const { result } = renderHook(
      () => useOrgCreditEstimate('', { llm: 'anthropic', model: 'claude-3-5-sonnet', estimate: { inputTokens: 1n, outputTokens: 1n } }),
      { wrapper: makeWrapper() },
    );
    expect(result.current.fetchStatus).toBe('idle');
    expect(result.current.status).toBe('pending');
  });

  it('useOrgCreditBalance fetches when orgId is truthy', async () => {
    server.use(
      http.get('http://test.local/api/organizations/org1/token-svc/credit/balance', () =>
        HttpResponse.json(makeCreditVerdict({ canProceed: true })),
      ),
    );

    const { result } = renderHook(() => useOrgCreditBalance('org1'), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.canProceed).toBe(true);
  });

  it('useOrgCreditBalance("") is idle (read-hook empty-id convention)', () => {
    const { result } = renderHook(() => useOrgCreditBalance(''), { wrapper: makeWrapper() });
    expect(result.current.fetchStatus).toBe('idle');
    expect(result.current.status).toBe('pending');
  });

  it('useOrgUsage returns first page + paginates via fetchNextPage()', async () => {
    server.use(
      http.get('http://test.local/api/organizations/org1/token-svc/usage', ({ request }) => {
        const url = new URL(request.url);
        const cursor = url.searchParams.get('cursor');
        if (!cursor) {
          return HttpResponse.json({ items: [USAGE_ROW], nextCursor: 'cursor-page2' });
        }
        return HttpResponse.json({ items: [{ ...USAGE_ROW, id: 'evt2' }], nextCursor: null });
      }),
    );

    const { result } = renderHook(
      () => useOrgUsage({ orgId: 'org1', from: '2026-05-01', to: '2026-05-31' }),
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

  it('useOrgUsage is idle when orgId is empty', () => {
    const { result } = renderHook(
      () => useOrgUsage({ orgId: '', from: '2026-05-01', to: '2026-05-31' }),
      { wrapper: makeWrapper() },
    );
    expect(result.current.fetchStatus).toBe('idle');
    expect(result.current.status).toBe('pending');
  });
});
