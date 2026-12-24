import { describe, it, expect, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test-utils';
import { ModelCatalogBrowser } from '../../src/components/shared/ModelCatalogBrowser';

const m = (slug: string, llmSlug: string) => ({
  id: `m-${slug}`,
  llmId: `l-${llmSlug}`,
  slug,
  displayName: slug,
  isActive: true,
  retiredAt: null,
  llm: { id: `l-${llmSlug}`, slug: llmSlug, displayName: llmSlug },
  currentPrice: {
    id: `p-${slug}`,
    modelId: `m-${slug}`,
    inputMicroCentsPerToken: '300',
    outputMicroCentsPerToken: '1500',
    cacheWriteMicroCentsPerToken: '0',
    cacheReadMicroCentsPerToken: '0',
    effectiveFrom: '2026-01-01T00:00:00Z',
    effectiveTo: null,
  },
});

describe('ModelCatalogBrowser', () => {
  it('filters by llm and surfaces onSelect', async () => {
    server.use(
      http.get('http://test.local/api/token-svc/catalog/llms', () =>
        HttpResponse.json({
          items: [
            { id: 'l-anthropic', slug: 'anthropic', displayName: 'Anthropic' },
            { id: 'l-openai', slug: 'openai', displayName: 'OpenAI' },
          ],
        }),
      ),
      http.get('http://test.local/api/token-svc/catalog/models', ({ request }) => {
        const llm = new URL(request.url).searchParams.get('llm');
        const items = llm === 'openai' ? [m('gpt-x', 'openai')] : [m('claude', 'anthropic'), m('gpt-x', 'openai')];
        return HttpResponse.json({ items });
      }),
    );
    const onSelect = vi.fn();
    renderWithProviders(<ModelCatalogBrowser onSelect={onSelect} />);
    await waitFor(() => expect(screen.getByText('claude')).toBeInTheDocument());
    await userEvent.click(screen.getByRole('button', { name: 'OpenAI' }));
    await waitFor(() => expect(screen.queryByText('claude')).not.toBeInTheDocument());
    expect(screen.getByText('gpt-x')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'Select' })[0]!);
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ slug: 'gpt-x' }));
  });

  // CAT-1 ui — contract lock: catalog routes must return { items, nextCursor } envelope
  // If the backend regresses to a bare array, this test will fail (BigInt on undefined).
  it('renders model name from { items } envelope shape (contract lock)', async () => {
    server.use(
      http.get('http://test.local/api/token-svc/catalog/llms', () =>
        HttpResponse.json({
          items: [{ id: 'l-openai', slug: 'openai', displayName: 'OpenAI' }],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/token-svc/catalog/models', () =>
        HttpResponse.json({
          items: [
            {
              id: 'm1',
              llmId: 'l-openai',
              slug: 'gpt',
              displayName: 'GPT',
              isActive: true,
              retiredAt: null,
              llm: { id: 'l-openai', slug: 'openai', displayName: 'OpenAI' },
              currentPrice: {
                id: 'p1',
                modelId: 'm1',
                inputMicroCentsPerToken: '1000000',
                outputMicroCentsPerToken: '2000000',
                cacheWriteMicroCentsPerToken: '0',
                cacheReadMicroCentsPerToken: '0',
                effectiveFrom: '2026-01-01T00:00:00Z',
                effectiveTo: null,
              },
            },
          ],
          nextCursor: null,
        }),
      ),
    );
    renderWithProviders(<ModelCatalogBrowser />);
    await waitFor(() => expect(screen.getByText('GPT')).toBeInTheDocument());
  });

  // CAT-6 — null price guard: model with currentPrice: null must not throw
  it('renders a placeholder for a model with null currentPrice', async () => {
    server.use(
      http.get('http://test.local/api/token-svc/catalog/llms', () =>
        HttpResponse.json({ items: [{ id: 'l-openai', slug: 'openai', displayName: 'OpenAI' }] }),
      ),
      http.get('http://test.local/api/token-svc/catalog/models', () =>
        HttpResponse.json({
          items: [
            { id: 'm-no-price', llmId: 'l-openai', slug: 'no-price', displayName: 'No Price Model', isActive: true, retiredAt: null, llm: { id: 'l-openai', slug: 'openai', displayName: 'OpenAI' }, currentPrice: null },
          ],
        }),
      ),
    );
    renderWithProviders(<ModelCatalogBrowser />);
    // Must render without crashing
    await waitFor(() => expect(screen.getByText('No Price Model')).toBeInTheDocument());
    // Price row should be absent (no "/ 1M tok" text)
    expect(screen.queryByText(/1M tok/)).not.toBeInTheDocument();
  });

  // CAT-5 — auto-select: models render without an explicit LLM button click
  it('auto-selects the first LLM so models render immediately', async () => {
    server.use(
      http.get('http://test.local/api/token-svc/catalog/llms', () =>
        HttpResponse.json({ items: [{ id: 'l-anthropic', slug: 'anthropic', displayName: 'Anthropic' }] }),
      ),
      http.get('http://test.local/api/token-svc/catalog/models', ({ request }) => {
        const llm = new URL(request.url).searchParams.get('llm');
        const items = llm === 'anthropic' ? [m('claude-4', 'anthropic')] : [];
        return HttpResponse.json({ items });
      }),
    );
    renderWithProviders(<ModelCatalogBrowser />);
    // Models should appear without any click — auto-select fires on llms load
    await waitFor(() => expect(screen.getByText('claude-4')).toBeInTheDocument());
  });
});
