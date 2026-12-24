import { describe, it, expect } from 'vitest';
import { AxiosError } from 'axios';
import { parseTokenSvcError } from '../../src/errors/parseTokenSvcError';

function axiosErr(status: number, body: unknown): AxiosError {
  const err = new AxiosError('boom', undefined, undefined, undefined, {
    status,
    statusText: '',
    headers: {},
    config: {} as never,
    data: body,
  });
  return err;
}

describe('parseTokenSvcError', () => {
  it('maps token-svc shape', () => {
    const e = parseTokenSvcError(axiosErr(400, {
      message: 'Unknown model',
      code: 'UNKNOWN_MODEL',
      field: 'model',
    }));
    expect(e).toEqual({
      status: 400,
      code: 'UNKNOWN_MODEL',
      field: 'model',
      message: 'Unknown model',
    });
  });

  it('falls back when shape is missing', () => {
    const e = parseTokenSvcError(axiosErr(500, 'oops'));
    expect(e.status).toBe(500);
    expect(e.code).toBe('UNKNOWN');
    expect(e.message).toBeDefined();
  });

  it('returns UNKNOWN for non-axios errors', () => {
    const e = parseTokenSvcError(new Error('plain'));
    expect(e.code).toBe('UNKNOWN');
    expect(e.status).toBeNull();
  });

  it('recognizes a cross-realm AxiosError via duck-typing and joins message arrays', () => {
    // A plain object shaped like an AxiosError from a different axios copy —
    // `instanceof AxiosError` would miss it; isAxiosError catches it.
    const crossRealm = {
      isAxiosError: true,
      message: 'Request failed',
      response: {
        status: 400,
        data: { message: ['name must be a string', 'name should not be empty'] },
      },
    };
    const e = parseTokenSvcError(crossRealm);
    expect(e.status).toBe(400);
    expect(e.message).toBe('name must be a string, name should not be empty');
  });
});
