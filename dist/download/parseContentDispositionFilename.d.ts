/**
 * Extract a sanitized filename from a `Content-Disposition` response header,
 * preferring the RFC 5987 `filename*=UTF-8''...` extended form over the plain
 * `filename="..."` form. Returns null if the header is absent, unparsable, or
 * empty after sanitization.
 */
export declare function parseContentDispositionFilename(header: string | null | undefined): string | null;
//# sourceMappingURL=parseContentDispositionFilename.d.ts.map