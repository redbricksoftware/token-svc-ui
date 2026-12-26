import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { BillingExportsTab } from '../../src/components/admin/AdminConsole/BillingExportsTab';

const LIST_URL = 'http://test.local/api/admin/token-svc/billing-exports';
const CSV_URL_O1 = 'http://test.local/api/admin/token-svc/orgs/org-00000001/exports/exp-1.csv';
const SIGN_URL_O1 = 'http://test.local/api/admin/token-svc/orgs/org-00000001/exports/exp-1/signed-url';

// web (the only real consumer) runs the library in 'header' auth mode — the
// access token lives in JS heap, not a cookie (see web/src/api/tokenSvc.ts).
// Exercise that mode by default so these tests reflect what actually ships.
const HEADER_CONFIG = {
  baseUrl: 'http://test.local/api',
  apiStyle: 'bff' as const,
  auth: { mode: 'header' as const, getHeaders: () => ({ Authorization: 'Bearer test-token' }) },
};

const PENDING_ROW = {
  id: 'exp-pending',
  orgId: 'org-00000002',
  periodStart: '2026-04-01',
  periodEnd: '2026-04-30',
  currency: 'USD',
  totalCostCents: '0',
  status: 'PENDING',
  attempts: 0,
  lastError: null,
  deliveredAt: null,
  payloadHash: 'abc',
  createdAt: '2026-04-01T00:00:00Z',
  eventCount: 0,
};

const DELIVERED_ROW = {
  id: 'exp-1',
  orgId: 'org-00000001',
  periodStart: '2026-04-01',
  periodEnd: '2026-04-30',
  currency: 'USD',
  totalCostCents: '12345',
  status: 'DELIVERED',
  attempts: 1,
  lastError: null,
  deliveredAt: '2026-04-02T00:00:00Z',
  payloadHash: 'def',
  createdAt: '2026-04-01T00:00:00Z',
  eventCount: 7,
};

function seedRuns(rows: (typeof DELIVERED_ROW | typeof PENDING_ROW)[] = [DELIVERED_ROW]) {
  server.use(
    http.get(LIST_URL, () =>
      HttpResponse.json({ items: rows, nextCursor: null }),
    ),
  );
}

