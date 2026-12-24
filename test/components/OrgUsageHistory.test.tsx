import { describe, it, expect, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../setup';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test-utils';
import { OrgUsageHistory } from '../../src/components/org/OrgUsageHistory';

const HEADER_CONFIG = {
  baseUrl: 'http://test.local/api',
  apiStyle: 'bff' as const,
  auth: { mode: 'header' as const, getHeaders: () => ({ Authorization: 'Bearer tok' }) },
};

const event = (id: string) => ({
  id, orgId: 'o1', occurredAt: '2026-05-09T00:00:00Z',
  name: 'agent', description: null, modelId: 'm', modelPriceId: 'p',
  llm: 'anthropic', model: 'claude-sonnet-4-6',
  inputTokens: '100', outputTokens: '50', cacheWriteTokens: '0', cacheReadTokens: '0',
  costCents: '1234', currency: 'USD', idempotencyKey: null, metadata: null,
  createdAt: '2026-05-09T00:00:00Z',
});

describe('OrgUsageHistory', () => {
  it('paginates via Load more', async () => {
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/usage', ({ request }) => {
        const cursor = new URL(request.url).searchParams.get('cursor');
        if (!cursor) return HttpResponse.json({ items: [event('e1')], nextCursor: 'c2' });
        return HttpResponse.json({ items: [event('e2')], nextCursor: null });
      }),
    );
    renderWithProviders(<OrgUsageHistory orgId="o1" />);
    await waitFor(() => expect(screen.getByText('agent')).toBeInTheDocument());
    await userEvent.click(screen.getByRole('button', { name: /load more/i }));
    await waitFor(() => expect(screen.getAllByText('agent')).toHaveLength(2));
  });

  it('shows an event whose model has no price as "Cost unknown", never as 0, and the others as before (D100)', async () => {
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/usage', () =>
        HttpResponse.json({ items: [{ ...event('e1'), costCents: null, modelId: null, modelPriceId: null }, { ...event('e2'), costCents: '0' }, event('e3')], nextCursor: null }),
      ),
    );
    renderWithProviders(<OrgUsageHistory orgId="o1" />);
    await screen.findByText('Cost unknown');
    expect(screen.getAllByRole('row').slice(1).map((row) => row.lastElementChild!.textContent)).toEqual(['Cost unknown', '$0.00', '$12.34']);
  });

  it('renders empty state', async () => {
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/usage', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
    );
    renderWithProviders(<OrgUsageHistory orgId="o1" />);
    await waitFor(() => expect(screen.getByText(/nothing to show/i)).toBeInTheDocument());
  });

  it('download button fetches the CSV via the http client and triggers a Blob save (works in header auth mode)', async () => {
    let seenAuth: string | null = null;
    const seenUrls: URL[] = [];
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/usage', () =>
        HttpResponse.json({ items: [event('e1')], nextCursor: null }),
      ),
      http.get('http://test.local/api/organizations/o1/token-svc/usage.csv', ({ request }) => {
        seenAuth = request.headers.get('authorization');
        seenUrls.push(new URL(request.url));
        return HttpResponse.text('llm,model,cost\nanthropic,claude,123.45');
      }),
    );
    const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL');
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    renderWithProviders(<OrgUsageHistory orgId="o1" allowExport />, { config: HEADER_CONFIG });
    await waitFor(() => expect(screen.getByText('agent')).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: /download csv/i }));

    await waitFor(() => expect(createObjectURLSpy).toHaveBeenCalledTimes(1));
    expect(seenAuth).toBe('Bearer tok');
    // from/to are this-month UTC bounds — assert they're present and ISO-shaped.
    expect(seenUrls[0]?.searchParams.get('from')).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(seenUrls[0]?.searchParams.get('to')).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    createObjectURLSpy.mockRestore();
    clickSpy.mockRestore();
  });

  it('shows a disabled/pending state while the download is in flight', async () => {
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/usage', () =>
        HttpResponse.json({ items: [event('e1')], nextCursor: null }),
      ),
      http.get('http://test.local/api/organizations/o1/token-svc/usage.csv', async () => {
        await new Promise((r) => setTimeout(r, 20));
        return HttpResponse.text('llm,model,cost\nanthropic,claude,123.45');
      }),
    );
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    renderWithProviders(<OrgUsageHistory orgId="o1" allowExport />, { config: HEADER_CONFIG });
    await waitFor(() => expect(screen.getByText('agent')).toBeInTheDocument());

    const button = screen.getByRole('button', { name: /download csv/i });
    await userEvent.click(button);

    await waitFor(() => expect(screen.getByRole('button', { name: /loading/i })).toBeDisabled());
    await waitFor(() => expect(screen.getByRole('button', { name: /download csv/i })).not.toBeDisabled());

    clickSpy.mockRestore();
  });

  it('renders a download error via role="alert" and does not trigger a Blob save', async () => {
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/usage', () =>
        HttpResponse.json({ items: [event('e1')], nextCursor: null }),
      ),
      http.get('http://test.local/api/organizations/o1/token-svc/usage.csv', () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );
    const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL');
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    renderWithProviders(<OrgUsageHistory orgId="o1" allowExport />, { config: HEADER_CONFIG });
    await waitFor(() => expect(screen.getByText('agent')).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: /download csv/i }));

    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    expect(createObjectURLSpy).not.toHaveBeenCalled();
    expect(clickSpy).not.toHaveBeenCalled();

    createObjectURLSpy.mockRestore();
    clickSpy.mockRestore();
  });

  it('never calls the old (non-existent) usage?format=csv route shape', async () => {
    let oldRouteHit = false;
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/usage', ({ request }) => {
        if (new URL(request.url).searchParams.get('format') === 'csv') oldRouteHit = true;
        return HttpResponse.json({ items: [event('e1')], nextCursor: null });
      }),
      http.get('http://test.local/api/organizations/o1/token-svc/usage.csv', () =>
        HttpResponse.text('llm,model,cost\nanthropic,claude,123.45'),
      ),
    );
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    renderWithProviders(<OrgUsageHistory orgId="o1" allowExport />, { config: HEADER_CONFIG });
    await waitFor(() => expect(screen.getByText('agent')).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: /download csv/i }));
    await waitFor(() => expect(clickSpy).toHaveBeenCalled());

    expect(oldRouteHit).toBe(false);
    clickSpy.mockRestore();
  });

  it('renders error state with role="alert" when query 500s', async () => {
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/usage', () =>
        HttpResponse.json({ message: 'Internal Server Error' }, { status: 500 }),
      ),
    );
    renderWithProviders(<OrgUsageHistory orgId="o1" />);
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    expect(screen.getByRole('alert')).toHaveTextContent(/couldn't reach/i);
  });

  it('table has a <caption> with sr-only class', async () => {
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/usage', () =>
        HttpResponse.json({ items: [event('e1')], nextCursor: null }),
      ),
    );
    const { container } = renderWithProviders(<OrgUsageHistory orgId="o1" />);
    await waitFor(() => expect(screen.getByText('agent')).toBeInTheDocument());
    const caption = container.querySelector('caption');
    expect(caption).not.toBeNull();
    expect(caption!.className).toContain('sr-only');
  });

  it('table header cells have scope="col"', async () => {
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/usage', () =>
        HttpResponse.json({ items: [event('e1')], nextCursor: null }),
      ),
    );
    const { container } = renderWithProviders(<OrgUsageHistory orgId="o1" />);
    await waitFor(() => expect(screen.getByText('agent')).toBeInTheDocument());
    const ths = container.querySelectorAll('thead th');
    expect(ths.length).toBeGreaterThan(0);
    ths.forEach((th) => {
      expect(th.getAttribute('scope')).toBe('col');
    });
  });
});

