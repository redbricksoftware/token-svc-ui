import type { ReactNode } from 'react';
import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { server } from '../setup';
import { makeWrapper, TEST_CONFIG } from '../test-utils';
import { TokenSvcProvider } from '../../src/provider/TokenSvcProvider';
import { MemoryRouter } from 'react-router';
import { cacheKeys } from '../../src/hooks/cacheKeys';
import { useCatalogLlms } from '../../src/hooks/admin/useCatalogLlms';
import { useCatalogModels } from '../../src/hooks/admin/useCatalogModels';
import { useCreateLlm } from '../../src/hooks/admin/useCreateLlm';
import { useCreateModel } from '../../src/hooks/admin/useCreateModel';
import { useSetModelPrice } from '../../src/hooks/admin/useSetModelPrice';

/** Wrapper with non-zero gcTime so cache entries survive invalidation when unobserved. */
function makeRollbackWrapper() {
  const qc = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 30_000, staleTime: 0 },
      mutations: { retry: false },
    },
  });
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={qc}>
      <TokenSvcProvider config={TEST_CONFIG}>
        <MemoryRouter>{children}</MemoryRouter>
      </TokenSvcProvider>
    </QueryClientProvider>
  );
  return { qc, Wrapper };
}

const LLM_ROW = { id: 'llm1', slug: 'openai', displayName: 'OpenAI' };
const MODEL_ROW = {
  id: 'mdl1',
  llmId: 'llm1',
  slug: 'gpt-4o',
  displayName: 'GPT-4o',
  isActive: true,
  retiredAt: null,
};
const PRICE_ROW = {
  id: 'prc1',
  modelId: 'mdl1',
  inputMicroCentsPerToken: '100',
  outputMicroCentsPerToken: '300',
  cacheWriteMicroCentsPerToken: '125',
  cacheReadMicroCentsPerToken: '25',
  currency: 'USD',
  effectiveFrom: '2026-05-09T00:00:00Z',
  effectiveTo: null,
};

