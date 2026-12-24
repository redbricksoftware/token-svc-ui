import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { CreditsSubTab } from '../../src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/CreditsSubTab';
import { STRINGS } from '../../src/strings';

describe('CreditsSubTab', () => {
  it('renders balance, updates policy, toggles metering, and issues grant', async () => {
    let policyPatched = false;
    let meteringPut = false;
    let grantPosted = false;

    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/credit/balance', () =>
        HttpResponse.json({
          configured: true,
          canProceed: true,
          blockedBy: null,
          boundWindow: null,
          billingMode: 'PREPAID',
          allotmentCredits: '500',
          grantedCredits: '500',
          spentCredits: '100',
          remainingCredits: '400',
          overageCapCredits: null,
          effectiveLimitCredits: '500',
        }),
      ),
      http.patch('http://test.local/api/admin/token-svc/orgs/o1/credit/policy', async () => {
        policyPatched = true;
        return HttpResponse.json({
          orgId: 'o1',
          billingMode: 'PREPAID',
          billingPeriod: 'MONTHLY',
          allotmentCredits: '1000',
          overageCapCredits: null,
          rolloverPercent: 0,
          thresholdPercents: [80, 95],
          negotiatedOverageRateMicroCents: null,
          dailyCutoffCredits: null,
          weeklyCutoffCredits: null,
          dailyWarningCredits: null,
          weeklyWarningCredits: null,
        });
      }),
      http.put('http://test.local/api/admin/token-svc/orgs/o1/credit/metering', async () => {
        meteringPut = true;
        return HttpResponse.json({ metered: true, changed: false });
      }),
      http.post('http://test.local/api/admin/token-svc/orgs/o1/credit/grants', async () => {
        grantPosted = true;
        return HttpResponse.json({
          id: 'g1',
          orgId: 'o1',
          source: 'ADJUSTMENT',
          amountCredits: '250',
          grantedAt: '2026-06-01T00:00:00Z',
          expiresAt: null,
          periodKey: null,
          metadata: { reason: 'bonus' },
          idempotencyKey: 'k1',
          createdAt: '2026-06-01T00:00:00Z',
        });
      }),
    );

    renderWithProviders(<CreditsSubTab orgId="o1" />);
    expect(await screen.findByText(/Within your credit balance/i)).toBeInTheDocument();

    const saveButtons = screen.getAllByRole('button', { name: STRINGS.cta.save });
    await userEvent.click(saveButtons[0]!);
    await waitFor(() => expect(policyPatched).toBe(true));

    await userEvent.type(screen.getAllByLabelText(STRINGS.credits.reason)[0]!, 'audit reason');
    await userEvent.click(saveButtons[1]!);
    await waitFor(() => expect(meteringPut).toBe(true));

    await userEvent.type(screen.getByLabelText(STRINGS.credits.amountCredits), '250');
    await userEvent.type(screen.getAllByLabelText(STRINGS.credits.reason)[1]!, 'bonus');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.credits.issueGrant }));
    await waitFor(() => expect(grantPosted).toBe(true));
  });
});
