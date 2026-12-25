import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  EntitlementGuard,
  LiveReservationBadge,
  PreFlightCostEstimate,
  QuotaPill,
  QuotaStatusBanner,
  ResourceQuotaBar,
  UserActivityLedger,
  UserAllocationCard,
} from '../../src';
import { MeterCapWindowENUM } from '../../src/types';
import { makeCreditVerdict } from '../test-utils';

describe('Individual User widgets (8)', () => {
  it('renders QuotaPill with projection chip and top-up trigger', () => {
    const onTopUp = vi.fn();
    render(
      <QuotaPill
        orgId="o1"
        balance={makeCreditVerdict({ spentCredits: '6200', effectiveLimitCredits: '10000' })}
        showProjection
        projectedPercent={118}
        onTopUp={onTopUp}
      />,
    );
    expect(screen.getByText('Proj. 118%')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /top up/i }));
    expect(onTopUp).toHaveBeenCalledWith({ orgId: 'o1', subjectId: undefined, metric: 'credits' });
  });

  it('renders ResourceQuotaBar in hard_stop clamp mode with shortfall CTA', () => {
    const onRequestMore = vi.fn();
    render(
      <ResourceQuotaBar
        orgId="o1"
        meterSlug="outcomes"
        subjectId="usr_maya"
        showProjection
        capMode="hard_stop"
        projectedPercent={128}
        shortfallLabel="56 outcomes"
        hitDateLabel="Dec 27"
        onRequestMore={onRequestMore}
        cap={{
          capId: 'c1',
          meterSlug: 'outcomes',
          meterDisplayName: 'Document Outcomes',
          unit: 'outcomes',
          window: MeterCapWindowENUM.MONTH,
          dimensionKey: 'subjectId',
          dimensionValue: 'usr_maya',
          usedDecimal: '124.5',
          softCapDecimal: '160',
          hardCapDecimal: '200',
          thresholdPercents: [80],
          enforceHardCap: true,
          softCapExceeded: false,
          hardCapExceeded: false,
          utilizationPercent: 62,
        }}
      />,
    );
    expect(screen.getByText(/hits 100% hard stop/i)).toBeInTheDocument();
    expect(screen.getByText(/56 outcomes/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Request more' }));
    expect(onRequestMore).toHaveBeenCalledWith('outcomes');
  });

  it('renders UserAllocationCard with mixed per-meter cap modes', () => {
    render(
      <UserAllocationCard
        orgId="o1"
        userName="Maya Chen"
        showProjection
        allocations={[
          { slug: 'credits', label: 'Credits', used: 6200, limit: 10000, unit: 'cr', capMode: 'hard_stop', projectedPercent: 120 },
          { slug: 'storage_gb', label: 'Storage', used: 41, limit: 50, unit: 'GB', capMode: 'overage', projectedPercent: 116 },
        ]}
      />,
    );
    expect(screen.getByText('Hard stop')).toBeInTheDocument();
    expect(screen.getByText('Overage billed')).toBeInTheDocument();
  });

  it('renders PreFlightCostEstimate and invokes onVerdict', () => {
    const onVerdict = vi.fn();
    render(
      <PreFlightCostEstimate
        orgId="o1"
        llm="anthropic"
        model="claude-sonnet-4-6"
        estimate={{ inputTokens: 1000n, outputTokens: 200n }}
        estimatedCreditsMicro={42_000_000n}
        balance={makeCreditVerdict({ remainingCredits: '1000', canProceed: true })}
        onVerdict={onVerdict}
      />,
    );
    expect(screen.getByText(/42\.00 credits/)).toBeInTheDocument();
    expect(screen.getByText('Can proceed')).toBeInTheDocument();
    expect(onVerdict).toHaveBeenCalled();
  });

  it('renders QuotaStatusBanner projection alert and dismisses cleanly', () => {
    render(
      <QuotaStatusBanner
        orgId="o1"
        showProjection
        capMode="hard_stop"
        projectedPercent={128}
        hitDateLabel="Dec 27"
        shortfallLabel="2,800 cr"
        dismissible
        balance={makeCreditVerdict({ spentCredits: '620', effectiveLimitCredits: '1000' })}
      />,
    );
    expect(screen.getByText(/Projected to hit 100% hard stop/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /dismiss/i }));
    expect(screen.queryByText(/Projected to hit 100% hard stop/)).not.toBeInTheDocument();
  });

  it('filters UserActivityLedger by resource kind', () => {
    render(
      <UserActivityLedger
        orgId="o1"
        items={[
          { id: '1', occurredAt: '2026-12-25T10:00:00Z', resourceKind: 'LLM', label: 'Chat', quantityLabel: '1k tok', consumedLabel: '4 cr' },
          { id: '2', occurredAt: '2026-12-25T11:00:00Z', resourceKind: 'Outcomes', label: 'Invoice', quantityLabel: '1.5 u', consumedLabel: '1.5 u' },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Outcomes' }));
    expect(screen.queryByText('Chat')).not.toBeInTheDocument();
    expect(screen.getByText('Invoice')).toBeInTheDocument();
  });

  it('blocks locked features inside EntitlementGuard', () => {
    const onUpgrade = vi.fn();
    render(
      <EntitlementGuard
        orgId="o1"
        feature="sso"
        onUpgrade={onUpgrade}
        entitlements={{
          orgId: 'o1',
          plan: null,
          assignedAt: null,
          effectiveFrom: null,
          entitlements: { sso: false },
          meterCaps: [],
          credits: makeCreditVerdict(),
        }}
      >
        <button type="button">Protected Action</button>
      </EntitlementGuard>,
    );
    expect(screen.getByText(/Feature locked \(sso\)/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Upgrade plan' }));
    expect(onUpgrade).toHaveBeenCalled();
  });

  it('renders LiveReservationBadge with held, settled, release, and TTL', () => {
    const onSettle = vi.fn();
    render(
      <LiveReservationBadge
        orgId="o1"
        reservationId="res_9f2a"
        heldCredits={500}
        settledCredits={184}
        ttlSeconds={252}
        onSettle={onSettle}
      />,
    );
    expect(screen.getByText('316 cr')).toBeInTheDocument();
    expect(screen.getByText('TTL 04:12')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /settle/i }));
    expect(onSettle).toHaveBeenCalledWith('res_9f2a');
  });
});