describe('OrgUsageHistory — a failed page (token-svc-ui-001-10)', () => {
  it('keeps the rows when Load more fails, and Retry loads the page', async () => {
    let fails = true;
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/usage', ({ request }) => {
        if (!new URL(request.url).searchParams.get('cursor')) return HttpResponse.json({ items: [event('e1')], nextCursor: 'c2' });
        return fails ? HttpResponse.json({ message: 'x' }, { status: 500 }) : HttpResponse.json({ items: [event('e2')], nextCursor: null });
      }),
    );
    renderWithProviders(<OrgUsageHistory orgId="o1" />);
    await userEvent.click(await screen.findByRole('button', { name: /load more/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't reach/i);
    expect(screen.getAllByText('agent')).toHaveLength(1);

    fails = false;
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    await waitFor(() => expect(screen.getAllByText('agent')).toHaveLength(2));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('calls config.onError exactly once with a scrubbed error on 500 CSV download', async () => {
    const onError = vi.fn();
    server.use(
      http.get('http://test.local/api/organizations/o1/token-svc/usage', () =>
        HttpResponse.json({ items: [event('e1')], nextCursor: null }),
      ),
      http.get('http://test.local/api/organizations/o1/token-svc/usage.csv', () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );
    renderWithProviders(<OrgUsageHistory orgId="o1" allowExport />, {
      config: { ...HEADER_CONFIG, onError },
    });
    await waitFor(() => expect(screen.getByText('agent')).toBeInTheDocument());
    await userEvent.click(screen.getByRole('button', { name: /download csv/i }));
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    expect(onError).toHaveBeenCalledTimes(1);
    const errArg = onError.mock.calls[0]?.[0] as { config?: { headers?: Record<string, unknown> } };
    expect(errArg?.config?.headers?.Authorization).toBe('[redacted]');
  });
});
