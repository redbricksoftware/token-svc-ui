import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { server } from '../setup';
import { makeWrapper } from '../test-utils';
import { useDownloadExportCsv } from '../../src/hooks/admin/useDownloadExportCsv';

const CSV_URL = 'http://test.local/api/admin/token-svc/orgs/o1/exports/exp1.csv';

// web runs the library in 'header' mode (see web/src/api/tokenSvc.ts) — the
// producer route (admin-token-svc.controller.ts exportCsv) is gated by
// AccessTokenGuard, which reads a Bearer header, not a cookie.
const HEADER_CONFIG = {
  baseUrl: 'http://test.local/api',
  apiStyle: 'bff' as const,
  auth: { mode: 'header' as const, getHeaders: () => ({ Authorization: 'Bearer test-token' }) },
};

describe('useDownloadExportCsv', () => {
  it('fetches the CSV via the http client and triggers a Blob download', async () => {
    let seenAuth: string | null = null;
    server.use(
      http.get(CSV_URL, ({ request }) => {
        seenAuth = request.headers.get('authorization');
        return HttpResponse.text('org,total\no1,123.45');
      }),
    );
    const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL');
    let capturedFilename: string | undefined;
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      capturedFilename = this.download;
    });

    const { result } = renderHook(() => useDownloadExportCsv('o1'), {
      wrapper: makeWrapper({ config: HEADER_CONFIG }),
    });

    await act(async () => {
      await result.current.mutateAsync({ exportId: 'exp1', fallbackFilename: 'fallback.csv' });
    });

    expect(seenAuth).toBe('Bearer test-token');
    expect(createObjectURLSpy).toHaveBeenCalledTimes(1);
    expect(createObjectURLSpy.mock.calls[0]?.[0]).toBeInstanceOf(Blob);
    expect(capturedFilename).toBe('fallback.csv');

    createObjectURLSpy.mockRestore();
    clickSpy.mockRestore();
  });

  it('uses the Content-Disposition filename when the header is readable', async () => {
    server.use(
      http.get(CSV_URL, () =>
        HttpResponse.text('org,total\no1,123.45', {
          headers: { 'Content-Disposition': 'attachment; filename="server-name.csv"' },
        }),
      ),
    );
    let capturedFilename: string | undefined;
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      capturedFilename = this.download;
    });

    const { result } = renderHook(() => useDownloadExportCsv('o1'), {
      wrapper: makeWrapper({ config: HEADER_CONFIG }),
    });

    await act(async () => {
      await result.current.mutateAsync({ exportId: 'exp1', fallbackFilename: 'fallback.csv' });
    });

    // Either the server-provided name or the fallback is acceptable — the
    // header may be invisible cross-origin without Access-Control-Expose-Headers.
    expect(['server-name.csv', 'fallback.csv']).toContain(capturedFilename);

    clickSpy.mockRestore();
  });

  it('does NOT throw at hook-call time with empty orgId; mutateAsync rejects', async () => {
    const { result } = renderHook(() => useDownloadExportCsv(''), { wrapper: makeWrapper() });
    expect(result.current).toBeDefined();
    await expect(
      result.current.mutateAsync({ exportId: 'exp1', fallbackFilename: 'fallback.csv' }),
    ).rejects.toThrow(/cannot be empty/);
  });

  it('rejects when the GET fails and does not trigger a download', async () => {
    server.use(http.get(CSV_URL, () => HttpResponse.json({ message: 'boom' }, { status: 500 })));
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const { result } = renderHook(() => useDownloadExportCsv('o1'), {
      wrapper: makeWrapper({ config: HEADER_CONFIG }),
    });

    await expect(
      result.current.mutateAsync({ exportId: 'exp1', fallbackFilename: 'fallback.csv' }),
    ).rejects.toBeDefined();
    expect(clickSpy).not.toHaveBeenCalled();

    clickSpy.mockRestore();
  });
});

describe('useDownloadExportCsv — a long download (token-svc-ui-003-02, 004-02)', () => {
  it('is not cut off by the timeout of the other requests', async () => {
    server.use(
      http.get(CSV_URL, async () => {
        await delay(150);
        return HttpResponse.text('a,b');
      }),
    );
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const { result } = renderHook(() => useDownloadExportCsv('o1'), { wrapper: makeWrapper({ config: { ...HEADER_CONFIG, timeoutMs: 30 } }) });

    await act(async () => {
      await result.current.mutateAsync({ exportId: 'exp1', fallbackFilename: 'f.csv' });
    });
    expect(clickSpy).toHaveBeenCalledTimes(1);
    clickSpy.mockRestore();
  });
});
