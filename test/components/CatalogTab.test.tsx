import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router';
import { renderWithProviders } from '../test-utils';
import { AdminConsole } from '../../src/components/admin/AdminConsole';
import { STRINGS } from '../../src/strings';

// ---------- shared fixtures ----------

const LLM_ITEMS = [
  { id: 'llm-1', slug: 'anthropic', displayName: 'Anthropic' },
  { id: 'llm-2', slug: 'openai', displayName: 'OpenAI' },
];

const MODEL_ITEMS = [
  {
    id: 'model-1',
    llmId: 'llm-1',
    slug: 'claude-sonnet-4-6',
    displayName: 'Claude Sonnet 4.6',
    isActive: true,
    retiredAt: null,
    currentPrice: null,
    llm: LLM_ITEMS[0],
  },
  {
    id: 'model-2',
    llmId: 'llm-1',
    slug: 'claude-haiku-retired',
    displayName: 'Claude Haiku (retired)',
    isActive: false,
    retiredAt: '2025-01-01T00:00:00Z',
    currentPrice: null,
    llm: LLM_ITEMS[0],
  },
];

const PRICE_ITEMS = [
  {
    id: 'price-1',
    modelId: 'model-1',
    inputMicroCentsPerToken: '300',
    outputMicroCentsPerToken: '1500',
    cacheWriteMicroCentsPerToken: '30',
    cacheReadMicroCentsPerToken: '3',
    currency: 'USD',
    effectiveFrom: '2026-01-01T00:00:00Z',
    effectiveTo: null,
  },
];

/**
 * svc and token-svc both answer 400 to a field their DTO does not declare, so a
 * handler that accepts any body hides a broken form.
 */
function unknownFieldResponse(body: Record<string, unknown>, allowed: string[]) {
  const unknown = Object.keys(body).filter((k) => !allowed.includes(k));
  if (unknown.length === 0) return null;
  return HttpResponse.json({ message: `property ${unknown.join(', ')} should not exist` }, { status: 400 });
}

const PRICE_FIELDS = [
  'inputMicroCentsPerToken',
  'outputMicroCentsPerToken',
  'cacheWriteMicroCentsPerToken',
  'cacheReadMicroCentsPerToken',
  'audioSecondMicroCents',
  'charMicroCents',
];

