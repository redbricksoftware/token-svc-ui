/**
 * Trigger a browser file-save for `blob` via a temporary object URL and a
 * hidden `<a download>` click, then clean up the URL.
 *
 * Unlike a plain `<a href>` navigation (which the browser sends with cookies
 * but never an `Authorization` header), this works regardless of auth
 * transport — the caller has already fetched the bytes through the
 * authenticated http client before calling this.
 */
export declare function downloadBlob(blob: Blob, filename: string): void;
//# sourceMappingURL=downloadBlob.d.ts.map