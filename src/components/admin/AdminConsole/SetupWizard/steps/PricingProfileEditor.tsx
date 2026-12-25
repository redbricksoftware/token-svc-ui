import { useId, useState } from 'react';
import {
  centsToUsdDisplay,
  centsToUsdInput,
  isZeroUsd,
  markupPctToBps,
  parseUsdToCents,
  roundDivBigInt,
  slugify,
  usdParseErrorMessage,
  usdPer1MToTokensPerCredit,
} from '../../../../../money/usdConfig';
import { UsdInput } from '../../../../shared/UsdInput';
import { Button } from '../../../../shared/ui/Button';
import { STRINGS } from '../../../../../strings';
import type {
  WizardClientRateDraft,
  WizardProfileRateCardDraft,
  WizardProviderCostDraft,
} from '../types';

const MARKUP_PRESETS: Array<[string, string]> = [
  ['+50% (1.5x)', '50'],
  ['+100% (2x)', '100'],
  ['+200% (3x)', '200'],
];

const TOKEN_FIELDS: Array<['inUsd' | 'outUsd' | 'cacheReadUsd' | 'cacheWriteUsd', string]> = [
  ['inUsd', 'Input'],
  ['outUsd', 'Output'],
  ['cacheReadUsd', 'Cache read'],
  ['cacheWriteUsd', 'Cache write'],
];

function activeTokenFieldsForCost(
  cost: WizardProviderCostDraft | undefined,
): Array<['inUsd' | 'outUsd' | 'cacheReadUsd' | 'cacheWriteUsd', string]> {
  if (!cost) return TOKEN_FIELDS;
  const nonZero = TOKEN_FIELDS.filter(([k]) => !isZeroUsd(cost[k]));
  return nonZero.length > 0 ? nonZero : TOKEN_FIELDS;
}

function applyMarkup(rawUsd: string, markupPct: number): string {
  const parsed = parseUsdToCents(rawUsd);
  if ('error' in parsed || !Number.isFinite(markupPct) || markupPct < 0) return '';
  const bps = BigInt(markupPctToBps(markupPct));
  return centsToUsdInput(roundDivBigInt(parsed.cents * bps, 10_000n));
}

function computeRates(
  cost: WizardProviderCostDraft | undefined,
  markupPctStr: string,
): { inUsd: string; outUsd: string; cacheReadUsd: string; cacheWriteUsd: string } {
  const num = markupPctStr.trim() === '' ? NaN : Number(markupPctStr);
  if (!cost || !Number.isFinite(num) || num < 0) {
    return { inUsd: '', outUsd: '', cacheReadUsd: '', cacheWriteUsd: '' };
  }
  return {
    inUsd: applyMarkup(cost.inUsd, num),
    outUsd: applyMarkup(cost.outUsd, num),
    cacheReadUsd: applyMarkup(cost.cacheReadUsd, num),
    cacheWriteUsd: applyMarkup(cost.cacheWriteUsd, num),
  };
}

function formatMultiplier(markupPctStr: string): string | null {
  const num = markupPctStr.trim() === '' ? NaN : Number(markupPctStr);
  if (!Number.isFinite(num) || num < 0) return null;
  return `${(1 + num / 100).toFixed(2).replace(/\.00$/, '.0').replace(/(\.\d)0$/, '$1')}x vendor cost`;
}

