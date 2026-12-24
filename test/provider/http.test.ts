import { describe, it, expect, vi } from 'vitest';
import { server } from '../setup';
import { http, HttpResponse } from 'msw';
import axios from 'axios';
import { createHttpClient } from '../../src/provider/http';

describe('createHttpClient', () => {
  it('prefixes baseUrl and issues the request with credentials for cookie mode', async () => {
    let issued = false;
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs', () => {
        issued = true;
        return HttpResponse.json({ items: [], nextCursor: null });
      }),
    );

    const { client } = createHttpClient({
      baseUrl: 'http://test.local/api',
      auth: { mode: 'cookie' },
    });
    const res = await client.get('/admin/token-svc/orgs');
    expect(issued).toBe(true);
    expect(res.data).toEqual({ items: [], nextCursor: null });
    // The instance default reflects cookie mode; the per-request interceptor also
    // sets req.withCredentials from the live config (asserted in the toggle test below).
    expect(client.defaults.withCredentials).toBe(true);
  });

  it('tracks withCredentials per-request from the live config after an auth-mode flip', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
    );

    const { client, setConfig } = createHttpClient({
      baseUrl: 'http://test.local/api',
      auth: { mode: 'cookie' },
    });

    // Cookie mode -> the request rides credentials.
    const first = await client.get('/admin/token-svc/orgs');
    expect(first.config.withCredentials).toBe(true);

    // Host flips to header mode after mount; the per-request interceptor must follow.
    setConfig({
      baseUrl: 'http://test.local/api',
      auth: { mode: 'header', getHeaders: () => ({ Authorization: 'Bearer tok' }) },
    });
    const second = await client.get('/admin/token-svc/orgs');
    expect(second.config.withCredentials).toBe(false);
  });

  it('attaches headers from getHeaders for header mode', async () => {
    let seen: string | null = null;
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs', ({ request }) => {
        seen = request.headers.get('authorization');
        return HttpResponse.json({ items: [], nextCursor: null });
      }),
    );

    const { client } = createHttpClient({
      baseUrl: 'http://test.local/api',
      auth: { mode: 'header', getHeaders: () => ({ Authorization: 'Bearer xyz' }) },
    });
    await client.get('/admin/token-svc/orgs');
    expect(seen).toBe('Bearer xyz');
  });

  it('reads live config so a replaced getHeaders is used (no stale closure)', async () => {
    let seen: string | null = null;
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs', ({ request }) => {
        seen = request.headers.get('authorization');
        return HttpResponse.json({ items: [], nextCursor: null });
      }),
    );

    const { client, setConfig } = createHttpClient({
      baseUrl: 'http://test.local/api',
      auth: { mode: 'header', getHeaders: () => ({ Authorization: 'Bearer old' }) },
    });

    // Replace the auth handler after the client was built.
    setConfig({
      baseUrl: 'http://test.local/api',
      auth: { mode: 'header', getHeaders: () => ({ Authorization: 'Bearer new' }) },
    });

    await client.get('/admin/token-svc/orgs');
    expect(seen).toBe('Bearer new');
  });

  it('reads live onError after the config handle is replaced', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs', () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );

    const first = vi.fn();
    const second = vi.fn();
    const { client, setConfig } = createHttpClient({
      baseUrl: 'http://test.local/api',
      auth: { mode: 'cookie' },
      onError: first,
    });
    setConfig({
      baseUrl: 'http://test.local/api',
      auth: { mode: 'cookie' },
      onError: second,
    });

    await expect(client.get('/admin/token-svc/orgs')).rejects.toBeDefined();
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalled();
  });

  it('applies a custom timeoutMs to the axios instance', () => {
    const { client } = createHttpClient({
      baseUrl: 'http://test.local/api',
      auth: { mode: 'cookie' },
      timeoutMs: 42_000,
    });
    expect(client.defaults.timeout).toBe(42_000);
  });

  it('defaults timeout to 15_000 when timeoutMs is absent', () => {
    const { client } = createHttpClient({
      baseUrl: 'http://test.local/api',
      auth: { mode: 'cookie' },
    });
    expect(client.defaults.timeout).toBe(15_000);
  });

  it('calls onError for non-2xx responses', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs', () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );

    const onError = vi.fn();
    const { client } = createHttpClient({
      baseUrl: 'http://test.local/api',
      auth: { mode: 'cookie' },
      onError,
    });
    await expect(client.get('/admin/token-svc/orgs')).rejects.toBeDefined();
    expect(onError).toHaveBeenCalled();
  });

  it('does not call onError for 4xx errors (401/403/4xx bubble to host)', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs', () =>
        HttpResponse.json({ message: 'not found' }, { status: 404 }),
      ),
    );

    const onError = vi.fn();
    const { client } = createHttpClient({
      baseUrl: 'http://test.local/api',
      auth: { mode: 'cookie' },
      onError,
    });
    await expect(client.get('/admin/token-svc/orgs')).rejects.toBeDefined();
    expect(onError).not.toHaveBeenCalled();
  });

  it('calls onError for network errors (no response, status === undefined)', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs', () =>
        HttpResponse.error(),
      ),
    );

    const onError = vi.fn();
    const { client } = createHttpClient({
      baseUrl: 'http://test.local/api',
      auth: { mode: 'cookie' },
      onError,
    });
    await expect(client.get('/admin/token-svc/orgs')).rejects.toBeDefined();
    expect(onError).toHaveBeenCalled();
  });

  it('does not retry a 401 — it rejects so the host shell can refresh', async () => {
    let hits = 0;
    server.use(
      http.get('http://test.local/api/admin/token-svc/orgs', () => {
        hits += 1;
        return HttpResponse.json({ message: 'unauthorized' }, { status: 401 });
      }),
    );

    const onError = vi.fn();
    const { client } = createHttpClient({
      baseUrl: 'http://test.local/api',
      auth: { mode: 'cookie' },
      onError,
    });
    await expect(client.get('/admin/token-svc/orgs')).rejects.toBeDefined();
    expect(hits).toBe(1);
    expect(onError).not.toHaveBeenCalled();
  });

  // TOKUI-SEC-004/007: the error handed to onError must not carry the injected
  // auth header or the (secret-bearing) request body — a host that forwards
  // onError to console/Sentry/Datadog would otherwise exfiltrate them.
  it('scrubs the injected auth header and request body from the onError error (once)', async () => {
    server.use(
      http.put('http://test.local/api/admin/token-svc/orgs/o1/webhooks', () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );

    let received: unknown;
    const onError = vi.fn((e: unknown) => {
      received = e;
    });
    const { client } = createHttpClient({
      baseUrl: 'http://test.local/api',
      auth: { mode: 'header', getHeaders: () => ({ Authorization: 'Bearer super-secret-token' }) },
      onError,
    });

    await expect(
      client.put('/admin/token-svc/orgs/o1/webhooks', {
        alertWebhookSecret: 'hmac-shhh-0123456789abcdef',
      }),
    ).rejects.toBeDefined();

    expect(onError).toHaveBeenCalledTimes(1);
    const err = received as { config: { headers: Record<string, unknown>; data: unknown } };
    const authValue = err.config.headers.Authorization ?? err.config.headers.authorization;
    expect(authValue).toBe('[redacted]');
    // The request body (which carries webhook HMAC signing secrets) is redacted…
    expect(err.config.data).toBe('[redacted]');
    // …and neither secret appears anywhere in the serialized error.
    const serialized = JSON.stringify(err);
    expect(serialized).not.toContain('super-secret-token');
    expect(serialized).not.toContain('hmac-shhh');
    // Still a usable axios error for hosts that branch on it.
    expect(axios.isAxiosError(received)).toBe(true);
    expect((received as { response?: { status?: number } }).response?.status).toBe(500);
  });
});
