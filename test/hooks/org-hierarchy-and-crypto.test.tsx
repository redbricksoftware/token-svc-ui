import { describe, it, expect } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { makeWrapper } from '../test-utils';
import {
  useOrgTree,
  useOrgDescendants,
  useReparentOrg,
} from '../../src/hooks/admin/useOrgHierarchy';
import {
  useOrgEncryptionKey,
  useRotateOrgEncryptionKey,
} from '../../src/hooks/admin/useOrgEncryptionKey';

const BASE = 'http://test.local/api/admin/token-svc/orgs/o1';

describe('org hierarchy hooks', () => {
  it('useOrgTree fetches org tree when orgId is set and stays idle when undefined', async () => {
    server.use(
      http.get(`${BASE}/tree`, () =>
        HttpResponse.json({
          id: 'o1',
          name: 'Root Corp',
          parentOrgId: null,
          rootOrgId: 'o1',
          depth: 0,
          billingMode: 'INDEPENDENT',
          billingOrgId: 'o1',
          creditPoolMode: 'ISOLATED',
          creditPoolOrgId: 'o1',
          erpEntityCode: null,
          costCenterCode: null,
          externalBillingId: null,
          emailRecipients: [],
          currency: 'USD',
          isActive: true,
          billingExportDayOfMonth: 1,
          createdAt: '2026-05-01T00:00:00Z',
          updatedAt: '2026-05-01T00:00:00Z',
          children: [
            {
              id: 'o2',
              name: 'Child Corp',
              parentOrgId: 'o1',
              rootOrgId: 'o1',
              depth: 1,
              billingMode: 'ROLL_UP_TO_PARENT',
              billingOrgId: 'o1',
              creditPoolMode: 'SHARED_WITH_PARENT',
              creditPoolOrgId: 'o1',
              erpEntityCode: null,
              costCenterCode: null,
              externalBillingId: null,
              emailRecipients: [],
              currency: 'USD',
              isActive: true,
              billingExportDayOfMonth: 1,
              createdAt: '2026-05-01T00:00:00Z',
              updatedAt: '2026-05-01T00:00:00Z',
              children: [],
            },
          ],
        }),
      ),
    );

    const { result } = renderHook(() => useOrgTree('o1'), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.name).toBe('Root Corp');
    expect(result.current.data?.children).toHaveLength(1);

    const { result: idle } = renderHook(() => useOrgTree(undefined), { wrapper: makeWrapper() });
    expect(idle.current.fetchStatus).toBe('idle');
  });

  it('useOrgDescendants fetches descendants envelope and stays idle when undefined', async () => {
    server.use(
      http.get(`${BASE}/descendants`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'o2',
              name: 'Subsidiary',
              parentOrgId: 'o1',
              rootOrgId: 'o1',
              depth: 1,
              relativeDepth: 1,
              billingMode: 'ROLL_UP_TO_PARENT',
              billingOrgId: 'o1',
              creditPoolMode: 'SHARED_WITH_PARENT',
              creditPoolOrgId: 'o1',
              erpEntityCode: null,
              costCenterCode: null,
              externalBillingId: null,
              isActive: true,
            },
          ],
          nextCursor: null,
        }),
      ),
    );

    const { result } = renderHook(() => useOrgDescendants('o1'), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.items).toHaveLength(1);
    expect(result.current.data?.items[0]!.name).toBe('Subsidiary');

    const { result: idle } = renderHook(() => useOrgDescendants(undefined), { wrapper: makeWrapper() });
    expect(idle.current.fetchStatus).toBe('idle');
  });

  it('useReparentOrg POSTs parentOrgId and guards empty orgId', async () => {
    let bodySeen: unknown = null;
    server.use(
      http.post(`${BASE}/reparent`, async ({ request }) => {
        bodySeen = await request.json();
        return HttpResponse.json({
          id: 'o1',
          name: 'Acme',
          parentOrgId: 'parent-1',
          depth: 1,
          emailRecipients: [],
          currency: 'USD',
          isActive: true,
          billingExportDayOfMonth: 1,
          createdAt: '2026-05-01T00:00:00Z',
          updatedAt: '2026-05-02T00:00:00Z',
        });
      }),
    );

    const { result } = renderHook(() => useReparentOrg('o1'), { wrapper: makeWrapper() });
    await act(async () => {
      await result.current.mutateAsync({ parentOrgId: 'parent-1' });
    });
    expect(bodySeen).toEqual({ parentOrgId: 'parent-1' });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.parentOrgId).toBe('parent-1');

    const { result: empty } = renderHook(() => useReparentOrg(''), { wrapper: makeWrapper() });
    await expect(empty.current.mutateAsync({ parentOrgId: null })).rejects.toThrow(/cannot be empty/);
  });
});

describe('org encryption key hooks', () => {
  it('useOrgEncryptionKey fetches status and stays idle when undefined', async () => {
    server.use(
      http.get(`${BASE}/encryption-key`, () =>
        HttpResponse.json({
          orgId: 'o1',
          keyVersion: 2,
          kekId: 'kek-prod-1',
          status: 'active',
          createdAt: '2026-05-01T00:00:00Z',
          rotatedAt: '2026-06-01T00:00:00Z',
        }),
      ),
    );

    const { result } = renderHook(() => useOrgEncryptionKey('o1'), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.keyVersion).toBe(2);
    expect(result.current.data?.kekId).toBe('kek-prod-1');

    const { result: idle } = renderHook(() => useOrgEncryptionKey(undefined), { wrapper: makeWrapper() });
    expect(idle.current.fetchStatus).toBe('idle');
  });

  it('useRotateOrgEncryptionKey POSTs rotate endpoint and guards empty orgId', async () => {
    let called = false;
    server.use(
      http.post(`${BASE}/encryption-key/rotate`, () => {
        called = true;
        return HttpResponse.json({
          orgId: 'o1',
          keyVersion: 3,
          kekId: 'kek-prod-1',
          status: 'active',
          createdAt: '2026-05-01T00:00:00Z',
          rotatedAt: '2026-07-01T00:00:00Z',
        });
      }),
    );

    const { result } = renderHook(() => useRotateOrgEncryptionKey('o1'), { wrapper: makeWrapper() });
    await act(async () => {
      await result.current.mutateAsync();
    });
    expect(called).toBe(true);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.keyVersion).toBe(3);

    const { result: empty } = renderHook(() => useRotateOrgEncryptionKey(''), { wrapper: makeWrapper() });
    await expect(empty.current.mutateAsync()).rejects.toThrow(/cannot be empty/);
  });
});
