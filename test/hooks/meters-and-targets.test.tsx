import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { renderHook, waitFor, act } from '@testing-library/react';
import { server } from '../setup';
import { makeWrapper } from '../test-utils';
import { useMeters, useCreateMeter, useMeterRateCards } from '../../src/hooks/admin/useMeters';
import { useOrgFeeSchedules, useOrgMeterCaps } from '../../src/hooks/admin/useFeesAndCaps';
import { useBillingTargets, useBillingSubmissions } from '../../src/hooks/admin/useBillingTargets';
import { useVoidMeterEvent } from '../../src/hooks/admin/useMeterEventsAndSummary';
import { useCreditPeg } from '../../src/hooks/admin/useCreditPeg';
import { useCreditRateCards } from '../../src/hooks/admin/useCreditRateCards';
import { useOrgCreditPolicy } from '../../src/hooks/admin/useOrgCreditPolicy';
import { MeterAggregationENUM } from '../../src/types';

const BASE = 'http://test.local/api';

describe('meters, fees, caps, billing targets, and credit hooks', () => {
  it('fetches meters and creates a meter', async () => {
    server.use(
      http.get(`${BASE}/admin/token-svc/meters`, () =>
        HttpResponse.json({
          items: [{ id: 'm1', slug: 'seats', displayName: 'Seats', unit: 'seat', aggregation: 'UNIQUE_COUNT', description: null, isActive: true, createdAt: '', updatedAt: '' }],
          nextCursor: null,
        }),
      ),
      http.post(`${BASE}/admin/token-svc/meters`, async ({ request }) => {
        const body = await request.json() as Record<string, unknown>;
        return HttpResponse.json({ id: 'm2', ...body, description: null, isActive: true, createdAt: '', updatedAt: '' });
      }),
    );

    const wrapper = makeWrapper();
    const { result: list } = renderHook(() => useMeters(), { wrapper });
    await waitFor(() => expect(list.current.isSuccess).toBe(true));
    expect(list.current.data?.items[0]?.slug).toBe('seats');

    const { result: create } = renderHook(() => useCreateMeter(), { wrapper });
    await act(async () => {
      const created = await create.current.mutateAsync({
        slug: 'storage-gb',
        displayName: 'Storage GB',
        unit: 'gb-month',
        aggregation: MeterAggregationENUM.MAX,
      });
      expect(created.id).toBe('m2');
    });
  });

  it('fetches meter rate cards, fee schedules, and meter caps', async () => {
    server.use(
      http.get(`${BASE}/admin/token-svc/meters/m1/rate-cards`, () =>
        HttpResponse.json({ items: [{ id: 'rc1', version: '1.0' }], nextCursor: null }),
      ),
      http.get(`${BASE}/admin/token-svc/orgs/o1/fee-schedules`, () =>
        HttpResponse.json({ items: [{ id: 'f1', sku: 'platform:base' }], nextCursor: null }),
      ),
      http.get(`${BASE}/admin/token-svc/orgs/o1/meter-caps`, () =>
        HttpResponse.json({ items: [{ id: 'cap1', meterSlug: 'seats' }], nextCursor: null }),
      ),
    );

    const wrapper = makeWrapper();
    const { result: cards } = renderHook(() => useMeterRateCards('m1'), { wrapper });
    const { result: fees } = renderHook(() => useOrgFeeSchedules('o1'), { wrapper });
    const { result: caps } = renderHook(() => useOrgMeterCaps('o1'), { wrapper });

    await waitFor(() => {
      expect(cards.current.isSuccess).toBe(true);
      expect(fees.current.isSuccess).toBe(true);
      expect(caps.current.isSuccess).toBe(true);
    });
    expect(cards.current.data?.items[0]?.id).toBe('rc1');
    expect(fees.current.data?.items[0]?.sku).toBe('platform:base');
    expect(caps.current.data?.items[0]?.meterSlug).toBe('seats');
  });

  it('fetches billing targets, submissions, and voids a meter event', async () => {
    let voidCalled = false;
    server.use(
      http.get(`${BASE}/admin/token-svc/billing-targets`, () =>
        HttpResponse.json({ items: [{ id: 't1', name: 'Stripe' }], nextCursor: null }),
      ),
      http.get(`${BASE}/admin/token-svc/billing-submissions`, () =>
        HttpResponse.json({ items: [{ id: 's1', status: 'SUBMITTED' }], nextCursor: null }),
      ),
      http.post(`${BASE}/admin/token-svc/orgs/o1/meter-events/ev1/void`, () => {
        voidCalled = true;
        return HttpResponse.json({ id: 'ev1', billable: false });
      }),
    );

    const wrapper = makeWrapper();
    const { result: targets } = renderHook(() => useBillingTargets(), { wrapper });
    const { result: subs } = renderHook(() => useBillingSubmissions(), { wrapper });
    const { result: voidMut } = renderHook(() => useVoidMeterEvent('o1'), { wrapper });

    await waitFor(() => {
      expect(targets.current.isSuccess).toBe(true);
      expect(subs.current.isSuccess).toBe(true);
    });
    expect(targets.current.data?.items[0]?.name).toBe('Stripe');
    expect(subs.current.data?.items[0]?.status).toBe('SUBMITTED');

    await act(async () => {
      const res = await voidMut.current.mutateAsync({ eventId: 'ev1', body: { reason: 'Duplicate' } });
      expect(res.billable).toBe(false);
    });
    expect(voidCalled).toBe(true);
  });

  it('returns null from useCreditPeg on 404 and loads credit rate cards and policy', async () => {
    server.use(
      http.get(`${BASE}/admin/token-svc/credit/peg`, () =>
        HttpResponse.json({ message: 'Not found' }, { status: 404 }),
      ),
    );

    const wrapper = makeWrapper();
    const { result: peg } = renderHook(() => useCreditPeg(), { wrapper });
    const { result: cards } = renderHook(() => useCreditRateCards(), { wrapper });
    const { result: policy } = renderHook(() => useOrgCreditPolicy('o1'), { wrapper });

    await waitFor(() => {
      expect(peg.current.isSuccess).toBe(true);
      expect(cards.current.isSuccess).toBe(true);
      expect(policy.current.isSuccess).toBe(true);
    });
    expect(peg.current.data).toBeNull();
    expect(cards.current.data?.items).toEqual([]);
    expect(policy.current.data?.billingMode).toBe('PREPAID');
  });
});
