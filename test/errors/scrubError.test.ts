import { describe, it, expect } from 'vitest';
import axios, { AxiosError, AxiosHeaders } from 'axios';
import { scrubError } from '../../src/errors/scrubError';

describe('scrubError', () => {
  it('redacts sensitive headers, body, auth, and request on Axios errors without mutating the original', () => {
    const headers = new AxiosHeaders({
      Authorization: 'Bearer secret-token',
      Cookie: 'session=abc',
      'X-Api-Key': 'kf_secret',
      'Content-Type': 'application/json',
    });
    const config = {
      url: '/test',
      headers,
      data: { billingWebhookSecret: 'whsec_123' },
      auth: { username: 'u', password: 'p' },
    };
    const original = new AxiosError(
      'Request failed',
      'ERR_BAD_REQUEST',
      config as never,
      { socket: 'raw-req' },
      {
        status: 500,
        statusText: 'Server Error',
        headers: {},
        config: config as never,
        request: { socket: 'raw-resp-req' },
        data: { error: 'boom' },
      },
    );

    const scrubbed = scrubError(original) as AxiosError;
    expect(axios.isAxiosError(scrubbed)).toBe(true);
    expect(scrubbed).not.toBe(original);

    const scrubbedHeaders = scrubbed.config?.headers as unknown as Record<string, string>;
    expect(scrubbedHeaders.Authorization).toBe('[redacted]');
    expect(scrubbedHeaders.Cookie).toBe('[redacted]');
    expect(scrubbedHeaders['X-Api-Key']).toBe('[redacted]');
    expect(scrubbedHeaders['Content-Type']).toBe('application/json');
    expect(scrubbed.config?.data).toBe('[redacted]');
    expect(scrubbed.config?.auth).toBe('[redacted]');
    expect(scrubbed.request).toBeUndefined();
    expect(scrubbed.response?.request).toBeUndefined();

    // Original must remain untouched
    expect((original.config?.headers as unknown as Record<string, string>).Authorization).toBe('Bearer secret-token');
    expect(original.config?.data).toEqual({ billingWebhookSecret: 'whsec_123' });
  });

  it('returns clean non-Axios errors untouched and scrubs credential patterns in message/stack', () => {
    const plain = new Error('boom');
    expect(scrubError(plain)).toBe(plain);
    expect(scrubError('str')).toBe('str');
    expect(scrubError(null)).toBeNull();

    const leakyErr = new Error('Auth failed with Bearer secret.jwt.tok and tok_admin_xyz123');
    const scrubbedErr = scrubError(leakyErr) as Error;
    expect(scrubbedErr).not.toBe(leakyErr);
    expect(scrubbedErr.message).toBe('Auth failed with Bearer [redacted] and [redacted]');
    expect(scrubbedErr.stack).not.toContain('tok_admin_xyz123');
    expect(leakyErr.message).toContain('tok_admin_xyz123');

    expect(scrubError('leak sk-1234567890abcdef and ?apiKey=secret')).toBe(
      'leak [redacted] and ?apiKey=[redacted]',
    );
  });

  it('redacts config.params, config.baseURL query, and response.headers', () => {
    const err = new AxiosError(
      'Failed for tok_live_abc123',
      'ERR_BAD_REQUEST',
      {
        baseURL: 'https://api.example.com?token=secret123',
        url: '/v1/usage?api_key=xyz',
        params: { secret: 'q-secret' },
        headers: new AxiosHeaders({ 'X-Admin-Key': 'tok_admin_hdr' }),
      } as never,
      undefined,
      {
        status: 401,
        statusText: 'Unauthorized',
        headers: { 'Set-Cookie': 'sid=sensitive', 'Content-Type': 'application/json' },
        config: {} as never,
        data: {},
      },
    );
    const scrubbed = scrubError(err) as AxiosError;
    expect(scrubbed.message).toBe('Failed for [redacted]');
    expect(scrubbed.config?.baseURL).toBe('https://api.example.com?[redacted]');
    expect(scrubbed.config?.url).toBe('/v1/usage?[redacted]');
    expect(scrubbed.config?.params).toBe('[redacted]');
    expect((scrubbed.response?.headers as Record<string, string>)['Set-Cookie']).toBe('[redacted]');
    expect((scrubbed.response?.headers as Record<string, string>)['Content-Type']).toBe('application/json');
  });
});
