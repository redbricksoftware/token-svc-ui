import { http, HttpResponse } from 'msw';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AiProposalCard } from '../../src/components/ai/AiProposalCard';
import { AiSettingsPanel } from '../../src/components/ai/AiSettingsPanel';
import { TokenAssistantDrawer } from '../../src/components/ai/TokenAssistantDrawer';
import type { AiProposalDTO } from '../../src/types/ai';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';

const BASE = 'http://test.local/api';

const SAMPLE_PROPOSAL: AiProposalDTO = {
  id: 'prop-123',
  action: 'credit_grant',
  status: 'pending_confirmation',
  targetOrgId: 'org-1',
  summary: 'Grant 500 promo credits to Acme Corp',
  dryRunDiff: { deltaCredits: { credits: '500', microCredits: '500000000' } },
  createdAt: new Date().toISOString(),
  expiresAt: new Date(Date.now() + 10 * 60_000).toISOString(),
  confirmEndpoint: '/v1/admin/ai/proposals/prop-123/confirm',
  cancelEndpoint: '/v1/admin/ai/proposals/prop-123',
};

describe('AI Copilot UI components', () => {
  it('AiProposalCard confirms and executes an action only on explicit click', async () => {
    const user = userEvent.setup();
    const onResolved = vi.fn();
    let confirmed = false;
    server.use(
      http.post(`${BASE}/admin/token-svc/ai/proposals/prop-123/confirm`, () => {
        confirmed = true;
        return HttpResponse.json({
          proposalId: 'prop-123',
          action: 'credit_grant',
          status: 'executed',
          result: { grantId: 'g-1' },
        });
      }),
    );

    renderWithProviders(<AiProposalCard proposal={SAMPLE_PROPOSAL} onResolved={onResolved} />);
    expect(screen.getByText(/Grant 500 promo credits/)).toBeInTheDocument();
    expect(confirmed).toBe(false);

    await user.click(screen.getByRole('button', { name: /Confirm & Execute/i }));
    await waitFor(() => expect(confirmed).toBe(true));
    expect(screen.getByText(/executed/i)).toBeInTheDocument();
    expect(onResolved).toHaveBeenCalledWith('executed', { grantId: 'g-1' });
  });

  it('AiProposalCard cancels a pending proposal', async () => {
    const user = userEvent.setup();
    server.use(
      http.delete(`${BASE}/admin/token-svc/ai/proposals/prop-123`, () =>
        HttpResponse.json({ proposalId: 'prop-123', status: 'cancelled' }),
      ),
    );

    renderWithProviders(<AiProposalCard proposal={SAMPLE_PROPOSAL} />);
    await user.click(screen.getByRole('button', { name: /^Cancel$/i }));
    await waitFor(() => expect(screen.getByText(/cancelled/i)).toBeInTheDocument());
  });

  it('AiSettingsPanel renders masked key status and updates settings without leaking secrets', async () => {
    const user = userEvent.setup();
    let savedBody: Record<string, unknown> | null = null;
    server.use(
      http.get(`${BASE}/admin/token-svc/ai/settings`, () =>
        HttpResponse.json({
          enabled: true,
          configured: true,
          source: 'db',
          provider: 'anthropic',
          model: 'claude-sonnet-4',
          hasApiKey: true,
          baseUrl: null,
          mcpEnabled: false,
          encryptionKeyConfigured: true,
          updatedAt: '2026-12-25T12:00:00.000Z',
        }),
      ),
      http.put(`${BASE}/admin/token-svc/ai/settings`, async ({ request }) => {
        savedBody = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({
          enabled: true,
          configured: true,
          source: 'db',
          provider: 'openai',
          model: 'gpt-4o-mini',
          hasApiKey: true,
          baseUrl: null,
          mcpEnabled: false,
          encryptionKeyConfigured: true,
          updatedAt: '2026-12-25T12:05:00.000Z',
        });
      }),
    );

    renderWithProviders(<AiSettingsPanel />);
    await waitFor(() => expect(screen.getByText(/Configured/)).toBeInTheDocument());

    await user.selectOptions(screen.getByLabelText(/Provider/i), 'openai');
    const modelInput = screen.getByLabelText(/Model/i);
    await user.clear(modelInput);
    await user.type(modelInput, 'gpt-4o-mini');
    await user.click(screen.getByRole('button', { name: /Save AI Settings/i }));

    await waitFor(() => expect(screen.getByText(/AI settings saved/i)).toBeInTheDocument());
    expect(savedBody).toMatchObject({ enabled: true, provider: 'openai', model: 'gpt-4o-mini' });
    // Did not resend an empty apiKey (keeps existing encrypted key intact)
    expect(savedBody).not.toHaveProperty('apiKey');
  });

  it('AiSettingsPanel uses autoComplete="new-password" and handles save/clear rejections gracefully', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${BASE}/admin/token-svc/ai/settings`, () =>
        HttpResponse.json({
          enabled: true,
          configured: true,
          source: 'db',
          provider: 'anthropic',
          model: 'claude-sonnet-4',
          hasApiKey: true,
          baseUrl: null,
          mcpEnabled: false,
          encryptionKeyConfigured: true,
          updatedAt: '2026-12-25T12:00:00.000Z',
        }),
      ),
      http.put(`${BASE}/admin/token-svc/ai/settings`, () =>
        HttpResponse.json({ message: 'Server error' }, { status: 500 }),
      ),
    );

    renderWithProviders(<AiSettingsPanel />);
    await waitFor(() => expect(screen.getByText(/Configured/)).toBeInTheDocument());

    const keyInput = screen.getByPlaceholderText(/leave blank to keep existing key/i);
    expect(keyInput.getAttribute('autocomplete')).toBe('new-password');

    await user.click(screen.getByRole('button', { name: /Save AI Settings/i }));
    await waitFor(() => expect(screen.getByText(/500|Server error|Failed|Request/i)).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: /Clear key/i }));
    await waitFor(() => expect(screen.getByRole('button', { name: /Save AI Settings/i })).toBeEnabled());
  });

  it('TokenAssistantDrawer disables input when AI status is disabled', async () => {
    server.use(
      http.get(`${BASE}/token-svc/ai/status`, () =>
        HttpResponse.json({
          enabled: false,
          configured: false,
          provider: null,
          model: null,
          mcpEnabled: false,
        }),
      ),
    );

    renderWithProviders(<TokenAssistantDrawer mode="org" open onClose={() => undefined} />);
    await waitFor(() => expect(screen.getByText(/currently disabled or not configured/i)).toBeInTheDocument());
    expect(screen.getByPlaceholderText(/AI assistant disabled/i)).toBeDisabled();
  });

  it('TokenAssistantDrawer returns null when closed and shows header/close in admin mode when enabled', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    server.use(
      http.get(`${BASE}/token-svc/ai/status`, () =>
        HttpResponse.json({
          enabled: true,
          configured: true,
          provider: 'anthropic',
          model: 'claude-sonnet-4',
          mcpEnabled: true,
        }),
      ),
      http.post(`${BASE}/admin/token-svc/ai/chat`, () =>
        new HttpResponse(
          'data: {"type":"start","messageId":"m1"}\n\ndata: {"type":"text-start","id":"t1"}\n\ndata: {"type":"text-delta","id":"t1","delta":"Hello from copilot"}\n\ndata: {"type":"text-end","id":"t1"}\n\ndata: {"type":"finish"}\n\n',
          {
            headers: {
              'content-type': 'text/event-stream',
              'x-vercel-ai-ui-message-stream': 'v1',
            },
          },
        ),
      ),
    );

    const { unmount } = renderWithProviders(
      <TokenAssistantDrawer mode="admin" open={false} onClose={onClose} />,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    unmount();

    renderWithProviders(<TokenAssistantDrawer mode="admin" open onClose={onClose} title="Custom Copilot" />);
    expect(screen.getByRole('dialog', { name: 'Custom Copilot' })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('anthropic/claude-sonnet-4')).toBeInTheDocument());

    const input = screen.getByPlaceholderText(/Ask about usage/i);
    await user.type(input, 'Check balance');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(screen.getByText('Check balance')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
