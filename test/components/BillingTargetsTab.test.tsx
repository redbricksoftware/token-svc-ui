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
          status: 'SUBMITTED',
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
          status: 'SUBMITTED',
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
    expect(await screen.findByText('$150.00')).toBeInTheDocument();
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

  it('supports editing targets with secret hint, toggling active/inactive, and paginating submissions', async () => {
    let patchedBody: unknown = null;
    let toggledBody: unknown = null;

    server.use(
      http.get('http://test.local/api/admin/token-svc/billing-targets', () =>
        HttpResponse.json({
          items: [
            {
              id: 't-http',
              orgId: 'org-1',
              name: 'HTTP Push',
              type: 'HTTP_MAPPED',
              cadence: 'MONTHLY',
              isActive: true,
              config: {
                type: 'HTTP_MAPPED',
                url: 'https://billing.example.com/ingest',
                method: 'POST',
                authType: 'BEARER',
                authSecretConfigured: true,
                lineItemsKey: 'lines',
                headerMappings: [{ source: 'orgId', target: 'customerId' }],
                lineItemMappings: [{ source: 'sku', target: 'sku' }],
              },
              createdAt: '2026-06-01T00:00:00Z',
              updatedAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.patch('http://test.local/api/admin/token-svc/billing-targets/t-http', async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        if ('isActive' in body) {
          toggledBody = body;
        } else {
          patchedBody = body;
        }
        return HttpResponse.json({
          id: 't-http',
          orgId: 'org-1',
          name: (body.name as string) ?? 'HTTP Push',
          type: 'HTTP_MAPPED',
          cadence: (body.cadence as string) ?? 'MONTHLY',
          isActive: (body.isActive as boolean) ?? true,
          config: { type: 'HTTP_MAPPED', url: 'https://billing.example.com/ingest', headerMappings: [], lineItemMappings: [] },
          createdAt: '2026-06-01T00:00:00Z',
          updatedAt: '2026-06-02T00:00:00Z',
        });
      }),
      http.get('http://test.local/api/admin/token-svc/billing-submissions', ({ request }) => {
        const url = new URL(request.url);
        const cursor = url.searchParams.get('cursor');
        if (cursor === 'cursor-p2') {
          return HttpResponse.json({
            items: [
              {
                id: 'sub-2',
                targetId: 't-http',
                orgId: 'org-1',
                periodStart: '2026-05-01T00:00:00Z',
                periodEnd: '2026-06-01T00:00:00Z',
                status: 'SUBMITTED',
                attempts: 1,
                externalRef: 'ext-page-2',
                totalCents: '4000',
                lineCount: 2,
                outputPreview: null,
                lastError: null,
                submittedAt: '2026-05-02T00:00:00Z',
                createdAt: '2026-05-02T00:00:00Z',
              },
            ],
            nextCursor: null,
          });
        }
        return HttpResponse.json({
          items: [
            {
              id: 'sub-1',
              targetId: 't-http',
              orgId: 'org-1',
              periodStart: '2026-06-01T00:00:00Z',
              periodEnd: '2026-07-01T00:00:00Z',
              status: 'SUBMITTED',
              attempts: 1,
              externalRef: 'ext-page-1',
              totalCents: '9000',
              lineCount: 3,
              outputPreview: null,
              lastError: null,
              submittedAt: '2026-06-02T00:00:00Z',
              createdAt: '2026-06-02T00:00:00Z',
            },
          ],
          nextCursor: 'cursor-p2',
        });
      }),
    );

    renderWithProviders(<BillingTargetsTab />);
    expect(await screen.findByText('HTTP Push')).toBeInTheDocument();
    expect(await screen.findByText('ext-page-1')).toBeInTheDocument();

    // Load page 2 via LoadMore
    await userEvent.click(screen.getByRole('button', { name: STRINGS.cta.loadMore }));
    expect(await screen.findByText('ext-page-2')).toBeInTheDocument();
    expect(screen.getByText('ext-page-1')).toBeInTheDocument();

    // Edit target: secret hint shown, type selector disabled, blank secret omitted on PATCH
    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.editTarget }));
    expect(screen.getByText(STRINGS.targets.secretConfiguredHint)).toBeInTheDocument();
    expect(screen.getByLabelText(STRINGS.targets.type)).toBeDisabled();
    const nameInput = screen.getByLabelText(STRINGS.fields.name);
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, 'HTTP Push v2');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.saveChanges }));

    expect(patchedBody).toMatchObject({
      name: 'HTTP Push v2',
      cadence: 'MONTHLY',
    });
    expect((patchedBody as { config: Record<string, unknown> }).config.authSecret).toBeUndefined();

    // Toggle active -> inactive
    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.deactivate }));
    expect(toggledBody).toEqual({ isActive: false });
  });

  it('hides redacted auth secret when Auth type is NONE and strips it on PATCH, with visible preview labels', async () => {
    let patchedBody: Record<string, unknown> | null = null;
    server.use(
      http.get('http://test.local/api/admin/token-svc/billing-targets', () =>
        HttpResponse.json({
          items: [
            {
              id: 't-none',
              orgId: null,
              name: 'External Push',
              type: 'HTTP_MAPPED',
              cadence: 'MONTHLY',
              isActive: true,
              config: {
                type: 'HTTP_MAPPED',
                url: 'https://example.com/ingest',
                method: 'POST',
                authType: 'NONE',
                authSecret: '[REDACTED]',
                headerMappings: [],
                lineItemMappings: [],
              },
              createdAt: '2026-06-01T00:00:00Z',
              updatedAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.patch('http://test.local/api/admin/token-svc/billing-targets/t-none', async ({ request }) => {
        patchedBody = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({
          id: 't-none',
          orgId: null,
          name: 'External Push',
          type: 'HTTP_MAPPED',
          cadence: 'WEEKLY',
          isActive: true,
          config: { type: 'HTTP_MAPPED', url: 'https://example.com/ingest', authType: 'NONE', headerMappings: [], lineItemMappings: [] },
          createdAt: '2026-06-01T00:00:00Z',
          updatedAt: '2026-06-02T00:00:00Z',
        });
      }),
    );

    renderWithProviders(<BillingTargetsTab />);
    expect(await screen.findByText('External Push')).toBeInTheDocument();
    expect(screen.getByText(/Org ID \(preview \/ submit\)/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STRINGS.targets.preview })).toHaveAttribute(
      'title',
      'Enter an Org UUID above to preview or submit',
    );

    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.editTarget }));
    expect(screen.queryByLabelText(/Auth secret/i)).not.toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText(STRINGS.targets.cadence), 'WEEKLY');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.saveChanges }));

    expect(patchedBody).not.toBeNull();
    expect((patchedBody!.config as Record<string, unknown>).authSecret).toBeUndefined();
  });

  it('shows empty state and handles raw JSON parse error', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('http://test.local/api/admin/token-svc/billing-targets', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
    );
    renderWithProviders(<BillingTargetsTab />);
    expect((await screen.findAllByText(STRINGS.state.empty)).length).toBeGreaterThanOrEqual(1);

    // Invalid raw JSON blocks submit with alert
    await user.type(screen.getByLabelText(STRINGS.fields.name), 'Broken');
    await user.click(screen.getByRole('button', { name: STRINGS.targets.rawJson }));
    const textarea = screen.getByRole('textbox', { name: STRINGS.targets.configJson });
    await user.clear(textarea);
    await user.type(textarea, '{{bad-json');
    await user.click(screen.getByRole('button', { name: STRINGS.targets.createTarget }));
    expect(await screen.findByText(/Invalid config JSON/i)).toBeInTheDocument();
  });

  it('shows role=alert when initial billing targets GET fails', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/billing-targets', () =>
        HttpResponse.json({ message: 'Targets unavailable' }, { status: 500 }),
      ),
    );

    renderWithProviders(<BillingTargetsTab />);
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/Targets unavailable/i);
  });
});
