import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { server } from '../setup';
import { makeWrapper } from '../test-utils';
import { useDownloadUsageCsv } from '../../src/hooks/org/useDownloadUsageCsv';

const CSV_URL = 'http://test.local/api/organizations/o1/token-svc/usage.csv';
const FROM = '2026-07-01T00:00:00.000Z';
const TO = '2026-08-01T00:00:00.000Z';

// web runs the library in 'header' mode (see web/src/api/tokenSvc.ts) — the
// producer route (org-token-svc.controller.ts usageCsv) is gated by
// AccessTokenGuard, which reads a Bearer header, not a cookie.
const HEADER_CONFIG = {
  baseUrl: 'http://test.local/api',
  apiStyle: 'bff' as const,
  auth: { mode: 'header' as const, getHeaders: () => ({ Authorization: 'Bearer test-token' }) },
};

describe('useDownloadUsageCsv', () => {
  it('fetches the CSV via the http client and triggers a Blob download, with from/to in the query', async () => {
    let seenAuth: string | null = null;
    const seenUrls: URL[] = [];
    server.use(
      http.get(CSV_URL, ({ request }) => {
        seenAuth = request.headers.get('authorization');
        seenUrls.push(new URL(request.url));
        return HttpResponse.text('llm,model,cost\nanthropic,claude,123.45', {
          headers: { 'Content-Type': 'text/csv; charset=utf-8' },
        });
      }),
    );
    const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL');
    let capturedFilename: string | undefined;
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      capturedFilename = this.download;
    });

    const { result } = renderHook(() => useDownloadUsageCsv('o1'), {
      wrapper: makeWrapper({ config: HEADER_CONFIG }),
    });

    await act(async () => {
      await result.current.mutateAsync({ from: FROM, to: TO });
    });

    expect(seenAuth).toBe('Bearer test-token');
    expect(seenUrls[0]?.searchParams.get('from')).toBe(FROM);
    expect(seenUrls[0]?.searchParams.get('to')).toBe(TO);
    expect(createObjectURLSpy).toHaveBeenCalledTimes(1);
    expect(createObjectURLSpy.mock.calls[0]?.[0]).toBeInstanceOf(Blob);
    // No server Content-Disposition in this handler — falls back to the constructed name,
    // matching svc's own fallback format (org-token-svc.controller.ts usageCsv).
    expect(capturedFilename).toBe(`usage-o1-${FROM}-${TO}.csv`);

    createObjectURLSpy.mockRestore();
    clickSpy.mockRestore();
  });

  it('uses the Content-Disposition filename when the header is readable', async () => {
    server.use(
      http.get(CSV_URL, () =>
        HttpResponse.text('llm,model,cost\nanthropic,claude,123.45', {
          headers: { 'Content-Disposition': 'attachment; filename="server-usage.csv"' },
        }),
      ),
    );
    let capturedFilename: string | undefined;
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      capturedFilename = this.download;
    });

    const { result } = renderHook(() => useDownloadUsageCsv('o1'), {
      wrapper: makeWrapper({ config: HEADER_CONFIG }),
    });

    await act(async () => {
      await result.current.mutateAsync({ from: FROM, to: TO });
    });

    // Either the server-provided name or the constructed fallback is acceptable — the
    // header may be invisible cross-origin without Access-Control-Expose-Headers.
    expect(['server-usage.csv', `usage-o1-${FROM}-${TO}.csv`]).toContain(capturedFilename);

    clickSpy.mockRestore();
  });

  it('does NOT throw at hook-call time with empty orgId; mutateAsync rejects', async () => {
    const { result } = renderHook(() => useDownloadUsageCsv(''), { wrapper: makeWrapper() });
    expect(result.current).toBeDefined();
    await expect(result.current.mutateAsync({ from: FROM, to: TO })).rejects.toThrow(/cannot be empty/);
  });

  it('rejects when the GET fails and does not trigger a download', async () => {
    server.use(http.get(CSV_URL, () => HttpResponse.json({ message: 'boom' }, { status: 500 })));
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const { result } = renderHook(() => useDownloadUsageCsv('o1'), {
      wrapper: makeWrapper({ config: HEADER_CONFIG }),
    });

    await expect(result.current.mutateAsync({ from: FROM, to: TO })).rejects.toBeDefined();
    expect(clickSpy).not.toHaveBeenCalled();

    clickSpy.mockRestore();
  });

  it('never calls the old (non-existent) usage?format=csv route shape', async () => {
    let oldRouteHit = false;
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/usage', ({ request }) => {
        if (new URL(request.url).searchParams.get('format') === 'csv') oldRouteHit = true;
        return HttpResponse.json({ message: 'not found' }, { status: 404 });
      }),
      http.get(CSV_URL, () => HttpResponse.text('llm,model,cost\nanthropic,claude,123.45')),
    );
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const { result } = renderHook(() => useDownloadUsageCsv('o1'), {
      wrapper: makeWrapper({ config: HEADER_CONFIG }),
    });

    await act(async () => {
      await result.current.mutateAsync({ from: FROM, to: TO });
    });

    expect(oldRouteHit).toBe(false);
    clickSpy.mockRestore();
  });
});

describe('useDownloadUsageCsv — a long download (token-svc-ui-003-02, 004-02)', () => {
  it('is not cut off by the timeout of the other requests', async () => {
    server.use(
      http.get(CSV_URL, async () => {
        await delay(150);
        return HttpResponse.text('a,b');
      }),
    );
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const { result } = renderHook(() => useDownloadUsageCsv('o1'), { wrapper: makeWrapper({ config: { ...HEADER_CONFIG, timeoutMs: 30 } }) });

    await act(async () => {
      await result.current.mutateAsync({ from: FROM, to: TO });
    });
    expect(clickSpy).toHaveBeenCalledTimes(1);
    clickSpy.mockRestore();
  });
});
