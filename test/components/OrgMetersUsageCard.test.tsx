import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen } from '@testing-library/react';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { OrgMetersUsageCard } from '../../src/components/org/OrgMetersUsageCard';

describe('OrgMetersUsageCard', () => {
  it('renders current-period rated lines and total USD', async () => {
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/meter-usage/summary', () =>
        HttpResponse.json({
          orgId: 'o1',
          orgName: 'Acme',
          currency: 'USD',
          from: '2026-12-01T00:00:00Z',
          to: '2027-01-01T00:00:00Z',
          totalCents: '11400',
          totalUsd: '$114.00',
          totalCreditsMicro: '0',
          lines: [
            {
              kind: 'METER',
              sku: 'meter:api-calls',
              name: 'API Calls',
              unit: 'call',
              quantityMicro: '25000000',
              quantityDecimal: '25',
              unitPriceMicroCents: '60000000',
              totalCents: '1500',
              totalUsd: '$15.00',
              creditsMicro: '0',
            },
            {
              kind: 'BASE_FEE',
              sku: 'platform:pro',
              name: 'Platform Base Fee',
              unit: 'fee',
              quantityMicro: '1000000',
              quantityDecimal: '1',
              unitPriceMicroCents: '9900000000',
              totalCents: '9900',
              totalUsd: '$99.00',
              creditsMicro: '0',
            },
          ],
        }),
      ),
    );

    renderWithProviders(
      <OrgMetersUsageCard orgId="o1" from="2026-12-01T00:00:00Z" to="2027-01-01T00:00:00Z" />,
    );
    expect(await screen.findByText('$114.00')).toBeInTheDocument();
    expect(screen.getByText('API Calls')).toBeInTheDocument();
    expect(screen.getByText('Platform Base Fee')).toBeInTheDocument();
    expect(screen.getByText('$15.00')).toBeInTheDocument();
    expect(screen.getByText('$99.00')).toBeInTheDocument();
  });
});
