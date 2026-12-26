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

  it('sanitizes traversal paths, backslashes, control chars, leading dots, and excessive lengths', () => {
    expect(parseContentDispositionFilename('attachment; filename="../../etc/passwd"')).toBe('passwd');
    expect(parseContentDispositionFilename('attachment; filename="C:\\temp\\report.csv"')).toBe('report.csv');
    expect(parseContentDispositionFilename('attachment; filename=".htaccess"')).toBe('htaccess');
    expect(parseContentDispositionFilename('attachment; filename="bad\r\nname:1*.csv"')).toBe('bad__name_1_.csv');
    expect(parseContentDispositionFilename('attachment; filename=".."')).toBeNull();
    const longName = `${'a'.repeat(250)}.csv`;
    const parsedLong = parseContentDispositionFilename(`attachment; filename="${longName}"`);
    expect(parsedLong).not.toBeNull();
    expect(parsedLong!.length).toBeLessThanOrEqual(200);
    expect(parsedLong!.endsWith('.csv')).toBe(true);
  });
});
