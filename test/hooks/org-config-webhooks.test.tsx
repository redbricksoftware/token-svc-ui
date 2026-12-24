import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { makeWrapper } from '../test-utils';
import { useOrgWebhooks } from '../../src/hooks/admin/useOrgWebhooks';

/**
 * Capture every URL MSW sees during `run`, then deregister the spy. The
 * enabled-guard (don't fetch with an empty/foreign org segment) is the real
 * safety property — asserting fetchStatus 'idle' is a proxy; this affirmatively
 * proves no HTTP call left the client (finding 04-F4).
 */
async function captureRequests(run: () => void | Promise<void>): Promise<string[]> {
  const calls: string[] = [];
  const onRequest = ({ request }: { request: Request }) => {
    calls.push(request.url);
  };
  server.events.on('request:start', onRequest);
  try {
    await run();
  } finally {
    server.events.removeListener('request:start', onRequest);
  }
  return calls;
}

const WEBHOOKS_RESPONSE = {
  orgId: 'o1',
  alertWebhookUrl: 'https://hooks.example.com/alert',
  alertWebhookConfigured: true,
  billingWebhookUrl: null,
  billingWebhookConfigured: false,
  emailRecipients: ['ops@acme.com'],
  billingExportDayOfMonth: 1,
};

describe('useOrgWebhooks', () => {
  it('fetches from the correct URL and parses the DTO shape', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs/o1/webhooks', () =>
        HttpResponse.json(WEBHOOKS_RESPONSE),
      ),
    );

    const { result } = renderHook(() => useOrgWebhooks('o1'), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.orgId).toBe('o1');
    expect(result.current.data?.alertWebhookUrl).toBe('https://hooks.example.com/alert');
    expect(result.current.data?.alertWebhookConfigured).toBe(true);
    expect(result.current.data?.billingWebhookUrl).toBeNull();
    expect(result.current.data?.billingWebhookConfigured).toBe(false);
    expect(result.current.data?.emailRecipients).toEqual(['ops@acme.com']);
    expect(result.current.data?.billingExportDayOfMonth).toBe(1);
  });

  it('is disabled (idle) and issues no request when orgId is empty', async () => {
    let fetchStatus = '';
    const calls = await captureRequests(() => {
      const { result } = renderHook(() => useOrgWebhooks(''), { wrapper: makeWrapper() });
      fetchStatus = result.current.fetchStatus;
    });
    expect(fetchStatus).toBe('idle');
    expect(calls).toEqual([]);
  });

  it('is disabled (idle) and issues no request when orgId is undefined', async () => {
    let fetchStatus = '';
    const calls = await captureRequests(() => {
      const { result } = renderHook(() => useOrgWebhooks(undefined), { wrapper: makeWrapper() });
      fetchStatus = result.current.fetchStatus;
    });
    expect(fetchStatus).toBe('idle');
    expect(calls).toEqual([]);
  });
});