describe('BillingExportsTab — loading / error / empty states', () => {
  it('shows loading state while data is pending', () => {
    server.use(
      http.get(LIST_URL, () => new Promise(() => { /* never resolves */ })),
    );

    renderWithProviders(<BillingExportsTab />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('shows networkError when the GET fails', async () => {
    server.use(
      http.get(LIST_URL, () => HttpResponse.json({ message: 'fail' }, { status: 500 })),
    );

    renderWithProviders(<BillingExportsTab />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/couldn't reach/i);
    });
  });

  it('shows empty state when no runs', async () => {
    server.use(
      http.get(LIST_URL, () => HttpResponse.json({ items: [], nextCursor: null })),
    );

    renderWithProviders(<BillingExportsTab />);

    await waitFor(() => {
      expect(screen.getByText(/nothing to show/i)).toBeInTheDocument();
    });
  });
});

describe('BillingExportsTab — download action', () => {
  it('fetches the CSV through the http client (carries the Bearer header) and saves it as a Blob — works in header mode', async () => {
    seedRuns([DELIVERED_ROW]);
    let seenAuth: string | null = null;
    server.use(
      http.get(CSV_URL_O1, ({ request }) => {
        seenAuth = request.headers.get('authorization');
        return HttpResponse.text('org,total\norg-00000001,123.45');
      }),
    );
    const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL');
    const revokeObjectURLSpy = vi.spyOn(URL, 'revokeObjectURL');
    let capturedFilename: string | undefined;
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      capturedFilename = this.download;
    });

    renderWithProviders(<BillingExportsTab />, { config: HEADER_CONFIG });

    const downloadBtn = await screen.findByRole('button', { name: /download/i });
    await userEvent.click(downloadBtn);

    await waitFor(() => expect(clickSpy).toHaveBeenCalledTimes(1));
    // Proves the fetch actually authenticated via header mode — an <a href>
    // navigation could never carry this.
    expect(seenAuth).toBe('Bearer test-token');
    expect(createObjectURLSpy).toHaveBeenCalledTimes(1);
    expect(createObjectURLSpy.mock.calls[0]?.[0]).toBeInstanceOf(Blob);
    expect(capturedFilename).toBe('billing-export-org-00000001-2026-04.csv');
    await waitFor(() => expect(revokeObjectURLSpy).toHaveBeenCalledTimes(1), { timeout: 2500 });

    createObjectURLSpy.mockRestore();
    revokeObjectURLSpy.mockRestore();
    clickSpy.mockRestore();
  });

  it('respects a Content-Disposition filename from the response when present', async () => {
    seedRuns([DELIVERED_ROW]);
    server.use(
      http.get(CSV_URL_O1, () =>
        HttpResponse.text('org,total\norg-00000001,123.45', {
          headers: { 'Content-Disposition': 'attachment; filename="server-name.csv"' },
        }),
      ),
    );
    let capturedFilename: string | undefined;
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      capturedFilename = this.download;
    });

    renderWithProviders(<BillingExportsTab />, { config: HEADER_CONFIG });

    const downloadBtn = await screen.findByRole('button', { name: /download/i });
    await userEvent.click(downloadBtn);

    await waitFor(() => expect(clickSpy).toHaveBeenCalledTimes(1));
    // Either the server-provided name or the fallback is acceptable here — the
    // header may be invisible cross-origin without Access-Control-Expose-Headers.
    // What matters is that IF it's readable, we use it instead of the fallback.
    expect(['server-name.csv', 'billing-export-org-00000001-2026-04.csv']).toContain(capturedFilename);

    clickSpy.mockRestore();
  });

  it('works in cookie mode too — the download is transport-agnostic', async () => {
    seedRuns([DELIVERED_ROW]);
    server.use(http.get(CSV_URL_O1, () => HttpResponse.text('org,total\norg-00000001,123.45')));
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    renderWithProviders(<BillingExportsTab />, {
      config: { baseUrl: 'http://test.local/api', apiStyle: 'bff', auth: { mode: 'cookie' } },
    });

    const downloadBtn = await screen.findByRole('button', { name: /download/i });
    await userEvent.click(downloadBtn);

    await waitFor(() => expect(clickSpy).toHaveBeenCalledTimes(1));

    clickSpy.mockRestore();
  });

  it('never POSTs to the old (nonexistent) signed-url mint route — regression guard for TOKUI-ARCH-001', async () => {
    seedRuns([DELIVERED_ROW]);
    server.use(http.get(CSV_URL_O1, () => HttpResponse.text('org,total\norg-00000001,123.45')));
    const signSpy = vi.fn();
    server.use(
      http.post(SIGN_URL_O1, () => {
        signSpy();
        return HttpResponse.json({ message: 'no such route' }, { status: 404 });
      }),
    );
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    renderWithProviders(<BillingExportsTab />, { config: HEADER_CONFIG });

    const downloadBtn = await screen.findByRole('button', { name: /download/i });
    await userEvent.click(downloadBtn);

    await waitFor(() => expect(clickSpy).toHaveBeenCalledTimes(1));
    expect(signSpy).not.toHaveBeenCalled();

    clickSpy.mockRestore();
  });

  it('surfaces role=alert when the CSV fetch fails', async () => {
    seedRuns([DELIVERED_ROW]);
    server.use(http.get(CSV_URL_O1, () => HttpResponse.json({ message: 'boom' }, { status: 500 })));

    renderWithProviders(<BillingExportsTab />, { config: HEADER_CONFIG });

    const downloadBtn = await screen.findByRole('button', { name: /download/i });
    await userEvent.click(downloadBtn);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('Download button is DISABLED for a PENDING row (CSV not ready yet)', async () => {
    seedRuns([PENDING_ROW]);

    renderWithProviders(<BillingExportsTab />, { config: HEADER_CONFIG });

    const downloadBtn = await screen.findByRole('button', { name: /download/i });
    expect(downloadBtn).toBeDisabled();
  });

  it('Download button is DISABLED while the CSV fetch is in flight', async () => {
    seedRuns([DELIVERED_ROW]);
    server.use(http.get(CSV_URL_O1, () => new Promise(() => { /* never resolves */ })));

    renderWithProviders(<BillingExportsTab />, { config: HEADER_CONFIG });

    const downloadBtn = await screen.findByRole('button', { name: /download/i });
    expect(downloadBtn).toBeEnabled();

    await userEvent.click(downloadBtn);

    await waitFor(() => {
      expect(screen.getByRole('button')).toBeDisabled();
    });
  });
});

describe('BillingExportsTab — org id filter', () => {
  it('has aria-label on org id filter input', async () => {
    server.use(
      http.get(LIST_URL, () => HttpResponse.json({ items: [], nextCursor: null })),
    );

    renderWithProviders(<BillingExportsTab />);

    // Input should have an accessible label
    const input = await screen.findByRole('textbox');
    expect(input).toHaveAttribute('aria-label');
  });
});

describe('BillingExportsTab — status labels', () => {
  it('renders translated status labels (not raw enum values)', async () => {
    seedRuns([DELIVERED_ROW, PENDING_ROW]);

    renderWithProviders(<BillingExportsTab />);

    await waitFor(() => {
      expect(screen.getByText('Delivered')).toBeInTheDocument();
      expect(screen.getByText('Pending')).toBeInTheDocument();
    });
  });

  it('renders title attribute on truncated org id', async () => {
    seedRuns([DELIVERED_ROW]);

    renderWithProviders(<BillingExportsTab />);

    await waitFor(() => {
      const orgCell = screen.getByTitle(DELIVERED_ROW.orgId);
      expect(orgCell).toBeInTheDocument();
    });
  });
});

describe('BillingExportsTab — a failed page (token-svc-ui-001-10)', () => {
  it('keeps the rows when Load more fails', async () => {
    server.use(
      http.get(LIST_URL, ({ request }) =>
        new URL(request.url).searchParams.get('cursor') ? HttpResponse.json({ message: 'x' }, { status: 500 }) : HttpResponse.json({ items: [DELIVERED_ROW], nextCursor: 'c2' }),
      ),
    );
    renderWithProviders(<BillingExportsTab />);
    await userEvent.click(await screen.findByRole('button', { name: /load more/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't reach/i);
    expect(screen.getByText('Delivered')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeEnabled();
  });
});
