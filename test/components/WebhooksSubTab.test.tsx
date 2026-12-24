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
    expect(putBodies[0]).toMatchObject({ alertWebhookUrl: null, billingWebhookUrl: null, emailRecipients: ['ops@example.com'] });
  });
});
