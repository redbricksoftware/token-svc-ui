import { useId, useState } from 'react';
import {
  useMeterRateCards,
  useMeters,
  useSimulateMeterRateCard,
} from '../../../../../hooks/admin/useMeters';
import {
  METER_PRICE_PER_UNITS_OPTIONS,
  METER_UNIT_PRICE_MAX_DECIMALS,
  centsToUsdDisplay,
  decimalToMicroString,
  estimateMeterUsdCents,
  formatExactMicroCentsPerUnit,
  parseUsdToCents,
  parseUsdToMicroCents,
  pricingModelLabel,
  slugify,
  usdParseErrorMessage,
  usdPerUnitsToMicroCentsString,
} from '../../../../../money/usdConfig';
import {
  MeterAggregationENUM,
  MeterRateCardStatusENUM,
  PricingModelENUM,
} from '../../../../../types';
import { UsdInput } from '../../../../shared/UsdInput';
import { Button } from '../../../../shared/ui/Button';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { STRINGS } from '../../../../../strings';
import { TierBracketsEditor, tierRowsToDtos } from '../../MetersTab/TierBracketsEditor';
import { makeDefaultNewMeter, type WizardDraft, type WizardNewMeterDraft } from '../types';

function ExistingMeterSimulator({ meterId }: { meterId: string }) {
  const cards = useMeterRateCards(meterId);
  const simulate = useSimulateMeterRateCard();
  const [qty, setQty] = useState('10');
  const published = (cards.data?.items ?? []).find((c) => c.status === MeterRateCardStatusENUM.PUBLISHED);
  if (!published) return null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
      <input
        aria-label={`Simulate quantity ${meterId}`}
        className="h-7 w-20 rounded border border-zinc-300 px-2"
        value={qty}
        onChange={(e) => setQty(e.target.value)}
      />
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={() => void simulate.mutateAsync({ id: published.id, body: { quantity: qty } })}
      >
        {STRINGS.meters.simulate}
      </Button>
      {simulate.data && (
        <span className="rounded bg-zinc-100 px-2 py-0.5 font-medium">
          {simulate.data.quantityDecimal} → {simulate.data.totalUsd}
        </span>
      )}
    </div>
  );
}

