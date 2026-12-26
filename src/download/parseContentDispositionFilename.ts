/**
 * Extract a filename from a `Content-Disposition` response header, preferring
 * the RFC 5987 `filename*=UTF-8''...` extended form over the plain
 * `filename="..."` form. Returns null if the header is absent or unparsable —
 * callers should fall back to a filename they construct themselves (the
 * header may also be invisible cross-origin if the server doesn't set
 * `Access-Control-Expose-Headers: Content-Disposition`).
 */
const MAX_FILENAME_LENGTH = 200;

function sanitizeDownloadFilename(raw: string): string | null {
  // Strip any directory components (both POSIX and Windows).
  const base = raw.split(/[/\\]/).pop() ?? '';
  // Remove control chars and filesystem-unsafe characters.
  let cleaned = '';
  for (let i = 0; i < base.length; i += 1) {
    const code = base.charCodeAt(i);
    const ch = base.charAt(i);
    if (code <= 0x1f || code === 0x7f || ':*?"<>|'.includes(ch)) {
      cleaned += '_';
    } else {
      cleaned += ch;
    }
  }
  // Strip leading dots and whitespace to prevent hidden files / traversal names.
  cleaned = cleaned.replace(/^[.\s]+/, '').trim();
  if (!cleaned) return null;
  if (cleaned.length > MAX_FILENAME_LENGTH) {
    const dot = cleaned.lastIndexOf('.');
    const ext = dot > 0 && cleaned.length - dot <= 16 ? cleaned.slice(dot) : '';
    cleaned = cleaned.slice(0, MAX_FILENAME_LENGTH - ext.length) + ext;
  }
  return cleaned;
}

/**
 * Extract a sanitized filename from a `Content-Disposition` response header,
 * preferring the RFC 5987 `filename*=UTF-8''...` extended form over the plain
 * `filename="..."` form. Returns null if the header is absent, unparsable, or
 * empty after sanitization.
 */
export function parseContentDispositionFilename(header: string | null | undefined): string | null {
  if (!header) return null;
  const extended = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(header);
  if (extended?.[1]) {
    try {
      return sanitizeDownloadFilename(decodeURIComponent(extended[1]));
    } catch {
      return null;
    }
  }
  const plain = /filename\s*=\s*"?([^";]+)"?/i.exec(header);
  return plain?.[1] ? sanitizeDownloadFilename(plain[1]) : null;
}
