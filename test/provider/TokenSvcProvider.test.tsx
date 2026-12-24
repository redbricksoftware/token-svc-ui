import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, renderHook, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { TokenSvcProvider } from '../../src/provider/TokenSvcProvider';
import { useTokenSvc } from '../../src/provider/tokenSvcContext';
import { STRINGS, applyStringsOverride } from '../../src/strings';

function wrap(children: React.ReactNode) {
  const qc = new QueryClient();
  return (
    <QueryClientProvider client={qc}>
      <TokenSvcProvider config={{ baseUrl: '/api', auth: { mode: 'cookie' } }}>
        {children}
      </TokenSvcProvider>
    </QueryClientProvider>
  );
}

describe('TokenSvcProvider', () => {
  it('exposes http client + config via useTokenSvc', () => {
    const { result } = renderHook(() => useTokenSvc(), { wrapper: ({ children }) => wrap(children) });
    expect(result.current.http).toBeDefined();
    expect(result.current.config.baseUrl).toBe('/api');
  });

  it('throws if used outside provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useTokenSvc())).toThrow(
      /TokenSvcProvider/,
    );
    spy.mockRestore();
  });

  it('renders children', () => {
    const { getByText } = render(wrap(<div>kid</div>));
    expect(getByText('kid')).toBeInTheDocument();
  });

  it('keeps a stable http client across re-renders with a changed config', () => {
    const qc = new QueryClient();
    let captured: unknown;
    function Probe() {
      captured = useTokenSvc().http;
      return null;
    }
    const { rerender } = render(
      <QueryClientProvider client={qc}>
        <TokenSvcProvider config={{ baseUrl: '/api', auth: { mode: 'header', getHeaders: () => ({ A: '1' }) } }}>
          <Probe />
        </TokenSvcProvider>
      </QueryClientProvider>,
    );
    const first = captured;
    rerender(
      <QueryClientProvider client={qc}>
        <TokenSvcProvider config={{ baseUrl: '/api', auth: { mode: 'header', getHeaders: () => ({ A: '2' }) } }}>
          <Probe />
        </TokenSvcProvider>
      </QueryClientProvider>,
    );
    // Same client instance — no churn — but it now reads the live getHeaders.
    expect(captured).toBe(first);
  });

  describe('strings override (TOKUI-XUX-001)', () => {
    afterEach(() => {
      applyStringsOverride(undefined);
    });

    function StringsProbe() {
      return <span>{STRINGS.cta.save}</span>;
    }

    it('applies config.strings to the shared STRINGS table so a rendered component sees the override', () => {
      const qc = new QueryClient();
      render(
        <QueryClientProvider client={qc}>
          <TokenSvcProvider
            config={{ baseUrl: '/api', auth: { mode: 'cookie' }, strings: { cta: { save: 'Enregistrer' } } }}
          >
            <StringsProbe />
          </TokenSvcProvider>
        </QueryClientProvider>,
      );
      expect(screen.getByText('Enregistrer')).toBeInTheDocument();
    });

    it('falls back to the default copy when no override is supplied, even after a prior override', () => {
      applyStringsOverride({ cta: { save: 'stale-override' } });
      const qc = new QueryClient();
      render(
        <QueryClientProvider client={qc}>
          <TokenSvcProvider config={{ baseUrl: '/api', auth: { mode: 'cookie' } }}>
            <StringsProbe />
          </TokenSvcProvider>
        </QueryClientProvider>,
      );
      expect(screen.getByText('Save')).toBeInTheDocument();
    });
  });
});
