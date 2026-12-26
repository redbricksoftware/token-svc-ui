import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  TierBracketsEditor,
  tierRowsToDtos,
} from '../../src/components/admin/AdminConsole/MetersTab/TierBracketsEditor';
import { STRINGS } from '../../src/strings';

describe('tierRowsToDtos', () => {
  it('converts tier draft rows to exact micro-cent DTOs with pricePerUnits scaling', () => {
    const dtos = tierRowsToDtos(
      [
        { upToUnits: '10', unitPriceUsd: '2.00', flatFeeUsd: '5.00' },
        { upToUnits: '', unitPriceUsd: '1.00', flatFeeUsd: '' },
      ],
      10,
    );
    expect(dtos).toEqual([
      {
        upToUnitsMicro: '10000000',
        unitPriceMicroCents: '20000000',
        flatFeeCents: '500',
      },
      {
        upToUnitsMicro: null,
        unitPriceMicroCents: '10000000',
      },
    ]);
  });

  it('supports up to 4 decimal places for tier unit prices and rejects 5 decimals', () => {
    expect(
      tierRowsToDtos(
        [
          { upToUnits: '1000', unitPriceUsd: '0.00', flatFeeUsd: '' },
          { upToUnits: '10000', unitPriceUsd: '0.01', flatFeeUsd: '' },
          { upToUnits: '', unitPriceUsd: '0.005', flatFeeUsd: '' },
        ],
        1,
      ),
    ).toEqual([
      { upToUnitsMicro: '1000000000', unitPriceMicroCents: '0' },
      { upToUnitsMicro: '10000000000', unitPriceMicroCents: '1000000' },
      { upToUnitsMicro: null, unitPriceMicroCents: '500000' },
    ]);
    expect(tierRowsToDtos([{ upToUnits: '', unitPriceUsd: '0.0001', flatFeeUsd: '' }], 1)).toEqual([
      { upToUnitsMicro: null, unitPriceMicroCents: '10000' },
    ]);
    expect(() =>
      tierRowsToDtos([{ upToUnits: '', unitPriceUsd: '0.00005', flatFeeUsd: '' }], 1),
    ).toThrow(/Use at most 4 decimal places/i);
  });

  it('rejects invalid pricePerUnits, invalid prices, flat fees, and upper bounds', () => {
    expect(() => tierRowsToDtos([], 0)).toThrow(/positive whole number/i);
    expect(() => tierRowsToDtos([], 1.5)).toThrow(/positive whole number/i);
    expect(() =>
      tierRowsToDtos([{ upToUnits: '10', unitPriceUsd: 'bad', flatFeeUsd: '' }]),
    ).toThrow(/Tier 1 unit price/i);
    expect(() =>
      tierRowsToDtos([{ upToUnits: '10', unitPriceUsd: '1.00', flatFeeUsd: 'nope' }]),
    ).toThrow(/Tier 1 flat fee/i);
    expect(() =>
      tierRowsToDtos([{ upToUnits: '-5', unitPriceUsd: '1.00', flatFeeUsd: '' }]),
    ).toThrow(/Tier 1 upper bound/i);
    expect(() =>
      tierRowsToDtos([
        { upToUnits: '', unitPriceUsd: '0.00', flatFeeUsd: '' },
        { upToUnits: '', unitPriceUsd: '0.01', flatFeeUsd: '' },
      ]),
    ).toThrow(/Tier 1: Only the last tier can be blank/i);
    expect(() =>
      tierRowsToDtos([
        { upToUnits: '', unitPriceUsd: '0.00', flatFeeUsd: '' },
        { upToUnits: '10000', unitPriceUsd: '0.01', flatFeeUsd: '' },
      ]),
    ).toThrow(/Tier 1: Only the last tier can be blank/i);
  });
});

describe('TierBracketsEditor component', () => {
  it('adds, updates, and removes tier bracket rows', () => {
    const onChange = vi.fn();
    render(
      <TierBracketsEditor
        rows={[{ upToUnits: '10', unitPriceUsd: '1.00', flatFeeUsd: '' }]}
        onChange={onChange}
        pricePerUnits={100}
        unitLabel="request"
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /\+ Add tier/i }));
    expect(onChange).toHaveBeenCalledWith([
      { upToUnits: '10', unitPriceUsd: '1.00', flatFeeUsd: '' },
      { upToUnits: '', unitPriceUsd: '0.00', flatFeeUsd: '' },
    ]);

    fireEvent.change(screen.getByLabelText(/Up to units/i), { target: { value: '25' } });
    expect(onChange).toHaveBeenLastCalledWith([
      { upToUnits: '25', unitPriceUsd: '1.00', flatFeeUsd: '' },
    ]);

    fireEvent.click(screen.getByRole('button', { name: /Remove/i }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it('renders free tier hint when showFreeTierHint is true', () => {
    render(
      <TierBracketsEditor
        rows={[{ upToUnits: '1000', unitPriceUsd: '0.00', flatFeeUsd: '' }]}
        onChange={vi.fn()}
        showFreeTierHint
      />,
    );
    expect(screen.getByText(STRINGS.meters.tieredFreeTierHint)).toBeInTheDocument();
  });

  it('shows inline error only on non-last blank tier rows', () => {
    render(
      <TierBracketsEditor
        rows={[
          { upToUnits: '', unitPriceUsd: '0.00', flatFeeUsd: '' },
          { upToUnits: '', unitPriceUsd: '0.01', flatFeeUsd: '' },
        ]}
        onChange={vi.fn()}
      />,
    );
    const alerts = screen.getAllByRole('alert');
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toHaveTextContent(STRINGS.meters.onlyLastTierBlank);
  });
});
