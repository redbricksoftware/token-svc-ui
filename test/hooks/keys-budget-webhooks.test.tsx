import { describe, it, expect } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { makeWrapper } from '../test-utils';
import { useOrgApiKeys } from '../../src/hooks/admin/useOrgApiKeys';
import { useCreateOrgApiKey } from '../../src/hooks/admin/useCreateOrgApiKey';
import { useRevokeOrgApiKey } from '../../src/hooks/admin/useRevokeOrgApiKey';
import { useUpdateOrgWebhooks } from '../../src/hooks/admin/useUpdateOrgWebhooks';

const SCOPE = 'ORG' as const;

describe('keys/budget/webhooks hooks', () => {
  it('useOrgApiKeys returns items', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs/o1/api-keys', () =>
        HttpResponse.json({
          items: [
            {
              id: 'k1',
              orgId: 'o1',
              name: 'My Key',
              keyPrefix: 'kf_',
              scope: SCOPE,
              lastUsedAt: null,
              revokedAt: null,
              createdAt: '2026-05-09T00:00:00Z',
            },
          ],
        }),
      ),
    );
    const { result } = renderHook(() => useOrgApiKeys('o1'), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.items).toHaveLength(1);
    expect(result.current.data?.items[0]!.name).toBe('My Key');
  });

  it('useCreateOrgApiKey POSTs and returns plaintext', async () => {
    let bodySeen: unknown = null;
    server.use(
      http.post('http://test.local/api/admin/token-svc/orgs/o1/api-keys', async ({ request }) => {
        bodySeen = await request.json();
        return HttpResponse.json({
          id: 'k2',
          keyPrefix: 'kf_',
          plaintext: 'kf_supersecret',
          name: 'New Key',
          scope: SCOPE,
          createdAt: '2026-05-09T00:00:00Z',
        });
      }),
    );
    const { result } = renderHook(() => useCreateOrgApiKey('o1'), { wrapper: makeWrapper() });
    let data: unknown;
    await act(async () => {
      data = await result.current.mutateAsync({ name: 'New Key' });
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(bodySeen).toEqual({ name: 'New Key' });
    expect((data as { plaintext: string }).plaintext).toBe('kf_supersecret');
  });

  it('useRevokeOrgApiKey DELETEs', async () => {
    let deletedUrl = '';
    server.use(
      http.delete('http://test.local/api/admin/token-svc/orgs/o1/api-keys/k3', ({ request }) => {
        deletedUrl = request.url;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { result } = renderHook(() => useRevokeOrgApiKey('o1'), { wrapper: makeWrapper() });
    await act(async () => {
      await result.current.mutateAsync({ keyId: 'k3' });
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(deletedUrl).toContain('/api-keys/k3');
  });

  it('useUpdateOrgWebhooks PUTs body', async () => {
    let bodySeen: unknown = null;
    server.use(
      http.put('http://test.local/api/admin/token-svc/orgs/o1/webhooks', async ({ request }) => {
        bodySeen = await request.json();
        return HttpResponse.json({
          orgId: 'o1',
          alertWebhookUrl: 'https://example.com/alert',
          alertWebhookConfigured: true,
          billingWebhookUrl: null,
          billingWebhookConfigured: false,
          emailRecipients: [],
          billingExportDayOfMonth: 1,
        });
      }),
    );
    const { result } = renderHook(() => useUpdateOrgWebhooks('o1'), { wrapper: makeWrapper() });
    await act(async () => {
      await result.current.mutateAsync({ alertWebhookUrl: 'https://example.com/alert' });
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(bodySeen).toEqual({ alertWebhookUrl: 'https://example.com/alert' });
  });

  it('empty-id hooks do NOT throw at hook-call time; mutateAsync rejects instead', async () => {
    // Guards have moved into mutationFn — all hooks must be callable unconditionally.
    const { result: r1 } = renderHook(() => useCreateOrgApiKey(''), { wrapper: makeWrapper() });
    expect(r1.current).toBeDefined();
    await expect(r1.current.mutateAsync({ name: 'x' })).rejects.toThrow(/cannot be empty/);

    const { result: r2 } = renderHook(() => useRevokeOrgApiKey(''), { wrapper: makeWrapper() });
    expect(r2.current).toBeDefined();
    await expect(r2.current.mutateAsync({ keyId: 'k1' })).rejects.toThrow(/cannot be empty/);

    const { result: r3 } = renderHook(() => useUpdateOrgWebhooks(''), { wrapper: makeWrapper() });
    expect(r3.current).toBeDefined();
    await expect(r3.current.mutateAsync({ alertWebhookUrl: 'https://example.com' })).rejects.toThrow(/cannot be empty/);
  });

});
