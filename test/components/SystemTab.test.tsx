import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { SystemTab } from '../../src/components/admin/AdminConsole/SystemTab';

const ENV_URL = 'http://test.local/api/admin/token-svc/system/env';
const KEYS_URL = 'http://test.local/api/admin/token-svc/system/admin-keys';

// Matches svc's SystemEnvDTO wire shape exactly (svc/src/token-svc/dto/system.dto.ts):
// { baseUrl, timeoutMs } — no usePerOrgKeys field exists on the real response
// (TOKUI-ARCH-003: the component used to read fields the producer never sends).
const MOCK_ENV = {
  baseUrl: 'http://token-svc.internal:3001',
  timeoutMs: 5000,
};

const MOCK_ADMIN_KEYS = [
  {
    id: 'key-1',
    keyPrefix: 'tok_adm_abc',
    name: 'Main admin key',
    scope: 'ADMIN',
    createdAt: '2026-01-01T00:00:00Z',
    lastUsedAt: '2026-05-01T00:00:00Z',
    revokedAt: null,
  },
  {
    id: 'key-2',
    keyPrefix: 'tok_adm_xyz',
    name: 'Rotated key',
    scope: 'ADMIN',
    createdAt: '2026-02-01T00:00:00Z',
    lastUsedAt: null,
    revokedAt: '2026-04-01T00:00:00Z',
  },
];

function seedSystem() {
  server.use(
    http.get(ENV_URL, () => HttpResponse.json(MOCK_ENV)),
    http.get(KEYS_URL, () => HttpResponse.json({ items: MOCK_ADMIN_KEYS })),
  );
}

describe('SystemTab — loading / error states', () => {
  it('shows loading state for env while pending', () => {
    server.use(
      http.get(ENV_URL, () => new Promise(() => { /* never resolves */ })),
      http.get(KEYS_URL, () => new Promise(() => { /* never resolves */ })),
    );

    renderWithProviders(<SystemTab />);

    const loadingEls = screen.getAllByText(/loading/i);
    expect(loadingEls.length).toBeGreaterThanOrEqual(1);
  });

  it('shows networkError role=alert when env GET returns 500', async () => {
    server.use(
      http.get(ENV_URL, () => HttpResponse.json({ message: 'fail' }, { status: 500 })),
      http.get(KEYS_URL, () => HttpResponse.json({ items: [] })),
    );

    renderWithProviders(<SystemTab />);

    await waitFor(() => {
      const alerts = screen.getAllByRole('alert');
      expect(alerts.length).toBeGreaterThanOrEqual(1);
      expect(alerts[0]).toHaveTextContent(/couldn't reach/i);
    });
  });

  it('shows networkError role=alert when admin-keys GET returns 500', async () => {
    server.use(
      http.get(ENV_URL, () => HttpResponse.json(MOCK_ENV)),
      http.get(KEYS_URL, () => HttpResponse.json({ message: 'fail' }, { status: 500 })),
    );

    renderWithProviders(<SystemTab />);

    await waitFor(() => {
      const alerts = screen.getAllByRole('alert');
      expect(alerts.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('shows empty state for admin keys when items array is empty', async () => {
    server.use(
      http.get(ENV_URL, () => HttpResponse.json(MOCK_ENV)),
      http.get(KEYS_URL, () => HttpResponse.json({ items: [] })),
    );

    renderWithProviders(<SystemTab />);

    await waitFor(() => {
      expect(screen.getByText(/nothing to show/i)).toBeInTheDocument();
    });
  });
});

describe('SystemTab — renders data from {items} envelope', () => {
  it('renders env info from the envelope', async () => {
    seedSystem();

    renderWithProviders(<SystemTab />);

    await waitFor(() => {
      expect(screen.getByText(MOCK_ENV.baseUrl)).toBeInTheDocument();
      expect(screen.getByText('5000ms')).toBeInTheDocument();
    });
  });

  it('renders admin keys from the {items} envelope', async () => {
    seedSystem();

    renderWithProviders(<SystemTab />);

    await waitFor(() => {
      expect(screen.getByText(/tok_adm_abc/)).toBeInTheDocument();
      expect(screen.getByText(/Main admin key/)).toBeInTheDocument();
      expect(screen.getByText(/tok_adm_xyz/)).toBeInTheDocument();
      expect(screen.getByText(/Rotated key/)).toBeInTheDocument();
    });
  });

  it('renders (revoked) label for revoked keys', async () => {
    seedSystem();

    renderWithProviders(<SystemTab />);

    await waitFor(() => {
      expect(screen.getByText(/\(revoked\)/i)).toBeInTheDocument();
    });
  });

  it('renders last-used label for keys with lastUsedAt', async () => {
    seedSystem();

    renderWithProviders(<SystemTab />);

    await waitFor(() => {
      expect(screen.getByText(/last used/i)).toBeInTheDocument();
    });
  });

  it('formats cross-org summary LLM, meter, and fee totals in USD', async () => {
    seedSystem();
    server.use(
      http.get('http://test.local/api/admin/token-svc/rating/cross-org-summary', () =>
        HttpResponse.json({
          from: '2026-12-01T00:00:00Z',
          to: '2027-01-01T00:00:00Z',
          orgCount: 1,
          llmTotalCents: '1250',
          meterTotalCents: '3400',
          feeTotalCents: '2900',
          totalCents: '200340',
          totalUsd: '$2003.40',
          totalCreditsMicro: '0',
          orgs: [
            {
              orgId: 'o1',
              orgName: 'Acme',
              llmTotalCents: '1250',
              meterTotalCents: '3400',
              feeTotalCents: '2900',
              totalCents: '200340',
              totalUsd: '$2003.40',
              totalCreditsMicro: '0',
            },
          ],
        }),
      ),
    );

    renderWithProviders(<SystemTab />);
    expect((await screen.findAllByText('$12.50')).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('$34.00').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('$29.00').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('$2,003.40').length).toBeGreaterThanOrEqual(2);
  });

  it('renders AiSettingsPanel inside SystemTab', async () => {
    seedSystem();
    server.use(
      http.get('http://test.local/api/admin/token-svc/ai/settings', () =>
        HttpResponse.json({
          enabled: true,
          provider: 'anthropic',
          model: 'claude-sonnet-4',
          baseUrl: null,
          hasApiKey: true,
          source: 'db',
          encryptionKeyConfigured: true,
        }),
      ),
    );

    renderWithProviders(<SystemTab />);
    expect(await screen.findByText('AI Copilot (BYOK)')).toBeInTheDocument();
    expect(screen.getByDisplayValue('claude-sonnet-4')).toBeInTheDocument();
  });
});
