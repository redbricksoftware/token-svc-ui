import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test-utils';
import { WebhooksSubTab } from '../../src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/WebhooksSubTab';

const WEBHOOKS_URL = 'http://test.local/api/admin/token-svc/orgs/o1/webhooks';

const webhooksPayload = {
  orgId: 'o1',
  alertWebhookUrl: 'https://hooks.example.com/alert',
  alertWebhookConfigured: true,
  billingWebhookUrl: null,
  billingWebhookConfigured: false,
  emailRecipients: ['ops@example.com'],
  billingExportDayOfMonth: 1,
};

describe('WebhooksSubTab — loading state', () => {
  it('shows loading text while data is pending', () => {
    server.use(
      http.get(WEBHOOKS_URL, () => new Promise(() => { /* never resolves */ })),
    );

    renderWithProviders(<WebhooksSubTab orgId="o1" />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });
});

describe('WebhooksSubTab — data loaded', () => {
  it('renders the alert webhook URL pre-filled', async () => {
    server.use(
      http.get(WEBHOOKS_URL, () => HttpResponse.json(webhooksPayload)),
    );

    renderWithProviders(<WebhooksSubTab orgId="o1" />);

    await waitFor(() => {
      expect(
        screen.getByDisplayValue('https://hooks.example.com/alert'),
      ).toBeInTheDocument();
    });
  });

  it('renders a Save button', async () => {
    server.use(
      http.get(WEBHOOKS_URL, () => HttpResponse.json(webhooksPayload)),
    );

    renderWithProviders(<WebhooksSubTab orgId="o1" />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    });
  });

  it('shows "Currently configured" for configured webhook', async () => {
    server.use(
      http.get(WEBHOOKS_URL, () => HttpResponse.json(webhooksPayload)),
    );

    renderWithProviders(<WebhooksSubTab orgId="o1" />);

    await waitFor(() => {
      expect(screen.getByText(/currently configured/i)).toBeInTheDocument();
    });
  });
});

describe('WebhooksSubTab — secret inputs are masked', () => {
  it('alertWebhookSecret input has type="password"', async () => {
    server.use(
      http.get(WEBHOOKS_URL, () => HttpResponse.json(webhooksPayload)),
    );

    renderWithProviders(<WebhooksSubTab orgId="o1" />);

    await waitFor(() => {
      const input = screen.getByLabelText(/alert webhook secret/i);
      expect(input).toHaveAttribute('type', 'password');
    });
  });

  it('billingWebhookSecret input has type="password"', async () => {
    server.use(
      http.get(WEBHOOKS_URL, () => HttpResponse.json(webhooksPayload)),
    );

    renderWithProviders(<WebhooksSubTab orgId="o1" />);

    await waitFor(() => {
      const input = screen.getByLabelText(/billing webhook secret/i);
      expect(input).toHaveAttribute('type', 'password');
    });
  });
});

describe('WebhooksSubTab — secret cleared after save', () => {
  it('clears the plaintext secret inputs after a successful save (finding F5)', async () => {
    server.use(
      http.get(WEBHOOKS_URL, () => HttpResponse.json(webhooksPayload)),
      http.put(WEBHOOKS_URL, () => HttpResponse.json(webhooksPayload)),
    );

    renderWithProviders(<WebhooksSubTab orgId="o1" />);

    const secretInput = await screen.findByLabelText(/alert webhook secret/i);
    await userEvent.type(secretInput, 'super-secret-hmac');
    expect(secretInput).toHaveValue('super-secret-hmac');

    await userEvent.click(screen.getByRole('button', { name: /save/i }));

    // After the save resolves, the plaintext secret must be wiped from the input
    // (and form state), not left seeded back in via reset(vals).
    await waitFor(() => expect(secretInput).toHaveValue(''));
  });
});

