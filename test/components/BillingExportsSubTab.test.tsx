import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { BillingExportsSubTab } from '../../src/components/admin/AdminConsole/OrganizationsTab/OrgDetail/BillingExportsSubTab';

const LIST_URL = 'http://test.local/api/admin/token-svc/billing-exports';
const CSV_URL = 'http://test.local/api/admin/token-svc/orgs/o1/exports/exp-1.csv';
const CSV_URL_2 = 'http://test.local/api/admin/token-svc/orgs/o1/exports/exp-2.csv';
const SIGN_URL = 'http://test.local/api/admin/token-svc/orgs/o1/exports/exp-1/signed-url';
const TRIGGER_URL = 'http://test.local/api/admin/token-svc/orgs/o1/billing-export/run';

// web (the only real consumer) runs the library in 'header' auth mode — the
// access token lives in JS heap, not a cookie (see web/src/api/tokenSvc.ts).
// Exercise that mode by default so these tests reflect what actually ships.
const HEADER_CONFIG = {
  baseUrl: 'http://test.local/api',
  apiStyle: 'bff' as const,
  auth: { mode: 'header' as const, getHeaders: () => ({ Authorization: 'Bearer test-token' }) },
};

function seedRuns() {
  server.use(
    http.get(LIST_URL, () =>
      HttpResponse.json({
        items: [
          {
            id: 'exp-1',
            orgId: 'o1',
            periodStart: '2026-04-01',
            periodEnd: '2026-04-30',
            currency: 'USD',
            totalCostCents: '12345',
            status: 'DELIVERED',
            eventCount: 7,
          },
        ],
        nextCursor: null,
      }),
    ),
  );
}

describe('BillingExportsSubTab — CSV download', () => {
  it('fetches the CSV through the http client (carries the Bearer header) and saves it as a Blob — works in header mode', async () => {
    seedRuns();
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

    renderWithProviders(<BillingExportsSubTab orgId="o1" />, { config: HEADER_CONFIG });

    const downloadBtn = await screen.findByRole('button', { name: /download/i });
    await userEvent.click(downloadBtn);

    await waitFor(() => expect(clickSpy).toHaveBeenCalledTimes(1));
    // Proves the fetch actually authenticated via header mode — an <a href>
    // navigation could never carry this.
    expect(seenAuth).toBe('Bearer test-token');
    expect(createObjectURLSpy).toHaveBeenCalledTimes(1);
    expect(capturedFilename).toBe('billing-export-o1-2026-04.csv');

    createObjectURLSpy.mockRestore();
    clickSpy.mockRestore();
  });

  it('routes a fetch failure through config.onError and does not trigger a download', async () => {
    seedRuns();
    server.use(http.get(CSV_URL, () => HttpResponse.json({ message: 'nope' }, { status: 500 })));
    const onError = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    renderWithProviders(<BillingExportsSubTab orgId="o1" />, {
      config: { ...HEADER_CONFIG, onError },
    });

    const downloadBtn = await screen.findByRole('button', { name: /download/i });
    await userEvent.click(downloadBtn);

    await waitFor(() => expect(onError).toHaveBeenCalled());
    expect(clickSpy).not.toHaveBeenCalled();

    clickSpy.mockRestore();
  });

  it('never POSTs to the old (nonexistent) signed-url mint route — regression guard for TOKUI-ARCH-001', async () => {
    seedRuns();
    server.use(http.get(CSV_URL, () => HttpResponse.text('org,total\no1,123.45')));
    const signSpy = vi.fn();
    server.use(
      http.post(SIGN_URL, () => {
        signSpy();
        return HttpResponse.json({ message: 'no such route' }, { status: 404 });
      }),
    );
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    renderWithProviders(<BillingExportsSubTab orgId="o1" />, { config: HEADER_CONFIG });

    const downloadBtn = await screen.findByRole('button', { name: /download/i });
    await userEvent.click(downloadBtn);

    await waitFor(() => expect(clickSpy).toHaveBeenCalledTimes(1));
    expect(signSpy).not.toHaveBeenCalled();

    clickSpy.mockRestore();
  });
});

