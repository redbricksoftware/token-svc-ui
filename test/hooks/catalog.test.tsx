import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { makeWrapper } from '../test-utils';
import { usePublicCatalogLlms } from '../../src/hooks/catalog/usePublicCatalogLlms';
import { usePublicCatalogModels } from '../../src/hooks/catalog/usePublicCatalogModels';

const LLM_ROW = { id: 'llm1', slug: 'anthropic', displayName: 'Anthropic' };
const MODEL_ROW = {
  id: 'mdl1',
  llmId: 'llm1',
  slug: 'claude-3-5-sonnet',
  displayName: 'Claude 3.5 Sonnet',
  isActive: true,
  retiredAt: null,
};

describe('public catalog hooks', () => {
  it('usePublicCatalogLlms returns items', async () => {
    server.use(
      http.get('http://test.local/api/token-svc/catalog/llms', () =>
        HttpResponse.json({ items: [LLM_ROW] }),
      ),
    );

    const { result } = renderHook(() => usePublicCatalogLlms(), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.items).toHaveLength(1);
    expect(result.current.data?.items[0]!.slug).toBe('anthropic');
  });

  it('usePublicCatalogModels({ llm: "anthropic" }) filters by llm param', async () => {
    let seenUrl = '';
    server.use(
      http.get('http://test.local/api/token-svc/catalog/models', ({ request }) => {
        seenUrl = request.url;
        return HttpResponse.json({ items: [MODEL_ROW] });
      }),
    );

    const { result } = renderHook(
      () => usePublicCatalogModels({ llm: 'anthropic' }),
      { wrapper: makeWrapper() },
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(seenUrl).toContain('llm=anthropic');
    expect(result.current.data?.items[0]!.slug).toBe('claude-3-5-sonnet');
  });

  it('usePublicCatalogModels without filter omits llm param', async () => {
    let seenUrl = '';
    server.use(
      http.get('http://test.local/api/token-svc/catalog/models', ({ request }) => {
        seenUrl = request.url;
        return HttpResponse.json({ items: [] });
      }),
    );

    const { result } = renderHook(() => usePublicCatalogModels(), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(seenUrl).not.toContain('llm=');
  });
});
