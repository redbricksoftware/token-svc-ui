import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { renderWithProviders, makeCreditVerdict } from '../test-utils';
import { MoneyInput } from '../../src/components/shared/MoneyInput';
import { KeysSubTab } from '../../src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/KeysSubTab';
import { CostEstimator } from '../../src/components/shared/CostEstimator';
import { OrgCreditBalanceCard } from '../../src/components/org/OrgCreditBalanceCard';
import { OrgEntitlementsCard } from '../../src/components/org/OrgEntitlementsCard';
import { OrgMetersUsageCard } from '../../src/components/org/OrgMetersUsageCard';
import { CreditsSubTab } from '../../src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/CreditsSubTab';
import { CreditPricingTab } from '../../src/components/admin/AdminConsole/CreditPricingTab';
import { MetersTab } from '../../src/components/admin/AdminConsole/MetersTab';
import { PlansTab } from '../../src/components/admin/AdminConsole/PlansTab';
import { SetupWizard } from '../../src/components/admin/AdminConsole/SetupWizard';
import { BillingTargetsTab } from '../../src/components/admin/AdminConsole/BillingTargetsTab';
import { WebhooksSubTab } from '../../src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/WebhooksSubTab';
import React from 'react';
import { useForm, FormProvider } from 'react-hook-form';

const BASE = 'http://test.local/api';