describe('BillingExportsSubTab — per-row isolated mutation', () => {
  it('clicking Download on row 2 while row 1 is in-flight does NOT disable row 2 button', async () => {
    server.use(
      http.get(LIST_URL, () =>
        HttpResponse.json({
          items: [
            {
              id: 'exp-1',
              orgId: 'o1',
              periodStart: '2026-03-01',
              periodEnd: '2026-03-31',
              currency: 'USD',
              totalCostCents: '1000',
              status: 'DELIVERED',
              eventCount: 3,
            },
            {
              id: 'exp-2',
              orgId: 'o1',
              periodStart: '2026-04-01',
              periodEnd: '2026-04-30',
              currency: 'USD',
              totalCostCents: '2000',
              status: 'DELIVERED',
              eventCount: 5,
            },
          ],
          nextCursor: null,
        }),
      ),
      // Row 1 CSV fetch: never resolves (simulates in-flight)
      http.get(CSV_URL, () => new Promise<never>(() => { /* stuck */ })),
      // Row 2 CSV fetch: resolves immediately
      http.get(CSV_URL_2, () => HttpResponse.text('org,total\no1,200')),
    );
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    renderWithProviders(<BillingExportsSubTab orgId="o1" />, { config: HEADER_CONFIG });

    const downloadBtns = await screen.findAllByRole('button', { name: /download/i });
    expect(downloadBtns).toHaveLength(2);

    // Click row 1 download — starts the never-resolving fetch
    await userEvent.click(downloadBtns[0]!);

    // Row 2 button must still be enabled (it has its own mutation instance)
    expect(downloadBtns[1]!).not.toBeDisabled();

    // Click row 2 download — should succeed independently
    await userEvent.click(downloadBtns[1]!);

    await waitFor(() => expect(clickSpy).toHaveBeenCalledTimes(1));

    clickSpy.mockRestore();
  });
});

describe('BillingExportsSubTab — trigger save failure', () => {
  it('surfaces role=alert when trigger POST returns 500', async () => {
    seedRuns();
    server.use(
      http.post(TRIGGER_URL, () =>
        HttpResponse.json({ message: 'Export failed' }, { status: 500 }),
      ),
    );

    renderWithProviders(<BillingExportsSubTab orgId="o1" />);

    // Wait for list to render
    await screen.findByRole('button', { name: /download/i });

    const periodInput = screen.getByRole('textbox');
    await userEvent.type(periodInput, '2026-03');
    await userEvent.click(screen.getByRole('button', { name: /trigger billing export/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/export failed|couldn't save|network error/i);
    });
  });

  it('surfaces role=alert when period format is invalid', async () => {
    seedRuns();

    renderWithProviders(<BillingExportsSubTab orgId="o1" />);

    await screen.findByRole('button', { name: /download/i });

    const periodInput = screen.getByRole('textbox');
    await userEvent.type(periodInput, 'bad-value');
    await userEvent.click(screen.getByRole('button', { name: /trigger billing export/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });
});

describe('BillingExportsSubTab — loading / error / empty states', () => {
  it('shows loading state while data is pending', async () => {
    server.use(
      http.get(LIST_URL, () => new Promise(() => { /* never resolves */ })),
    );

    renderWithProviders(<BillingExportsSubTab orgId="o1" />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('shows networkError when the GET fails', async () => {
    server.use(
      http.get(LIST_URL, () => HttpResponse.json({ message: 'fail' }, { status: 500 })),
    );

    renderWithProviders(<BillingExportsSubTab orgId="o1" />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/couldn't reach/i);
    });
  });

  it('shows empty state when no runs', async () => {
    server.use(
      http.get(LIST_URL, () => HttpResponse.json({ items: [], nextCursor: null })),
    );

    renderWithProviders(<BillingExportsSubTab orgId="o1" />);

    await waitFor(() => {
      expect(screen.getByText(/nothing to show/i)).toBeInTheDocument();
    });
  });
});

describe('BillingExportsSubTab — exports on a later page (token-svc-ui-001-07)', () => {
  it('does not say that there is nothing while there are more pages', async () => {
    const row = { id: 'exp-1', orgId: 'o1', periodStart: '2026-04-01', periodEnd: '2026-04-30', currency: 'USD', totalCostCents: '12345', status: 'DELIVERED', eventCount: 7 };
    server.use(
      http.get(LIST_URL, ({ request }) =>
        HttpResponse.json(new URL(request.url).searchParams.get('cursor') ? { items: [row], nextCursor: null } : { items: [{ ...row, id: 'exp-9', orgId: 'o9' }], nextCursor: 'c2' }),
      ),
    );
    renderWithProviders(<BillingExportsSubTab orgId="o1" />);

    expect(await screen.findByText(/found so far/i)).toBeInTheDocument();
    expect(screen.queryByText('Nothing to show.')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /load more/i }));
    expect(await screen.findByText('2026-04')).toBeInTheDocument();
    expect(screen.queryByText(/found so far/i)).toBeNull();
  });
});