function validateProfileRate(
  cost: WizardProviderCostDraft | undefined,
  rate: WizardClientRateDraft,
  pegMicroCents: string | null,
  label: string,
): string | null {
  if (!pegMicroCents) return `${label}: Set a credit-to-currency ratio ($ / credit) first.`;
  if (rate.pricingMode === 'flat_markup') {
    const flatNum = (rate.flatMarkupPct ?? '').trim() === '' ? NaN : Number(rate.flatMarkupPct);
    if (!Number.isFinite(flatNum) || flatNum < 0) {
      return `${label}: Enter a valid non-negative flat markup %.`;
    }
  }
  const targetNum = rate.targetMarkupPct.trim() === '' ? NaN : Number(rate.targetMarkupPct);
  const floorNum = rate.floorMarkupPct.trim() === '' ? NaN : Number(rate.floorMarkupPct);
  if (!Number.isFinite(targetNum) || !Number.isFinite(floorNum)) {
    return `${label}: Enter valid margin guardrail percentages.`;
  }
  if (targetNum < floorNum) {
    return `${label}: Target margin alert % must be greater than or equal to minimum margin floor %.`;
  }
  const floorBps = markupPctToBps(floorNum);
  const hasAnyPositiveCost = Boolean(
    cost && TOKEN_FIELDS.some(([k]) => !isZeroUsd(cost[k])),
  );
  for (const [k, name] of TOKEN_FIELDS) {
    const clientRaw = rate[k];
    const costRaw = cost?.[k];
    if (hasAnyPositiveCost && isZeroUsd(costRaw) && isZeroUsd(clientRaw)) continue;
    if (!clientRaw.trim()) return `${label}: ${name} client rate is required.`;
    const parsedClient = parseUsdToCents(clientRaw);
    if ('error' in parsedClient) return `${label} (${name}): ${usdParseErrorMessage(parsedClient.error)}`;
    const conv = usdPer1MToTokensPerCredit(clientRaw, pegMicroCents);
    if ('error' in conv) {
      if (conv.error === 'EXCEEDS_PEG') return `${label} (${name}): ${STRINGS.money.exceedsPeg}`;
      if (conv.error === 'ZERO_RATE') return `${label} (${name}): Rate must be greater than $0.00.`;
      return `${label} (${name}): ${STRINGS.money.notANumber}`;
    }
    if (costRaw?.trim()) {
      const parsedCost = parseUsdToCents(costRaw);
      if (!('error' in parsedCost) && parsedCost.cents > 0n) {
        if (conv.effectiveCentsPer1M * 10_000n < parsedCost.cents * BigInt(floorBps)) {
          return `${label} (${name}): Effective client rate (${centsToUsdDisplay(conv.effectiveCentsPer1M)} / 1M) is below the ${floorNum}% minimum margin floor.`;
        }
      }
    }
  }
  return null;
}

export interface PricingProfileEditorProps {
  modelDisplayName: string;
  cost: WizardProviderCostDraft | undefined;
  pegMicroCents: string | null;
  existingSlugs: string[];
  onAdd: (profile: WizardProfileRateCardDraft) => void;
  onCancel: () => void;
}

