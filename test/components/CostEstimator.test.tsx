import { describe, it, expect, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import type { JsonBodyType } from 'msw';
import { server } from '../setup';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { renderWithProviders, makeCreditVerdict } from '../test-utils';
import { CostEstimator } from '../../src/components/shared/CostEstimator';

const BASE = 'http://test.local/api';
const ESTIMATE_URL = `${BASE}/organizations/o1/token-svc/credit/estimate`;
const BALANCE_URL = `${BASE}/organizations/o1/token-svc/credit/balance`;

/** 2.5 credits, in micro-credits. */
const PRICED = { modelKnown: true, estimatedCreditsMicro: '2500000' };

function mockEstimate(body: JsonBodyType = PRICED) {
  server.use(http.post(ESTIMATE_URL, () => HttpResponse.json(body)));
}

function mockBalance(verdict = makeCreditVerdict()) {
  server.use(http.get(BALANCE_URL, () => HttpResponse.json(verdict)));
}

function render(props: Partial<React.ComponentProps<typeof CostEstimator>> = {}) {
  return renderWithProviders(
    <CostEstimator
      orgId="o1"
      llm="anthropic"
      model="claude-sonnet-4-6"
      estimate={{ inputTokens: 1_000_000n, outputTokens: 1_000_000n }}
      {...props}
    />,
  );
}

describe('CostEstimator', () => {
  it('renders the server-priced estimate in credits', async () => {
    mockEstimate();
    mockBalance();
    render();
    await waitFor(() => expect(screen.getByText('2.50 credits')).toBeInTheDocument());
  });

  it('sends the token counts as strings on the estimate body', async () => {
    let bodySeen: unknown = null;
    server.use(
      http.post(ESTIMATE_URL, async ({ request }) => {
        bodySeen = await request.json();
        return HttpResponse.json(PRICED);
      }),
    );
    mockBalance();
    render({ estimate: { inputTokens: 12n, outputTokens: 34n, cacheReadTokens: 56n } });

    await waitFor(() => expect(screen.getByText('2.50 credits')).toBeInTheDocument());
    expect(bodySeen).toEqual({
      llm: 'anthropic',
      model: 'claude-sonnet-4-6',
      // BigInt is not JSON-serialisable; the hook must stringify or the request
      // throws before it is ever sent.
      estimate: { inputTokens: '12', outputTokens: '34', cacheReadTokens: '56' },
    });
  });

  it('surfaces the credit verdict and fires onVerdict', async () => {
    mockEstimate();
    mockBalance(makeCreditVerdict({ canProceed: false, blockedBy: 'CREDITS' as never, boundWindow: 'DAY' as never, remainingCredits: '0' }));
    const onVerdict = vi.fn();
    render({ onVerdict });

    await waitFor(() => expect(onVerdict).toHaveBeenCalled());
    // FLUX-UX-1 C1: the refusal names WHICH window bound it, not just "blocked".
    expect(screen.getByText(/daily credit limit reached/i)).toBeInTheDocument();
  });

  it('says nothing about the verdict for an unconfigured org', async () => {
    mockEstimate();
    mockBalance(makeCreditVerdict({ configured: false }));
    render();

    await waitFor(() => expect(screen.getByText('2.50 credits')).toBeInTheDocument());
    expect(screen.queryByText(/within your credit balance/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/out of credits/i)).not.toBeInTheDocument();
  });

  describe('an unpriceable call never renders a confident zero', () => {
    it('reports an uncatalogued model', async () => {
      mockEstimate({ modelKnown: false, estimatedCreditsMicro: null });
      mockBalance();
      render();
      await waitFor(() => expect(screen.getByText(/isn't in the catalog/i)).toBeInTheDocument());
      expect(screen.queryByText(/credits$/)).not.toBeInTheDocument();
    });

    it('reports a priceable model svc could not denominate (unreadable peg)', async () => {
      mockEstimate({ modelKnown: true, estimatedCreditsMicro: null });
      mockBalance();
      render();
      await waitFor(() => expect(screen.getByText(/estimate unavailable/i)).toBeInTheDocument());
      expect(screen.queryByText(/isn't in the catalog/i)).not.toBeInTheDocument();
    });
  });

  it('fires onVerdict once per distinct verdict even with an unstable callback identity', async () => {
    mockEstimate();
    mockBalance();

    const onVerdict = vi.fn();
    // A parent that re-renders on a button click while passing an INLINE arrow to
    // onVerdict — its identity changes every render. The ref-keyed effect must not
    // re-fire the verdict callback on those identity-only re-renders.
    function Parent() {
      const [, setTick] = React.useState(0);
      return (
        <>
          <button type="button" onClick={() => setTick((t) => t + 1)}>
            rerender
          </button>
          <CostEstimator
            orgId="o1"
            llm="anthropic"
            model="claude-sonnet-4-6"
            estimate={{ inputTokens: 1_000_000n, outputTokens: 1_000_000n }}
            onVerdict={(v) => onVerdict(v)}
          />
        </>
      );
    }

    renderWithProviders(<Parent />);
    await waitFor(() => expect(onVerdict).toHaveBeenCalledTimes(1));

    // Force several parent re-renders (new inline arrow each time); verdict data is unchanged.
    await userEvent.click(screen.getByRole('button', { name: /rerender/i }));
    await userEvent.click(screen.getByRole('button', { name: /rerender/i }));
    await userEvent.click(screen.getByRole('button', { name: /rerender/i }));

    expect(onVerdict).toHaveBeenCalledTimes(1);
  });

  /**
   * The whole point of moving pricing server-side: the browser must no longer
   * need catalog prices to render an estimate. If this ever fails, someone has
   * reintroduced client-side cents arithmetic.
   */
  it('never touches the public model catalog', async () => {
    const catalogHits = vi.fn();
    server.use(
      http.get(`${BASE}/token-svc/catalog/models`, () => {
        catalogHits();
        return HttpResponse.json({ items: [] });
      }),
    );
    mockEstimate();
    mockBalance();
    render();

    await waitFor(() => expect(screen.getByText('2.50 credits')).toBeInTheDocument());
    expect(catalogHits).not.toHaveBeenCalled();
  });
});