export interface Step2MetersProps {
  draft: WizardDraft;
  onChange: (patch: Partial<WizardDraft>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step2Meters({ draft, onChange, onBack, onNext }: Step2MetersProps) {
  const uid = useId();
  const meters = useMeters();
  const [showCreate, setShowCreate] = useState(false);
  const [meterDraft, setMeterDraft] = useState<WizardNewMeterDraft>(() =>
    makeDefaultNewMeter('mtr-draft'),
  );
  const [slugEdited, setSlugEdited] = useState(false);
  const [previewQty, setPreviewQty] = useState('10');
  const [error, setError] = useState<string | null>(null);

  const meterRows = meters.data?.items ?? [];
  const pricePerUnits = meterDraft.pricePerUnits ?? 1;
  const isGraduated = meterDraft.pricingModel === PricingModelENUM.GRADUATED;
  const isTiered = isGraduated || meterDraft.pricingModel === PricingModelENUM.VOLUME;
  const unitDisplay = meterDraft.unit.trim() || 'unit';
  const perUnitPriceLabel =
    pricePerUnits === 1
      ? STRINGS.meters.unitPriceMicroCents
      : `Price per ${pricePerUnits.toLocaleString('en-US')} ($)`;

  const estimateCents = estimateMeterUsdCents({
    pricingModel: meterDraft.pricingModel,
    quantity: previewQty,
    unitPriceUsd: meterDraft.unitPriceUsd,
    pricePerUnits,
    packageSize: meterDraft.packageSize,
    includedQuantity: isGraduated ? '' : meterDraft.includedQuantity,
    minChargeUsd: meterDraft.minChargeUsd,
    maxChargeUsd: meterDraft.maxChargeUsd,
    tiers: meterDraft.tiers,
  });

  function toggleExisting(slug: string) {
    const exists = draft.selectedMeterSlugs.includes(slug);
    onChange({
      selectedMeterSlugs: exists
        ? draft.selectedMeterSlugs.filter((s) => s !== slug)
        : [...draft.selectedMeterSlugs, slug],
    });
  }

  function handleAddMeter() {
    setError(null);
    const resolvedSlug = meterDraft.slug.trim() || slugify(meterDraft.displayName);
    if (!resolvedSlug || !meterDraft.displayName.trim()) {
      setError('Enter a meter name and slug.');
      return;
    }
    if (!isTiered) {
      const rawUnit = meterDraft.unitPriceUsd.trim() === '' ? '0' : meterDraft.unitPriceUsd;
      if (meterDraft.pricingModel === PricingModelENUM.PER_UNIT) {
        const unitParsed = parseUsdToMicroCents(rawUnit, { maxDecimals: METER_UNIT_PRICE_MAX_DECIMALS });
        if ('error' in unitParsed) {
          setError(`Unit price: ${usdParseErrorMessage(unitParsed.error, METER_UNIT_PRICE_MAX_DECIMALS)}`);
          return;
        }
      } else {
        const unitParsed = parseUsdToCents(rawUnit);
        if ('error' in unitParsed) {
          setError(`Unit price: ${usdParseErrorMessage(unitParsed.error)}`);
          return;
        }
      }
    }
    if (meterDraft.pricingModel === PricingModelENUM.PACKAGE) {
      const pkg = decimalToMicroString(meterDraft.packageSize);
      if (!pkg || BigInt(pkg) <= 0n) {
        setError('Package size must be greater than 0.');
        return;
      }
    }
    if (meterDraft.minChargeUsd.trim()) {
      const p = parseUsdToCents(meterDraft.minChargeUsd);
      if ('error' in p) { setError(`Min charge: ${usdParseErrorMessage(p.error)}`); return; }
    }
    if (meterDraft.maxChargeUsd.trim()) {
      const p = parseUsdToCents(meterDraft.maxChargeUsd);
      if ('error' in p) { setError(`Max charge: ${usdParseErrorMessage(p.error)}`); return; }
    }
    if (isTiered) {
      try {
        const dtos = tierRowsToDtos(meterDraft.tiers, pricePerUnits);
        if (dtos.length === 0) {
          setError('Add at least one tier bracket.');
          return;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : STRINGS.money.notANumber);
        return;
      }
    }
    const created: WizardNewMeterDraft = {
      ...meterDraft,
      includedQuantity: isGraduated ? '' : meterDraft.includedQuantity,
      tempId: `mtr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      slug: resolvedSlug,
    };
    onChange({ newMeters: [...draft.newMeters, created] });
    setMeterDraft(makeDefaultNewMeter('mtr-draft'));
    setSlugEdited(false);
    setShowCreate(false);
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <CardTitle>{STRINGS.meters.title}</CardTitle>
          <Button type="button" size="sm" variant="secondary" onClick={() => setShowCreate((v) => !v)}>
            {showCreate ? STRINGS.cta.cancel : '+ Create new meter'}
          </Button>
        </div>

        {showCreate && (
          <div className="mb-4 space-y-3 rounded-md border border-blue-200 bg-blue-50/40 p-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
              <label className="block text-xs">
                Meter name
                <input
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm"
                  value={meterDraft.displayName}
                  onChange={(e) => {
                    const name = e.target.value;
                    setMeterDraft((prev) => ({
                      ...prev,
                      displayName: name,
                      ...(slugEdited ? {} : { slug: slugify(name) }),
                    }));
                  }}
                />
              </label>
              <label className="block text-xs">
                Meter slug
                <input
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm"
                  value={meterDraft.slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setMeterDraft((prev) => ({ ...prev, slug: e.target.value }));
                  }}
                />
              </label>
              <label className="block text-xs">
                {STRINGS.meters.unit}
                <input
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm"
                  value={meterDraft.unit}
                  onChange={(e) => setMeterDraft((prev) => ({ ...prev, unit: e.target.value }))}
                />
              </label>
              <label className="block text-xs">
                {STRINGS.meters.aggregation}
                <select
                  className="mt-1 box-border inline-block h-9 w-full appearance-none rounded-md border border-zinc-300 bg-white px-2 align-top text-sm"
                  value={meterDraft.aggregation}
                  onChange={(e) =>
                    setMeterDraft((prev) => ({ ...prev, aggregation: e.target.value as MeterAggregationENUM }))
                  }
                >
                  {Object.values(MeterAggregationENUM).map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <label className="block text-xs">
                {STRINGS.meters.pricingModel}
                <select
                  className="mt-1 box-border inline-block h-9 w-full appearance-none rounded-md border border-zinc-300 bg-white px-2 align-top text-sm"
                  value={meterDraft.pricingModel}
                  onChange={(e) => {
                    const nextModel = e.target.value as PricingModelENUM;
                    setMeterDraft((prev) => ({
                      ...prev,
                      pricingModel: nextModel,
                      ...(nextModel === PricingModelENUM.GRADUATED ? { includedQuantity: '' } : {}),
                    }));
                  }}
                >
                  <option value={PricingModelENUM.PER_UNIT}>{pricingModelLabel(PricingModelENUM.PER_UNIT)}</option>
                  <option value={PricingModelENUM.PACKAGE}>{pricingModelLabel(PricingModelENUM.PACKAGE)}</option>
                  <option value={PricingModelENUM.GRADUATED}>{pricingModelLabel(PricingModelENUM.GRADUATED)}</option>
                  <option value={PricingModelENUM.VOLUME}>{pricingModelLabel(PricingModelENUM.VOLUME)}</option>
                </select>
              </label>
              {meterDraft.pricingModel !== PricingModelENUM.PACKAGE && (
                <label className="block text-xs">
                  {STRINGS.meters.pricePerUnits}
                  <select
                    className="mt-1 box-border inline-block h-9 w-full appearance-none rounded-md border border-zinc-300 bg-white px-2 align-top text-sm"
                    value={String(pricePerUnits)}
                    onChange={(e) =>
                      setMeterDraft((prev) => ({ ...prev, pricePerUnits: Number(e.target.value) }))
                    }
                  >
                    {METER_PRICE_PER_UNITS_OPTIONS.map((opt) => (
                      <option key={opt} value={String(opt)}>
                        {opt === 1 ? `1 ${unitDisplay}` : `${opt.toLocaleString('en-US')} units`}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {!isTiered && (
                <div className="block text-xs">
                  <label htmlFor={`${uid}-price`} className="block">
                    {meterDraft.pricingModel === PricingModelENUM.PACKAGE
                      ? STRINGS.meters.packagePriceUsd
                      : perUnitPriceLabel}
                  </label>
                  <UsdInput
                    id={`${uid}-price`}
                    maxDecimals={meterDraft.pricingModel === PricingModelENUM.PER_UNIT ? METER_UNIT_PRICE_MAX_DECIMALS : 2}
                    className="mt-1"
                    value={meterDraft.unitPriceUsd}
                    onChange={(v) => setMeterDraft((prev) => ({ ...prev, unitPriceUsd: v }))}
                  />
                  {meterDraft.pricingModel === PricingModelENUM.PER_UNIT && pricePerUnits > 1 && (() => {
                    const eff = usdPerUnitsToMicroCentsString(
                      meterDraft.unitPriceUsd.trim() === '' ? '0' : meterDraft.unitPriceUsd,
                      pricePerUnits,
                    );
                    return eff !== null ? (
                      <span className="mt-0.5 block text-[11px] text-zinc-500">
                        = {formatExactMicroCentsPerUnit(eff)} / {unitDisplay}
                      </span>
                    ) : null;
                  })()}
                </div>
              )}
              {meterDraft.pricingModel === PricingModelENUM.PACKAGE && (
                <div className="block text-xs">
                  <label htmlFor={`${uid}-pkg-size`} className="block">
                    {STRINGS.meters.packageSizeMicro}
                  </label>
                  <input
                    id={`${uid}-pkg-size`}
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm"
                    placeholder="e.g. 1000"
                    value={meterDraft.packageSize}
                    onChange={(e) => setMeterDraft((prev) => ({ ...prev, packageSize: e.target.value }))}
                  />
                  <span className="mt-0.5 block text-[11px] text-zinc-500">
                    {STRINGS.meters.packageRoundsUpHint}
                  </span>
                </div>
              )}
              {!isGraduated && (
                <label className="block text-xs">
                  {STRINGS.meters.includedQuantity}
                  <input
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm"
                    placeholder="0"
                    value={meterDraft.includedQuantity}
                    onChange={(e) => setMeterDraft((prev) => ({ ...prev, includedQuantity: e.target.value }))}
                  />
                </label>
              )}
              <div className="block text-xs">
                <label htmlFor={`${uid}-min`} className="block">{STRINGS.meters.minChargeCents}</label>
                <UsdInput
                  id={`${uid}-min`}
                  className="mt-1"
                  placeholder="None"
                  value={meterDraft.minChargeUsd}
                  onChange={(v) => setMeterDraft((prev) => ({ ...prev, minChargeUsd: v }))}
                />
              </div>
              <div className="block text-xs">
                <label htmlFor={`${uid}-max`} className="block">{STRINGS.meters.maxChargeCents}</label>
                <UsdInput
                  id={`${uid}-max`}
                  className="mt-1"
                  placeholder="None"
                  value={meterDraft.maxChargeUsd}
                  onChange={(v) => setMeterDraft((prev) => ({ ...prev, maxChargeUsd: v }))}
                />
              </div>
            </div>

            {isTiered && (
              <div className="grid grid-cols-2 sm:grid-cols-4">
                <TierBracketsEditor
                  rows={meterDraft.tiers}
                  pricePerUnits={pricePerUnits}
                  unitLabel={unitDisplay}
                  showFreeTierHint={isGraduated}
                  onChange={(tiers) => setMeterDraft((prev) => ({ ...prev, tiers }))}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 rounded bg-white p-2 text-xs">
              <label className="inline-flex items-center gap-2">
                Preview quantity
                <input
                  className="h-8 w-24 rounded border border-zinc-300 px-2"
                  value={previewQty}
                  onChange={(e) => setPreviewQty(e.target.value)}
                />
              </label>
              <span className="font-semibold text-zinc-900">
                Estimated: {estimateCents !== null ? centsToUsdDisplay(estimateCents) : '—'}
              </span>
            </div>

            {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
            <Button type="button" size="sm" onClick={handleAddMeter}>
              Add meter to setup
            </Button>
          </div>
        )}

        {draft.newMeters.length > 0 && (
          <div className="mb-4 space-y-2 border-b border-zinc-200 pb-3">
            <h4 className="text-xs font-semibold uppercase text-zinc-500">New meters to create & publish</h4>
            {draft.newMeters.map((nm) => {
              const nmScale = nm.pricePerUnits ?? 1;
              const nmTerms =
                nm.pricingModel === PricingModelENUM.PACKAGE
                  ? ` · $${nm.unitPriceUsd || '0.00'} / ${nm.packageSize || '?'}`
                  : nm.pricingModel === PricingModelENUM.PER_UNIT
                    ? ` · $${nm.unitPriceUsd || '0.00'}${nmScale > 1 ? ` / ${nmScale.toLocaleString('en-US')}` : ''}`
                    : ` · ${nm.tiers.length} tier(s)`;
              return (
                <div key={nm.tempId} className="flex items-center justify-between rounded border border-zinc-200 p-2 text-sm">
                  <span>
                    <strong>{nm.displayName}</strong> ({nm.slug}) · {pricingModelLabel(nm.pricingModel)}{nmTerms}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => onChange({ newMeters: draft.newMeters.filter((x) => x.tempId !== nm.tempId) })}
                  >
                    {STRINGS.targets.remove}
                  </Button>
                </div>
              );
            })}
          </div>
        )}

        {meters.isPending && <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>}
        {!meters.isPending && meterRows.length === 0 && draft.newMeters.length === 0 && (
          <p className="mb-3 text-sm text-zinc-500">No existing meters yet. Click &ldquo;+ Create new meter&rdquo; above or skip to Step 4.</p>
        )}

        <div className="space-y-2">
          {meterRows.map((m) => {
            const checked = draft.selectedMeterSlugs.includes(m.slug);
            return (
              <div key={m.id} className="rounded-md border border-zinc-200 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 text-sm font-medium">
                    <input type="checkbox" checked={checked} onChange={() => toggleExisting(m.slug)} />
                    {m.displayName}
                  </label>
                  <span className="text-xs text-zinc-500">
                    {m.slug} · {m.unit} · {m.aggregation}
                  </span>
                </div>
                {checked && <ExistingMeterSimulator meterId={m.id} />}
              </div>
            );
          })}
        </div>
      </Card>

      <div className="flex justify-between pr-24 pb-2">
        <Button type="button" variant="secondary" onClick={onBack}>
          {STRINGS.wizard.back}
        </Button>
        <Button type="button" onClick={onNext}>
          {STRINGS.wizard.next}
        </Button>
      </div>
    </div>
  );
}
