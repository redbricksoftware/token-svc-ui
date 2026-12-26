import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EntitlementGuard, QuotaStatusBanner } from '../../src';
import { makeCreditVerdict } from '../test-utils';
import { MeterCapWindowENUM } from '../../src/types';

describe('EntitlementGuard & QuotaStatusBanner modes', () => {
  it('handles hide, overlay, meter hard cap, and credit limit states in EntitlementGuard', async () => {
    const user = userEvent.setup();
    const onUpgrade = vi.fn();
    const onRequestMore = vi.fn();

    const baseSnap = {
      orgId: 'o1',
      plan: null,
      assignedAt: null,
      effectiveFrom: null,
      entitlements: { sso: false },
      meterCaps: [
        {
          capId: 'c1',
          meterSlug: 'docs',
          meterDisplayName: 'Docs',
          unit: 'doc',
          window: MeterCapWindowENUM.MONTH,
          dimensionKey: null,
          dimensionValue: null,
          softCapDecimal: '80',
          hardCapDecimal: '100',
          usedDecimal: '100',
          utilizationPercent: 100,
          softCapExceeded: true,
          hardCapExceeded: true,
          enforceHardCap: true,
          thresholdPercents: [80, 95],
          periodStart: '',
          periodEnd: '',
        },
      ],
      credits: makeCreditVerdict({ canProceed: false }),
    };

    // Hide mode renders fallback
    const { rerender } = render(
      <EntitlementGuard
        orgId="o1"
        feature="sso"
        blockedMode="hide"
        fallback={<span>Upgrade required fallback</span>}
        entitlements={baseSnap}
      >
        <span>Secret</span>
      </EntitlementGuard>,
    );
    expect(screen.getByText('Upgrade required fallback')).toBeInTheDocument();
    expect(screen.queryByText('Secret')).not.toBeInTheDocument();

    // Meter hard cap overlay with Request more button
    rerender(
      <EntitlementGuard
        orgId="o1"
        meterSlug="docs"
        blockedMode="overlay"
        onRequestMore={onRequestMore}
        entitlements={baseSnap}
      >
        <span>Run job</span>
      </EntitlementGuard>,
    );
    expect(screen.getByText(/Meter hard cap reached/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Request more/i }));
    expect(onRequestMore).toHaveBeenCalledTimes(1);

    // Credit limit reached with onUpgrade fallback
    rerender(
      <EntitlementGuard
        orgId="o1"
        requireCredits
        blockedMode="overlay"
        onUpgrade={onUpgrade}
        entitlements={baseSnap}
      >
        <span>Generate</span>
      </EntitlementGuard>,
    );
    expect(screen.getByText(/Credit limit reached/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Request more/i }));
    expect(onUpgrade).toHaveBeenCalledTimes(1);
  });

  it('handles blocked hard_stop, projected overage, and healthy states in QuotaStatusBanner', async () => {
    const user = userEvent.setup();
    const onPurchase = vi.fn();
    const onRequestIncrease = vi.fn();

    const { rerender } = render(
      <QuotaStatusBanner
        orgId="o1"
        capMode="hard_stop"
        onPurchase={onPurchase}
        onRequestIncrease={onRequestIncrease}
        balance={makeCreditVerdict({ canProceed: false, spentCredits: '1000', effectiveLimitCredits: '1000' })}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(/Hard cap reached/i);
    await user.click(screen.getByRole('button', { name: 'Request increase' }));
    expect(onRequestIncrease).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Add credits' }));
    expect(onPurchase).toHaveBeenCalledTimes(1);

    // Projected overage in hard_stop mode
    rerender(
      <QuotaStatusBanner
        orgId="o1"
        showProjection
        capMode="hard_stop"
        projectedPercent={135}
        hitDateLabel="Dec 29"
        shortfallLabel="350 cr"
        balance={makeCreditVerdict({ canProceed: true, spentCredits: '600', effectiveLimitCredits: '1000' })}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent(/Projected to hit 100% hard stop/i);

    // Healthy hidden by default, shown when showWhenHealthy=true
    rerender(
      <QuotaStatusBanner
        orgId="o1"
        showWhenHealthy
        balance={makeCreditVerdict({ canProceed: true, spentCredits: '200', effectiveLimitCredits: '1000' })}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent(/Healthy capacity/i);
  });
});
