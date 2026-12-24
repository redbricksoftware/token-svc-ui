import { describe, it, expect } from 'vitest';
import { parseContentDispositionFilename } from '../../src/download/parseContentDispositionFilename';

describe('parseContentDispositionFilename', () => {
  it('returns null for a missing header', () => {
    expect(parseContentDispositionFilename(undefined)).toBeNull();
    expect(parseContentDispositionFilename(null)).toBeNull();
  });

  it('parses the plain filename form', () => {
    expect(parseContentDispositionFilename('attachment; filename="export.csv"')).toBe('export.csv');
  });

  it('parses the plain filename form without quotes', () => {
    expect(parseContentDispositionFilename('attachment; filename=export.csv')).toBe('export.csv');
  });

  it("prefers the RFC 5987 extended form over the plain form when both are present", () => {
    expect(
      parseContentDispositionFilename('attachment; filename="fallback.csv"; filename*=UTF-8\'\'special%20export.csv'),
    ).toBe('special export.csv');
  });

  it('returns null for an unparsable header', () => {
    expect(parseContentDispositionFilename('attachment')).toBeNull();
  });
});
