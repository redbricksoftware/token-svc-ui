import { beforeEach, describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { MetersTab } from '../../src/components/admin/AdminConsole/MetersTab';
import { STRINGS } from '../../src/strings';

describe('MetersTab', () => {
  beforeEach(() => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/rating/cross-org-summary', () =>
        HttpResponse.json({
          from: '2026-06-01T00:00:00Z',
          to: '2026-07-01T00:00:00Z',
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
    );
  });

  it('lists meters and simulates a rate card', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({
          items: [
            {
              id: 'm1',
              slug: 'seats',
              displayName: 'Active Seats',
              unit: 'seat',
              aggregation: 'UNIQUE_COUNT',
              description: null,
              isActive: true,
              createdAt: '2026-06-01T00:00:00Z',
              updatedAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/meters/m1/rate-cards', () =>
        HttpResponse.json({
          items: [
            {
              id: 'rc1',
              meterId: 'm1',
              orgId: null,
              version: '1.0',
              status: 'PUBLISHED',
              pricingModel: 'PER_UNIT',
              currency: 'USD',
              unitPriceMicroCents: '1500000000',
              packageSizeMicro: null,
              tiers: null,
              effectiveFrom: '2026-06-01T00:00:00Z',
              publishedAt: '2026-06-01T00:00:00Z',
              createdAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.post('http://test.local/api/admin/token-svc/meters/rate-cards/rc1/simulate', () =>
        HttpResponse.json({
          rateCardId: 'rc1',
          pricingModel: 'PER_UNIT',
          quantityMicro: '10000000',
          quantityDecimal: '10',
          totalMicroCents: '15000000000',
          totalCents: '15000',
          totalUsd: '$150.00',
          creditsMicro: '0',
        }),
      ),
    );

    renderWithProviders(<MetersTab />);
    expect(await screen.findByText('Active Seats')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: STRINGS.cta.select }));
    expect(await screen.findByRole('cell', { name: 'Per unit' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: STRINGS.meters.simulate }));
    expect(await screen.findByText('10 → $150.00')).toBeInTheDocument();
  });

  it('creates a GRADUATED rate card via visual TierBracketsEditor and handles publish/retire', async () => {
    let createdBody: unknown = null;
    let published = false;
    let retired = false;
    server.use(
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({
          items: [
            {
              id: 'm1',
              slug: 'api-calls',
              displayName: 'API Calls',
              unit: 'call',
              aggregation: 'SUM',
              description: null,
              isActive: true,
              createdAt: '2026-06-01T00:00:00Z',
              updatedAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/meters/m1/rate-cards', () =>
        HttpResponse.json({
          items: [
            {
              id: 'rc-draft',
              meterId: 'm1',
              orgId: null,
              version: '2.0',
              status: retired ? 'RETIRED' : published ? 'PUBLISHED' : 'DRAFT',
              pricingModel: 'GRADUATED',
              currency: 'USD',
              unitPriceMicroCents: '0',
              packageSizeMicro: null,
              tiers: [{ upToUnitsMicro: null, unitPriceMicroCents: '100000000' }],
              effectiveFrom: '2026-06-01T00:00:00Z',
              publishedAt: published ? '2026-06-02T00:00:00Z' : null,
              createdAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.post('http://test.local/api/admin/token-svc/meters/m1/rate-cards', async ({ request }) => {
        createdBody = await request.json();
        return HttpResponse.json({
          id: 'rc-new',
          meterId: 'm1',
          orgId: null,
          version: '2.1',
          status: 'DRAFT',
          pricingModel: 'GRADUATED',
          currency: 'USD',
          unitPriceMicroCents: '0',
          packageSizeMicro: null,
          tiers: [],
          effectiveFrom: '2026-06-01T00:00:00Z',
          publishedAt: null,
          createdAt: '2026-06-01T00:00:00Z',
        });
      }),
      http.post('http://test.local/api/admin/token-svc/meters/rate-cards/rc-draft/publish', () => {
        published = true;
        return HttpResponse.json({ id: 'rc-draft', status: 'PUBLISHED' });
      }),
      http.post('http://test.local/api/admin/token-svc/meters/rate-cards/rc-draft/retire', () => {
        retired = true;
        return HttpResponse.json({ id: 'rc-draft', status: 'RETIRED' });
      }),
    );

    renderWithProviders(<MetersTab />);
    expect(await screen.findByText('API Calls')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: STRINGS.cta.select }));
    expect(await screen.findByRole('cell', { name: 'DRAFT' })).toBeInTheDocument();

    // Switch pricing model to Tiered (GRADUATED); includedQuantity must be hidden and omitted
    expect(screen.getByRole('option', { name: 'Tiered' })).toHaveValue('GRADUATED');
    await userEvent.selectOptions(screen.getByLabelText(STRINGS.meters.pricingModel), 'GRADUATED');
    expect(await screen.findByText('Tier brackets')).toBeInTheDocument();
    expect(screen.queryByLabelText(STRINGS.meters.includedQuantity)).not.toBeInTheDocument();
    expect(screen.getByText(STRINGS.meters.tieredFreeTierHint)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(STRINGS.meters.minChargeCents), '5.00');
    await userEvent.type(screen.getByLabelText(STRINGS.meters.maxChargeCents), '20.00');
    const firstUpTo = screen.getByPlaceholderText('e.g. 10');
    await userEvent.type(firstUpTo, '10.5');
    await userEvent.click(screen.getByRole('button', { name: /\+ Add tier/i }));
    const tierPriceInputs = screen.getAllByLabelText(STRINGS.meters.unitPriceMicroCents);
    await userEvent.clear(tierPriceInputs[1]!);
    await userEvent.type(tierPriceInputs[1]!, '0.005');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.credits.createDraft }));

    expect(createdBody).toMatchObject({
      pricingModel: 'GRADUATED',
      minimumChargeCents: '500',
      maximumChargeCents: '2000',
      tiers: [
        { upToUnitsMicro: '10500000', unitPriceMicroCents: '100000000' },
        { upToUnitsMicro: null, unitPriceMicroCents: '500000' },
      ],
    });
    expect(createdBody).not.toHaveProperty('includedQuantity');

    // Publish then retire
    await userEvent.click(screen.getByRole('button', { name: STRINGS.credits.publish }));
    expect(await screen.findByRole('cell', { name: 'PUBLISHED' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: STRINGS.credits.retire }));
    expect(await screen.findByRole('cell', { name: 'RETIRED' })).toBeInTheDocument();
  });

  it('displays package size alongside price for PACKAGE rate cards', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({
          items: [
            {
              id: 'm-pkg',
              slug: 'api-calls',
              displayName: 'API Calls',
              unit: 'call',
              aggregation: 'SUM',
              description: null,
              isActive: true,
              createdAt: '2026-06-01T00:00:00Z',
              updatedAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/meters/m-pkg/rate-cards', () =>
        HttpResponse.json({
          items: [
            {
              id: 'rc-pkg',
              meterId: 'm-pkg',
              orgId: null,
              version: '1.0',
              status: 'PUBLISHED',
              pricingModel: 'PACKAGE',
              currency: 'USD',
              unitPriceMicroCents: '500000000',
              packageSizeMicro: '1000000000',
              tiers: null,
              effectiveFrom: '2026-06-01T00:00:00Z',
              publishedAt: '2026-06-01T00:00:00Z',
              createdAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
    );

    renderWithProviders(<MetersTab />);
    await userEvent.click(await screen.findByRole('button', { name: STRINGS.cta.select }));
    expect(await screen.findByText('$5.00 / 1000')).toBeInTheDocument();
  });

  it('scales GRADUATED tier prices by Price per N units and formats sub-cent PER_UNIT rates', async () => {
    let createdBody: unknown = null;
    server.use(
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({
          items: [
            {
              id: 'm-api',
              slug: 'api-calls',
              displayName: 'API Calls',
              unit: 'call',
              aggregation: 'SUM',
              description: null,
              isActive: true,
              createdAt: '2026-06-01T00:00:00Z',
              updatedAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/meters/m-api/rate-cards', () =>
        HttpResponse.json({
          items: [
            {
              id: 'rc-sub',
              meterId: 'm-api',
              orgId: null,
              version: '1.0',
              status: 'PUBLISHED',
              pricingModel: 'PER_UNIT',
              currency: 'USD',
              unitPriceMicroCents: '500000',
              packageSizeMicro: null,
              tiers: null,
              effectiveFrom: '2026-06-01T00:00:00Z',
              publishedAt: '2026-06-01T00:00:00Z',
              createdAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.post('http://test.local/api/admin/token-svc/meters/m-api/rate-cards', async ({ request }) => {
        createdBody = await request.json();
        return HttpResponse.json({
          id: 'rc-grad',
          meterId: 'm-api',
          orgId: null,
          version: '2.0',
          status: 'DRAFT',
          pricingModel: 'GRADUATED',
          currency: 'USD',
          unitPriceMicroCents: '0',
          packageSizeMicro: null,
          tiers: [],
          effectiveFrom: '2026-06-01T00:00:00Z',
          publishedAt: null,
          createdAt: '2026-06-01T00:00:00Z',
        });
      }),
    );

    renderWithProviders(<MetersTab />);
    await userEvent.click(await screen.findByRole('button', { name: STRINGS.cta.select }));
    expect(await screen.findByText('$5.00 / 1,000')).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText(STRINGS.meters.pricingModel), 'GRADUATED');
    await userEvent.selectOptions(screen.getByLabelText(STRINGS.meters.pricePerUnits), '1000');
    await userEvent.type(screen.getByPlaceholderText('e.g. 10'), '9000');
    const firstPrice = screen.getByLabelText('Price per 1,000 ($)');
    await userEvent.clear(firstPrice);
    await userEvent.type(firstPrice, '10.00');
    expect(screen.getByText('= $0.01 / call')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /\+ Add tier/i }));
    const priceInputs = screen.getAllByLabelText('Price per 1,000 ($)');
    await userEvent.clear(priceInputs[1]!);
    await userEvent.type(priceInputs[1]!, '5.00');
    expect(screen.getByText('= $0.005 / call')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: STRINGS.credits.createDraft }));
    expect(createdBody).toMatchObject({
      pricingModel: 'GRADUATED',
      unitPriceMicroCents: '0',
      tiers: [
        { upToUnitsMicro: '9000000000', unitPriceMicroCents: '1000000' },
        { upToUnitsMicro: null, unitPriceMicroCents: '500000' },
      ],
    });
  });
});
