import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { baseUrl } from '../msw-handlers';
import { makeCreditVerdict, renderWithProviders } from '../test-utils';
import {
  AlertActivityFeed,
  BillingHistoryCard,
  CapacityRequestForm,
  CreditGrantLedger,
  CreditTopUpPicker,
  EntitlementGuard,
  ModelMixBreakdownCard,
  OrgChargesBreakdownCard,
  OrgSpendControlsCard,
  OrgUsageExplorer,
  OrgUsageTrendsChart,
  OrgWebhookAlertsCard,
  QuotaStatusBanner,
  ResourceCapacityOrderer,
  ResourceQuotaBar,
  TeamMemberUsageTable,
  UserActivityLedger,
  UserAllocationCard,
} from '../../src';
import { MeterCapWindowENUM, WebhookEventTypeENUM } from '../../src/types';

const SAMPLE_CAP = {
  meterId: 'mtr-1',
  meterSlug: 'outcomes',
  meterDisplayName: 'Document Outcomes',
  unit: 'docs',
  window: MeterCapWindowENUM.MONTH,
  dimensionKey: 'subjectId',
  dimensionValue: 'usr_1',
  softCapDecimal: '80',
  hardCapDecimal: '100',
  usedDecimal: '85',
  utilizationPercent: 85,
  softCapExceeded: true,
  hardCapExceeded: false,
  enforceHardCap: true,
  periodStart: '2026-12-01T00:00:00Z',
  periodEnd: '2027-01-01T00:00:00Z',
};