describe('WebhooksSubTab — repeated saves (TOKUI-BUG-001)', () => {
  it('does not resend an empty-string secret on a second save that only changes the URL', async () => {
    const putBodies: Array<Record<string, unknown>> = [];
    server.use(
      http.get(WEBHOOKS_URL, () => HttpResponse.json(webhooksPayload)),
      http.put(WEBHOOKS_URL, async ({ request }) => {
        putBodies.push((await request.json()) as Record<string, unknown>);
        return HttpResponse.json(webhooksPayload);
      }),
    );

    renderWithProviders(<WebhooksSubTab orgId="o1" />);

    const secretInput = await screen.findByLabelText(/alert webhook secret/i);
    await userEvent.type(secretInput, 'super-secret-hmac-value-1234');
    await userEvent.click(screen.getByRole('button', { name: /save/i }));

    await waitFor(() => expect(putBodies).toHaveLength(1));
    await waitFor(() => expect(secretInput).toHaveValue(''));

    // Second save in the same session, without re-typing the secret — only the
    // URL changes. The stale '' left in the (now-blanked) secret input must NOT
    // be sent; the field should be dropped from the body entirely.
    const urlInput = screen.getByLabelText(/alert webhook url/i);
    await userEvent.clear(urlInput);
    await userEvent.type(urlInput, 'https://hooks.example.com/alert-v2');
    await userEvent.click(screen.getByRole('button', { name: /save/i }));

    await waitFor(() => expect(putBodies).toHaveLength(2));
    expect(putBodies[1]).not.toHaveProperty('alertWebhookSecret');
    expect(putBodies[1]).not.toHaveProperty('billingWebhookSecret');
    expect(putBodies[1]!.alertWebhookUrl).toBe('https://hooks.example.com/alert-v2');
  });
});

describe('WebhooksSubTab — error state', () => {
  it('shows role=alert when the GET returns 500', async () => {
    server.use(
      http.get(WEBHOOKS_URL, () =>
        HttpResponse.json({ message: 'Internal server error' }, { status: 500 }),
      ),
    );

    renderWithProviders(<WebhooksSubTab orgId="o1" />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/couldn't reach/i);
    });
  });
});

describe('WebhooksSubTab — removing a webhook (token-svc-ui-001-08)', () => {
  it('sends null for an empty URL, not an empty text that svc refuses', async () => {
    const putBodies: Array<Record<string, unknown>> = [];
    server.use(
      http.get(WEBHOOKS_URL, () => HttpResponse.json(webhooksPayload)),
      http.put(WEBHOOKS_URL, async ({ request }) => {
        putBodies.push((await request.json()) as Record<string, unknown>);
        return HttpResponse.json({ ...webhooksPayload, alertWebhookUrl: null });
      }),
    );
    renderWithProviders(<WebhooksSubTab orgId="o1" />);

    await userEvent.clear(await screen.findByLabelText(/alert webhook url/i));
    await userEvent.click(screen.getByRole('button', { name: /save/i }));

    await waitFor(() => expect(putBodies).toHaveLength(1));
    expect(putBodies[0]).toEqual({ alertWebhookUrl: null });
    expect(putBodies[0]).not.toHaveProperty('billingWebhookUrl');
  });
});

