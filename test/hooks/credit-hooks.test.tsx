import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../setup';
import { baseUrl } from '../msw-handlers';
import { makeWrapper } from '../test-utils';
import {
  useConsumeCreditReservation,
  useExtendCreditReservation,
  useReleaseCreditReservation,
  useReserveCredit,
} from '../../src/hooks/admin/useCreditReservations';
import { useSetCreditPeg } from '../../src/hooks/admin/useSetCreditPeg';
import { useUpdateCreditRateCard } from '../../src/hooks/admin/useUpdateCreditRateCard';
import { usePublishCreditRateCard } from '../../src/hooks/admin/usePublishCreditRateCard';
import { useRetireCreditRateCard } from '../../src/hooks/admin/useRetireCreditRateCard';
import { useDeleteCreditRateCard } from '../../src/hooks/admin/useDeleteCreditRateCard';

describe('credit reservation & rate card mutation hooks', () => {
  it('runs reserve, extend, consume, and release mutations', async () => {
    server.use(
      http.post(`${baseUrl}/admin/token-svc/orgs/o1/credit/reserve`, async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({
          reservationId: 'res-1',
          reservedCredits: String(body.estimatedCredits ?? '10'),
          expiresAt: '2026-12-26T17:00:00Z',
        });
      }),
      http.post(`${baseUrl}/admin/token-svc/orgs/o1/credit/extend`, () =>
        HttpResponse.json({ reservationId: 'res-1', expiresAt: '2026-12-26T18:00:00Z' }),
      ),
      http.post(`${baseUrl}/admin/token-svc/orgs/o1/credit/consume`, () =>
        HttpResponse.json({ reservationId: 'res-1', consumedCredits: '8', releasedCredits: '2' }),
      ),
      http.post(`${baseUrl}/admin/token-svc/orgs/o1/credit/release`, () =>
        HttpResponse.json({ reservationId: 'res-1', releasedCredits: '10' }),
      ),
    );

    const wrapper = makeWrapper();
    const reserve = renderHook(() => useReserveCredit('o1'), { wrapper });
    const extend = renderHook(() => useExtendCreditReservation('o1'), { wrapper });
    const consume = renderHook(() => useConsumeCreditReservation('o1'), { wrapper });
    const release = renderHook(() => useReleaseCreditReservation('o1'), { wrapper });

    reserve.result.current.mutate({
      idempotencyKey: 'idem-1',
      estimatedCredits: '10',
    } as never);
    await waitFor(() => expect(reserve.result.current.isSuccess).toBe(true));

    extend.result.current.mutate({ reservationId: 'res-1', extendSeconds: 60 } as never);
    await waitFor(() => expect(extend.result.current.isSuccess).toBe(true));

    consume.result.current.mutate({ reservationId: 'res-1', actualCredits: '8' } as never);
    await waitFor(() => expect(consume.result.current.isSuccess).toBe(true));

    release.result.current.mutate({ reservationId: 'res-1' } as never);
    await waitFor(() => expect(release.result.current.isSuccess).toBe(true));
  });

  it('sets credit peg and updates/publishes/retires/deletes rate cards', async () => {
    let deleted = false;
    server.use(
      http.post(`${baseUrl}/admin/token-svc/credit/peg`, async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ creditValueMicroCents: body.creditValueMicroCents });
      }),
      http.patch(`${baseUrl}/admin/token-svc/credit/rate-cards/rc-1`, async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ id: 'rc-1', ...body });
      }),
      http.post(`${baseUrl}/admin/token-svc/credit/rate-cards/rc-1/publish`, () =>
        HttpResponse.json({ id: 'rc-1', status: 'PUBLISHED' }),
      ),
      http.post(`${baseUrl}/admin/token-svc/credit/rate-cards/rc-1/retire`, () =>
        HttpResponse.json({ id: 'rc-1', status: 'RETIRED' }),
      ),
      http.delete(`${baseUrl}/admin/token-svc/credit/rate-cards/rc-1`, () => {
        deleted = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );

    const wrapper = makeWrapper();
    const peg = renderHook(() => useSetCreditPeg(), { wrapper });
    const update = renderHook(() => useUpdateCreditRateCard(), { wrapper });
    const publish = renderHook(() => usePublishCreditRateCard(), { wrapper });
    const retire = renderHook(() => useRetireCreditRateCard(), { wrapper });
    const del = renderHook(() => useDeleteCreditRateCard(), { wrapper });

    peg.result.current.mutate({ creditValueMicroCents: '2000000' } as never);
    await waitFor(() => expect(peg.result.current.isSuccess).toBe(true));

    update.result.current.mutate({ id: 'rc-1', body: { displayName: 'Updated' } as never });
    await waitFor(() => expect(update.result.current.isSuccess).toBe(true));

    publish.result.current.mutate({ id: 'rc-1', body: {} as never });
    await waitFor(() => expect(publish.result.current.isSuccess).toBe(true));

    retire.result.current.mutate('rc-1');
    await waitFor(() => expect(retire.result.current.isSuccess).toBe(true));

    del.result.current.mutate('rc-1');
    await waitFor(() => expect(del.result.current.isSuccess).toBe(true));
    expect(deleted).toBe(true);
  });
});
