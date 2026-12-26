import { describe, it, expect, vi, afterEach } from 'vitest';
import { downloadBlob } from '../../src/download/downloadBlob';

describe('downloadBlob', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('creates an object URL, clicks a temporary <a download>, then revokes the URL asynchronously', () => {
    vi.useFakeTimers();
    const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL');
    const revokeObjectURLSpy = vi.spyOn(URL, 'revokeObjectURL');
    let capturedFilename: string | undefined;
    let wasAttachedAtClickTime = false;
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      capturedFilename = this.download;
      wasAttachedAtClickTime = document.body.contains(this);
    });

    const blob = new Blob(['a,b\n1,2'], { type: 'text/csv' });
    downloadBlob(blob, '../dir/export.csv');

    expect(createObjectURLSpy).toHaveBeenCalledWith(blob);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(capturedFilename).toBe('export.csv');
    expect(wasAttachedAtClickTime).toBe(true);
    expect(revokeObjectURLSpy).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(revokeObjectURLSpy).toHaveBeenCalledTimes(1);
    // The anchor must not be left in the DOM after the download is triggered.
    expect(document.querySelectorAll('a[download="export.csv"]')).toHaveLength(0);
    vi.useRealTimers();
  });
});
