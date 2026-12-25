import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen } from '@testing-library/react';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { OrgCreditBalanceCard } from '../../src/components/org/OrgCreditBalanceCard';

describe('OrgCreditBalanceCard', () => {
  it('renders balance details and blocked status', async () => {
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/credit/balance', () =>
        HttpResponse.json({
          configured: true,
          canProceed: false,
          blockedBy: 'CREDITS',
          boundWindow: 'DAY',
          billingMode: 'PREPAID',
          allotmentCredits: '1000',
          grantedCredits: '1200',
          spentCredits: '1200',
          remainingCredits: '0',
          overageCapCredits: null,
          effectiveLimitCredits: '1200',
        }),
      ),
    );
    renderWithProviders(<OrgCreditBalanceCard orgId="o1" />);
    expect(await screen.findByText(/Daily credit limit reached/i)).toBeInTheDocument();
    expect(screen.getByText('PREPAID')).toBeInTheDocument();
    expect(screen.getByText('1000')).toBeInTheDocument();
  });

  it('renders amber soft-cap warning banner when softCapExceeded is true', async () => {
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/credit/balance', () =>
        HttpResponse.json({
          configured: true,
          canProceed: true,
          blockedBy: null,
          boundWindow: null,
          softCapExceeded: true,
          warnings: [
            {
              kind: 'DAILY_WARNING',
              window: 'DAY',
              used: '850',
              limit: '800',
            },
          ],
          billingMode: 'PREPAID',
          allotmentCredits: '1000',
          grantedCredits: '1000',
          spentCredits: '850',
          remainingCredits: '150',
          overageCapCredits: null,
          effectiveLimitCredits: '1000',
        }),
      ),
    );
    renderWithProviders(<OrgCreditBalanceCard orgId="o1" />);
    const banner = await screen.findByRole('status');
    expect(banner).toHaveTextContent(/Soft cap warnings/i);
    expect(banner).toHaveTextContent(/DAILY_WARNING/);
    expect(banner).toHaveTextContent(/850 \/ 800/);
  });

  it('shows Unmetered (exempt) badge when configured is false', async () => {
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/credit/balance', () =>
        HttpResponse.json({
          configured: false,
          canProceed: true,
          blockedBy: null,
          boundWindow: null,
          billingMode: 'PREPAID',
          allotmentCredits: '0',
          grantedCredits: '0',
          spentCredits: '0',
          remainingCredits: '0',
          overageCapCredits: null,
          effectiveLimitCredits: '0',
        }),
      ),
    );
    renderWithProviders(<OrgCreditBalanceCard orgId="o1" />);
    expect(await screen.findByText('Unmetered (exempt)')).toBeInTheDocument();
    expect(screen.queryByText(/Within your credit balance/i)).not.toBeInTheDocument();
  });
});
