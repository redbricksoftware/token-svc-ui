import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  AlertActivityFeed,
  BillingHistoryCard,
  CrossOrgConsumptionMatrix,
  ModelMixBreakdownCard,
  OrgChargesBreakdownCard,
  OrgDimensionBreakdown,
  OrgOverviewDashboard,
  OrgSpendControlsCard,
  OrgUsageExplorer,
  OrgUsageTrendsChart,
  OrgWebhookAlertsCard,
} from '../../src';
import {
  BillingModeENUM,
  CreditBillingPeriodENUM,
  WebhookDeliveryStatusENUM,
  WebhookEventTypeENUM,
} from '../../src/types';
import { makeCreditVerdict } from '../test-utils';

describe('Org Owner (10) & Platform (1) widgets', () => {
  it('renders OrgOverviewDashboard with plan badge and primary bar', () => {
    render(
      <OrgOverviewDashboard
        orgId="o1"
        orgName="Acme Corp"
        showProjection
        projectedPercent={118}
        balance={makeCreditVerdict({ spentCredits: '6200', effectiveLimitCredits: '10000' })}
        entitlements={{
          orgId: 'o1',
          plan: { id: 'p1', slug: 'growth', name: 'Growth' },
          assignedAt: null,
          effectiveFrom: null,
          entitlements: { sso: true },
          meterCaps: [],
          credits: makeCreditVerdict({ spentCredits: '6200', effectiveLimitCredits: '10000' }),
        }}
      />,
    );
    expect(screen.getByText('Growth')).toBeInTheDocument();
    expect(screen.getByText('sso: true')).toBeInTheDocument();
  });

  it('expands child rows in OrgDimensionBreakdown', () => {
    render(
      <OrgDimensionBreakdown
        orgId="o1"
        defaultExpandedIds={[]}
        showProjection
        groups={[
          {
            id: 'eng',
            label: 'Platform Eng',
            utilizationPercent: 81,
            creditsUsed: 40300,
            usd: 649.1,
            status: 'warning',
            children: [
              { id: 'u1', label: 'Maya Chen', utilizationPercent: 86, creditsUsed: 11280, usd: 181.6, status: 'warning' },
            ],
          },
        ]}
      />,
    );
    expect(screen.queryByText('Maya Chen')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Platform Eng/ }));
    expect(screen.getByText('Maya Chen')).toBeInTheDocument();
  });

  it('renders OrgUsageTrendsChart SVG bars', () => {
    render(
      <OrgUsageTrendsChart
        orgId="o1"
        series={[
          { label: 'Dec 24', credits: 1200, usd: 20, events: 40 },
          { label: 'Dec 25', credits: 1800, usd: 30, events: 55 },
        ]}
      />,
    );
    expect(screen.getByRole('img', { name: /Usage trend chart/ })).toBeInTheDocument();
  });

  it('renders OrgChargesBreakdownCard totals', () => {
    render(
      <OrgChargesBreakdownCard
        orgId="o1"
        summary={{
          orgId: 'o1',
          orgName: 'Acme',
          currency: 'USD',
          from: '2026-12-01',
          to: '2026-12-31',
          totalCents: '47780',
          totalUsd: '$477.80',
          totalCreditsMicro: '0',
          lines: [{
            kind: 'BASE_FEE' as never,
            sku: 'base',
            name: 'Growth Base',
            quantityDecimal: '1',
            quantityMicro: '1000000',
            unitPriceMicroCents: '19900000000',
            creditsMicro: '0',
            unit: 'mo',
            totalCents: '19900',
            totalUsd: '$199.00',
          }],
        }}
      />,
    );
    expect(screen.getByText('$477.80')).toBeInTheDocument();
  });

  it('toggles threshold chips and saves in OrgSpendControlsCard', () => {
    const onSaved = vi.fn();
    render(
      <OrgSpendControlsCard
        orgId="o1"
        policy={{
          orgId: 'o1',
          billingMode: BillingModeENUM.PREPAID,
          billingPeriod: CreditBillingPeriodENUM.MONTHLY,
          allotmentCredits: '10000',
          overageCapCredits: null,
          rolloverPercent: 0,
          thresholdPercents: [75, 90],
          negotiatedOverageRateMicroCents: null,
        }}
        onSaved={onSaved}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: '50%' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save Controls' }));
    expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ thresholdPercents: [50, 75, 90] }));
  });

  it('filters OrgUsageExplorer by model', () => {
    render(
      <OrgUsageExplorer
        orgId="o1"
        rows={[
          {
            id: 'e1', orgId: 'o1', occurredAt: '2026-12-25T10:00:00Z', name: 'Summary',
            description: null, modelId: null, modelPriceId: null, llm: 'anthropic',
            model: 'claude-sonnet-4-6', inputTokens: '100', outputTokens: '50',
            cacheWriteTokens: '0', cacheReadTokens: '0', costCents: '10', currency: 'USD',
            idempotencyKey: null, metadata: null, createdAt: '2026-12-25T10:00:00Z',
          },
          {
            id: 'e2', orgId: 'o1', occurredAt: '2026-12-25T11:00:00Z', name: 'Triage',
            description: null, modelId: null, modelPriceId: null, llm: 'openai',
            model: 'gpt-4o', inputTokens: '200', outputTokens: '100',
            cacheWriteTokens: '0', cacheReadTokens: '0', costCents: '20', currency: 'USD',
            idempotencyKey: null, metadata: null, createdAt: '2026-12-25T11:00:00Z',
          },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'gpt-4o' }));
    expect(screen.queryByText('Summary')).not.toBeInTheDocument();
    expect(screen.getByText('Triage')).toBeInTheDocument();
  });

  it('renders BillingHistoryCard with PDF callback', () => {
    const onOpenInvoice = vi.fn();
    render(
      <BillingHistoryCard
        orgId="o1"
        onOpenInvoice={onOpenInvoice}
        items={[{ id: 'nov26', periodLabel: 'Nov 2026', baseAndMetersUsd: '$422.40', overagesUsd: '$48.00', totalUsd: '$470.40', status: 'Paid' }]}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'PDF' }));
    expect(onOpenInvoice).toHaveBeenCalledWith('nov26');
  });

  it('renders AlertActivityFeed with adjust cap action', () => {
    const onAdjustCap = vi.fn();
    render(
      <AlertActivityFeed
        orgId="o1"
        onAdjustCap={onAdjustCap}
        items={[{ id: 'a1', eventType: 'meter.hard_cap_reached', message: 'Hit 100%', timestampLabel: '12m ago', severity: 'critical' }]}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Adjust Cap' }));
    expect(onAdjustCap).toHaveBeenCalled();
  });

  it('sends test ping in OrgWebhookAlertsCard', async () => {
    const onSendTestPing = vi.fn();
    render(
      <OrgWebhookAlertsCard
        orgId="o1"
        onSendTestPing={onSendTestPing}
        webhooks={{
          orgId: 'o1',
          alertWebhookUrl: 'https://example.com/hook',
          alertWebhookConfigured: true,
          alertEventFilter: [WebhookEventTypeENUM.METER_HARD_CAP_REACHED],
          billingWebhookUrl: null,
          billingWebhookConfigured: false,
          emailRecipients: [],
          billingExportDayOfMonth: 1,
        }}
        deliveries={[
          {
            id: 'd1', orgId: 'o1', eventId: 'ev1', eventType: 'meter.hard_cap_reached',
            url: 'https://example.com/hook', status: WebhookDeliveryStatusENUM.DELIVERED,
            httpStatus: 200, latencyMs: 120, attempts: 1, errorMessage: null, payload: {},
            deliveredAt: '2026-12-25T10:00:00Z', createdAt: '2026-12-25T10:00:00Z',
          },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Send Test Ping' }));
    expect(onSendTestPing).toHaveBeenCalled();
    expect(await screen.findByText(/webhook\.test sent/)).toBeInTheDocument();
  });

  it('renders ModelMixBreakdownCard with optimization hint', () => {
    render(
      <ModelMixBreakdownCard
        orgId="o1"
        displayMode="both"
        optimizationHintText="Shift summaries to Haiku"
        items={[
          { model: 'claude-sonnet-4-6', calls: 100, credits: 6000, usd: 96 },
          { model: 'claude-haiku-4-5', calls: 200, credits: 1000, usd: 16 },
        ]}
      />,
    );
    expect(screen.getByText(/Shift summaries to Haiku/)).toBeInTheDocument();
  });

  it('renders CrossOrgConsumptionMatrix with alerts and inspect callback', () => {
    const onSelectOrg = vi.fn();
    render(
      <CrossOrgConsumptionMatrix
        showProjection
        onSelectOrg={onSelectOrg}
        rows={[
          { orgId: 'org_1', orgName: 'Acme Corp', planName: 'Growth', utilizationPercent: 62, projectedPercent: 89, totalUsd: 1248.4, marginPercent: 46.2, status: 'healthy' },
          { orgId: 'org_2', orgName: 'Globex AI', planName: 'Scale', utilizationPercent: 88, projectedPercent: 124, totalUsd: 6412, marginPercent: 41.8, status: 'warning' },
        ]}
      />,
    );
    expect(screen.getByText('1 orgs')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /Inspect/ })[0]!);
    expect(onSelectOrg).toHaveBeenCalledWith('org_2'); // sorted by totalUsd desc
  });
});
