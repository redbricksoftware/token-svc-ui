import { describe, it, expect, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { BillingTargetsTab } from '../../src/components/admin/AdminConsole/BillingTargetsTab';
import { STRINGS } from '../../src/strings';

describe('BillingTargetsTab', () => {
  it('renders targets and displays dry-run preview output', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/billing-targets', () =>
        HttpResponse.json({
          items: [
            {
              id: 't1',
              orgId: 'org-1',
              name: 'Custom CSV Export',
              type: 'CSV_TEMPLATE',
              cadence: 'MONTHLY',
              isActive: true,
              config: { type: 'CSV_TEMPLATE', columns: [{ header: 'SKU', source: 'sku' }] },
              createdAt: '2026-06-01T00:00:00Z',
              updatedAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.post('http://test.local/api/admin/token-svc/billing-targets/t1/preview', () =>
        HttpResponse.json({
          targetId: 't1',
          type: 'CSV_TEMPLATE',
          contentType: 'text/csv',
          output: 'SKU\nmeter:seats',
          lineCount: 1,
          totalCents: '15000',
        }),
      ),
    );

    renderWithProviders(<BillingTargetsTab />);
    expect(await screen.findByText('Custom CSV Export')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.preview }));
    expect(await screen.findByText(/meter:seats/)).toBeInTheDocument();
  });

  it('supports visual CSV/HTTP/STRIPE builders, raw JSON toggle, create, submit, inspect, download CSV, and replay', async () => {
    let createdPayload: unknown = null;
    let submitted = false;
    let replayed = false;
    let csvDownloaded = false;

    const createObjectURL = vi.fn(() => 'blob:mock-csv');
    const revokeObjectURL = vi.fn();
    Object.defineProperty(globalThis.URL, 'createObjectURL', { value: createObjectURL, configurable: true });
    Object.defineProperty(globalThis.URL, 'revokeObjectURL', { value: revokeObjectURL, configurable: true });

    server.use(
      http.get('http://test.local/api/admin/token-svc/billing-targets', () =>
        HttpResponse.json({
          items: [
            {
              id: 't1',
              orgId: 'org-1',
              name: 'CSV Target',
              type: 'CSV_TEMPLATE',
              cadence: 'MONTHLY',
              isActive: true,
              config: { type: 'CSV_TEMPLATE', columns: [{ header: 'SKU', source: 'sku' }] },
              createdAt: '2026-06-01T00:00:00Z',
              updatedAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.post('http://test.local/api/admin/token-svc/billing-targets', async ({ request }) => {
        createdPayload = await request.json();
        return HttpResponse.json({
          id: 't2',
          orgId: null,
          name: 'Stripe Push',
          type: 'STRIPE',
          cadence: 'MONTHLY',
          isActive: true,
          config: { type: 'STRIPE', mode: 'BOTH', stripeCustomerId: 'cus_123' },
          createdAt: '2026-06-01T00:00:00Z',
          updatedAt: '2026-06-01T00:00:00Z',
        });
      }),
      http.post('http://test.local/api/admin/token-svc/billing-targets/t1/submit', () => {
        submitted = true;
        return HttpResponse.json({
          id: 'sub-1',
          targetId: 't1',
          orgId: 'org-1',
          periodStart: '2026-06-01T00:00:00Z',
          periodEnd: '2026-07-01T00:00:00Z',
          status: 'SUCCEEDED',
          attempts: 1,
          externalRef: 'ext-1',
          totalCents: '15000',
          lineCount: 1,
          outputPreview: 'SKU\nmeter:seats',
          lastError: null,
          submittedAt: '2026-06-02T00:00:00Z',
          createdAt: '2026-06-02T00:00:00Z',
        });
      }),
      http.get('http://test.local/api/admin/token-svc/billing-submissions', () =>
        HttpResponse.json({
          items: [
            {
              id: 'sub-1',
              targetId: 't1',
              orgId: 'org-1',
              periodStart: '2026-06-01T00:00:00Z',
              periodEnd: '2026-07-01T00:00:00Z',
              status: 'FAILED',
              attempts: 1,
              externalRef: 'ext-1',
              totalCents: '15000',
              lineCount: 1,
              outputPreview: 'SKU\nmeter:seats',
              lastError: 'Upstream 502',
              submittedAt: null,
              createdAt: '2026-06-02T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/billing-submissions/sub-1/csv', () => {
        csvDownloaded = true;
        return new HttpResponse('SKU\nmeter:seats', {
          headers: { 'Content-Type': 'text/csv; charset=utf-8' },
        });
      }),
      http.post('http://test.local/api/admin/token-svc/billing-submissions/sub-1/replay', () => {
        replayed = true;
        return HttpResponse.json({
          id: 'sub-1',
          targetId: 't1',
          orgId: 'org-1',
          periodStart: '2026-06-01T00:00:00Z',
          periodEnd: '2026-07-01T00:00:00Z',
          status: 'SUCCEEDED',
          attempts: 2,
          externalRef: 'ext-1',
          totalCents: '15000',
          lineCount: 1,
          outputPreview: 'SKU\nmeter:seats',
          lastError: null,
          submittedAt: '2026-06-03T00:00:00Z',
          createdAt: '2026-06-02T00:00:00Z',
        });
      }),
    );

    renderWithProviders(<BillingTargetsTab />);
    expect(await screen.findByText('CSV Target')).toBeInTheDocument();

    // CSV visual builder: add and remove column
    await userEvent.click(screen.getByRole('button', { name: /\+ Add column/i }));
    const removeButtons = screen.getAllByRole('button', { name: STRINGS.targets.remove });
    expect(removeButtons.length).toBe(5);
    await userEvent.click(removeButtons[removeButtons.length - 1]!);

    // Switch to HTTP_MAPPED then verify BASIC auth option exists
    await userEvent.selectOptions(screen.getByLabelText(STRINGS.targets.type), 'HTTP_MAPPED');
    expect(await screen.findByLabelText(/Endpoint URL/i)).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText(/Auth type/i), 'BASIC');

    // Toggle Raw JSON mode and back to Visual builder
    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.rawJson }));
    expect(screen.getByRole('textbox', { name: STRINGS.targets.configJson })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.visualBuilder }));

    // Switch to STRIPE and create target
    await userEvent.selectOptions(screen.getByLabelText(STRINGS.targets.type), 'STRIPE');
    await userEvent.type(screen.getByLabelText(STRINGS.fields.name), 'Stripe Push');
    await userEvent.type(screen.getByLabelText(/Stripe customer ID/i), 'cus_123');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.createTarget }));
    expect(createdPayload).toMatchObject({
      name: 'Stripe Push',
      type: 'STRIPE',
      config: { type: 'STRIPE', mode: 'BOTH', stripeCustomerId: 'cus_123' },
    });

    // Submit target, inspect submission error & output, download CSV, and replay
    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.submit }));
    expect(submitted).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.inspect }));
    expect(await screen.findByText('Upstream 502')).toBeInTheDocument();
    expect(screen.getByText(/meter:seats/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.hideOutput }));
    expect(screen.queryByText('Upstream 502')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.downloadCsv }));
    expect(csvDownloaded).toBe(true);
    expect(createObjectURL).toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.replay }));
    expect(replayed).toBe(true);
  });
});
