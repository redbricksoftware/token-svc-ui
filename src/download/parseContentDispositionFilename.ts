/**
 * Extract a filename from a `Content-Disposition` response header, preferring
 * the RFC 5987 `filename*=UTF-8''...` extended form over the plain
 * `filename="..."` form. Returns null if the header is absent or unparsable —
 * callers should fall back to a filename they construct themselves (the
 * header may also be invisible cross-origin if the server doesn't set
 * `Access-Control-Expose-Headers: Content-Disposition`).
 */
export function parseContentDispositionFilename(header: string | null | undefined): string | null {
  if (!header) return null;
  const extended = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(header);
  if (extended?.[1]) {
    try {
      return decodeURIComponent(extended[1]);
    } catch {
      return null;
    }
  }
  const plain = /filename\s*=\s*"?([^";]+)"?/i.exec(header);
  return plain?.[1] ?? null;
}