describe('Connected org widgets (success, interactions, error states)', () => {
  it('wires OrgWebhookAlertsCard connected load, save, test ping, event toggle, replay, and error state', async () => {
    const user = userEvent.setup();
    const putSpy = vi.fn();
    const pingSpy = vi.fn();
    const replaySpy = vi.fn();

    server.use(
      http.get(`${baseUrl}/admin/token-svc/orgs/o1/webhooks`, () =>
        HttpResponse.json({
          alertWebhookUrl: 'https://hooks.example.com/alerts',
          alertWebhookConfigured: true,
          alertEventFilter: [WebhookEventTypeENUM.CREDIT_THRESHOLD_REACHED],
        }),
      ),
      http.put(`${baseUrl}/admin/token-svc/orgs/o1/webhooks`, async ({ request }) => {
        const body = await request.json();
        putSpy(body);
        return HttpResponse.json({
          alertWebhookUrl: 'https://hooks.example.com/v2',
          alertWebhookConfigured: true,
          alertEventFilter: [],
        });
      }),
      http.post(`${baseUrl}/admin/token-svc/orgs/o1/webhooks/test`, () => {
        pingSpy();
        return HttpResponse.json({ delivered: true, status: 200 });
      }),
      http.get(`${baseUrl}/admin/token-svc/orgs/o1/webhooks/deliveries`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'del-1',
              orgId: 'o1',
              eventType: WebhookEventTypeENUM.CREDIT_SOFT_CAP_REACHED,
              url: 'https://hooks.example.com/alerts',
              status: 'FAILED',
              httpStatus: 500,
              latencyMs: 420,
              errorMessage: 'timeout',
              attemptCount: 2,
              createdAt: '2026-12-20T12:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.post(`${baseUrl}/admin/token-svc/orgs/o1/webhooks/deliveries/del-1/replay`, () => {
        replaySpy();
        return HttpResponse.json({ id: 'del-1', status: 'PENDING' });
      }),
    );

    renderWithProviders(<OrgWebhookAlertsCard orgId="o1" />);
    expect(await screen.findByText('Configured')).toBeInTheDocument();
    expect(screen.getByText('420ms')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: WebhookEventTypeENUM.METER_SOFT_CAP_REACHED }));
    const urlInput = screen.getByDisplayValue('https://hooks.example.com/alerts');
    await user.clear(urlInput);
    await user.type(urlInput, 'https://hooks.example.com/v2');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(putSpy).toHaveBeenCalledWith(
        expect.objectContaining({ alertWebhookUrl: 'https://hooks.example.com/v2' }),
      ),
    );

    await user.click(screen.getByRole('button', { name: 'Send Test Ping' }));
    await waitFor(() => expect(screen.getByText(/webhook\.test sent/i)).toBeInTheDocument());
    expect(pingSpy).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Replay' }));
    await waitFor(() => expect(replaySpy).toHaveBeenCalledTimes(1));

    // Error state
    server.use(
      http.get(`${baseUrl}/admin/token-svc/orgs/o-err/webhooks`, () =>
        HttpResponse.json({ message: 'fail' }, { status: 500 }),
      ),
    );
    renderWithProviders(<OrgWebhookAlertsCard orgId="o-err" />);
    expect(await screen.findByText(/Couldn't load webhook settings/i)).toBeInTheDocument();
  });

  it('wires BillingHistoryCard connected rows and CSV download callback', async () => {
    const user = userEvent.setup();
    const onCsv = vi.fn();
    server.use(
      http.get(`${baseUrl}/admin/token-svc/billing-exports`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'exp-1',
              orgId: 'o1',
              periodStart: '2026-11-01T00:00:00Z',
              periodEnd: '2026-12-01T00:00:00Z',
              totalCostCents: '4500',
              currency: 'USD',
              status: 'COMPLETED',
            },
          ],
          nextCursor: null,
        }),
      ),
    );

    renderWithProviders(<BillingHistoryCard orgId="o1" onDownloadCsv={onCsv} />);
    expect(await screen.findByText('2026-11')).toBeInTheDocument();
    expect(screen.getAllByText('$45.00').length).toBeGreaterThanOrEqual(1);
    await user.click(screen.getByRole('button', { name: 'CSV' }));
    expect(onCsv).toHaveBeenCalledWith('exp-1');
  });

  it('wires AlertActivityFeed connected deliveries, severity badges, and replay', async () => {
    const user = userEvent.setup();
    const replaySpy = vi.fn();
    server.use(
      http.get(`${baseUrl}/admin/token-svc/orgs/o1/webhooks/deliveries`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'd-hard',
              orgId: 'o1',
              eventType: 'meter.hard_cap_reached',
              url: 'https://hooks.example.com',
              status: 'DELIVERED',
              httpStatus: 200,
              latencyMs: 50,
              errorMessage: null,
              attemptCount: 1,
              createdAt: '2026-12-20T12:00:00Z',
            },
            {
              id: 'd-soft',
              orgId: 'o1',
              eventType: 'meter.soft_cap_reached',
              url: 'https://hooks.example.com',
              status: 'FAILED',
              httpStatus: 502,
              latencyMs: 90,
              errorMessage: 'bad gateway',
              attemptCount: 2,
              createdAt: '2026-12-20T11:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.post(`${baseUrl}/admin/token-svc/orgs/o1/webhooks/deliveries/d-hard/replay`, () => {
        replaySpy();
        return HttpResponse.json({ id: 'd-hard' });
      }),
    );

    renderWithProviders(<AlertActivityFeed orgId="o1" />);
    expect(await screen.findByText('meter.hard_cap_reached')).toBeInTheDocument();
    expect(screen.getByText('bad gateway')).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Replay' })[0]!);
    await waitFor(() => expect(replaySpy).toHaveBeenCalledTimes(1));
  });

  it('wires OrgChargesBreakdownCard connected summary and error state', async () => {
    server.use(
      http.get(`${baseUrl}/organizations/o1/token-svc/meter-usage/summary`, () =>
        HttpResponse.json({
          orgId: 'o1',
          orgName: 'Acme',
          currency: 'USD',
          from: '2026-12-01T00:00:00Z',
          to: '2027-01-01T00:00:00Z',
          totalCents: '12500',
          totalUsd: '$125.00',
          totalCreditsMicro: '0',
          lines: [
            {
              kind: 'METER',
              sku: 'docs',
              name: 'Documents',
              unit: 'doc',
              quantityDecimal: '500',
              totalCents: '12500',
              totalUsd: '$125.00',
            },
          ],
        }),
      ),
      http.get(`${baseUrl}/organizations/o-err/token-svc/meter-usage/summary`, () =>
        HttpResponse.json({ message: 'err' }, { status: 500 }),
      ),
    );

    renderWithProviders(<OrgChargesBreakdownCard orgId="o1" />);
    expect(await screen.findByText('Documents')).toBeInTheDocument();
    expect(screen.getAllByText('$125.00').length).toBeGreaterThanOrEqual(2);

    renderWithProviders(<OrgChargesBreakdownCard orgId="o-err" />);
    expect(await screen.findByText(/Couldn't load period charges/i)).toBeInTheDocument();
  });

  it('wires OrgSpendControlsCard connected save and error state', async () => {
    const user = userEvent.setup();
    const patchSpy = vi.fn();
    server.use(
      http.get(`${baseUrl}/admin/token-svc/orgs/o1/credit/policy`, () =>
        HttpResponse.json({
          orgId: 'o1',
          billingMode: 'PREPAID',
          billingPeriod: 'MONTHLY',
          allotmentCredits: '1000',
          overageCapCredits: null,
          rolloverPercent: 0,
          thresholdPercents: [75, 90],
          negotiatedOverageRateMicroCents: null,
          dailyWarningCredits: '50',
          dailyCutoffCredits: '100',
          weeklyWarningCredits: '200',
          weeklyCutoffCredits: '400',
        }),
      ),
      http.patch(`${baseUrl}/admin/token-svc/orgs/o1/credit/policy`, async ({ request }) => {
        patchSpy(await request.json());
        return HttpResponse.json({ orgId: 'o1' });
      }),
      http.get(`${baseUrl}/admin/token-svc/orgs/o-err/credit/policy`, () =>
        HttpResponse.json({ message: 'err' }, { status: 500 }),
      ),
    );

    renderWithProviders(<OrgSpendControlsCard orgId="o1" />);
    expect(await screen.findByLabelText('Daily warning credits')).toHaveValue('50');
    await user.click(screen.getByRole('button', { name: '50%' }));
    await user.click(screen.getByRole('button', { name: 'Save Controls' }));
    await waitFor(() =>
      expect(patchSpy).toHaveBeenCalledWith(
        expect.objectContaining({ thresholdPercents: [50, 75, 90], dailyWarningCredits: '50' }),
      ),
    );
    expect(await screen.findByText('Controls saved.')).toBeInTheDocument();

    renderWithProviders(<OrgSpendControlsCard orgId="o-err" />);
    expect(await screen.findByText(/Couldn't load spend policy/i)).toBeInTheDocument();
  });

  it('wires OrgUsageExplorer, OrgUsageTrendsChart, and ModelMixBreakdownCard connected modes', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${baseUrl}/organizations/o1/token-svc/usage`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'ev-1',
              name: 'summarize',
              llm: 'openai',
              model: 'gpt-4o',
              inputTokens: '1200',
              outputTokens: '300',
              costCents: '42',
              currency: 'USD',
              occurredAt: '2026-12-20T10:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get(`${baseUrl}/admin/token-svc/orgs/o1/usage/rollups`, () =>
        HttpResponse.json({
          from: '',
          to: '',
          granularity: 'day',
          items: [
            { day: '2026-12-20', totalCreditsMicro: '5000000', totalCostCents: '250', eventCount: '12' },
          ],
        }),
      ),
      http.get(`${baseUrl}/admin/token-svc/orgs/o1/usage/breakdown`, () =>
        HttpResponse.json({
          from: '',
          to: '',
          by: 'MODEL',
          items: [
            { key: 'gpt-4o', totalCreditsMicro: '8000000', totalCostCents: '400', eventCount: '20', unknownCostEventCount: '0' },
          ],
        }),
      ),
    );

    renderWithProviders(
      <div>
        <OrgUsageExplorer orgId="o1" allowExport />
        <OrgUsageTrendsChart orgId="o1" />
        <ModelMixBreakdownCard orgId="o1" optimizationHintText="Use mini for drafts" />
      </div>,
    );

    expect(await screen.findByText('summarize')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'gpt-4o' }));
    await user.type(screen.getByLabelText('Search usage events'), 'nomatch');
    expect(screen.getByText(/No usage events match/i)).toBeInTheDocument();

    expect(await screen.findByLabelText(/Usage trend chart/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'This Month' }));
    await user.selectOptions(screen.getByLabelText('Trend metric'), 'usd');

    expect(await screen.findByText('Use mini for drafts')).toBeInTheDocument();
    expect(screen.getAllByText(/8 cr/).length).toBeGreaterThanOrEqual(1);
  });
});

describe('Connected user, manager, and purchase widgets', () => {
  it('wires UserAllocationCard, ResourceQuotaBar, UserActivityLedger, EntitlementGuard, and QuotaStatusBanner', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${baseUrl}/organizations/o1/token-svc/credit/balance`, () =>
        HttpResponse.json(makeCreditVerdict({ spentCredits: '900', effectiveLimitCredits: '1000', softCapExceeded: true })),
      ),
      http.get(`${baseUrl}/organizations/o1/token-svc/entitlements`, () =>
        HttpResponse.json({
          orgId: 'o1',
          plan: null,
          assignedAt: null,
          effectiveFrom: null,
          entitlements: { sso: false },
          meterCaps: [SAMPLE_CAP],
          credits: makeCreditVerdict({ canProceed: true }),
        }),
      ),
      http.get(`${baseUrl}/organizations/o1/token-svc/usage`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'u1',
              name: 'chat',
              llm: 'anthropic',
              model: 'claude-3.5',
              inputTokens: '500',
              outputTokens: '500',
              costCents: '10',
              currency: 'USD',
              occurredAt: '2026-12-21T08:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
    );

    renderWithProviders(
      <div>
        <UserAllocationCard orgId="o1" showProjection />
        <ResourceQuotaBar orgId="o1" meterSlug="outcomes" subjectId="usr_1" showProjection />
        <ResourceQuotaBar orgId="o1" meterSlug="missing_meter" />
        <UserActivityLedger orgId="o1" />
        <EntitlementGuard orgId="o1" feature="sso" blockedMode="disable">
          <button type="button">Protected SSO</button>
        </EntitlementGuard>
        <QuotaStatusBanner orgId="o1" dismissible />
      </div>,
    );

    expect(await screen.findByText('LLM Credits')).toBeInTheDocument();
    expect(screen.getAllByText('Document Outcomes').length).toBeGreaterThanOrEqual(2);
    expect(await screen.findByText(/No cap configured for missing_meter/i)).toBeInTheDocument();
    expect(await screen.findByText(/claude-3\.5/)).toBeInTheDocument();
    expect(await screen.findByText(/Feature locked \(sso\)/i)).toBeInTheDocument();
    expect(await screen.findByText(/Soft-cap warning/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Dismiss banner' }));
    expect(screen.queryByText(/Soft-cap warning/i)).not.toBeInTheDocument();

    // Error states
    server.use(
      http.get(`${baseUrl}/organizations/o-err/token-svc/credit/balance`, () =>
        HttpResponse.json({ message: 'err' }, { status: 500 }),
      ),
      http.get(`${baseUrl}/organizations/o-err/token-svc/entitlements`, () =>
        HttpResponse.json({ message: 'err' }, { status: 500 }),
      ),
      http.get(`${baseUrl}/organizations/o-err/token-svc/usage`, () =>
        HttpResponse.json({ message: 'err' }, { status: 500 }),
      ),
    );
    renderWithProviders(
      <div>
        <UserAllocationCard orgId="o-err" />
        <ResourceQuotaBar orgId="o-err" meterSlug="outcomes" />
        <UserActivityLedger orgId="o-err" />
      </div>,
    );
    expect(await screen.findByText(/Couldn't load allocations/i)).toBeInTheDocument();
    expect(await screen.findByText(/Couldn't load meter quota/i)).toBeInTheDocument();
    expect(await screen.findByText(/Couldn't load activity/i)).toBeInTheDocument();
  });

  it('wires TeamMemberUsageTable connected mode and search filtering', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${baseUrl}/organizations/o1/token-svc/meter-usage/breakdown`, () =>
        HttpResponse.json({
          orgId: 'o1',
          meterSlug: 'docs',
          unit: 'docs',
          from: '',
          to: '',
          granularity: 'day',
          totalQuantityMicro: '150000000',
          totalQuantityDecimal: '150',
          totalEvents: 2,
          buckets: [],
          groupBy: 'subjectId',
          groups: [
            { key: 'usr_alice', quantityMicro: '100000000', quantityDecimal: '100', eventCount: 1 },
            { key: 'usr_bob', quantityMicro: '50000000', quantityDecimal: '50', eventCount: 1 },
          ],
        }),
      ),
    );

    renderWithProviders(<TeamMemberUsageTable orgId="o1" meterSlug="docs" />);
    expect(await screen.findByText('usr_alice')).toBeInTheDocument();
    expect(screen.getByText('usr_bob')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Search team member'), 'alice');
    expect(screen.getByText('usr_alice')).toBeInTheDocument();
    expect(screen.queryByText('usr_bob')).not.toBeInTheDocument();
  });

  it('wires CreditTopUpPicker, ResourceCapacityOrderer, CapacityRequestForm, and CreditGrantLedger connected modes', async () => {
    const user = userEvent.setup();
    const grantSpy = vi.fn();
    const capCreateSpy = vi.fn();
    const capUpdateSpy = vi.fn();
    const onSubmitReq = vi.fn();

    server.use(
      http.get(`${baseUrl}/organizations/o1/token-svc/credit/balance`, () =>
        HttpResponse.json(makeCreditVerdict({ remainingCredits: '1000' })),
      ),
      http.post(`${baseUrl}/admin/token-svc/orgs/o1/credit/grants`, async ({ request }) => {
        grantSpy(await request.json());
        return HttpResponse.json({ id: 'g1' });
      }),
      http.get(`${baseUrl}/admin/token-svc/meters`, () =>
        HttpResponse.json({
          items: [
            { id: 'm1', slug: 'seats', displayName: 'Seats', unit: 'seat', aggregation: 'MAX', isActive: true, createdAt: '', updatedAt: '' },
            { id: 'm2', slug: 'storage', displayName: 'Storage', unit: 'gb', aggregation: 'MAX', isActive: true, createdAt: '', updatedAt: '' },
          ],
          nextCursor: null,
        }),
      ),
      http.get(`${baseUrl}/admin/token-svc/orgs/o1/meter-caps`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'cap-seats', orgId: 'o1', meterSlug: 'seats', window: 'MONTH',
              dimensionKey: null, dimensionValue: null, softCapMicro: null, hardCapMicro: '10000000',
              isActive: true, createdAt: '', updatedAt: '',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.patch(`${baseUrl}/admin/token-svc/orgs/o1/meter-caps/cap-seats`, async ({ request }) => {
        capUpdateSpy(await request.json());
        return HttpResponse.json({ id: 'cap-seats' });
      }),
      http.post(`${baseUrl}/admin/token-svc/orgs/o1/meter-caps`, async ({ request }) => {
        capCreateSpy(await request.json());
        return HttpResponse.json({ id: 'cap-storage' });
      }),
      http.get(`${baseUrl}/admin/token-svc/orgs/o1/credit/grants`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'gr-1',
              orgId: 'o1',
              amountCredits: '500',
              source: 'PROMO',
              grantedAt: '2026-12-01T00:00:00Z',
              expiresAt: '2027-01-01T00:00:00Z',
              metadata: { reason: 'Launch credit' },
            },
          ],
          nextCursor: null,
        }),
      ),
    );

    renderWithProviders(
      <div>
        <CreditTopUpPicker
          orgId="o1"
          allowCustomAmount
          packs={[
            { id: 'pack-sm', credits: 1000, priceUsd: 5 },
            { id: 'pack-md', credits: 5000, priceUsd: 20, badge: 'Popular' },
          ]}
        />
        <ResourceCapacityOrderer orgId="o1" applyCapsDirectly />
        <CapacityRequestForm orgId="o1" onSubmitRequest={onSubmitReq} />
        <CreditGrantLedger orgId="o1" />
      </div>,
    );

    // Custom top-up grants credits directly when no onCheckout passed
    const customInput = await screen.findByPlaceholderText('e.g. 25000');
    fireEvent.change(customInput, { target: { value: '2500' } });
    await user.click(screen.getByRole('button', { name: /Continue to Checkout/i }));
    await waitFor(() =>
      expect(grantSpy).toHaveBeenCalledWith(expect.objectContaining({ amountCredits: '2500' })),
    );

    // Capacity orderer updates existing cap and creates missing cap
    await waitFor(() => expect(screen.getAllByText('Seats').length).toBeGreaterThanOrEqual(1));
    await user.click(screen.getByRole('button', { name: 'Increase Seats' }));
    await user.click(screen.getByRole('button', { name: 'Increase Storage' }));
    await user.click(screen.getByRole('button', { name: /Order Capacity/i }));
    await waitFor(() => expect(capUpdateSpy).toHaveBeenCalledWith({ hardCap: '11' }));
    await waitFor(() => expect(capCreateSpy).toHaveBeenCalledWith(expect.objectContaining({ meterSlug: 'storage', hardCap: '1' })));

    // Capacity request form loads meters from API and submits
    await user.type(screen.getByPlaceholderText(/Explain why/i), 'Need more seats');
    await user.click(screen.getByRole('button', { name: /Send Request to Manager/i }));
    await waitFor(() => expect(onSubmitReq).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getAllByText(/Request sent/i).length).toBeGreaterThanOrEqual(1));
    await user.click(screen.getByRole('button', { name: 'New request' }));

    // CreditGrantLedger renders connected grants
    expect(await screen.findByText('Launch credit')).toBeInTheDocument();

    // Grant ledger error state
    server.use(
      http.get(`${baseUrl}/admin/token-svc/orgs/o-err/credit/grants`, () =>
        HttpResponse.json({ message: 'err' }, { status: 500 }),
      ),
    );
    renderWithProviders(<CreditGrantLedger orgId="o-err" />);
    expect(await screen.findByText(/Couldn't load credit grants/i)).toBeInTheDocument();
  });
});
