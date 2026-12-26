import { useState, type FormEvent } from 'react';
import {
  useCreateMeter,
  useCreateMeterRateCard,
  useMeterRateCards,
  useMeters,
  usePublishMeterRateCard,
  useRetireMeterRateCard,
  useSimulateMeterRateCard,
} from '../../../../hooks/admin/useMeters';
import { useFeatures } from '../../../../hooks/admin/useFeatures';
import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';
import {
  METER_PRICE_PER_UNITS_OPTIONS,
  METER_UNIT_PRICE_MAX_DECIMALS,
  MICROS_PER_CENT,
  centsToUsdDisplay,
  decimalToMicroString,
  formatExactMicroCentsPerUnit,
  formatMeterUnitRate,
  microCentsToUsdDisplay,
  microToDecimalString,
  parseUsdToCents,
  parseUsdToMicroCents,
  pricingModelLabel,
  roundDivBigInt,
  usdParseErrorMessage,
  usdPerUnitsToMicroCentsString,
  type MeterPricePerUnits,
} from '../../../../money/usdConfig';
import {
  MeterAggregationENUM,
  MeterRateCardStatusENUM,
  PricingModelENUM,
  type PricingTierDTO,
} from '../../../../types';
import { UsdInput } from '../../../shared/UsdInput';
import { Card, CardTitle } from '../../../shared/ui/Card';
import { Button } from '../../../shared/ui/Button';
import { STRINGS } from '../../../../strings';
import { TierBracketsEditor, tierRowsToDtos, type TierDraftRow } from './TierBracketsEditor';