export function PricingProfileEditor({
  modelDisplayName,
  cost,
  pegMicroCents,
  existingSlugs,
  onAdd,
  onCancel,
}: PricingProfileEditorProps) {
  const uid = useId();
  const [label, setLabel] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [rate, setRate] = useState<WizardClientRateDraft>(() => ({
    ...computeRates(cost, '100'),
    targetMarkupPct: '50',
    floorMarkupPct: '20',
    pricingMode: 'flat_markup',
    flatMarkupPct: '100',
  }));
  const [error, setError] = useState<string | null>(null);

  const mode = rate.pricingMode ?? 'flat_markup';
  const flatPct = rate.flatMarkupPct ?? '100';
  const multText = formatMultiplier(flatPct);

  function handleSubmit() {
    setError(null);
    const resolvedSlug = (slug.trim() || slugify(label)).trim();
    if (!resolvedSlug) {
      setError('Enter a profile name or slug.');
      return;
    }
    if (existingSlugs.includes(resolvedSlug)) {
      setError(`Profile slug "${resolvedSlug}" already exists on this model.`);
      return;
    }
    const err = validateProfileRate(cost, rate, pegMicroCents, `${modelDisplayName} (${resolvedSlug})`);
    if (err) {
      setError(err);
      return;
    }
    onAdd({
      tempId: `prof-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      slug: resolvedSlug,
      label: label.trim() || undefined,
      rate: { ...rate, rateCardSlug: resolvedSlug },
    });
  }

  return (
    <div className="space-y-3 rounded-md border border-blue-300 bg-white p-3">
      <div>
        <span className="text-xs font-semibold text-zinc-800">
          New pricing profile for {modelDisplayName}
        </span>
        <p className="mt-0.5 text-[11px] text-zinc-600">{STRINGS.wizard.pricingProfileHint}</p>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className="block text-xs">
          Profile name
          <input
            placeholder="e.g. Document Processing Agent"
            className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
            value={label}
            onChange={(e) => {
              const next = e.target.value;
              setLabel(next);
              if (!slugEdited) setSlug(slugify(next));
            }}
          />
        </label>
        <label className="block text-xs">
          {STRINGS.credits.rateCardSlugLabel}
          <input
            placeholder="e.g. doc-agent-opus"
            className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 font-mono text-xs"
            value={slug}
            onChange={(e) => {
              setSlugEdited(true);
              setSlug(e.target.value);
            }}
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-3 text-xs">
        <label className="inline-flex items-center gap-1.5">
          <input
            type="radio"
            name={`${uid}-mode`}
            checked={mode === 'flat_markup'}
            onChange={() =>
              setRate((prev) => ({
                ...prev,
                pricingMode: 'flat_markup',
                flatMarkupPct: flatPct,
                ...computeRates(cost, flatPct),
              }))
            }
          />
          {STRINGS.wizard.pricingModeFlat}
        </label>
        <label className="inline-flex items-center gap-1.5">
          <input
            type="radio"
            name={`${uid}-mode`}
            checked={mode === 'custom'}
            onChange={() => setRate((prev) => ({ ...prev, pricingMode: 'custom' }))}
          />
          {STRINGS.wizard.pricingModeCustom}
        </label>
      </div>

      {mode === 'flat_markup' ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-end gap-3">
            <label className="block text-xs">
              Profile markup over vendor cost (%)
              <input
                className="mt-1 box-border block h-9 w-28 rounded-md border border-zinc-300 bg-white px-2 text-sm"
                value={flatPct}
                onChange={(e) => {
                  const nextPct = e.target.value;
                  setRate((prev) => ({
                    ...prev,
                    pricingMode: 'flat_markup',
                    flatMarkupPct: nextPct,
                    ...computeRates(cost, nextPct),
                  }));
                }}
              />
            </label>
            {multText && <span className="pb-2 text-xs font-medium text-blue-700">= {multText}</span>}
            <div className="flex flex-wrap gap-1 pb-1">
              {MARKUP_PRESETS.map(([lbl, pct]) => (
                <Button
                  key={lbl}
                  type="button"
                  size="sm"
                  variant={flatPct === pct ? 'primary' : 'secondary'}
                  onClick={() =>
                    setRate((prev) => ({
                      ...prev,
                      pricingMode: 'flat_markup',
                      flatMarkupPct: pct,
                      ...computeRates(cost, pct),
                    }))
                  }
                >
                  {lbl}
                </Button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {activeTokenFieldsForCost(cost).map(([k, lbl]) => {
              const parsedCost = cost?.[k] ? parseUsdToCents(cost[k]) : null;
              const parsedClient = rate[k] ? parseUsdToCents(rate[k]) : null;
              return (
                <div key={k} className="rounded border border-zinc-200 bg-zinc-50 p-2 text-xs">
                  <div className="font-medium text-zinc-700">{lbl}</div>
                  <div className="mt-0.5">
                    {parsedCost && !('error' in parsedCost) ? centsToUsdDisplay(parsedCost.cents) : '—'}
                    {' → '}
                    <strong>
                      {parsedClient && !('error' in parsedClient) ? centsToUsdDisplay(parsedClient.cents) : '—'}
                    </strong>
                    <span className="text-zinc-500"> / 1M</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {activeTokenFieldsForCost(cost).map(([k, lbl]) => (
            <div key={k} className="text-xs">
              <label htmlFor={`${uid}-${k}`} className="block">
                Profile {lbl} ($ / 1M)
              </label>
              <UsdInput
                id={`${uid}-${k}`}
                className="mt-1"
                value={rate[k]}
                onChange={(v) => setRate((prev) => ({ ...prev, pricingMode: 'custom', [k]: v }))}
              />
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 sm:w-96">
        <label className="block text-xs">
          {STRINGS.credits.marginTargetBps}
          <input
            className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs"
            value={rate.targetMarkupPct}
            onChange={(e) => setRate((prev) => ({ ...prev, targetMarkupPct: e.target.value }))}
          />
        </label>
        <label className="block text-xs">
          {STRINGS.credits.marginFloorBps}
          <input
            className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs"
            value={rate.floorMarkupPct}
            onChange={(e) => setRate((prev) => ({ ...prev, floorMarkupPct: e.target.value }))}
          />
        </label>
      </div>

      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}

      <div className="flex gap-2">
        <Button type="button" size="sm" onClick={handleSubmit}>
          Add profile
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
          {STRINGS.cta.cancel}
        </Button>
      </div>
    </div>
  );
}
