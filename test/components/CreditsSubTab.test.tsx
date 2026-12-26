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
    let grantBody: Record<string, unknown> | null = null;
    let feeBody: Record<string, unknown> | null = null;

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
      http.post('http://test.local/api/admin/token-svc/orgs/o1/credit/grants', async ({ request }) => {
        grantBody = (await request.json()) as Record<string, unknown>;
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
      http.post('http://test.local/api/admin/token-svc/orgs/o1/fee-schedules', async ({ request }) => {
        feeBody = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({
          id: 'f1',
          orgId: 'o1',
          kind: 'BASE_FEE',
          cadence: 'MONTHLY',
          sku: 'base',
          name: 'Base',
          amountCents: '2900',
          currency: 'USD',
          effectiveFrom: '2026-06-01T00:00:00Z',
          effectiveTo: null,
          isActive: true,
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

    expect(screen.queryByLabelText(STRINGS.credits.actorUserId)).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(STRINGS.credits.amountCredits), '2.50');
    await userEvent.type(screen.getAllByLabelText(STRINGS.credits.reason)[1]!, 'bonus');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.credits.issueGrant }));
    await waitFor(() => expect(grantBody).toMatchObject({ amountCredits: '250', reason: 'bonus' }));
    expect(grantBody).not.toHaveProperty('actorUserId');

    await userEvent.type(screen.getByPlaceholderText(STRINGS.meters.sku), 'base');
    await userEvent.type(screen.getByPlaceholderText(STRINGS.fields.name), 'Base');
    await userEvent.type(screen.getByLabelText(STRINGS.meters.amountCents), '29.00');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.meters.addFee }));
    await waitFor(() => expect(feeBody).toMatchObject({ amountCents: '2900', sku: 'base' }));
  });

  it('creates a meter cap with thresholdPercents and enforceHardCap', async () => {
    let capBody: unknown = null;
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
      http.post('http://test.local/api/admin/token-svc/orgs/o1/meter-caps', async ({ request }) => {
        capBody = await request.json();
        return HttpResponse.json({
          id: 'cap-1',
          orgId: 'o1',
          meterSlug: 'outcomes',
          window: 'MONTH',
          dimensionKey: null,
          dimensionValue: null,
          softCapMicro: '8000000000',
          hardCapMicro: '10000000000',
          thresholdPercents: [75, 90],
          enforceHardCap: true,
          isActive: true,
          createdAt: '2026-12-25T00:00:00Z',
          updatedAt: '2026-12-25T00:00:00Z',
        });
      }),
    );

    renderWithProviders(<CreditsSubTab orgId="o1" />);
    await screen.findByText(/Within your credit balance/i);

    await userEvent.type(screen.getByPlaceholderText(STRINGS.meters.meterSlug), 'outcomes');
    await userEvent.type(screen.getByPlaceholderText(STRINGS.meters.softCap), '8000');
    await userEvent.type(screen.getByPlaceholderText(STRINGS.meters.hardCap), '10000');
    await userEvent.type(screen.getByLabelText(STRINGS.meters.thresholdPercents), '75, 90');
    await userEvent.click(screen.getByLabelText(STRINGS.meters.enforceHardCap));
    await userEvent.click(screen.getByRole('button', { name: STRINGS.meters.addCap }));

    await waitFor(() =>
      expect(capBody).toMatchObject({
        meterSlug: 'outcomes',
        window: 'MONTH',
        softCap: '8000',
        hardCap: '10000',
        thresholdPercents: [75, 90],
        enforceHardCap: true,
      }),
    );
  });

  it('displays meter cap soft/hard limits in human units with thousands commas instead of raw micro-units', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs/o1/meter-caps', () =>
        HttpResponse.json({
          items: [
            {
              id: 'cap-scaled',
              orgId: 'o1',
              meterSlug: 'api-calls',
              window: 'MONTH',
              dimensionKey: null,
              dimensionValue: null,
              softCapMicro: '8000000000',
              hardCapMicro: '10000000000',
              thresholdPercents: [75, 90],
              enforceHardCap: true,
              isActive: true,
              createdAt: '2026-12-25T00:00:00Z',
              updatedAt: '2026-12-25T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
    );

    renderWithProviders(<CreditsSubTab orgId="o1" />);
    expect(await screen.findByText(/8,000 \/ 10,000/)).toBeInTheDocument();
    expect(screen.queryByText(/8000000000/)).not.toBeInTheDocument();
  });

  it('aborts credit policy save when a dirty USD cap input is invalid instead of sending null', async () => {
    let patched = false;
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
      http.patch('http://test.local/api/admin/token-svc/orgs/o1/credit/policy', () => {
        patched = true;
        return HttpResponse.json({ orgId: 'o1' });
      }),
    );

    renderWithProviders(<CreditsSubTab orgId="o1" />);
    await screen.findByText(/Within your credit balance/i);
    await userEvent.selectOptions(screen.getByLabelText(STRINGS.credits.billingMode), 'POSTPAID');
    await userEvent.type(screen.getByLabelText(STRINGS.credits.overageCap), '50.005');
    await userEvent.click(screen.getAllByRole('button', { name: STRINGS.cta.save })[0]!);
    expect((await screen.findAllByRole('alert')).length).toBeGreaterThanOrEqual(1);
    expect(patched).toBe(false);
  });

  it('hides Overage cap in PREPAID mode and reveals it in POSTPAID mode', async () => {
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
    );

    renderWithProviders(<CreditsSubTab orgId="o1" />);
    await screen.findByText(/Within your credit balance/i);
    expect(screen.queryByLabelText(STRINGS.credits.overageCap)).not.toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText(STRINGS.credits.billingMode), 'POSTPAID');
    expect(await screen.findByLabelText(STRINGS.credits.overageCap)).toBeInTheDocument();
  });

  it('shows and sends actorUserId in direct API mode', async () => {
    let grantBody: Record<string, unknown> | null = null;
    server.use(
      http.get('http://test.local/api/v1/organizations/o1/credit/balance', () =>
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
      http.get('http://test.local/api/v1/admin/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
      http.get('http://test.local/api/v1/admin/organizations/o1/credit/policy', () =>
        HttpResponse.json({
          orgId: 'o1',
          billingMode: 'PREPAID',
          billingPeriod: 'MONTHLY',
          allotmentCredits: '500',
          overageCapCredits: null,
          rolloverPercent: 0,
          thresholdPercents: [80, 95],
          negotiatedOverageRateMicroCents: null,
          dailyCutoffCredits: null,
          weeklyCutoffCredits: null,
          dailyWarningCredits: null,
          weeklyWarningCredits: null,
        }),
      ),
      http.get('http://test.local/api/v1/admin/organizations/o1/credit/grants', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
      http.get('http://test.local/api/v1/admin/organizations/o1/fee-schedules', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
      http.get('http://test.local/api/v1/admin/organizations/o1/meter-caps', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
      http.post('http://test.local/api/v1/admin/organizations/o1/credit/grants', async ({ request }) => {
        grantBody = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({
          id: 'g1',
          orgId: 'o1',
          source: 'ADJUSTMENT',
          amountCredits: '250',
          grantedAt: '2026-06-01T00:00:00Z',
          expiresAt: null,
          periodKey: null,
          metadata: { reason: 'direct grant' },
          idempotencyKey: 'k1',
          createdAt: '2026-06-01T00:00:00Z',
        });
      }),
    );

    renderWithProviders(<CreditsSubTab orgId="o1" />, {
      config: { baseUrl: 'http://test.local/api', auth: { mode: 'cookie' }, apiStyle: 'direct' },
    });
    expect(await screen.findByLabelText(STRINGS.credits.actorUserId)).toBeInTheDocument();
    await userEvent.type(await screen.findByLabelText(STRINGS.credits.amountCredits), '2.50');
    await userEvent.type(screen.getAllByLabelText(STRINGS.credits.reason)[1]!, 'direct grant');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.credits.issueGrant }));
    await waitFor(() =>
      expect(grantBody).toMatchObject({
        amountCredits: '250',
        reason: 'direct grant',
        actorUserId: '00000000-0000-4000-8000-000000000001',
      }),
    );
  });

  it('shows inline alert when fee amount USD is invalid instead of returning silently', async () => {
    let feePosted = false;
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
      http.post('http://test.local/api/admin/token-svc/orgs/o1/fee-schedules', () => {
        feePosted = true;
        return HttpResponse.json({ id: 'f1' });
      }),
    );

    renderWithProviders(<CreditsSubTab orgId="o1" />);
    await screen.findByText(/Within your credit balance/i);
    await userEvent.type(screen.getByPlaceholderText(STRINGS.meters.sku), 'base');
    await userEvent.type(screen.getByPlaceholderText(STRINGS.fields.name), 'Base');
    await userEvent.type(screen.getByLabelText(STRINGS.meters.amountCents), '29.005');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.meters.addFee }));
    expect((await screen.findAllByRole('alert')).length).toBeGreaterThanOrEqual(1);
    expect(feePosted).toBe(false);
  });

  it('hydrates Unmetered (exempt) status, select, and saved reason from live policy and balance on refresh', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs/o1/credit/policy', () =>
        HttpResponse.json({
          orgId: 'o1',
          billingMode: 'PREPAID',
          billingPeriod: 'MONTHLY',
          allotmentCredits: '0',
          overageCapCredits: null,
          rolloverPercent: 0,
          thresholdPercents: [80, 95],
          negotiatedOverageRateMicroCents: null,
          dailyCutoffCredits: null,
          weeklyCutoffCredits: null,
          dailyWarningCredits: null,
          weeklyWarningCredits: null,
          metering: 'UNMETERED',
          meteringReason: 'QA and testing',
          meteringChangedAt: '2026-12-25T23:11:08.000Z',
          meteringChangedBy: 'key-123',
        }),
      ),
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

    renderWithProviders(<CreditsSubTab orgId="o1" />);
    expect((await screen.findAllByText('Unmetered (exempt)')).length).toBeGreaterThanOrEqual(2);
    expect(
      screen.getByText(/Credit metering and blocking are bypassed for this organization/i),
    ).toBeInTheDocument();
    expect(await screen.findByText(/QA and testing/)).toBeInTheDocument();
    expect(screen.getByText(/Updated /)).toBeInTheDocument();
    expect(screen.getByLabelText(STRINGS.fields.status)).toHaveValue('unmetered');
  });

  it('lists and deletes existing fees and caps, and surfaces grant/policy/metering error alerts', async () => {
    const user = userEvent.setup();
    let feeDeleted = false;
    let capDeleted = false;

    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/credit/balance', () =>
        HttpResponse.json({
          configured: true, canProceed: true, blockedBy: null, boundWindow: null,
          billingMode: 'PREPAID', allotmentCredits: '500', grantedCredits: '500',
          spentCredits: '100', remainingCredits: '400', overageCapCredits: null, effectiveLimitCredits: '500',
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/orgs/o1/fee-schedules', () =>
        HttpResponse.json({
          items: [
            {
              id: 'fee-1', orgId: 'o1', kind: 'BASE_FEE', cadence: 'MONTHLY',
              sku: 'base-sku', name: 'Base Platform', amountCents: '4900', currency: 'USD',
              effectiveFrom: '2026-06-01T00:00:00Z', effectiveTo: null, isActive: true,
            },
          ],
          nextCursor: null,
        }),
      ),
      http.delete('http://test.local/api/admin/token-svc/orgs/o1/fee-schedules/fee-1', () => {
        feeDeleted = true;
        return new HttpResponse(null, { status: 204 });
      }),
      http.get('http://test.local/api/admin/token-svc/orgs/o1/meter-caps', () =>
        HttpResponse.json({
          items: [
            {
              id: 'cap-1', orgId: 'o1', meterSlug: 'docs', window: 'MONTH',
              dimensionKey: 'region', dimensionValue: 'us', softCapMicro: '5000000',
              hardCapMicro: '10000000', thresholdPercents: [80], enforceHardCap: true,
              isActive: true, createdAt: '', updatedAt: '',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.delete('http://test.local/api/admin/token-svc/orgs/o1/meter-caps/cap-1', () => {
        capDeleted = true;
        return new HttpResponse(null, { status: 204 });
      }),
      http.get('http://test.local/api/admin/token-svc/orgs/o1/credit/grants', () =>
        HttpResponse.json({
          items: [
            {
              id: 'gr-1', orgId: 'o1', source: 'PROMO', amountCredits: '100',
              grantedAt: '2026-06-01T00:00:00Z', expiresAt: null, periodKey: null,
              metadata: { reason: 'Welcome' }, idempotencyKey: 'k1', createdAt: '',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.patch('http://test.local/api/admin/token-svc/orgs/o1/credit/policy', () =>
        HttpResponse.json({ message: 'Policy failed' }, { status: 500 }),
      ),
      http.put('http://test.local/api/admin/token-svc/orgs/o1/credit/metering', () =>
        HttpResponse.json({ message: 'Metering failed' }, { status: 500 }),
      ),
      http.post('http://test.local/api/admin/token-svc/orgs/o1/credit/grants', () =>
        HttpResponse.json({ message: 'Grant failed' }, { status: 500 }),
      ),
    );

    renderWithProviders(<CreditsSubTab orgId="o1" />);
    expect(await screen.findByText('Base Platform')).toBeInTheDocument();
    expect(screen.getByText('docs')).toBeInTheDocument();
    expect(screen.getByText('Welcome')).toBeInTheDocument();

    const saveButtons = screen.getAllByRole('button', { name: STRINGS.cta.save });
    await user.click(saveButtons[0]!);
    expect(await screen.findByText(/Policy failed/i)).toBeInTheDocument();

    await user.type(screen.getAllByLabelText(STRINGS.credits.reason)[0]!, 'toggle');
    await user.click(saveButtons[1]!);
    expect(await screen.findByText(/Metering failed/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(STRINGS.credits.amountCredits), '5.00');
    await user.type(screen.getAllByLabelText(STRINGS.credits.reason)[1]!, 'bonus');
    await user.click(screen.getByRole('button', { name: STRINGS.credits.issueGrant }));
    expect(await screen.findByText(/Grant failed/i)).toBeInTheDocument();

    const delButtons = screen.getAllByRole('button', { name: STRINGS.cta.delete });
    await user.click(delButtons[0]!);
    await waitFor(() => expect(feeDeleted).toBe(true));
    await user.click(delButtons[1]!);
    await waitFor(() => expect(capDeleted).toBe(true));
  });
});
