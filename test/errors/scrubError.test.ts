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

  it('returns non-Axios errors untouched', () => {
    const plain = new Error('boom');
    expect(scrubError(plain)).toBe(plain);
    expect(scrubError('str')).toBe('str');
    expect(scrubError(null)).toBeNull();
  });
});
