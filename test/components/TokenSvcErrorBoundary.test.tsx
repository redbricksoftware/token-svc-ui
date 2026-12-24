import { describe, it, expect, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import React, { useState } from 'react';
import { TokenSvcErrorBoundary } from '../../src/components/shared/TokenSvcErrorBoundary';
import { STRINGS } from '../../src/strings';

function Boom({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error('kaboom');
  return <div>fine</div>;
}

describe('TokenSvcErrorBoundary', () => {
  it('catches render-time errors and shows only the generic error message, NOT the thrown message', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <TokenSvcErrorBoundary>
        <Boom shouldThrow />
      </TokenSvcErrorBoundary>,
    );
    // Generic message is shown
    expect(screen.getByText(STRINGS.errors.unknown)).toBeInTheDocument();
    // Error detail must NOT appear in the DOM
    expect(screen.queryByText(/kaboom/i)).not.toBeInTheDocument();
    spy.mockRestore();
  });

  it('invokes onError once with the thrown error but does not leak error message to UI', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onError = vi.fn();
    render(
      <TokenSvcErrorBoundary onError={onError}>
        <Boom shouldThrow />
      </TokenSvcErrorBoundary>,
    );
    expect(onError).toHaveBeenCalledTimes(1);
    expect((onError.mock.calls[0]![0] as Error).message).toBe('kaboom');
    // Still not in DOM
    expect(screen.queryByText(/kaboom/i)).not.toBeInTheDocument();
    spy.mockRestore();
  });

  it('resets error and re-renders children when resetKeys change', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    function Wrapper() {
      const [key, setKey] = useState(0);
      const [shouldThrow, setShouldThrow] = useState(true);
      return (
        <>
          <button onClick={() => { setShouldThrow(false); setKey((k) => k + 1); }}>reset</button>
          <TokenSvcErrorBoundary resetKeys={[key]}>
            <Boom shouldThrow={shouldThrow} />
          </TokenSvcErrorBoundary>
        </>
      );
    }

    render(<Wrapper />);

    // Initially shows error fallback (not children)
    expect(screen.getByText(STRINGS.errors.unknown)).toBeInTheDocument();
    expect(screen.queryByText('fine')).not.toBeInTheDocument();

    // Changing resetKeys should clear the error and re-render children
    act(() => {
      screen.getByText('reset').click();
    });

    expect(screen.queryByText(STRINGS.errors.unknown)).not.toBeInTheDocument();
    expect(screen.getByText('fine')).toBeInTheDocument();

    spy.mockRestore();
  });
});