describe('WebhooksSubTab — event filter, test ping, delivery log & replay', () => {
  it('saves alertEventFilter, sends test webhook, inspects & replays delivery, and loads next page', async () => {
    let savedFilter: unknown = null;
    let testCalled = false;
    let replayed = false;

    server.use(
      http.get(WEBHOOKS_URL, () => HttpResponse.json(webhooksPayload)),
      http.put(WEBHOOKS_URL, async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        savedFilter = body.alertEventFilter;
        return HttpResponse.json({ ...webhooksPayload, alertEventFilter: body.alertEventFilter });
      }),
      http.post(`${WEBHOOKS_URL}/test`, () => {
        testCalled = true;
        return HttpResponse.json({
          delivered: true,
          delivery: {
            id: 'del-test',
            orgId: 'o1',
            eventId: 'test_1',
            eventType: 'webhook.test',
            url: 'https://hooks.example.com/alert',
            status: 'DELIVERED',
            httpStatus: 200,
            latencyMs: 42,
            attempts: 1,
            errorMessage: null,
            payload: { eventType: 'webhook.test', message: 'ok' },
            deliveredAt: '2026-12-25T00:00:00Z',
            createdAt: '2026-12-25T00:00:00Z',
          },
        });
      }),
      http.get(`${WEBHOOKS_URL}/deliveries`, ({ request }) => {
        const url = new URL(request.url);
        if (url.searchParams.get('cursor') === 'c2') {
          return HttpResponse.json({
            items: [
              {
                id: 'del-2',
                orgId: 'o1',
                eventId: 'evt_2',
                eventType: 'credit.threshold_reached',
                url: 'https://hooks.example.com/alert',
                status: 'FAILED',
                httpStatus: 502,
                latencyMs: 120,
                attempts: 1,
                errorMessage: 'Upstream 502',
                payload: { eventType: 'credit.threshold_reached', percent: 75 },
                deliveredAt: null,
                createdAt: '2026-12-24T00:00:00Z',
              },
            ],
            nextCursor: null,
          });
        }
        return HttpResponse.json({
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
              payload: { eventType: 'meter.soft_cap_reached', meterSlug: 'outcomes' },
              deliveredAt: '2026-12-25T00:00:00Z',
              createdAt: '2026-12-25T00:00:00Z',
            },
          ],
          nextCursor: 'c2',
        });
      }),
      http.post(`${WEBHOOKS_URL}/deliveries/del-1/replay`, () => {
        replayed = true;
        return HttpResponse.json({ id: 'del-1', status: 'DELIVERED', attempts: 2 });
      }),
    );

    renderWithProviders(<WebhooksSubTab orgId="o1" />);
    expect(await screen.findByRole('cell', { name: 'meter.soft_cap_reached' })).toBeInTheDocument();

    // Check event filter checkbox and save
    await userEvent.click(screen.getByLabelText('meter.hard_cap_reached'));
    await userEvent.click(screen.getByRole('button', { name: /^save$/i }));
    await waitFor(() => expect(savedFilter).toEqual(['meter.hard_cap_reached']));

    // Send test webhook
    await userEvent.click(screen.getByRole('button', { name: /send test webhook/i }));
    expect(await screen.findByText('Delivered (200)')).toBeInTheDocument();
    expect(testCalled).toBe(true);

    // Inspect payload
    await userEvent.click(screen.getByRole('button', { name: /inspect/i }));
    expect(screen.getByText(/"outcomes"/)).toBeInTheDocument();

    // Replay delivery
    await userEvent.click(screen.getByRole('button', { name: /replay/i }));
    await waitFor(() => expect(replayed).toBe(true));

    // Load page 2
    await userEvent.click(screen.getByRole('button', { name: /load more/i }));
    expect(await screen.findByRole('cell', { name: 'credit.threshold_reached' })).toBeInTheDocument();
  });

  it('sends only dirty webhook fields so an untouched billingWebhookUrl does not block alert updates', async () => {
    let putBody: Record<string, unknown> | null = null;
    server.use(
      http.get(WEBHOOKS_URL, () =>
        HttpResponse.json({
          ...webhooksPayload,
          billingWebhookUrl: 'http://localhost:3000/webhooks/billing',
        }),
      ),
      http.put(WEBHOOKS_URL, async ({ request }) => {
        putBody = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(webhooksPayload);
      }),
    );

    renderWithProviders(<WebhooksSubTab orgId="o1" />);
    const alertUrl = await screen.findByLabelText(/alert webhook url/i);
    await userEvent.clear(alertUrl);
    await userEvent.type(alertUrl, 'https://example.com/alerts');
    await userEvent.click(screen.getByLabelText('credit.threshold_reached'));
    await userEvent.click(screen.getByRole('button', { name: /^save$/i }));

    await waitFor(() => expect(putBody).not.toBeNull());
    expect(putBody).toEqual({
      alertWebhookUrl: 'https://example.com/alerts',
      alertEventFilter: ['credit.threshold_reached'],
    });
    expect(putBody).not.toHaveProperty('billingWebhookUrl');
  });
});
