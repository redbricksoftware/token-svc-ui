import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { CreditPricingTab } from '../../src/components/admin/AdminConsole/CreditPricingTab';
import { STRINGS } from '../../src/strings';

describe('CreditPricingTab', () => {
  it('shows peg, rate cards, margin readout, and reconciliation rows', async () => {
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
              revenueMicroCents: '2025000',
              costMicroCents: '1350000',
              realizedMarginBps: 15000,
            },
          ],
        }),
      ),
    );

    renderWithProviders(<CreditPricingTab />);
    expect(await screen.findByText(/1350000 µ¢/)).toBeInTheDocument();
    expect(await screen.findByText('std-claude@1.0')).toBeInTheDocument();
    expect(await screen.findByText('1.50 credits')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: STRINGS.credits.marginReadout }));
    expect(await screen.findByText(STRINGS.credits.admissible)).toBeInTheDocument();
  });
});
