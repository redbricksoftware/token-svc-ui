import type { PricingTierDTO } from '../../../../types';
import { Button } from '../../../shared/ui/Button';
import { STRINGS } from '../../../../strings';

export interface TierDraftRow {
  upToUnits: string;
  unitPriceMicroCents: string;
  flatFeeCents: string;
}

export function decimalToMicroString(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const match = /^(\d+)(?:\.(\d{1,6}))?$/.exec(trimmed);
  if (!match) return null;
  const whole = BigInt(match[1]!);
  const frac = BigInt((match[2] ?? '').padEnd(6, '0'));
  return (whole * 1_000_000n + frac).toString();
}

export function tierRowsToDtos(rows: TierDraftRow[]): PricingTierDTO[] {
  return rows.map((r) => ({
    upToUnitsMicro: decimalToMicroString(r.upToUnits),
    unitPriceMicroCents: r.unitPriceMicroCents.trim() || '0',
    ...(r.flatFeeCents.trim() ? { flatFeeCents: r.flatFeeCents.trim() } : {}),
  }));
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
    onChange([...rows, { upToUnits: '', unitPriceMicroCents: '0', flatFeeCents: '' }]);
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
              className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
              placeholder="e.g. 10"
              value={row.upToUnits}
              onChange={(e) => updateRow(idx, { upToUnits: e.target.value })}
            />
          </label>
          <label className="block text-xs">
            {STRINGS.meters.unitPriceMicroCents}
            <input
              required
              className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
              value={row.unitPriceMicroCents}
              onChange={(e) => updateRow(idx, { unitPriceMicroCents: e.target.value })}
            />
          </label>
          <label className="block text-xs">
            Flat fee (cents)
            <input
              className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
              placeholder="optional"
              value={row.flatFeeCents}
              onChange={(e) => updateRow(idx, { flatFeeCents: e.target.value })}
            />
          </label>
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
