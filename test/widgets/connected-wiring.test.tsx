import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { baseUrl } from '../msw-handlers';
import { renderWithProviders } from '../test-utils';
import {
  AutoTopUpSettingsCard,
  CapacityApprovalQueue,
  CrossOrgConsumptionMatrix,
  LiveReservationBadge,
  OrgDimensionBreakdown,
  OrgOverviewDashboard,
  OrgPoolAllocator,
  PlanUpgradeSwitcher,
  PricingCalculatorWidget,
  QuotaPill,
  TeamUsageRollupCard,
  TopConsumersLeaderboard,
  UserCapManagerPanel,
} from '../../src';
import { BillingModeENUM, CreditBillingPeriodENUM, MeterCapWindowENUM } from '../../src/types';

describe('Connected token-svc API wiring (no KineticFlux)', () => {
  it('wires LiveReservationBadge Extend TTL and Settle & Release to credit reservation endpoints', async () => {
    const extendSpy = vi.fn();
    const consumeSpy = vi.fn();
    server.use(
      http.post(`${baseUrl}/admin/token-svc/orgs/o1/credit/extend`, async ({ request }) => {
        extendSpy(await request.json());
        return HttpResponse.json({ extended: true, status: 'held', expiresAt: '2026-12-26T00:00:00Z' });
      }),
      http.post(`${baseUrl}/admin/token-svc/orgs/o1/credit/consume`, async ({ request }) => {
        consumeSpy(await request.json());
        return HttpResponse.json({ consumed: true, status: 'consumed', releasedDeltaMicro: '316000000' });
      }),
    );

    renderWithProviders(
      <LiveReservationBadge
        orgId="o1"
        reservationId="res_123"
        heldCredits={500}
        settledCredits={184}
        ttlSeconds={120}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Extend TTL' }));
    await waitFor(() => expect(extendSpy).toHaveBeenCalledWith({ reservationId: 'res_123', ttlMs: 300000 }));

    fireEvent.click(screen.getByRole('button', { name: /Settle/ }));
    await waitFor(() =>
      expect(consumeSpy).toHaveBeenCalledWith({
        reservationId: 'res_123',
        actualCreditsMicro: '184000000',
      }),
    );
  });

  it('wires AutoTopUpSettingsCard to GET & PATCH credit policy', async () => {
    const patchSpy = vi.fn();
    server.use(
      http.get(`${baseUrl}/admin/token-svc/orgs/o1/credit/policy`, () =>
        HttpResponse.json({
          orgId: 'o1',
          billingMode: BillingModeENUM.PREPAID,
          billingPeriod: CreditBillingPeriodENUM.MONTHLY,
          allotmentCredits: '10000',
          overageCapCredits: null,
          rolloverPercent: 0,
          thresholdPercents: [80, 95],
          negotiatedOverageRateMicroCents: null,
        }),
      ),
      http.patch(`${baseUrl}/admin/token-svc/orgs/o1/credit/policy`, async ({ request }) => {
        const body = await request.json();
        patchSpy(body);
        return HttpResponse.json({
          orgId: 'o1',
          billingMode: BillingModeENUM.POSTPAID,
          billingPeriod: CreditBillingPeriodENUM.MONTHLY,
          allotmentCredits: '10000',
          overageCapCredits: null,
          rolloverPercent: 0,
          thresholdPercents: [80, 95],
          negotiatedOverageRateMicroCents: null,
        });
      }),
    );

    renderWithProviders(<AutoTopUpSettingsCard orgId="o1" />);
    fireEvent.click(screen.getByRole('tab', { name: /Allow overages/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Save Rule' }));
    await waitFor(() =>
      expect(patchSpy).toHaveBeenCalledWith(
        expect.objectContaining({ billingMode: BillingModeENUM.POSTPAID }),
      ),
    );
  });

  it('wires UserCapManagerPanel to PATCH existing cap instead of duplicate POST', async () => {
    const patchSpy = vi.fn();
    const postSpy = vi.fn();
    server.use(
      http.get(`${baseUrl}/admin/token-svc/orgs/o1/meter-caps`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'cap_existing',
              orgId: 'o1',
              meterSlug: 'outcomes',
              window: MeterCapWindowENUM.MONTH,
              dimensionKey: 'subjectId',
              dimensionValue: 'usr_maya',
              softCapMicro: '100000000',
              hardCapMicro: '200000000',
              thresholdPercents: [75, 90],
              enforceHardCap: true,
              isActive: true,
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.patch(`${baseUrl}/admin/token-svc/orgs/o1/meter-caps/cap_existing`, async ({ request }) => {
        patchSpy(await request.json());
        return HttpResponse.json({ id: 'cap_existing' });
      }),
      http.post(`${baseUrl}/admin/token-svc/orgs/o1/meter-caps`, () => {
        postSpy();
        return HttpResponse.json({ id: 'cap_new' });
      }),
    );

    renderWithProviders(<UserCapManagerPanel orgId="o1" subjectId="usr_maya" />);
    await waitFor(() => expect(screen.getByText('outcomes')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Save User Caps' }));
    await waitFor(() => expect(patchSpy).toHaveBeenCalledTimes(1));
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('wires OrgPoolAllocator to load and PATCH team meter caps', async () => {
    const patchSpy = vi.fn();
    server.use(
      http.get(`${baseUrl}/admin/token-svc/orgs/o1/meter-caps`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'cap_org', orgId: 'o1', meterSlug: 'outcomes', window: MeterCapWindowENUM.MONTH,
              dimensionKey: null, dimensionValue: null, softCapMicro: null, hardCapMicro: '1000000000',
              isActive: true, createdAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-01T00:00:00Z',
            },
            {
              id: 'cap_eng', orgId: 'o1', meterSlug: 'outcomes', window: MeterCapWindowENUM.MONTH,
              dimensionKey: 'teamId', dimensionValue: 'eng', softCapMicro: null, hardCapMicro: '400000000',
              isActive: true, createdAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.patch(`${baseUrl}/admin/token-svc/orgs/o1/meter-caps/cap_eng`, async ({ request }) => {
        patchSpy(await request.json());
        return HttpResponse.json({ id: 'cap_eng' });
      }),
    );

    renderWithProviders(<OrgPoolAllocator orgId="o1" meterSlug="outcomes" targetDimension="teamId" unitLabel="u" />);
    await waitFor(() => expect(screen.getByText('eng')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Save Allocations' }));
    await waitFor(() => expect(patchSpy).toHaveBeenCalledTimes(1));
  });

  it('wires CapacityApprovalQueue to POST credit grants on approve', async () => {
    const grantSpy = vi.fn();
    server.use(
      http.post(`${baseUrl}/admin/token-svc/orgs/o1/credit/grants`, async ({ request }) => {
        grantSpy(await request.json());
        return HttpResponse.json({ id: 'g1' });
      }),
    );

    renderWithProviders(
      <CapacityApprovalQueue
        orgId="o1"
        actorUserId="mgr_1"
        requests={[
          {
            id: 'req_1',
            requesterName: 'Maya',
            meterSlug: 'credits',
            currentPercent: 85,
            requestedAmount: '5000',
            resourceLabel: 'cr',
            justification: 'Batch job',
          },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    await waitFor(() => {
      expect(grantSpy).toHaveBeenCalledWith(expect.objectContaining({ amountCredits: '5000' }));
      expect(grantSpy).toHaveBeenCalledWith(expect.not.objectContaining({ actorUserId: expect.anything() }));
    });
  });

  it('wires PlanUpgradeSwitcher to PUT assigned plan when onSelectPlan is omitted', async () => {
    const assignSpy = vi.fn();
    server.use(
      http.get(`${baseUrl}/admin/token-svc/plans`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'plan_growth', slug: 'growth', name: 'Growth', description: null, isActive: true,
              creditPolicyDefaults: { allotmentCredits: '10000' },
              feeDefaults: [{ kind: 'BASE_FEE', cadence: 'MONTHLY', sku: 'base', name: 'Base', amountCents: '19900' }],
              meterCapDefaults: [], entitlements: {}, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.put(`${baseUrl}/admin/token-svc/orgs/o1/plan`, async ({ request }) => {
        assignSpy(await request.json());
        return HttpResponse.json({ orgId: 'o1', planId: 'plan_growth', plan: { id: 'plan_growth', slug: 'growth', name: 'Growth' } });
      }),
    );

    renderWithProviders(<PlanUpgradeSwitcher orgId="o1" />);
    await waitFor(() => expect(screen.getByText('Growth')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Select Growth' }));
    await waitFor(() => expect(assignSpy).toHaveBeenCalledWith({ planId: 'plan_growth', applyDefaults: true }));
  });

  it('wires TopConsumersLeaderboard, TeamUsageRollupCard, OrgDimensionBreakdown, PricingCalculatorWidget, and CrossOrgConsumptionMatrix', async () => {
    server.use(
      http.get(`${baseUrl}/organizations/o1/token-svc/meter-usage/breakdown`, () =>
        HttpResponse.json({
          orgId: 'o1', meterSlug: 'outcomes', unit: 'u', from: '', to: '', granularity: 'day', totalQuantityDecimal: '50',
          buckets: [{ bucketStart: '2026-12-20T00:00:00Z', quantityMicro: '50000000', quantityDecimal: '50', eventCount: 3 }],
          groups: [{ key: 'usr_maya', quantityMicro: '50000000', quantityDecimal: '50', eventCount: 3 }],
        }),
      ),
      http.get(`${baseUrl}/organizations/o1/token-svc/entitlements`, () =>
        HttpResponse.json({
          orgId: 'o1', plan: null, assignedAt: null, effectiveFrom: null, entitlements: {}, meterCaps: [],
          credits: {
            configured: true, canProceed: true, blockedBy: null, billingMode: 'PREPAID',
            allotmentCredits: '1000', grantedCredits: '1000', spentCredits: '500',
            remainingCredits: '500', overageCapCredits: null, effectiveLimitCredits: '1000',
          },
        }),
      ),
      http.get(`${baseUrl}/admin/token-svc/orgs/o1/usage/breakdown`, () =>
        HttpResponse.json({
          from: '', to: '', by: 'MODEL',
          items: [{ key: 'claude-sonnet-4-6', totalCostCents: '500', totalCreditsMicro: '50000000', eventCount: '10', unknownCostEventCount: '0' }],
        }),
      ),
      http.get(`${baseUrl}/admin/token-svc/rating/cross-org-summary`, () =>
        HttpResponse.json({
          from: '', to: '', orgCount: 1, llmTotalCents: '1000', meterTotalCents: '0', feeTotalCents: '0',
          totalCents: '1000', totalUsd: '$10.00', totalCreditsMicro: '10000000',
          orgs: [{ orgId: 'o1', orgName: 'Client Co', currency: 'USD', isActive: true, llmTotalCents: '1000', meterTotalCents: '0', feeTotalCents: '0', totalCents: '1000', totalUsd: '$10.00', totalCreditsMicro: '10000000', lineCount: 1 }],
        }),
      ),
      http.get(`${baseUrl}/admin/token-svc/cost/cross-org-summary`, () =>
        HttpResponse.json({
          asOf: '2026-12-25T00:00:00Z',
          items: [{ orgId: 'o1', cost24hCents: '100', cost7dCents: '400', events24h: '5', events7d: '20' }],
          nextCursor: null,
        }),
      ),
      http.get(`${baseUrl}/admin/token-svc/meters`, () =>
        HttpResponse.json({
          items: [{ id: 'm1', slug: 'seats', displayName: 'Seats', unit: 'seat', aggregation: 'MAX', isActive: true, createdAt: '', updatedAt: '' }],
          nextCursor: null,
        }),
      ),
      http.get(`${baseUrl}/organizations/o1/token-svc/credit/balance`, () =>
        HttpResponse.json({
          configured: true, canProceed: true, blockedBy: null, billingMode: 'PREPAID',
          allotmentCredits: '1000', grantedCredits: '1000', spentCredits: '620',
          remainingCredits: '380', overageCapCredits: null, effectiveLimitCredits: '1000',
        }),
      ),
    );

    renderWithProviders(
      <div>
        <TopConsumersLeaderboard orgId="o1" />
        <TeamUsageRollupCard orgId="o1" showProjection />
        <OrgDimensionBreakdown orgId="o1" showProjection />
        <PricingCalculatorWidget />
        <CrossOrgConsumptionMatrix showMargin />
        <QuotaPill orgId="o1" showProjection />
        <OrgOverviewDashboard orgId="o1" showProjection />
      </div>,
    );

    await waitFor(() => expect(screen.getAllByText('usr_maya').length).toBeGreaterThanOrEqual(2));
    await waitFor(() => expect(screen.getByText('Client Co')).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText('60.0%')).toBeInTheDocument()); // ($10 - $4) / $10
    await waitFor(() => expect(screen.getByText('Seats')).toBeInTheDocument());
    await waitFor(() => expect(screen.getAllByText('620 / 1,000 cr').length).toBeGreaterThanOrEqual(2));

    fireEvent.click(screen.getByRole('tab', { name: 'Models' }));
    await waitFor(() => expect(screen.getByText('claude-sonnet-4-6')).toBeInTheDocument());
  });
});
