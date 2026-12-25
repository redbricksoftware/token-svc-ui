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
});