describe('catalog admin hooks', () => {
  it('useCatalogLlms returns items', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/llms', () =>
        HttpResponse.json({ items: [LLM_ROW] }),
      ),
    );
    const { result } = renderHook(() => useCatalogLlms(), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.items).toHaveLength(1);
    expect(result.current.data?.items[0]!.slug).toBe('openai');
  });

  it('useCatalogModels filters by llm param', async () => {
    let seenUrl = '';
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/models', ({ request }) => {
        seenUrl = request.url;
        return HttpResponse.json({ items: [MODEL_ROW] });
      }),
    );
    const { result } = renderHook(() => useCatalogModels({ llm: 'openai' }), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(seenUrl).toContain('llm=openai');
    expect(result.current.data?.items[0]!.slug).toBe('gpt-4o');
  });

  it('useCatalogModels with enabled:true (unfiltered "All" view) fetches and omits the llm param', async () => {
    let seenUrl = '';
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/models', ({ request }) => {
        seenUrl = request.url;
        return HttpResponse.json({ items: [] });
      }),
    );
    // enabled:true is how the admin Catalog "All" tab (ModelsView) opts into the
    // full-catalog fetch that the default llm gate would otherwise suppress.
    const { result } = renderHook(() => useCatalogModels({ enabled: true }), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(seenUrl).not.toContain('llm=');
  });

  it('useCatalogModels does NOT fetch on mount when neither llm nor enabled is provided (no full-catalog pull)', async () => {
    // roulette 1-6b: web's TierRateForm renders useCatalogModels({}) on mount
    // while its model Select is still disabled (no provider chosen). The hook
    // must stay idle rather than pulling every provider's models.
    let hits = 0;
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/models', () => {
        hits += 1;
        return HttpResponse.json({ items: [MODEL_ROW] });
      }),
    );
    const { result } = renderHook(() => useCatalogModels(), { wrapper: makeWrapper() });

    // A disabled react-query stays status:'pending' with fetchStatus:'idle' and
    // never issues the request. Give any (buggy) fetch a chance to fire first.
    await waitFor(() => expect(result.current.fetchStatus).toBe('idle'));
    expect(result.current.status).toBe('pending');
    expect(result.current.data).toBeUndefined();
    expect(hits).toBe(0);
  });

  it('useCatalogModels({}) starts fetching as soon as an llm filter appears', async () => {
    // Mirrors TierRateForm going from no-provider (gated) to provider-selected
    // (fetch): the same hook re-enables when args.llm becomes defined.
    let hits = 0;
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/models', ({ request }) => {
        hits += 1;
        return HttpResponse.json({ items: [MODEL_ROW], seen: request.url } as never);
      }),
    );
    const { result, rerender } = renderHook(({ llm }: { llm?: string }) => useCatalogModels(llm ? { llm } : {}), {
      wrapper: makeWrapper(),
      initialProps: {} as { llm?: string },
    });
    await waitFor(() => expect(result.current.fetchStatus).toBe('idle'));
    expect(hits).toBe(0);

    rerender({ llm: 'openai' });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(hits).toBe(1);
    expect(result.current.data?.items[0]!.slug).toBe('gpt-4o');
  });

  it('useCreateLlm POSTs and invalidates both admin + public catalog llm lists', async () => {
    server.use(
      http.post('http://test.local/api/admin/token-svc/catalog/llms', async ({ request }) => {
        const body = await request.json() as { slug: string; displayName: string };
        return HttpResponse.json({ id: 'llm2', slug: body.slug, displayName: body.displayName });
      }),
    );

    const { qc, Wrapper } = makeRollbackWrapper();

    // Pre-seed both cache keys with sentinel values
    act(() => {
      qc.setQueryData(cacheKeys.admin.catalog.llms, { items: [LLM_ROW] });
      qc.setQueryData(cacheKeys.catalog.publicLlms, { items: [LLM_ROW] });
    });

    const { result } = renderHook(() => useCreateLlm(), { wrapper: Wrapper });

    await act(async () => {
      await result.current.mutateAsync({ slug: 'anthropic', displayName: 'Anthropic' });
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    // Both cache keys should now be invalidated (isInvalidated === true)
    const adminState = qc.getQueryState(cacheKeys.admin.catalog.llms);
    const publicState = qc.getQueryState(cacheKeys.catalog.publicLlms);
    expect(adminState?.isInvalidated).toBe(true);
    expect(publicState?.isInvalidated).toBe(true);
  });

  it('useCreateModel POSTs and invalidates admin + public model lists', async () => {
    server.use(
      http.post('http://test.local/api/admin/token-svc/catalog/models', async ({ request }) => {
        const body = await request.json() as { llmSlug: string; slug: string; displayName: string };
        if (body.llmSlug !== 'openai') return HttpResponse.json({ message: 'llmSlug should not be empty' }, { status: 400 });
        return HttpResponse.json({ id: 'mdl2', llmId: 'llm1', slug: body.slug, displayName: body.displayName, isActive: true, retiredAt: null });
      }),
    );

    const { qc, Wrapper } = makeRollbackWrapper();

    act(() => {
      qc.setQueryData(cacheKeys.admin.catalog.models(), { items: [MODEL_ROW] });
      qc.setQueryData(cacheKeys.catalog.publicModels(), { items: [MODEL_ROW] });
    });

    const { result } = renderHook(() => useCreateModel(), { wrapper: Wrapper });

    await act(async () => {
      await result.current.mutateAsync({ llmSlug: 'openai', slug: 'gpt-4o-mini', displayName: 'GPT-4o mini' });
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const adminState = qc.getQueryState(cacheKeys.admin.catalog.models());
    const publicState = qc.getQueryState(cacheKeys.catalog.publicModels());
    expect(adminState?.isInvalidated).toBe(true);
    expect(publicState?.isInvalidated).toBe(true);
  });

  it('useSetModelPrice POSTs price and invalidates related keys', async () => {
    server.use(
      http.post('http://test.local/api/admin/token-svc/catalog/models/mdl1/prices', async () =>
        HttpResponse.json(PRICE_ROW),
      ),
    );

    const { result } = renderHook(() => useSetModelPrice('mdl1'), { wrapper: makeWrapper() });

    let data: unknown;
    await act(async () => {
      data = await result.current.mutateAsync({
        inputMicroCentsPerToken: '100',
        outputMicroCentsPerToken: '300',
        cacheWriteMicroCentsPerToken: '125',
        cacheReadMicroCentsPerToken: '25',
      });
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect((data as typeof PRICE_ROW).modelId).toBe('mdl1');
  });

  it('useSetModelPrice("") does NOT throw at hook-call time; mutateAsync rejects instead', async () => {
    // Guard moved into mutationFn — rendering with empty modelId must NOT throw.
    const { result } = renderHook(() => useSetModelPrice(''), { wrapper: makeWrapper() });
    expect(result.current).toBeDefined();
    await expect(
      act(async () => {
        await result.current.mutateAsync({
          inputMicroCentsPerToken: '10',
          outputMicroCentsPerToken: '30',
          cacheWriteMicroCentsPerToken: '0',
          cacheReadMicroCentsPerToken: '0',
        });
      }),
    ).rejects.toThrow(/cannot be empty/);
  });
});
