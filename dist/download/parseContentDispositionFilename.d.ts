/**
 * Extract a filename from a `Content-Disposition` response header, preferring
 * the RFC 5987 `filename*=UTF-8''...` extended form over the plain
 * `filename="..."` form. Returns null if the header is absent or unparsable —
 * callers should fall back to a filename they construct themselves (the
 * header may also be invisible cross-origin if the server doesn't set
 * `Access-Control-Expose-Headers: Content-Disposition`).
 */
export declare function parseContentDispositionFilename(header: string | null | undefined): string | null;
//# sourceMappingURL=parseContentDispositionFilename.d.ts.map