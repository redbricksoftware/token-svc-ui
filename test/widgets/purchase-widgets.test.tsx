import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  AutoTopUpSettingsCard,
  CapacityRequestForm,
  CreditGrantLedger,
  CreditTopUpPicker,
  PlanUpgradeSwitcher,
  PricingCalculatorWidget,
  ResourceCapacityOrderer,
} from '../../src';
import { CreditGrantSourceENUM } from '../../src/types';

describe('Purchasing & Capacity widgets (7)', () => {
  it('selects pack and invokes onCheckout in CreditTopUpPicker', () => {
    const onCheckout = vi.fn();
    render(
      <CreditTopUpPicker
        orgId="o1"
        currentBalanceCredits={3800}
        allowCustomAmount
        packs={[
          { id: 'p10', credits: 10000, priceUsd: 20 },
          { id: 'p50', credits: 50000, priceUsd: 85, badge: 'Popular' },
        ]}
        onCheckout={onCheckout}
      />,
    );
    expect(screen.getByText('53,800 cr')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Continue to Checkout/ }));
    expect(onCheckout).toHaveBeenCalledWith({ credits: 50000, priceUsd: 85, packId: 'p50' });
  });

  it('increments capacity and computes delta in ResourceCapacityOrderer', () => {
    const onOrder = vi.fn();
    render(
      <ResourceCapacityOrderer
        orgId="o1"
        items={[{ meterSlug: 'seats', label: 'Extra Seats', unitPriceUsd: 15, unitLabel: 'seat', initialQty: 1 }]}
        onOrder={onOrder}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Increase Extra Seats/ }));
    fireEvent.click(screen.getByRole('button', { name: /Order Capacity/ }));
    expect(onOrder).toHaveBeenCalledWith({
      items: [{ meterSlug: 'seats', quantity: 2, subtotalUsd: 30 }],
      totalUsd: 30,
    });
  });

  it('switches billing interval and selects plan in PlanUpgradeSwitcher', () => {
    const onSelectPlan = vi.fn();
    render(
      <PlanUpgradeSwitcher
        orgId="o1"
        currentPlanSlug="starter"
        plans={[
          { slug: 'starter', name: 'Starter', monthlyPriceUsd: 50, features: ['25k cr'] },
          { slug: 'growth', name: 'Growth', monthlyPriceUsd: 200, features: ['125k cr'] },
        ]}
        onSelectPlan={onSelectPlan}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: /Annual/ }));
    expect(screen.getByText('$160')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Select Growth' }));
    expect(onSelectPlan).toHaveBeenCalledWith({ planSlug: 'growth', billingInterval: 'annual' });
  });

  it('saves auto top-up rule in AutoTopUpSettingsCard', () => {
    const onSave = vi.fn();
    render(<AutoTopUpSettingsCard orgId="o1" onSave={onSave} />);
    fireEvent.click(screen.getByRole('tab', { name: /Hard stop/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Save Rule' }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ enabled: true, overageMode: 'hard_stop' }));
  });

  it('submits request in CapacityRequestForm', async () => {
    const onSubmitRequest = vi.fn();
    render(<CapacityRequestForm orgId="o1" approverName="Jordan" onSubmitRequest={onSubmitRequest} />);
    fireEvent.click(screen.getByRole('button', { name: /Send Request/ }));
    expect(onSubmitRequest).toHaveBeenCalled();
    expect(await screen.findByText(/Request sent to Jordan/)).toBeInTheDocument();
  });

  it('recomputes recommended plan in PricingCalculatorWidget', () => {
    const onSelectPlan = vi.fn();
    render(<PricingCalculatorWidget onSelectPlan={onSelectPlan} />);
    fireEvent.change(screen.getByRole('slider', { name: 'Seats' }), { target: { value: '60' } });
    fireEvent.click(screen.getByRole('button', { name: /Choose .* Plan/ }));
    expect(onSelectPlan).toHaveBeenCalledWith(expect.objectContaining({ planSlug: 'scale' }));
  });

  it('renders FIFO burn order and grants in CreditGrantLedger', () => {
    render(
      <CreditGrantLedger
        orgId="o1"
        grants={[
          {
            id: 'g1',
            orgId: 'o1',
            source: CreditGrantSourceENUM.TOP_UP,
            amountCredits: '50000',
            grantedAt: '2026-12-15T00:00:00Z',
            expiresAt: null,
            periodKey: null,
            metadata: { reason: 'Pack #42' },
            idempotencyKey: null,
            createdAt: '2026-12-15T00:00:00Z',
          },
        ]}
      />,
    );
    expect(screen.getByText(/Burn order: FIFO/)).toBeInTheDocument();
    expect(screen.getByText('Pack #42')).toBeInTheDocument();
  });
});
