import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { KeysSubTab } from '../../src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/KeysSubTab';

const KEYS_URL = 'http://test.local/api/admin/token-svc/orgs/o1/api-keys';

function seedKeys() {
  server.use(
    http.get(KEYS_URL, () =>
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
}

describe('KeysSubTab — loading / error / empty states', () => {
  it('shows loading state while data is pending', async () => {
    server.use(
      http.get(KEYS_URL, () => new Promise(() => { /* never resolves */ })),
    );

    renderWithProviders(<KeysSubTab orgId="o1" />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('shows networkError when the GET fails', async () => {
    server.use(
      http.get(KEYS_URL, () => HttpResponse.json({ message: 'fail' }, { status: 500 })),
    );

    renderWithProviders(<KeysSubTab orgId="o1" />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/couldn't reach/i);
    });
  });

  it('shows empty state when no keys', async () => {
    server.use(
      http.get(KEYS_URL, () => HttpResponse.json({ items: [] })),
    );

    renderWithProviders(<KeysSubTab orgId="o1" />);

    await waitFor(() => {
      expect(screen.getByText(/nothing to show/i)).toBeInTheDocument();
    });
  });
});

describe('KeysSubTab — issue key failure', () => {
  it('surfaces role=alert when create POST returns 500', async () => {
    seedKeys();
    server.use(
      http.post(KEYS_URL, () =>
        HttpResponse.json({ message: 'Key creation failed' }, { status: 500 }),
      ),
    );

    renderWithProviders(<KeysSubTab orgId="o1" />);

    // Wait for list to render — wait for the Revoke button which only appears when keys are loaded
    await screen.findByRole('button', { name: /revoke/i });

    const labelInput = screen.getByRole('textbox');
    await userEvent.type(labelInput, 'test-key');
    await userEvent.click(screen.getByRole('button', { name: /issue key/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/key creation failed|couldn't save|network error/i);
    });
  });
});

describe('KeysSubTab — copy plaintext key', () => {
  let clipboardSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    clipboardSpy = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: clipboardSpy },
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calls navigator.clipboard.writeText with the full plaintext key', async () => {
    seedKeys();
    server.use(
      http.post(KEYS_URL, () =>
        HttpResponse.json({
          id: 'k2',
          orgId: 'o1',
          name: 'new-key',
          keyPrefix: 'kf_test_xyz',
          scope: 'WRITE',
          plaintext: 'kf_test_xyz_FULL_SECRET_KEY_VALUE',
          revokedAt: null,
        }),
      ),
    );

    renderWithProviders(<KeysSubTab orgId="o1" />);

    // Wait for list to render — Revoke button only appears when keys data is loaded
    await screen.findByRole('button', { name: /revoke/i });

    const labelInput = screen.getByRole('textbox');
    await userEvent.type(labelInput, 'new-key');
    await userEvent.click(screen.getByRole('button', { name: /issue key/i }));

    // After issuance, the plaintext banner should appear
    await waitFor(() => {
      expect(screen.getByText(/copy this key now/i)).toBeInTheDocument();
    });

    // Click copy
    await userEvent.click(screen.getByRole('button', { name: /copy/i }));

    await waitFor(() => {
      expect(clipboardSpy).toHaveBeenCalledWith('kf_test_xyz_FULL_SECRET_KEY_VALUE');
    });

    // Button should now show "Copied" (transient affordance — NOT "Saved")
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /copied/i })).toBeInTheDocument();
    });
  });

  it('does NOT write keyPrefix to clipboard — only the full plaintext', async () => {
    seedKeys();
    server.use(
      http.post(KEYS_URL, () =>
        HttpResponse.json({
          id: 'k3',
          orgId: 'o1',
          name: 'another-key',
          keyPrefix: 'kf_test_short',
          scope: 'WRITE',
          plaintext: 'kf_test_short_FULL_PLAINTEXT_12345',
          revokedAt: null,
        }),
      ),
    );

    renderWithProviders(<KeysSubTab orgId="o1" />);
    await screen.findByRole('button', { name: /revoke/i });

    const labelInput = screen.getByRole('textbox');
    await userEvent.type(labelInput, 'another-key');
    await userEvent.click(screen.getByRole('button', { name: /issue key/i }));

    await waitFor(() => {
      expect(screen.getByText(/copy this key now/i)).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole('button', { name: /copy/i }));

    await waitFor(() => {
      expect(clipboardSpy).toHaveBeenCalledWith('kf_test_short_FULL_PLAINTEXT_12345');
      // Must NOT be called with the short prefix
      expect(clipboardSpy).not.toHaveBeenCalledWith('kf_test_short');
    });
  });

  it('surfaces a role=alert when the clipboard write rejects (no plaintext leak)', async () => {
    // Simulate permission-denied / insecure-context clipboard rejection.
    clipboardSpy.mockRejectedValueOnce(new Error('NotAllowedError'));
    seedKeys();
    server.use(
      http.post(KEYS_URL, () =>
        HttpResponse.json({
          id: 'k4',
          orgId: 'o1',
          name: 'fail-key',
          keyPrefix: 'kf_test_fail',
          scope: 'WRITE',
          plaintext: 'kf_test_fail_SECRET_PLAINTEXT_VALUE',
          revokedAt: null,
        }),
      ),
    );

    renderWithProviders(<KeysSubTab orgId="o1" />);
    await screen.findByRole('button', { name: /revoke/i });

    const labelInput = screen.getByRole('textbox');
    await userEvent.type(labelInput, 'fail-key');
    await userEvent.click(screen.getByRole('button', { name: /issue key/i }));

    await waitFor(() => {
      expect(screen.getByText(/copy this key now/i)).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole('button', { name: /copy/i }));

    // A role=alert should surface the copy-failure message.
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/couldn't copy/i);
    });

    // The button must NOT flip to "Copied" since the write failed.
    expect(screen.queryByRole('button', { name: /copied/i })).not.toBeInTheDocument();
  });
});

