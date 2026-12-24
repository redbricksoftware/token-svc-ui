/**
 * A CSV is streamed, and axios counts until its last byte. svc ends a stream that stands still for
 * 30 seconds or takes longer than 10 minutes, so this is only the net below that.
 */
export const CSV_TIMEOUT_MS = 10 * 60_000 + 30_000;
