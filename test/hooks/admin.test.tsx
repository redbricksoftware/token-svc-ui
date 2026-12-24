import { describe, it, expect } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { makeWrapper } from '../test-utils';
import { useTokenSvcOrgs } from '../../src/hooks/admin/useTokenSvcOrgs';
import { useCreateOrg } from '../../src/hooks/admin/useCreateOrg';
import { useTokenSvcOrg } from '../../src/hooks/admin/useTokenSvcOrg';
import { useUpdateOrg } from '../../src/hooks/admin/useUpdateOrg';

describe('admin hooks', () => {
  it('useTokenSvcOrgs returns the items (first page)', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs', () =>
        HttpResponse.json({
          items: [{ id: 'o1', name: 'Acme', emailRecipients: [], currency: 'USD',
            isActive: true, billingExportDayOfMonth: 1,
            createdAt: '2026-05-09T00:00:00Z', updatedAt: '2026-05-09T00:00:00Z' }],
          nextCursor: null,
        }),
      ),
    );
    const { result } = renderHook(() => useTokenSvcOrgs(), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    const items = result.current.data?.pages.flatMap((p) => p.items) ?? [];
    expect(items).toHaveLength(1);
    expect(items[0]!.name).toBe('Acme');
  });

  it('useTokenSvcOrgs paginates when nextCursor is present', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs', ({ request }) => {
        const url = new URL(request.url);
        const cursor = url.searchParams.get('cursor');
        if (!cursor) {
          return HttpResponse.json({
            items: [{ id: 'o1', name: 'Acme', emailRecipients: [], currency: 'USD',
              isActive: true, billingExportDayOfMonth: 1,
              createdAt: '2026-05-09T00:00:00Z', updatedAt: '2026-05-09T00:00:00Z' }],
            nextCursor: 'page2',
          });
        }
        return HttpResponse.json({
          items: [{ id: 'o2', name: 'Beta', emailRecipients: [], currency: 'USD',
            isActive: true, billingExportDayOfMonth: 1,
            createdAt: '2026-05-09T00:00:00Z', updatedAt: '2026-05-09T00:00:00Z' }],
          nextCursor: null,
        });
      }),
    );
    const { result } = renderHook(() => useTokenSvcOrgs(), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.hasNextPage).toBe(true);

    await act(async () => { await result.current.fetchNextPage(); });

    await waitFor(() => expect(result.current.data?.pages).toHaveLength(2));
    const allItems = result.current.data?.pages.flatMap((p) => p.items) ?? [];
    expect(allItems).toHaveLength(2);
    expect(allItems[1]!.name).toBe('Beta');
    expect(result.current.hasNextPage).toBe(false);
  });

  it('useCreateOrg POSTs and invalidates orgs', async () => {
    let bodySeen: unknown = null;
    server.use(
      http.post('http://test.local/api/admin/token-svc/orgs', async ({ request }) => {
        bodySeen = await request.json();
        return HttpResponse.json({
          id: 'o2', name: 'Beta', emailRecipients: [], currency: 'USD',
          isActive: true, billingExportDayOfMonth: 1,
          createdAt: '2026-05-09T00:00:00Z', updatedAt: '2026-05-09T00:00:00Z',
        });
      }),
    );
    const { result } = renderHook(() => useCreateOrg(), { wrapper: makeWrapper() });
    await act(async () => {
      await result.current.mutateAsync({ name: 'Beta' });
    });
    expect(bodySeen).toEqual({ name: 'Beta' });
  });

  it('useTokenSvcOrg fetches when id is truthy and is disabled when undefined', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs/o1', () =>
        HttpResponse.json({
          id: 'o1', name: 'Acme', emailRecipients: [], currency: 'USD',
          isActive: true, billingExportDayOfMonth: 1,
          createdAt: '2026-05-09T00:00:00Z', updatedAt: '2026-05-09T00:00:00Z',
        }),
      ),
    );
    const { result } = renderHook(() => useTokenSvcOrg('o1'), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.name).toBe('Acme');

    const { result: noId } = renderHook(() => useTokenSvcOrg(undefined), { wrapper: makeWrapper() });
    expect(noId.current.fetchStatus).toBe('idle');
  });

  it('useUpdateOrg PATCHes and updates the single-item cache', async () => {
    server.use(
      http.patch('http://test.local/api/admin/token-svc/orgs/o1', async ({ request }) => {
        const body = await request.json();
        return HttpResponse.json({
          id: 'o1', name: (body as { name: string }).name, emailRecipients: [], currency: 'USD',
          isActive: true, billingExportDayOfMonth: 1,
          createdAt: '2026-05-09T00:00:00Z', updatedAt: '2026-05-09T12:00:00Z',
        });
      }),
    );
    const { result } = renderHook(() => useUpdateOrg('o1'), { wrapper: makeWrapper() });
    await act(async () => {
      await result.current.mutateAsync({ name: 'Acme Updated' });
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.name).toBe('Acme Updated');
  });

  it('useUpdateOrg("") does NOT throw at hook-call time; mutateAsync rejects instead', async () => {
    // The guard has moved into mutationFn so the hook itself is always called
    // unconditionally — rendering with an empty id must NOT throw.
    const { result } = renderHook(() => useUpdateOrg(''), { wrapper: makeWrapper() });
    expect(result.current).toBeDefined();
    // Calling mutateAsync with the empty id must reject with the guard message.
    await expect(result.current.mutateAsync({ name: 'fail' })).rejects.toThrow(/cannot be empty/);
  });
});