describe('KeysSubTab — revoke', () => {
  it('says which key could not be revoked and why, until the next try succeeds', async () => {
    seedKeys();
    let refuse = true;
    server.use(
      http.delete(`${KEYS_URL}/k1`, () =>
        refuse
          ? HttpResponse.json({ message: 'Only an owner may revoke this key' }, { status: 403 })
          : new HttpResponse(null, { status: 204 }),
      ),
    );
    renderWithProviders(<KeysSubTab orgId="o1" />);
    await userEvent.click(await screen.findByRole('button', { name: /revoke/i }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent("Couldn't revoke My key. Only an owner may revoke this key");

    refuse = false;
    await userEvent.click(screen.getByRole('button', { name: /revoke/i }));
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  });

  it('dismisses the one-time plaintext banner when that newly issued key is revoked', async () => {
    const list = [
      {
        id: 'k2',
        orgId: 'o1',
        name: 'leaked-test-key',
        keyPrefix: 'tok_live_leak',
        scope: 'WRITE',
        createdAt: '2026-05-01T00:00:00Z',
        revokedAt: null,
      },
    ];
    let issuedOnce = false;
    server.use(
      http.get(KEYS_URL, () => HttpResponse.json({ items: issuedOnce ? list : [] })),
      http.post(KEYS_URL, () => {
        issuedOnce = true;
        return HttpResponse.json({
          id: 'k2',
          orgId: 'o1',
          name: 'leaked-test-key',
          keyPrefix: 'tok_live_leak',
          scope: 'WRITE',
          plaintext: 'tok_live_leak_SECRET_VALUE',
          revokedAt: null,
        });
      }),
      http.delete(`${KEYS_URL}/k2`, () => new HttpResponse(null, { status: 204 })),
    );

    renderWithProviders(<KeysSubTab orgId="o1" />);
    const labelInput = await screen.findByRole('textbox');
    await userEvent.type(labelInput, 'leaked-test-key');
    await userEvent.click(screen.getByRole('button', { name: /issue key/i }));

    expect(await screen.findByText(/copy this key now/i)).toBeInTheDocument();
    await userEvent.click(await screen.findByRole('button', { name: /revoke/i }));
    await waitFor(() => expect(screen.queryByText(/copy this key now/i)).not.toBeInTheDocument());
  });
});