describe('a11y smoke', () => {
  it('MoneyInput has no detectable axe violations', async () => {
    function Harness() {
      const methods = useForm<{ amount: { cents: bigint; currency: string } | undefined }>();
      return (
        <FormProvider {...methods}>
          <label htmlFor="money-field">Amount</label>
          <MoneyInput control={methods.control} name="amount" currency="USD" />
        </FormProvider>
      );
    }
    const { container } = renderWithProviders(<Harness />);
    // MoneyInput renders synchronously; wait for the textbox to be present rather
    // than a fixed delay (finding 04-F1).
    await waitFor(() => expect(screen.getByRole('textbox')).toBeInTheDocument());
    const result = await axe.run(container);
    expect(result.violations).toEqual([]);
  });

  it('KeysSubTab has no detectable axe violations (loaded state)', async () => {
    server.use(
      http.get(`${BASE}/admin/token-svc/orgs/o1/api-keys`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'k1',
              orgId: 'o1',
              name: 'My key',
              keyPrefix: 'kf_test_abc',
              scope: 'WRITE',
              revokedAt: null,
            },
          ],
        }),
      ),
    );
    const { container } = renderWithProviders(<KeysSubTab orgId="o1" />);
    // Wait for the loaded key row (the seeded key name), not a fixed delay (04-F1).
    await waitFor(() => expect(screen.getByText(/My key/i)).toBeInTheDocument());
    const result = await axe.run(container);
    expect(result.violations).toEqual([]);
  });

  it('CostEstimator has no detectable axe violations', async () => {
    server.use(
      http.post(`${BASE}/organizations/o1/token-svc/credit/estimate`, () =>
        HttpResponse.json({ modelKnown: true, estimatedCreditsMicro: '1050000' }),
      ),
      http.get(`${BASE}/organizations/o1/token-svc/credit/balance`, () =>
        HttpResponse.json(makeCreditVerdict()),
      ),
    );
    const { container } = renderWithProviders(
      <CostEstimator
        orgId="o1"
        llm="anthropic"
        model="claude-sonnet-4-6"
        estimate={{ inputTokens: 1000n, outputTokens: 500n }}
      />,
    );
    // Wait for the server-priced estimate to land, not a fixed delay (04-F1), so
    // axe runs against the loaded card rather than the empty one.
    await waitFor(() => expect(screen.getByText('1.05 credits')).toBeInTheDocument());
    const result = await axe.run(container);
    expect(result.violations).toEqual([]);
  });

  it('OrgCreditBalanceCard has no detectable axe violations (with warnings)', async () => {
    server.use(
      http.get(`${BASE}/organizations/o1/token-svc/credit/balance`, () =>
        HttpResponse.json({
          ...makeCreditVerdict(),
          softCapExceeded: true,
          warnings: [{ kind: 'DAILY_WARNING', window: 'DAY', used: '800', limit: '750' }],
        }),
      ),
    );
    const { container } = renderWithProviders(<OrgCreditBalanceCard orgId="o1" />);
    await waitFor(() => expect(screen.getByRole('status')).toBeInTheDocument());
    const result = await axe.run(container);
    expect(result.violations).toEqual([]);
  });

  it('CreditsSubTab has no detectable axe violations', async () => {
    const { container } = renderWithProviders(<CreditsSubTab orgId="o1" />);
    await waitFor(() => expect(screen.getByText(/Billing mode/i)).toBeInTheDocument());
    const result = await axe.run(container);
    expect(result.violations).toEqual([]);
  });

  it('CreditPricingTab has no detectable axe violations', async () => {
    const { container } = renderWithProviders(<CreditPricingTab />);
    await waitFor(() => expect(screen.getByText(/Credit-to-Currency Ratio/i)).toBeInTheDocument());
    const result = await axe.run(container);
    expect(result.violations).toEqual([]);
  });

  it('MetersTab has no detectable axe violations', async () => {
    const { container } = renderWithProviders(<MetersTab />);
    await waitFor(() => expect(screen.getByText(/Billable meters/i)).toBeInTheDocument());
    const result = await axe.run(container);
    expect(result.violations).toEqual([]);
  });

  it('BillingTargetsTab has no detectable axe violations', async () => {
    const { container } = renderWithProviders(<BillingTargetsTab />);
    await waitFor(() => expect(screen.getByText(/Billing submission targets/i)).toBeInTheDocument());
    const result = await axe.run(container);
    expect(result.violations).toEqual([]);
  });

  it('WebhooksSubTab has no detectable axe violations (with deliveries)', async () => {
    server.use(
      http.get(`${BASE}/admin/token-svc/orgs/o1/webhooks`, () =>
        HttpResponse.json({
          orgId: 'o1',
          alertWebhookUrl: 'https://hooks.example.com/alert',
          alertWebhookConfigured: true,
          alertEventFilter: ['meter.soft_cap_reached'],
          billingWebhookUrl: null,
          billingWebhookConfigured: false,
          emailRecipients: ['ops@example.com'],
          billingExportDayOfMonth: 1,
        }),
      ),
      http.get(`${BASE}/admin/token-svc/orgs/o1/webhooks/deliveries`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'del-1',
              orgId: 'o1',
              eventId: 'evt_1',
              eventType: 'meter.soft_cap_reached',
              url: 'https://hooks.example.com/alert',
              status: 'DELIVERED',
              httpStatus: 200,
              latencyMs: 35,
              attempts: 1,
              errorMessage: null,
              payload: { eventType: 'meter.soft_cap_reached' },
              deliveredAt: '2026-12-25T00:00:00Z',
              createdAt: '2026-12-25T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
    );
    const { container } = renderWithProviders(<WebhooksSubTab orgId="o1" />);
    await waitFor(() => expect(screen.getByText('Recent webhook deliveries')).toBeInTheDocument());
    const result = await axe.run(container);
    expect(result.violations).toEqual([]);
  });

  it('PlansTab has no detectable axe violations', async () => {
    const { container } = renderWithProviders(<PlansTab />);
    await waitFor(() => expect(screen.getByText(/Plans & entitlement templates/i)).toBeInTheDocument());
    const result = await axe.run(container);
    expect(result.violations).toEqual([]);
  });

  it('OrgEntitlementsCard has no detectable axe violations', async () => {
    const { container } = renderWithProviders(<OrgEntitlementsCard orgId="o1" />);
    await waitFor(() => expect(screen.getByText(/Plan & entitlements/i)).toBeInTheDocument());
    const result = await axe.run(container);
    expect(result.violations).toEqual([]);
  });

  it('OrgMetersUsageCard has no detectable axe violations', async () => {
    const { container } = renderWithProviders(
      <OrgMetersUsageCard orgId="o1" from="2026-12-01T00:00:00Z" to="2027-01-01T00:00:00Z" />,
    );
    await waitFor(() => expect(screen.getByText(/Period usage & charges/i)).toBeInTheDocument());
    const result = await axe.run(container);
    expect(result.violations).toEqual([]);
  });

  it('SetupWizard has no detectable axe violations', async () => {
    const { container } = renderWithProviders(<SetupWizard basePath="/admin/token-svc" />);
    await waitFor(() => expect(screen.getByText(/Credits & Models/i)).toBeInTheDocument());
    const result = await axe.run(container);
    expect(result.violations).toEqual([]);
  });
});