function renderAdminConsole(initialPath: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/admin/token-svc/*" element={<AdminConsole basePath="/admin/token-svc" />} />
    </Routes>,
    { initialEntries: [initialPath] },
  );
}

// ---------- LlmsView ----------

describe('CatalogTab / LlmsView', () => {
  it('renders LLMs from the items envelope', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/llms', () =>
        HttpResponse.json({ items: LLM_ITEMS }),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/llms');

    // LLM list items render as "<slug> · <displayName>" — match slugs in <code> elements
    expect(await screen.findByText('anthropic', { selector: 'code' })).toBeInTheDocument();
    expect(screen.getByText('openai', { selector: 'code' })).toBeInTheDocument();
  });

  it('shows loading state while fetching', async () => {
    let resolve: (v: Response) => void;
    const pending = new Promise<Response>((r) => { resolve = r; });
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/llms', () => pending as Promise<Response>),
    );

    renderAdminConsole('/admin/token-svc/catalog/llms');

    expect(await screen.findByText(STRINGS.state.loading)).toBeInTheDocument();
    // Resolve so MSW can clean up
    resolve!(HttpResponse.json({ items: [] }) as unknown as Response);
  });

  it('shows error state on network failure', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/llms', () =>
        HttpResponse.error(),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/llms');

    expect(await screen.findByRole('alert')).toHaveTextContent(STRINGS.state.networkError);
  });

  it('shows empty state when items is empty', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/llms', () =>
        HttpResponse.json({ items: [] }),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/llms');

    expect(await screen.findByText(STRINGS.state.empty)).toBeInTheDocument();
  });

  it('surfaces submit error alert on create failure', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/llms', () =>
        HttpResponse.json({ items: [] }),
      ),
      http.post('http://test.local/api/admin/token-svc/catalog/llms', () =>
        HttpResponse.json({ message: 'Slug already exists', code: 'CONFLICT' }, { status: 409 }),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/llms');

    await screen.findByText(STRINGS.state.empty);

    const slugInput = screen.getByLabelText(STRINGS.fields.slug);
    const nameInput = screen.getByLabelText(STRINGS.fields.displayName);
    await userEvent.type(slugInput, 'anthropic');
    await userEvent.type(nameInput, 'Anthropic');
    await userEvent.click(screen.getByRole('button', { name: new RegExp(STRINGS.cta.addLlm, 'i') }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/slug already exists/i);
  });
});

// ---------- ModelsView ----------

describe('CatalogTab / ModelsView', () => {
  it('renders models from the items envelope with retired badge', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/llms', () =>
        HttpResponse.json({ items: LLM_ITEMS }),
      ),
      http.get('http://test.local/api/admin/token-svc/catalog/models', () =>
        HttpResponse.json({ items: MODEL_ITEMS }),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/models');

    // Models render as "<slug> · <displayName>" in a NavLink — match slugs in <code>
    expect(await screen.findByText('claude-sonnet-4-6', { selector: 'code' })).toBeInTheDocument();
    expect(screen.getByText('claude-haiku-retired', { selector: 'code' })).toBeInTheDocument();
    expect(screen.getByText(STRINGS.state.retired)).toBeInTheDocument();
  });

  it('shows empty state when no models', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/llms', () =>
        HttpResponse.json({ items: LLM_ITEMS }),
      ),
      http.get('http://test.local/api/admin/token-svc/catalog/models', () =>
        HttpResponse.json({ items: [] }),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/models');

    expect(await screen.findByText(STRINGS.state.empty)).toBeInTheDocument();
  });

  it('creates a model with the llmSlug token-svc requires (token-svc-ui-001-02)', async () => {
    let created: Record<string, unknown> | null = null;
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/llms', () => HttpResponse.json({ items: LLM_ITEMS })),
      http.get('http://test.local/api/admin/token-svc/catalog/models', () => HttpResponse.json({ items: [] })),
      http.post('http://test.local/api/admin/token-svc/catalog/models', async ({ request }) => {
        const body = await request.json() as Record<string, unknown>;
        const rejected = unknownFieldResponse(body, ['llmSlug', 'slug', 'displayName']);
        if (rejected) return rejected;
        created = body;
        return HttpResponse.json(MODEL_ITEMS[0], { status: 201 });
      }),
    );

    renderAdminConsole('/admin/token-svc/catalog/models');
    await screen.findByRole('option', { name: 'Anthropic' });
    await userEvent.selectOptions(screen.getByLabelText(STRINGS.fields.model), 'Anthropic');
    await userEvent.type(screen.getByLabelText(STRINGS.fields.slug), 'claude-opus-5-6');
    await userEvent.type(screen.getByLabelText(STRINGS.fields.displayName), 'Claude Opus 5.6');
    await userEvent.click(screen.getByRole('button', { name: new RegExp(STRINGS.cta.addModel, 'i') }));

    await waitFor(() => expect(created).toEqual({ llmSlug: 'anthropic', slug: 'claude-opus-5-6', displayName: 'Claude Opus 5.6' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('pre-selects the provider dropdown when clicking a provider filter button', async () => {
    let created: Record<string, unknown> | null = null;
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/llms', () =>
        HttpResponse.json({
          items: [
            ...LLM_ITEMS,
            { id: 'l-bedrock', slug: 'bedrock', displayName: 'Amazon Bedrock' },
          ],
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/catalog/models', () =>
        HttpResponse.json({ items: [] }),
      ),
      http.post('http://test.local/api/admin/token-svc/catalog/models', async ({ request }) => {
        created = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(MODEL_ITEMS[0], { status: 201 });
      }),
    );

    renderAdminConsole('/admin/token-svc/catalog/models');
    await screen.findByRole('button', { name: 'Amazon Bedrock' });
    await userEvent.click(screen.getByRole('button', { name: 'Amazon Bedrock' }));
    expect(screen.getByLabelText(STRINGS.fields.model)).toHaveValue('bedrock');

    await userEvent.type(screen.getByLabelText(STRINGS.fields.slug), 'claude-opus-5-6');
    await userEvent.type(screen.getByLabelText(STRINGS.fields.displayName), 'Bedrock Opus 5.6');
    await userEvent.click(screen.getByRole('button', { name: new RegExp(STRINGS.cta.addModel, 'i') }));

    await waitFor(() =>
      expect(created).toEqual({
        llmSlug: 'bedrock',
        slug: 'claude-opus-5-6',
        displayName: 'Bedrock Opus 5.6',
      }),
    );
    expect(screen.getByLabelText(STRINGS.fields.model)).toHaveValue('bedrock');
  });

  it('shows provider pill and current vendor cost (or No vendor cost) in Models list', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/llms', () =>
        HttpResponse.json({ items: LLM_ITEMS }),
      ),
      http.get('http://test.local/api/admin/token-svc/catalog/models', () =>
        HttpResponse.json({
          items: [
            {
              id: 'm-priced',
              llmId: 'l1',
              slug: 'claude-opus-5-6',
              displayName: 'Claude Opus 5.6',
              isActive: true,
              currentPrice: {
                inputMicroCentsPerToken: '500',
                outputMicroCentsPerToken: '1000',
                cacheReadMicroCentsPerToken: '100',
                cacheWriteMicroCentsPerToken: '625',
                currency: 'USD',
                effectiveFrom: '2026-01-01T00:00:00Z',
              },
            },
            {
              id: 'm-unpriced',
              llmId: 'l1',
              slug: 'claude-haiku',
              displayName: 'Claude Haiku',
              isActive: true,
              currentPrice: null,
            },
            {
              id: 'm-gemini',
              llmId: 'l2',
              slug: 'gemini-2-5-pro',
              displayName: 'Gemini 2.5 Pro',
              isActive: true,
              currentPrice: {
                inputMicroCentsPerToken: '125',
                outputMicroCentsPerToken: '1000',
                cacheReadMicroCentsPerToken: '31',
                cacheWriteMicroCentsPerToken: '0',
                currency: 'USD',
                effectiveFrom: '2026-01-01T00:00:00Z',
              },
            },
          ],
        }),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/models');
    expect(await screen.findByText(/in \$5\.00 · out \$10\.00 · cr \$1\.00 · cw \$6\.25 \/ 1M/)).toBeInTheDocument();
    expect(screen.getByText(/in \$1\.25 · out \$10\.00 · cr \$0\.31 \/ 1M/)).toBeInTheDocument();
    expect(screen.queryByText(/cw \$0\.00/)).not.toBeInTheDocument();
    expect(screen.getByText('No vendor cost')).toBeInTheDocument();
  });

  it('surfaces submit error alert on 409 create-model failure', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/llms', () =>
        HttpResponse.json({ items: LLM_ITEMS }),
      ),
      http.get('http://test.local/api/admin/token-svc/catalog/models', () =>
        HttpResponse.json({ items: [] }),
      ),
      http.post('http://test.local/api/admin/token-svc/catalog/models', () =>
        HttpResponse.json({ message: 'Model slug already taken', code: 'CONFLICT' }, { status: 409 }),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/models');

    // Wait for LLM filter buttons to appear so the form is ready
    // The filter buttons are rendered as <button> elements with the LLM displayName
    await waitFor(() => {
      const buttons = screen.getAllByRole('button', { name: /Anthropic/i });
      expect(buttons.length).toBeGreaterThan(0);
    });

    // Select LLM from the dropdown
    const modelSelect = screen.getByLabelText(STRINGS.fields.model);
    await userEvent.selectOptions(modelSelect, 'Anthropic');

    const slugInput = screen.getByLabelText(STRINGS.fields.slug);
    const nameInput = screen.getByLabelText(STRINGS.fields.displayName);
    await userEvent.type(slugInput, 'duplicate-model');
    await userEvent.type(nameInput, 'Duplicate');

    await userEvent.click(screen.getByRole('button', { name: new RegExp(STRINGS.cta.addModel, 'i') }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/model slug already taken/i);
  });
});

// ---------- ModelDetailView ----------

describe('CatalogTab / ModelDetailView', () => {
  describe('speech rates (token-svc stores 0 for a rate the request omits)', () => {
    const SPEECH_PRICE = { ...PRICE_ITEMS[0], audioSecondMicroCents: '7166', charMicroCents: '1500' };

    async function submitPrice(speech: { audio?: string; char?: string }) {
      let posted: Record<string, unknown> | null = null;
      server.use(
        http.get('http://test.local/api/admin/token-svc/catalog/models/model-1/prices', () =>
          HttpResponse.json({
            items: [SPEECH_PRICE, { ...SPEECH_PRICE, id: 'price-0', audioSecondMicroCents: '1', charMicroCents: '2', effectiveTo: '2026-01-01T00:00:00Z' }],
          }),
        ),
        http.post('http://test.local/api/admin/token-svc/catalog/models/model-1/prices', async ({ request }) => {
          const body = await request.json() as Record<string, unknown>;
          const rejected = unknownFieldResponse(body, PRICE_FIELDS);
          if (rejected) return rejected;
          posted = body;
          return HttpResponse.json(SPEECH_PRICE, { status: 201 });
        }),
      );
      renderAdminConsole('/admin/token-svc/catalog/models/model-1');
      expect((await screen.findAllByText(/≈ \$0\.00 \/ sec/)).length).toBeGreaterThanOrEqual(1);
      for (const label of [STRINGS.fields.priceIn, STRINGS.fields.priceOut, STRINGS.fields.priceCacheWrite, STRINGS.fields.priceCacheRead]) {
        await userEvent.type(screen.getByLabelText(label), '0.10');
      }
      if (speech.audio) await userEvent.type(screen.getByLabelText(STRINGS.fields.priceAudioSecond), speech.audio);
      if (speech.char) await userEvent.type(screen.getByLabelText(STRINGS.fields.priceChar), speech.char);
      await userEvent.click(screen.getByRole('button', { name: new RegExp(STRINGS.cta.setPrice, 'i') }));
      await waitFor(() => expect(posted).not.toBeNull());
      return posted;
    }

    it('sends the current rates when left blank, and no currency (token-svc-ui-001-03)', async () => {
      expect(await submitPrice({})).toEqual({
        inputMicroCentsPerToken: '10',
        outputMicroCentsPerToken: '10',
        cacheWriteMicroCentsPerToken: '10',
        cacheReadMicroCentsPerToken: '10',
        audioSecondMicroCents: '7166',
        charMicroCents: '1500',
      });
    });

    it('sends the entered rates, including an explicit 0', async () => {
      expect(await submitPrice({ audio: '0.08', char: '0.00' })).toMatchObject({ audioSecondMicroCents: '8000000', charMicroCents: '0' });
    });

    it('does not allow a price while the current rates are unknown', async () => {
      server.use(
        http.get('http://test.local/api/admin/token-svc/catalog/models/model-1/prices', () => HttpResponse.json({ message: 'boom' }, { status: 403 })),
      );
      renderAdminConsole('/admin/token-svc/catalog/models/model-1');
      await screen.findByRole('alert');
      for (const label of [STRINGS.fields.priceIn, STRINGS.fields.priceOut, STRINGS.fields.priceCacheWrite, STRINGS.fields.priceCacheRead]) {
        await userEvent.type(screen.getByLabelText(label), '10');
      }
      expect(screen.getByRole('button', { name: new RegExp(STRINGS.cta.setPrice, 'i') })).toBeDisabled();
    });
  });

  it('renders price history and submits new price', async () => {
    let posted: Record<string, unknown> | null = null;
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/models/model-1/prices', () =>
        HttpResponse.json({ items: PRICE_ITEMS }),
      ),
      http.post('http://test.local/api/admin/token-svc/catalog/models/model-1/prices', async ({ request }) => {
        posted = await request.json() as Record<string, unknown>;
        return HttpResponse.json({
          id: 'price-2',
          modelId: 'model-1',
          inputMicroCentsPerToken: '400',
          outputMicroCentsPerToken: '1600',
          cacheWriteMicroCentsPerToken: '0',
          cacheReadMicroCentsPerToken: '0',
          currency: 'USD',
          effectiveFrom: '2026-05-09T00:00:00Z',
          effectiveTo: null,
        });
      }),
    );

    renderAdminConsole('/admin/token-svc/catalog/models/model-1');

    // Verify price history renders in USD / 1M tokens
    expect(await screen.findByText(/\$3\.00 \/ 1M/)).toBeInTheDocument();

    // Fill in all four USD / 1M token fields
    await userEvent.type(screen.getByLabelText(STRINGS.fields.priceIn), '4.00');
    await userEvent.type(screen.getByLabelText(STRINGS.fields.priceOut), '16.00');
    await userEvent.type(screen.getByLabelText(STRINGS.fields.priceCacheWrite), '0.30');
    await userEvent.type(screen.getByLabelText(STRINGS.fields.priceCacheRead), '0.03');

    await userEvent.click(screen.getByRole('button', { name: new RegExp(STRINGS.cta.setPrice, 'i') }));
    await waitFor(() => expect(posted).not.toBeNull());
    expect(posted!['inputMicroCentsPerToken']).toBe('400');
    expect(posted!['outputMicroCentsPerToken']).toBe('1600');
    expect(posted!['cacheWriteMicroCentsPerToken']).toBe('30');
    expect(posted!['cacheReadMicroCentsPerToken']).toBe('3');
  });

  it('shows empty state when price history is empty', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/models/model-empty/prices', () =>
        HttpResponse.json({ items: [] }),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/models/model-empty');

    expect(await screen.findByText(STRINGS.state.empty)).toBeInTheDocument();
  });

  it('rejects empty micro-cents field with visible validation error', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/models/model-val/prices', () =>
        HttpResponse.json({ items: [] }),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/models/model-val');

    await screen.findByText(STRINGS.state.empty);

    // Fields default to empty now, so type then clear to fire an onChange to empty,
    // which triggers the `required` rule (mode:'onChange').
    const inputField = screen.getByLabelText(STRINGS.fields.priceIn);
    await userEvent.type(inputField, '5');
    await userEvent.clear(inputField);

    // Validation error should appear inline
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(STRINGS.money.required);
  });

  it('rejects sub-penny price with tooManyDecimals validation error', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/models/model-num/prices', () =>
        HttpResponse.json({ items: [] }),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/models/model-num');

    await screen.findByText(STRINGS.state.empty);

    const inputField = screen.getByLabelText(STRINGS.fields.priceIn);
    await userEvent.type(inputField, '0.005');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(STRINGS.money.tooManyDecimals);
  });

  it('rejects non-numeric price field with visible validation error', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/models/model-num2/prices', () =>
        HttpResponse.json({ items: [] }),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/models/model-num2');

    await screen.findByText(STRINGS.state.empty);

    const inputField = screen.getByLabelText(STRINGS.fields.priceIn);
    await userEvent.clear(inputField);
    await userEvent.type(inputField, 'abc');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(STRINGS.money.notANumber);
  });

  it('surfaces submit error alert on set-price failure', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/models/model-fail/prices', () =>
        HttpResponse.json({ items: PRICE_ITEMS }),
      ),
      http.post('http://test.local/api/admin/token-svc/catalog/models/model-fail/prices', () =>
        HttpResponse.json({ message: 'Price conflict', code: 'CONFLICT' }, { status: 409 }),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/models/model-fail');

    // Wait for price history to render
    expect(await screen.findByText(/\$3\.00 \/ 1M/)).toBeInTheDocument();

    const setPriceButton = screen.getByRole('button', { name: new RegExp(STRINGS.cta.setPrice, 'i') });
    expect(setPriceButton).toBeDisabled();
    await userEvent.type(screen.getByLabelText(STRINGS.fields.priceIn), '4.00');
    await userEvent.type(screen.getByLabelText(STRINGS.fields.priceOut), '16.00');
    await userEvent.type(screen.getByLabelText(STRINGS.fields.priceCacheWrite), '0.30');
    await userEvent.type(screen.getByLabelText(STRINGS.fields.priceCacheRead), '0.03');
    await waitFor(() => expect(setPriceButton).toBeEnabled());
    await userEvent.click(setPriceButton);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/price conflict/i);
  });

  it('formats effectiveFrom date by slicing the ISO string (no date-fns, TZ-safe)', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/models/model-date/prices', () =>
        HttpResponse.json({ items: [{ ...PRICE_ITEMS[0], id: 'pd1', modelId: 'model-date', effectiveFrom: '2026-03-15T00:00:00Z', effectiveTo: '2026-06-01T00:00:00Z' }] }),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/models/model-date');

    expect(await screen.findByText('2026-03-15')).toBeInTheDocument();
    expect(screen.getByText('2026-06-01')).toBeInTheDocument();
  });

  // modeldetailv-1-1: empty defaults keep Submit disabled both on first render and after
  // a successful save's form.reset(), so an accidental 2nd click can't POST an all-zeros price.
  it('keeps Set price disabled until all micro-cents fields are filled, and re-disables after a successful save', async () => {
    let posted: Record<string, unknown> | null = null;
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/models/model-lifecycle/prices', () =>
        HttpResponse.json({ items: [] }),
      ),
      http.post('http://test.local/api/admin/token-svc/catalog/models/model-lifecycle/prices', async ({ request }) => {
        posted = await request.json() as Record<string, unknown>;
        return HttpResponse.json({
          id: 'price-lc',
          modelId: 'model-lifecycle',
          inputMicroCentsPerToken: '100',
          outputMicroCentsPerToken: '200',
          cacheWriteMicroCentsPerToken: '10',
          cacheReadMicroCentsPerToken: '1',
          currency: 'USD',
          effectiveFrom: '2026-07-01T00:00:00Z',
          effectiveTo: null,
        });
      }),
    );

    renderAdminConsole('/admin/token-svc/catalog/models/model-lifecycle');
    await screen.findByText(STRINGS.state.empty);

    const setPriceButton = screen.getByRole('button', { name: new RegExp(STRINGS.cta.setPrice, 'i') });
    // Empty required fields on first render → Submit disabled.
    expect(setPriceButton).toBeDisabled();

    // Fill all four USD / 1M fields.
    await userEvent.type(screen.getByLabelText(STRINGS.fields.priceIn), '1.00');
    await userEvent.type(screen.getByLabelText(STRINGS.fields.priceOut), '2.00');
    await userEvent.type(screen.getByLabelText(STRINGS.fields.priceCacheWrite), '0.10');
    await userEvent.type(screen.getByLabelText(STRINGS.fields.priceCacheRead), '0.01');

    // Now valid → Submit enabled.
    await waitFor(() => expect(setPriceButton).toBeEnabled());

    await userEvent.click(setPriceButton);
    await waitFor(() => expect(posted).not.toBeNull());
    expect(posted!['inputMicroCentsPerToken']).toBe('100');

    // After a successful save, form.reset() restores EMPTY defaults → Submit disabled
    // again and the fields are cleared, so an accidental 2nd click can't POST zeros.
    await waitFor(() => expect(setPriceButton).toBeDisabled());
    expect(screen.getByLabelText(STRINGS.fields.priceIn)).toHaveValue('');
  });

  // modeldetailv-1-3: a real backend error on the history load surfaces its accurate
  // message rather than the misattributed "couldn't reach the service" copy.
  it('surfaces the accurate backend message (not networkError) when price history fails with 403', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/models/model-forbidden/prices', () =>
        HttpResponse.json({ message: 'You are not allowed to view prices', code: 'FORBIDDEN' }, { status: 403 }),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/models/model-forbidden');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/not allowed to view prices/i);
    expect(alert).not.toHaveTextContent(STRINGS.state.networkError);
  });

  // modeldetailv-1-3 (negative control): a genuine connectivity failure (no HTTP response)
  // still falls back to the generic network-error copy.
  it('falls back to the network error message when price history fails with a genuine network error', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/catalog/models/model-netfail/prices', () =>
        HttpResponse.error(),
      ),
    );

    renderAdminConsole('/admin/token-svc/catalog/models/model-netfail');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(STRINGS.state.networkError);
  });
});
