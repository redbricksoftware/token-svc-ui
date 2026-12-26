import { useId } from 'react';
import type { PricingTierDTO } from '../../../../types';
import {
  METER_UNIT_PRICE_MAX_DECIMALS,
  decimalToMicroString,
  formatExactMicroCentsPerUnit,
  parseUsdToCents,
  parseUsdToMicroCents,
  roundDivBigInt,
  usdParseErrorMessage,
  usdPerUnitsToMicroCentsString,
} from '../../../../money/usdConfig';
import { UsdInput } from '../../../shared/UsdInput';
import { Button } from '../../../shared/ui/Button';
import { STRINGS } from '../../../../strings';

export { decimalToMicroString };

export interface TierDraftRow {
  upToUnits: string;
  unitPriceUsd: string;
  flatFeeUsd: string;
}

export function tierRowsToDtos(rows: TierDraftRow[], pricePerUnits = 1): PricingTierDTO[] {
  if (!Number.isInteger(pricePerUnits) || pricePerUnits < 1) {
    throw new Error('Price per units must be a positive whole number.');
  }
  return rows.map((r, idx) => {
    const unitParsed = parseUsdToMicroCents(r.unitPriceUsd.trim() === '' ? '0' : r.unitPriceUsd, {
      maxDecimals: METER_UNIT_PRICE_MAX_DECIMALS,
    });
    if ('error' in unitParsed) {
      throw new Error(
        `Tier ${idx + 1} unit price: ${usdParseErrorMessage(unitParsed.error, METER_UNIT_PRICE_MAX_DECIMALS)}`,
      );
    }
    let flatFeeCents: string | undefined;
    if (r.flatFeeUsd.trim()) {
      const flatParsed = parseUsdToCents(r.flatFeeUsd);
      if ('error' in flatParsed) {
        throw new Error(`Tier ${idx + 1} flat fee: ${usdParseErrorMessage(flatParsed.error)}`);
      }
      flatFeeCents = flatParsed.cents.toString();
    }
    let upToUnitsMicro: string | null = null;
    if (r.upToUnits.trim()) {
      const parsedCap = decimalToMicroString(r.upToUnits);
      if (parsedCap === null) {
        throw new Error(`Tier ${idx + 1} upper bound must be a valid non-negative number.`);
      }
      upToUnitsMicro = parsedCap;
    } else if (idx < rows.length - 1) {
      throw new Error(`Tier ${idx + 1}: ${STRINGS.meters.onlyLastTierBlank}`);
    }
    return {
      upToUnitsMicro,
      unitPriceMicroCents: roundDivBigInt(unitParsed.microCents, BigInt(pricePerUnits)).toString(),
      ...(flatFeeCents !== undefined ? { flatFeeCents } : {}),
    };
  });
}

export interface TierBracketsEditorProps {
  rows: TierDraftRow[];
  onChange?: (rows: TierDraftRow[]) => void;
  pricePerUnits?: number;
  unitLabel?: string;
  showFreeTierHint?: boolean;
  disabled?: boolean;
}

export function TierBracketsEditor({
  rows,
  onChange,
  pricePerUnits = 1,
  unitLabel = 'unit',
  showFreeTierHint = false,
  disabled = false,
}: TierBracketsEditorProps) {
  const uid = useId();
  const displayUnit = unitLabel.trim() || 'unit';
  const priceLabel =
    pricePerUnits === 1
      ? STRINGS.meters.unitPriceMicroCents
      : `Price per ${pricePerUnits.toLocaleString('en-US')} ($)`;

  function updateRow(idx: number, patch: Partial<TierDraftRow>) {
    if (disabled || !onChange) return;
    onChange(rows.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  }

  function removeRow(idx: number) {
    if (disabled || !onChange) return;
    onChange(rows.filter((_, i) => i !== idx));
  }

  function addRow() {
    if (disabled || !onChange) return;
    onChange([...rows, { upToUnits: '', unitPriceUsd: '0.00', flatFeeUsd: '' }]);
  }

  return (
    <div className="col-span-2 space-y-2 sm:col-span-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-700">Tier brackets</span>
        {!disabled && (
          <Button type="button" size="sm" variant="secondary" onClick={addRow}>
            + {STRINGS.targets.addTier}
          </Button>
        )}
      </div>
      {showFreeTierHint && !disabled && (
        <p className="text-[11px] text-zinc-500">{STRINGS.meters.tieredFreeTierHint}</p>
      )}
      {rows.map((row, idx) => {
        const isBlankNonLast = !disabled && idx < rows.length - 1 && row.upToUnits.trim() === '';
        const upToErrorId = `${uid}-upto-err-${idx}`;
        return (
        <div key={idx} className="grid grid-cols-1 gap-2 rounded border border-zinc-200 p-2 sm:grid-cols-4">
          <label className="block text-xs">
            Up to units (blank = ∞)
            <input
              disabled={disabled}
              aria-invalid={isBlankNonLast}
              aria-describedby={isBlankNonLast ? upToErrorId : undefined}
              className={`mt-1 box-border block h-9 w-full rounded-md border px-2 text-xs disabled:bg-zinc-100 disabled:text-zinc-600 ${isBlankNonLast ? 'border-red-500' : 'border-zinc-300'}`}
              placeholder="e.g. 10"
              value={row.upToUnits}
              onChange={(e) => updateRow(idx, { upToUnits: e.target.value })}
            />
            {isBlankNonLast && (
              <span id={upToErrorId} role="alert" className="mt-1 block text-xs text-red-700">
                {STRINGS.meters.onlyLastTierBlank}
              </span>
            )}
          </label>
          <div className="block text-xs">
            <label htmlFor={`${uid}-unit-${idx}`} className="block">
              {priceLabel}
            </label>
            <UsdInput
              id={`${uid}-unit-${idx}`}
              required={!disabled}
              disabled={disabled}
              maxDecimals={METER_UNIT_PRICE_MAX_DECIMALS}
              className="mt-1"
              value={row.unitPriceUsd}
              onChange={(val) => updateRow(idx, { unitPriceUsd: val })}
            />
            {pricePerUnits > 1 && (() => {
              const eff = usdPerUnitsToMicroCentsString(
                row.unitPriceUsd.trim() === '' ? '0' : row.unitPriceUsd,
                pricePerUnits,
              );
              return eff !== null ? (
                <span className="mt-0.5 block text-[11px] text-zinc-500">
                  = {formatExactMicroCentsPerUnit(eff)} / {displayUnit}
                </span>
              ) : null;
            })()}
          </div>
          <div className="block text-xs">
            <label htmlFor={`${uid}-flat-${idx}`} className="block">
              Flat fee ($)
            </label>
            <UsdInput
              id={`${uid}-flat-${idx}`}
              disabled={disabled}
              className="mt-1"
              placeholder={disabled ? '—' : 'optional'}
              value={row.flatFeeUsd}
              onChange={(val) => updateRow(idx, { flatFeeUsd: val })}
            />
          </div>
          {!disabled && (
            <div className="flex items-end">
              <Button type="button" size="sm" variant="ghost" onClick={() => removeRow(idx)}>
                {STRINGS.targets.remove}
              </Button>
            </div>
          )}
        </div>
        );
      })}
    </div>
  );
}
