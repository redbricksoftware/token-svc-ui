import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { CreditPricingTab } from '../../src/components/admin/AdminConsole/CreditPricingTab';
import { STRINGS } from '../../src/strings';

describe('CreditPricingTab', () => {
  it('shows peg in USD (with sub-cent note), rate cards, margin readout, and USD reconciliation rows', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: '1350000' }),
      ),
      http.get('http://test.local/api/admin/token-svc/credit/rate-cards', () =>
        HttpResponse.json({
          items: [
            {
              id: 'rc-1',
              slug: 'std-claude',
              version: '1.0',
              status: 'DRAFT',
              llmSlug: 'anthropic',
              modelSlug: 'claude-sonnet-4',
              inPerCredit: 3000,
              outPerCredit: 600,
              cacheReadPerCredit: 30000,
              cacheWritePerCredit: 2400,
              marginTargetBps: 15000,
              marginFloorBps: 12000,
              computedBlendedMarginBps: null,
              modelPriceIdAtPublish: null,
              rateChangeNote: null,
              publishedAt: null,
              publishedBy: null,
              createdAt: '2026-06-01T00:00:00Z',
              revision: 1,
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/credit/rate-cards/rc-1/margin-readout', () =>
        HttpResponse.json({
          rateCardId: 'rc-1',
          slug: 'std-claude',
          version: '1.0',
          llmSlug: 'anthropic',
          modelSlug: 'claude-sonnet-4',
          modelPriceId: 'p1',
          creditValueMicroCents: '1350000',
          costPerCreditMicroCents: { input: 900000, output: 900000, cacheRead: 900000, cacheWrite: 900000 },
          perTypeMarginBps: { input: 15000, output: 15000, cacheRead: 15000, cacheWrite: 15000 },
          blendedMarginBps: 15000,
          marginTargetBps: 15000,
          marginFloorBps: 12000,
          admissible: true,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/credit/reconciliation', () =>
        HttpResponse.json({
          from: '2026-06-01T00:00:00Z',
          to: '2026-07-01T00:00:00Z',
          groupBy: 'model',
          creditValueMicroCents: '1350000',
          items: [
            {
              key: 'anthropic/claude-sonnet-4',
              eventCount: '3',
              totalCreditsMicro: '1500000',
              revenueMicroCents: '202500000',
              costMicroCents: '135000000',
              realizedMarginBps: 15000,
            },
          ],
        }),
      ),
    );

    renderWithProviders(<CreditPricingTab />);
    expect(await screen.findByText(/\$0\.01 \/ credit/)).toBeInTheDocument();
    expect(screen.getByText(STRINGS.credits.subCentPegNote)).toBeInTheDocument();
    expect(await screen.findByText('std-claude@1.0')).toBeInTheDocument();
    expect(screen.getByText(/Client rates \(\$ \/ 1M\)/)).toBeInTheDocument();
    expect(screen.getByText(/in \$4\.50 · out \$22\.50/)).toBeInTheDocument();
    expect(await screen.findByText('1.50 credits')).toBeInTheDocument();
    expect(screen.getByText('$2.03')).toBeInTheDocument();
    expect(screen.getByText('$1.35')).toBeInTheDocument();
    expect(screen.getAllByText('+50.0% markup (1.5x · 33.3% gross margin)').length).toBeGreaterThanOrEqual(1);

    await userEvent.click(screen.getByRole('button', { name: STRINGS.credits.marginReadout }));
    expect(await screen.findByText(STRINGS.credits.admissible)).toBeInTheDocument();
  });

  it('creates a draft rate card from USD/1M inputs and markup %', async () => {
    let posted: Record<string, unknown> | null = null;
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
      http.post('http://test.local/api/admin/token-svc/credit/rate-cards', async ({ request }) => {
        posted = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({
          id: 'rc-new',
          ...posted,
          status: 'DRAFT',
          computedBlendedMarginBps: null,
          modelPriceIdAtPublish: null,
          rateChangeNote: null,
          publishedAt: null,
          publishedBy: null,
          createdAt: '2026-06-01T00:00:00Z',
          revision: 1,
        });
      }),
    );

    renderWithProviders(<CreditPricingTab />);
    expect(await screen.findByText(/\$0\.01 \/ credit/)).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(STRINGS.credits.rateCardSlugLabel), 'opus-std');
    await userEvent.type(screen.getByLabelText(STRINGS.credits.llmSlug), 'anthropic');
    await userEvent.type(screen.getByLabelText(STRINGS.credits.modelSlug), 'claude-opus-5-6');
    await userEvent.type(screen.getByLabelText(STRINGS.credits.inPerCredit), '10.00');
    await userEvent.type(screen.getByLabelText(STRINGS.credits.outPerCredit), '20.00');
    await userEvent.type(screen.getByLabelText(STRINGS.credits.cacheReadPerCredit), '3.00');
    await userEvent.type(screen.getByLabelText(STRINGS.credits.cacheWritePerCredit), '12.50');

    expect(screen.getByText(/1,000 tok\/credit/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: STRINGS.credits.createDraft }));

    await waitFor(() => expect(posted).not.toBeNull());
    expect(posted).toMatchObject({
      slug: 'opus-std',
      llmSlug: 'anthropic',
      modelSlug: 'claude-opus-5-6',
      inPerCredit: 1000,
      outPerCredit: 500,
      cacheReadPerCredit: 3333,
      cacheWritePerCredit: 800,
      marginTargetBps: 15000,
      marginFloorBps: 12000,
    });
  });

  it('shows inline error and disables submit when a rate exceeds the credit peg', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
    );

    renderWithProviders(<CreditPricingTab />);
    expect(await screen.findByText(/\$0\.01 \/ credit/)).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(STRINGS.credits.inPerCredit), '15000.00');
    expect(await screen.findByText(STRINGS.money.exceedsPeg)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STRINGS.credits.createDraft })).toBeDisabled();
  });

  it('soft-warns on below-floor pricing while still allowing draft creation in Advanced Mode', async () => {
    let posted = false;
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
      http.get('http://test.local/api/admin/token-svc/catalog/models', () =>
        HttpResponse.json({
          items: [{
            id: 'm1',
            llmId: 'l1',
            slug: 'claude-opus-5-6',
            displayName: 'Claude Opus',
            isActive: true,
            retiredAt: null,
            llm: { id: 'l1', slug: 'anthropic', displayName: 'Anthropic' },
            currentPrice: null,
          }],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/catalog/models/m1/prices', () =>
        HttpResponse.json({
          items: [{
            id: 'p1',
            modelId: 'm1',
            inputMicroCentsPerToken: '500',
            outputMicroCentsPerToken: '1000',
            cacheReadMicroCentsPerToken: '100',
            cacheWriteMicroCentsPerToken: '625',
            currency: 'USD',
            effectiveFrom: '2026-01-01T00:00:00Z',
            effectiveTo: null,
          }],
          nextCursor: null,
        }),
      ),
      http.post('http://test.local/api/admin/token-svc/credit/rate-cards', () => {
        posted = true;
        return HttpResponse.json({
          id: 'rc-low',
          slug: 'promo',
          version: '1.0',
          status: 'DRAFT',
          llmSlug: 'anthropic',
          modelSlug: 'claude-opus-5-6',
          inPerCredit: 3333,
          outPerCredit: 2000,
          cacheReadPerCredit: 10000,
          cacheWritePerCredit: 1600,
          marginTargetBps: 15000,
          marginFloorBps: 12000,
          computedBlendedMarginBps: null,
          modelPriceIdAtPublish: null,
          rateChangeNote: null,
          publishedAt: null,
          publishedBy: null,
          createdAt: '2026-06-01T00:00:00Z',
          revision: 1,
        });
      }),
    );

    renderWithProviders(<CreditPricingTab />);
    expect(await screen.findByText(/\$0\.01 \/ credit/)).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(STRINGS.credits.rateCardSlugLabel), 'promo');
    await userEvent.type(screen.getByLabelText(STRINGS.credits.llmSlug), 'anthropic');
    await userEvent.type(screen.getByLabelText(STRINGS.credits.modelSlug), 'claude-opus-5-6');
    await userEvent.type(screen.getByLabelText(STRINGS.credits.inPerCredit), '3.00');
    await userEvent.type(screen.getByLabelText(STRINGS.credits.outPerCredit), '5.00');
    await userEvent.type(screen.getByLabelText(STRINGS.credits.cacheReadPerCredit), '1.00');
    await userEvent.type(screen.getByLabelText(STRINGS.credits.cacheWritePerCredit), '6.25');

    expect(await screen.findByText(STRINGS.credits.belowFloorWarning)).toBeInTheDocument();
    const createBtn = screen.getByRole('button', { name: STRINGS.credits.createDraft });
    expect(createBtn).toBeEnabled();
    await userEvent.click(createBtn);
    await waitFor(() => expect(posted).toBe(true));
  });

  it('sets credit peg, publishes/deletes/retires rate cards, and switches filters', async () => {
    const user = userEvent.setup();
    let pegMicro = '1000000';
    let cards = [
      {
        id: 'rc-d',
        slug: 'draft-card',
        version: '1.0',
        status: 'DRAFT',
        llmSlug: 'openai',
        modelSlug: 'gpt-4o',
        inPerCredit: 1000,
        outPerCredit: 500,
        cacheReadPerCredit: 0,
        cacheWritePerCredit: 0,
        marginTargetBps: 15000,
        marginFloorBps: 12000,
        computedBlendedMarginBps: null,
        modelPriceIdAtPublish: null,
        rateChangeNote: null,
        publishedAt: null,
        publishedBy: null,
        createdAt: '2026-06-01T00:00:00Z',
        revision: 1,
      },
      {
        id: 'rc-p',
        slug: 'pub-card',
        version: '1.0',
        status: 'PUBLISHED',
        llmSlug: 'openai',
        modelSlug: 'gpt-4o-mini',
        inPerCredit: 5000,
        outPerCredit: 2000,
        cacheReadPerCredit: 0,
        cacheWritePerCredit: 0,
        marginTargetBps: 15000,
        marginFloorBps: 12000,
        computedBlendedMarginBps: 15000,
        modelPriceIdAtPublish: 'p1',
        rateChangeNote: null,
        publishedAt: '2026-06-01T00:00:00Z',
        publishedBy: 'admin',
        createdAt: '2026-06-01T00:00:00Z',
        revision: 2,
      },
    ];

    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: pegMicro }),
      ),
      http.post('http://test.local/api/admin/token-svc/credit/peg', async ({ request }) => {
        const body = (await request.json()) as { creditValueMicroCents: string };
        pegMicro = body.creditValueMicroCents;
        return HttpResponse.json({ creditValueMicroCents: pegMicro });
      }),
      http.get('http://test.local/api/admin/token-svc/credit/rate-cards', () =>
        HttpResponse.json({ items: cards, nextCursor: null }),
      ),
      http.post('http://test.local/api/admin/token-svc/credit/rate-cards/rc-d/publish', () => {
        cards = cards.map((c) => (c.id === 'rc-d' ? { ...c, status: 'PUBLISHED' } : c));
        return HttpResponse.json({ id: 'rc-d', status: 'PUBLISHED' });
      }),
      http.post('http://test.local/api/admin/token-svc/credit/rate-cards/rc-p/retire', () => {
        cards = cards.map((c) => (c.id === 'rc-p' ? { ...c, status: 'RETIRED' } : c));
        return HttpResponse.json({ id: 'rc-p', status: 'RETIRED' });
      }),
      http.delete('http://test.local/api/admin/token-svc/credit/rate-cards/rc-d', () => {
        cards = cards.filter((c) => c.id !== 'rc-d');
        return new HttpResponse(null, { status: 204 });
      }),
      http.get('http://test.local/api/admin/token-svc/credit/rate-cards/rc-d/margin-readout', () =>
        HttpResponse.json({ message: 'no price' }, { status: 404 }),
      ),
    );

    renderWithProviders(<CreditPricingTab />);
    expect(await screen.findByText('draft-card@1.0')).toBeInTheDocument();

    // Update peg
    await user.type(screen.getByLabelText(STRINGS.credits.pegMicroCents), '0.02');
    await user.click(screen.getByRole('button', { name: STRINGS.credits.setPeg }));
    await waitFor(() => expect(screen.getByText(/\$0\.02 \/ credit/)).toBeInTheDocument());

    // Margin readout error state
    await user.click(screen.getAllByRole('button', { name: STRINGS.credits.marginReadout })[0]!);
    expect(await screen.findByRole('alert')).toHaveTextContent(/no price|404/i);
    await user.click(screen.getByRole('button', { name: STRINGS.credits.hideMargin }));

    // Retire published card
    await user.click(screen.getByRole('button', { name: STRINGS.credits.retire }));
    await waitFor(() => expect(screen.getByRole('cell', { name: 'RETIRED' })).toBeInTheDocument());

    // Delete draft card
    await user.click(screen.getByRole('button', { name: STRINGS.cta.delete }));
    await waitFor(() => expect(screen.queryByText('draft-card@1.0')).not.toBeInTheDocument());

    // Switch status filter and reconciliation groupBy
    await user.selectOptions(screen.getByLabelText(STRINGS.fields.status), 'PUBLISHED');
    await user.selectOptions(screen.getByLabelText(STRINGS.credits.groupBy), 'org');
  });

  it('validates peg < $0.01, target < floor markup, and missing peg warning', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json(null),
      ),
    );

    const { unmount } = renderWithProviders(<CreditPricingTab />);
    expect(await screen.findByText(STRINGS.credits.setPegFirst)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STRINGS.credits.createDraft })).toBeDisabled();
    unmount();

    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
    );
    renderWithProviders(<CreditPricingTab />);
    expect(await screen.findByText(/\$0\.01 \/ credit/)).toBeInTheDocument();

    // Invalid peg below $0.01
    await user.type(screen.getByLabelText(STRINGS.credits.pegMicroCents), '0.00');
    await user.click(screen.getByRole('button', { name: STRINGS.credits.setPeg }));
    expect((await screen.findAllByText(/at least \$0\.01/i)).length).toBeGreaterThanOrEqual(1);

    // Target markup < floor markup validation
    await user.type(screen.getByLabelText(STRINGS.credits.rateCardSlugLabel), 'bad-margin');
    await user.type(screen.getByLabelText(STRINGS.credits.llmSlug), 'openai');
    await user.type(screen.getByLabelText(STRINGS.credits.modelSlug), 'gpt-4o');
    await user.type(screen.getByLabelText(STRINGS.credits.inPerCredit), '5.00');
    await user.type(screen.getByLabelText(STRINGS.credits.outPerCredit), '10.00');
    const targetInput = screen.getByLabelText(STRINGS.credits.marginTargetBps);
    const floorInput = screen.getByLabelText(STRINGS.credits.marginFloorBps);
    await user.clear(targetInput);
    await user.type(targetInput, '10');
    await user.clear(floorInput);
    await user.type(floorInput, '30');
    await user.click(screen.getByRole('button', { name: STRINGS.credits.createDraft }));
    expect(await screen.findByText(/Target markup % must be greater than or equal/i)).toBeInTheDocument();
  });

  it('surfaces server error alerts on setPeg, createCard, publish, retire, and delete failures', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
      http.post('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ message: 'Peg rejected' }, { status: 500 }),
      ),
      http.get('http://test.local/api/admin/token-svc/credit/rate-cards', () =>
        HttpResponse.json({
          items: [
            {
              id: 'rc-d', slug: 'd-card', version: '1.0', status: 'DRAFT',
              llmSlug: 'openai', modelSlug: 'gpt-4o', inPerCredit: 1000, outPerCredit: 500,
              cacheReadPerCredit: 0, cacheWritePerCredit: 0, marginTargetBps: 15000,
              marginFloorBps: 12000, computedBlendedMarginBps: null, modelPriceIdAtPublish: null,
              rateChangeNote: null, publishedAt: null, publishedBy: null, createdAt: '', revision: 1,
            },
            {
              id: 'rc-p', slug: 'p-card', version: '1.0', status: 'PUBLISHED',
              llmSlug: 'openai', modelSlug: 'gpt-4o-mini', inPerCredit: 2000, outPerCredit: 1000,
              cacheReadPerCredit: 0, cacheWritePerCredit: 0, marginTargetBps: 15000,
              marginFloorBps: 12000, computedBlendedMarginBps: 15000, modelPriceIdAtPublish: 'p1',
              rateChangeNote: null, publishedAt: '', publishedBy: 'admin', createdAt: '', revision: 2,
            },
          ],
          nextCursor: null,
        }),
      ),
      http.post('http://test.local/api/admin/token-svc/credit/rate-cards/rc-d/publish', () =>
        HttpResponse.json({ message: 'Publish failed' }, { status: 409 }),
      ),
      http.post('http://test.local/api/admin/token-svc/credit/rate-cards/rc-p/retire', () =>
        HttpResponse.json({ message: 'Retire failed' }, { status: 500 }),
      ),
      http.delete('http://test.local/api/admin/token-svc/credit/rate-cards/rc-d', () =>
        HttpResponse.json({ message: 'Delete failed' }, { status: 500 }),
      ),
    );

    renderWithProviders(<CreditPricingTab />);
    expect(await screen.findByText('d-card@1.0')).toBeInTheDocument();

    await user.type(screen.getByLabelText(STRINGS.credits.pegMicroCents), '0.05');
    await user.click(screen.getByRole('button', { name: STRINGS.credits.setPeg }));
    expect(await screen.findByText(/Peg rejected/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: STRINGS.credits.publish }));
    expect(await screen.findByText(/Publish failed/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: STRINGS.credits.retire }));
    expect(await screen.findByText(/Retire failed/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: STRINGS.cta.delete }));
    expect(await screen.findByText(/Delete failed/i)).toBeInTheDocument();
  });
});