function MeterRateCardsPanel({ meterId, unitLabel = 'unit' }: { meterId: string; unitLabel?: string }) {
  const cards = useMeterRateCards(meterId);
  const createCard = useCreateMeterRateCard(meterId);
  const publishCard = usePublishMeterRateCard(meterId);
  const retireCard = useRetireMeterRateCard(meterId);
  const simulate = useSimulateMeterRateCard();

  const [version, setVersion] = useState('1.0');
  const [pricingModel, setPricingModel] = useState<PricingModelENUM>(PricingModelENUM.PER_UNIT);
  const [pricePerUnits, setPricePerUnits] = useState<MeterPricePerUnits>(1);
  const [unitPriceUsd, setUnitPriceUsd] = useState('1.00');
  const [packageSize, setPackageSize] = useState('');
  const [includedQuantity, setIncludedQuantity] = useState('');
  const [minimumChargeUsd, setMinimumChargeUsd] = useState('');
  const [maximumChargeUsd, setMaximumChargeUsd] = useState('');
  const [tierRows, setTierRows] = useState<TierDraftRow[]>([
    { upToUnits: '', unitPriceUsd: '1.00', flatFeeUsd: '' },
  ]);
  const [simQty, setSimQty] = useState('10');
  const [error, setError] = useState<string | null>(null);

  const isGraduated = pricingModel === PricingModelENUM.GRADUATED;
  const isTiered = isGraduated || pricingModel === PricingModelENUM.VOLUME;
  const displayUnit = unitLabel.trim() || 'unit';
  const perUnitPriceLabel =
    pricePerUnits === 1
      ? STRINGS.meters.unitPriceMicroCents
      : `Price per ${pricePerUnits.toLocaleString('en-US')} ($)`;

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    let tiers: PricingTierDTO[] | null = null;
    let unitPriceMicroCents = '0';
    if (isTiered) {
      try {
        tiers = tierRowsToDtos(tierRows, pricePerUnits);
      } catch (err) {
        setError(err instanceof Error ? err.message : STRINGS.money.notANumber);
        return;
      }
      if (tiers.length === 0) {
        setError('Add at least one tier bracket');
        return;
      }
    } else {
      const rawUnit = unitPriceUsd.trim() === '' ? '0' : unitPriceUsd;
      if (pricingModel === PricingModelENUM.PER_UNIT) {
        const unitParsed = parseUsdToMicroCents(rawUnit, { maxDecimals: METER_UNIT_PRICE_MAX_DECIMALS });
        if ('error' in unitParsed) {
          setError(`Unit price: ${usdParseErrorMessage(unitParsed.error, METER_UNIT_PRICE_MAX_DECIMALS)}`);
          return;
        }
        unitPriceMicroCents = roundDivBigInt(unitParsed.microCents, BigInt(pricePerUnits)).toString();
      } else {
        const unitParsed = parseUsdToCents(rawUnit);
        if ('error' in unitParsed) {
          setError(`Unit price: ${usdParseErrorMessage(unitParsed.error)}`);
          return;
        }
        unitPriceMicroCents = (unitParsed.cents * MICROS_PER_CENT).toString();
      }
    }
    let minCents: string | null = null;
    if (minimumChargeUsd.trim()) {
      const parsed = parseUsdToCents(minimumChargeUsd);
      if ('error' in parsed) {
        setError(`Min charge: ${usdParseErrorMessage(parsed.error)}`);
        return;
      }
      minCents = parsed.cents.toString();
    }
    let maxCents: string | null = null;
    if (maximumChargeUsd.trim()) {
      const parsed = parseUsdToCents(maximumChargeUsd);
      if ('error' in parsed) {
        setError(`Max charge: ${usdParseErrorMessage(parsed.error)}`);
        return;
      }
      maxCents = parsed.cents.toString();
    }
    let pkgMicro: string | null = null;
    if (pricingModel === PricingModelENUM.PACKAGE) {
      const parsedPkg = decimalToMicroString(packageSize);
      if (!parsedPkg || BigInt(parsedPkg) <= 0n) {
        setError('Package size must be greater than 0.');
        return;
      }
      pkgMicro = parsedPkg;
    }
    try {
      await createCard.mutateAsync({
        version: version.trim(),
        pricingModel,
        unitPriceMicroCents,
        packageSizeMicro: pkgMicro,
        ...(!isGraduated && includedQuantity.trim() ? { includedQuantity: includedQuantity.trim() } : {}),
        minimumChargeCents: minCents,
        maximumChargeCents: maxCents,
        tiers,
      });
    } catch (err) {
      setError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  const rows = cards.data?.items ?? [];

  return (
    <Card>
      <CardTitle>{STRINGS.meters.rateCardsTitle}</CardTitle>
      <form className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4" onSubmit={(e) => void handleCreate(e)}>
        <label className="block text-xs">
          {STRINGS.credits.version}
          <input required className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={version} onChange={(e) => setVersion(e.target.value)} />
        </label>
        <label className="block text-xs">
          {STRINGS.meters.pricingModel}
          <select
            className="mt-1 box-border inline-block h-9 w-full appearance-none rounded-md border border-zinc-300 px-2 align-top text-sm"
            value={pricingModel}
            onChange={(e) => {
              const nextModel = e.target.value as PricingModelENUM;
              setPricingModel(nextModel);
              if (nextModel === PricingModelENUM.GRADUATED) {
                setIncludedQuantity('');
              }
            }}
          >
            <option value={PricingModelENUM.PER_UNIT}>{pricingModelLabel(PricingModelENUM.PER_UNIT)}</option>
            <option value={PricingModelENUM.PACKAGE}>{pricingModelLabel(PricingModelENUM.PACKAGE)}</option>
            <option value={PricingModelENUM.GRADUATED}>{pricingModelLabel(PricingModelENUM.GRADUATED)}</option>
            <option value={PricingModelENUM.VOLUME}>{pricingModelLabel(PricingModelENUM.VOLUME)}</option>
          </select>
        </label>
        {pricingModel !== PricingModelENUM.PACKAGE && (
          <label className="block text-xs">
            {STRINGS.meters.pricePerUnits}
            <select
              className="mt-1 box-border inline-block h-9 w-full appearance-none rounded-md border border-zinc-300 px-2 align-top text-sm"
              value={String(pricePerUnits)}
              onChange={(e) => setPricePerUnits(Number(e.target.value) as MeterPricePerUnits)}
            >
              {METER_PRICE_PER_UNITS_OPTIONS.map((opt) => (
                <option key={opt} value={String(opt)}>
                  {opt === 1 ? `1 ${displayUnit}` : `${opt.toLocaleString('en-US')} units`}
                </option>
              ))}
            </select>
          </label>
        )}
        {!isTiered && (
          <div className="block text-xs">
            <label htmlFor={`meter-unit-${meterId}`} className="block">
              {pricingModel === PricingModelENUM.PACKAGE
                ? STRINGS.meters.packagePriceUsd
                : perUnitPriceLabel}
            </label>
            <UsdInput
              id={`meter-unit-${meterId}`}
              maxDecimals={pricingModel === PricingModelENUM.PER_UNIT ? METER_UNIT_PRICE_MAX_DECIMALS : 2}
              className="mt-1"
              value={unitPriceUsd}
              onChange={setUnitPriceUsd}
            />
            {pricingModel === PricingModelENUM.PER_UNIT && pricePerUnits > 1 && (() => {
              const eff = usdPerUnitsToMicroCentsString(
                unitPriceUsd.trim() === '' ? '0' : unitPriceUsd,
                pricePerUnits,
              );
              return eff !== null ? (
                <span className="mt-0.5 block text-[11px] text-zinc-500">
                  = {formatExactMicroCentsPerUnit(eff)} / {displayUnit}
                </span>
              ) : null;
            })()}
          </div>
        )}
        {pricingModel === PricingModelENUM.PACKAGE && (
          <div className="block text-xs">
            <label htmlFor={`meter-pkg-size-${meterId}`} className="block">
              {STRINGS.meters.packageSizeMicro}
            </label>
            <input
              id={`meter-pkg-size-${meterId}`}
              className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
              placeholder="e.g. 1000"
              value={packageSize}
              onChange={(e) => setPackageSize(e.target.value)}
            />
            <span className="mt-0.5 block text-[11px] text-zinc-500">
              {STRINGS.meters.packageRoundsUpHint}
            </span>
          </div>
        )}
        {!isGraduated && (
          <label className="block text-xs">
            {STRINGS.meters.includedQuantity}
            <input placeholder="0" className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={includedQuantity} onChange={(e) => setIncludedQuantity(e.target.value)} />
          </label>
        )}
        <div className="block text-xs">
          <label htmlFor={`meter-min-${meterId}`} className="block">
            {STRINGS.meters.minChargeCents}
          </label>
          <UsdInput
            id={`meter-min-${meterId}`}
            className="mt-1"
            placeholder="None"
            value={minimumChargeUsd}
            onChange={setMinimumChargeUsd}
          />
        </div>
        <div className="block text-xs">
          <label htmlFor={`meter-max-${meterId}`} className="block">
            {STRINGS.meters.maxChargeCents}
          </label>
          <UsdInput
            id={`meter-max-${meterId}`}
            className="mt-1"
            placeholder="None"
            value={maximumChargeUsd}
            onChange={setMaximumChargeUsd}
          />
        </div>
        {isTiered && (
          <TierBracketsEditor
            rows={tierRows}
            pricePerUnits={pricePerUnits}
            unitLabel={displayUnit}
            showFreeTierHint={isGraduated}
            onChange={setTierRows}
          />
        )}
        <div className="col-span-2 sm:col-span-4">
          <Button type="submit" disabled={createCard.isPending}>{STRINGS.credits.createDraft}</Button>
        </div>
      </form>
      {error && <p role="alert" className="mb-2 text-sm text-red-700">{error}</p>}
      <div className="mb-3 flex items-center gap-2 text-xs">
        <label>
          {STRINGS.meters.quantity}:
          <input className="ml-2 h-8 w-24 rounded-md border border-zinc-300 px-2" value={simQty} onChange={(e) => setSimQty(e.target.value)} />
        </label>
        {simulate.data && (
          <span className="rounded bg-zinc-100 px-2 py-1 font-medium">
            {simulate.data.quantityDecimal} → {simulate.data.totalUsd}
            {simulate.data.includedQuantityDecimal && simulate.data.includedQuantityDecimal !== '0'
              ? ` (incl. ${simulate.data.includedQuantityDecimal}, billable ${simulate.data.billableQuantityDecimal})`
              : ''}
          </span>
        )}
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
      ) : (
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase text-zinc-500">
            <tr>
              <th scope="col">{STRINGS.credits.version}</th>
              <th scope="col">{STRINGS.meters.pricingModel}</th>
              <th scope="col">Terms</th>
              <th scope="col">{STRINGS.fields.status}</th>
              <th scope="col" className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} className="border-t border-zinc-200">
                <td className="py-1 font-medium">{c.version}</td>
                <td>{pricingModelLabel(c.pricingModel)}</td>
                <td className="text-xs text-zinc-600">
                  {[
                    c.pricingModel === PricingModelENUM.PACKAGE
                      ? `${microCentsToUsdDisplay(c.unitPriceMicroCents)}${c.packageSizeMicro ? ` / ${microToDecimalString(c.packageSizeMicro)}` : ''}`
                      : c.pricingModel === PricingModelENUM.PER_UNIT
                        ? formatMeterUnitRate(c.unitPriceMicroCents)
                        : c.tiers?.length
                          ? c.tiers
                              .map(
                                (t) =>
                                  `${t.upToUnitsMicro ? `≤${microToDecimalString(t.upToUnitsMicro)}` : '∞'}: ${formatMeterUnitRate(t.unitPriceMicroCents)}`,
                              )
                              .join(', ')
                          : null,
                    c.includedQuantityDecimal && c.includedQuantityDecimal !== '0' ? `incl ${c.includedQuantityDecimal}` : null,
                    c.minimumChargeCents ? `min ${centsToUsdDisplay(c.minimumChargeCents)}` : null,
                    c.maximumChargeCents ? `max ${centsToUsdDisplay(c.maximumChargeCents)}` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ') || '—'}
                </td>
                <td>{c.status}</td>
                <td className="py-1 text-right">
                  <div className="inline-flex gap-1">
                    <Button size="sm" variant="ghost" type="button" onClick={() => void simulate.mutateAsync({ id: c.id, body: { quantity: simQty } })}>
                      {STRINGS.meters.simulate}
                    </Button>
                    {c.status === MeterRateCardStatusENUM.DRAFT && (
                      <Button size="sm" type="button" onClick={() => void publishCard.mutateAsync(c.id)}>
                        {STRINGS.credits.publish}
                      </Button>
                    )}
                    {c.status === MeterRateCardStatusENUM.PUBLISHED && (
                      <Button size="sm" variant="secondary" type="button" onClick={() => void retireCard.mutateAsync(c.id)}>
                        {STRINGS.credits.retire}
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </Card>
  );
}

export function MetersTab() {
  const meters = useMeters();
  const createMeter = useCreateMeter();
  const features = useFeatures();
  const [slug, setSlug] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [unit, setUnit] = useState('');
  const [featureKey, setFeatureKey] = useState('');
  const [aggregation, setAggregation] = useState<MeterAggregationENUM>(MeterAggregationENUM.SUM);
  const [selectedMeterId, setSelectedMeterId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const created = await createMeter.mutateAsync({
        slug: slug.trim(),
        displayName: displayName.trim(),
        unit: unit.trim(),
        aggregation,
        ...(featureKey.trim() ? { featureKey: featureKey.trim() } : {}),
      });
      setSlug('');
      setDisplayName('');
      setUnit('');
      setFeatureKey('');
      setSelectedMeterId(created.id);
    } catch (err) {
      setError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  const rows = meters.data?.items ?? [];

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{STRINGS.meters.title}</CardTitle>
        <form className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4" onSubmit={(e) => void handleCreate(e)}>
          <label className="block text-xs">
            {STRINGS.fields.slug}
            <input required className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={slug} onChange={(e) => setSlug(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.fields.displayName}
            <input required className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.meters.unit}
            <input required className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={unit} onChange={(e) => setUnit(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.meters.aggregation}
            <select className="mt-1 box-border inline-block h-9 w-full appearance-none rounded-md border border-zinc-300 px-2 align-top text-sm" value={aggregation} onChange={(e) => setAggregation(e.target.value as MeterAggregationENUM)}>
              {Object.values(MeterAggregationENUM).map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </label>
          {(features.data?.items?.length ?? 0) > 0 && (
            <label className="block text-xs sm:col-span-2">
              Feature tag (optional)
              <select
                aria-label="Meter feature tag"
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={featureKey}
                onChange={(e) => setFeatureKey(e.target.value)}
              >
                <option value="">No feature tag</option>
                {(features.data?.items ?? []).map((f) => (
                  <option key={f.id} value={f.key}>
                    {f.name} ({f.key})
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="col-span-2 sm:col-span-4">
            <Button type="submit" disabled={createMeter.isPending}>{STRINGS.meters.createMeter}</Button>
          </div>
        </form>
        {error && <p role="alert" className="mb-2 text-sm text-red-700">{error}</p>}
        {meters.isPending && <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>}
        {!meters.isPending && rows.length === 0 && <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>}
        {rows.length > 0 && (
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th scope="col">{STRINGS.fields.slug}</th>
                <th scope="col">{STRINGS.fields.displayName}</th>
                <th scope="col">{STRINGS.meters.unit}</th>
                <th scope="col">{STRINGS.meters.aggregation}</th>
                <th scope="col" className="text-right">Rate cards</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id} className="border-t border-zinc-200">
                  <td className="py-1 font-medium">{m.slug}</td>
                  <td>{m.displayName}</td>
                  <td>{m.unit}</td>
                  <td>{m.aggregation}</td>
                  <td className="py-1 text-right">
                    <Button
                      size="sm"
                      variant={selectedMeterId === m.id ? 'primary' : 'ghost'}
                      aria-pressed={selectedMeterId === m.id}
                      type="button"
                      onClick={() => setSelectedMeterId(selectedMeterId === m.id ? null : m.id)}
                    >
                      {selectedMeterId === m.id ? 'Selected' : STRINGS.cta.select}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </Card>
      {selectedMeterId && (
        <MeterRateCardsPanel
          meterId={selectedMeterId}
          unitLabel={rows.find((m) => m.id === selectedMeterId)?.unit}
        />
      )}
    </div>
  );
}
