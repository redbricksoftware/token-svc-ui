import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen } from '@testing-library/react';
import { server } from '../setup';
import { renderWithProviders, makeCreditVerdict } from '../test-utils';
import { OrgEntitlementsCard } from '../../src/components/org/OrgEntitlementsCard';

describe('OrgEntitlementsCard', () => {
  it('renders plan badge, feature flags, meter cap progress bars, and credit remaining', async () => {
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/entitlements', () =>
        HttpResponse.json({
          orgId: 'o1',
          plan: { id: 'p1', slug: 'pro', name: 'Pro Plan' },
          assignedAt: '2026-12-01T00:00:00Z',
          effectiveFrom: '2026-12-01T00:00:00Z',
          entitlements: { sso: true, maxSeats: 50, auditLogs: false },
          meterCaps: [
            {
              capId: 'c1',
              meterSlug: 'seats',
              meterDisplayName: 'Seats',
              unit: 'seat',
              window: 'MONTH',
              dimensionKey: null,
              dimensionValue: null,
              usedDecimal: '25',
              softCapDecimal: '40',
              hardCapDecimal: '50',
              thresholdPercents: [80],
              enforceHardCap: true,
              softCapExceeded: false,
              hardCapExceeded: false,
              utilizationPercent: 50,
            },
          ],
          credits: {
            ...makeCreditVerdict(),
            remainingCredits: '4000',
            effectiveLimitCredits: '5000',
          },
        }),
      ),
    );

    renderWithProviders(<OrgEntitlementsCard orgId="o1" />);
    expect(await screen.findByText('Pro Plan')).toBeInTheDocument();
    expect(screen.getByText('sso')).toBeInTheDocument();
    expect(screen.getByText('Seats')).toBeInTheDocument();
    expect(screen.getByText(/25 \/ 50 seat \(50%\)/)).toBeInTheDocument();
    expect(screen.getByText('4000')).toBeInTheDocument();
  });
});
