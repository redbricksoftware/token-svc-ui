import type { PricingTierDTO } from '../../../../types';
import {
  decimalToMicroString,
  usdToCentsString,
  usdToMicroCentsString,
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

export function tierRowsToDtos(rows: TierDraftRow[]): PricingTierDTO[] {
  return rows.map((r) => {
    const flatCents = r.flatFeeUsd.trim() ? usdToCentsString(r.flatFeeUsd) : null;
    return {
      upToUnitsMicro: decimalToMicroString(r.upToUnits),
      unitPriceMicroCents: usdToMicroCentsString(r.unitPriceUsd || '0') ?? '0',
      ...(flatCents ? { flatFeeCents: flatCents } : {}),
    };
  });
}

export interface TierBracketsEditorProps {
  rows: TierDraftRow[];
  onChange: (rows: TierDraftRow[]) => void;
}

export function TierBracketsEditor({ rows, onChange }: TierBracketsEditorProps) {
  function updateRow(idx: number, patch: Partial<TierDraftRow>) {
    onChange(rows.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  }

  function removeRow(idx: number) {
    onChange(rows.filter((_, i) => i !== idx));
  }

  function addRow() {
    onChange([...rows, { upToUnits: '', unitPriceUsd: '0.00', flatFeeUsd: '' }]);
  }

  return (
    <div className="col-span-2 space-y-2 sm:col-span-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-700">Tier brackets</span>
        <Button type="button" size="sm" variant="secondary" onClick={addRow}>
          + {STRINGS.targets.addTier}
        </Button>
      </div>
      {rows.map((row, idx) => (
        <div key={idx} className="grid grid-cols-1 gap-2 rounded border border-zinc-200 p-2 sm:grid-cols-4">
          <label className="block text-xs">
            Up to units (blank = ∞)
            <input
              className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs"
              placeholder="e.g. 10"
              value={row.upToUnits}
              onChange={(e) => updateRow(idx, { upToUnits: e.target.value })}
            />
          </label>
          <div className="block text-xs">
            <label htmlFor={`tier-unit-${idx}`} className="block">
              {STRINGS.meters.unitPriceMicroCents}
            </label>
            <UsdInput
              id={`tier-unit-${idx}`}
              required
              className="mt-1"
              value={row.unitPriceUsd}
              onChange={(val) => updateRow(idx, { unitPriceUsd: val })}
            />
          </div>
          <div className="block text-xs">
            <label htmlFor={`tier-flat-${idx}`} className="block">
              Flat fee ($)
            </label>
            <UsdInput
              id={`tier-flat-${idx}`}
              className="mt-1"
              placeholder="optional"
              value={row.flatFeeUsd}
              onChange={(val) => updateRow(idx, { flatFeeUsd: val })}
            />
          </div>
          <div className="flex items-end">
            <Button type="button" size="sm" variant="ghost" onClick={() => removeRow(idx)}>
              {STRINGS.targets.remove}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
