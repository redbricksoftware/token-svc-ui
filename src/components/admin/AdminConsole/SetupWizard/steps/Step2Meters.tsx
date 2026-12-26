import { useId, useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { useTokenSvc } from '../../../../../provider/tokenSvcContext';
import { cacheKeys } from '../../../../../hooks/cacheKeys';
import {
  useMeterRateCards,
  useMeters,
} from '../../../../../hooks/admin/useMeters';
import {
  METER_PRICE_PER_UNITS_OPTIONS,
  METER_UNIT_PRICE_MAX_DECIMALS,
  centsToUsdDisplay,
  centsToUsdInput,
  decimalToMicroString,
  estimateMeterUsdCents,
  formatExactMicroCentsPerUnit,
  microCentsToUsdInputExact,
  microToDecimalString,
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
  type MeterDTO,
  type MeterRateCardDTO,
} from '../../../../../types';
import { UsdInput } from '../../../../shared/UsdInput';
import { Button } from '../../../../shared/ui/Button';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { STRINGS } from '../../../../../strings';
import {
  TierBracketsEditor,
  tierRowsToDtos,
  type TierDraftRow,
} from '../../MetersTab/TierBracketsEditor';
import { makeDefaultNewMeter, type WizardDraft, type WizardNewMeterDraft } from '../types';

interface ReadOnlyMeterSettingsProps {
  displayName: string;
  slug: string;
  unit: string;
  aggregation: MeterAggregationENUM;
  pricingModel: PricingModelENUM;
  pricePerUnits: number;
  unitPriceUsd: string;
  packageSize: string;
  includedQuantity: string;
  minChargeUsd: string;
  maxChargeUsd: string;
  tiers: TierDraftRow[];
}

function ReadOnlyMeterSettings({
  displayName,
  slug,
  unit,
  aggregation,
  pricingModel,
  pricePerUnits,
  unitPriceUsd,
  packageSize,
  includedQuantity,
  minChargeUsd,
  maxChargeUsd,
  tiers,
}: ReadOnlyMeterSettingsProps) {
  const uid = useId();
  const isGraduated = pricingModel === PricingModelENUM.GRADUATED;
  const isTiered = isGraduated || pricingModel === PricingModelENUM.VOLUME;
  const unitDisplay = unit.trim() || 'unit';
  const perUnitPriceLabel =
    pricePerUnits === 1
      ? STRINGS.meters.unitPriceMicroCents
      : `Price per ${pricePerUnits.toLocaleString('en-US')} ($)`;
  const disabledInputCls =
    'mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-zinc-100 px-2 text-sm text-zinc-600';
  const disabledSelectCls =
    'mt-1 box-border inline-block h-9 w-full appearance-none rounded-md border border-zinc-300 bg-zinc-100 px-2 align-top text-sm text-zinc-600';

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
        <label className="block text-xs">
          Meter name
          <input disabled className={disabledInputCls} value={displayName} readOnly />
        </label>
        <label className="block text-xs">
          Meter slug
          <input disabled className={disabledInputCls} value={slug} readOnly />
        </label>
        <label className="block text-xs">
          {STRINGS.meters.unit}
          <input disabled className={disabledInputCls} value={unit} readOnly />
        </label>
        <label className="block text-xs">
          {STRINGS.meters.aggregation}
          <select disabled className={disabledSelectCls} value={aggregation}>
            {Object.values(MeterAggregationENUM).map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <label className="block text-xs">
          {STRINGS.meters.pricingModel}
          <select disabled className={disabledSelectCls} value={pricingModel}>
            <option value={PricingModelENUM.PER_UNIT}>{pricingModelLabel(PricingModelENUM.PER_UNIT)}</option>
            <option value={PricingModelENUM.PACKAGE}>{pricingModelLabel(PricingModelENUM.PACKAGE)}</option>
            <option value={PricingModelENUM.GRADUATED}>{pricingModelLabel(PricingModelENUM.GRADUATED)}</option>
            <option value={PricingModelENUM.VOLUME}>{pricingModelLabel(PricingModelENUM.VOLUME)}</option>
          </select>
        </label>
        {pricingModel !== PricingModelENUM.PACKAGE && (
          <label className="block text-xs">
            {STRINGS.meters.pricePerUnits}
            <select disabled className={disabledSelectCls} value={String(pricePerUnits)}>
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
              {pricingModel === PricingModelENUM.PACKAGE
                ? STRINGS.meters.packagePriceUsd
                : perUnitPriceLabel}
            </label>
            <UsdInput
              id={`${uid}-price`}
              disabled
              maxDecimals={pricingModel === PricingModelENUM.PER_UNIT ? METER_UNIT_PRICE_MAX_DECIMALS : 2}
              className="mt-1"
              value={unitPriceUsd}
              onChange={() => {}}
            />
          </div>
        )}
        {pricingModel === PricingModelENUM.PACKAGE && (
          <div className="block text-xs">
            <label htmlFor={`${uid}-pkg-size`} className="block">
              {STRINGS.meters.packageSizeMicro}
            </label>
            <input
              id={`${uid}-pkg-size`}
              disabled
              readOnly
              className={disabledInputCls}
              value={packageSize}
            />
          </div>
        )}
        {!isGraduated && (
          <label className="block text-xs">
            {STRINGS.meters.includedQuantity}
            <input
              disabled
              readOnly
              className={disabledInputCls}
              placeholder="0"
              value={includedQuantity}
            />
          </label>
        )}
        <div className="block text-xs">
          <label htmlFor={`${uid}-min`} className="block">{STRINGS.meters.minChargeCents}</label>
          <UsdInput
            id={`${uid}-min`}
            disabled
            className="mt-1"
            placeholder="None"
            value={minChargeUsd}
            onChange={() => {}}
          />
        </div>
        <div className="block text-xs">
          <label htmlFor={`${uid}-max`} className="block">{STRINGS.meters.maxChargeCents}</label>
          <UsdInput
            id={`${uid}-max`}
            disabled
            className="mt-1"
            placeholder="None"
            value={maxChargeUsd}
            onChange={() => {}}
          />
        </div>
      </div>

      {isTiered && (
        <div className="grid grid-cols-2 sm:grid-cols-4">
          <TierBracketsEditor
            rows={tiers}
            pricePerUnits={pricePerUnits}
            unitLabel={unitDisplay}
            disabled
          />
        </div>
      )}
    </div>
  );
}

function NewMeterSimulatorBar({
  meterSlug,
  qty,
  onQtyChange,
  estimateCents,
}: {
  meterSlug: string;
  qty: string;
  onQtyChange: (qty: string) => void;
  estimateCents: bigint | null;
}) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-3 rounded bg-zinc-50 p-2 text-xs">
      <label className="inline-flex items-center gap-2">
        Simulate quantity
        <input
          aria-label={`Simulate quantity ${meterSlug}`}
          className="h-8 w-24 rounded border border-zinc-300 bg-white px-2"
          value={qty}
          onChange={(e) => onQtyChange(e.target.value)}
        />
      </label>
      <span className="font-semibold text-zinc-900">
        Estimated: {estimateCents !== null ? centsToUsdDisplay(estimateCents) : '—'}
      </span>
    </div>
  );
}

function ExistingMeterSimulatorBar({
  meterId,
  qty,
  onQtyChange,
  publishedCard,
  isPending,
  isError,
}: {
  meterId: string;
  qty: string;
  onQtyChange: (qty: string) => void;
  publishedCard: MeterRateCardDTO | null;
  isPending: boolean;
  isError: boolean;
}) {
  if (isPending) {
    return (
      <div className="mt-2 rounded bg-zinc-50 p-2 text-xs text-zinc-500">
        {STRINGS.state.loading}
      </div>
    );
  }
  if (isError) {
    return (
      <div role="alert" className="mt-2 rounded bg-zinc-50 p-2 text-xs text-red-700">
        {STRINGS.state.networkError}
      </div>
    );
  }
  if (!publishedCard) {
    return (
      <div className="mt-2 rounded bg-zinc-50 p-2 text-xs text-zinc-500">
        No published rate card
      </div>
    );
  }
  const fields = rateCardToReadOnlyFields(publishedCard);
  const estimateCents = estimateMeterUsdCents({
    pricingModel: fields.pricingModel,
    quantity: qty,
    unitPriceUsd: fields.unitPriceUsd,
    pricePerUnits: fields.pricePerUnits,
    packageSize: fields.packageSize,
    includedQuantity:
      fields.pricingModel === PricingModelENUM.GRADUATED ? '' : fields.includedQuantity,
    minChargeUsd: fields.minChargeUsd,
    maxChargeUsd: fields.maxChargeUsd,
    tiers: fields.tiers,
  });

  return (
    <div className="mt-2 flex flex-wrap items-center gap-3 rounded bg-zinc-50 p-2 text-xs">
      <label className="inline-flex items-center gap-2">
        Simulate quantity
        <input
          aria-label={`Simulate quantity ${meterId}`}
          className="h-8 w-24 rounded border border-zinc-300 bg-white px-2"
          value={qty}
          onChange={(e) => onQtyChange(e.target.value)}
        />
      </label>
      <span className="font-semibold text-zinc-900">
        Estimated: {estimateCents !== null ? centsToUsdDisplay(estimateCents) : '—'}
      </span>
    </div>
  );
}

function estimateNewMeterCents(meter: WizardNewMeterDraft, qty: string): bigint | null {
  const isGraduated = meter.pricingModel === PricingModelENUM.GRADUATED;
  return estimateMeterUsdCents({
    pricingModel: meter.pricingModel,
    quantity: qty,
    unitPriceUsd: meter.unitPriceUsd,
    pricePerUnits: meter.pricePerUnits ?? 1,
    packageSize: meter.packageSize,
    includedQuantity: isGraduated ? '' : meter.includedQuantity,
    minChargeUsd: meter.minChargeUsd,
    maxChargeUsd: meter.maxChargeUsd,
    tiers: meter.tiers,
  });
}

function estimateRateCardCents(card: MeterRateCardDTO, qty: string): bigint | null {
  const fields = rateCardToReadOnlyFields(card);
  return estimateMeterUsdCents({
    pricingModel: fields.pricingModel,
    quantity: qty,
    unitPriceUsd: fields.unitPriceUsd,
    pricePerUnits: fields.pricePerUnits,
    packageSize: fields.packageSize,
    includedQuantity:
      fields.pricingModel === PricingModelENUM.GRADUATED ? '' : fields.includedQuantity,
    minChargeUsd: fields.minChargeUsd,
    maxChargeUsd: fields.maxChargeUsd,
    tiers: fields.tiers,
  });
}

function NewMeterDetailsPanel({
  meter,
}: {
  meter: WizardNewMeterDraft;
}) {
  const pricePerUnits = meter.pricePerUnits ?? 1;
  const isGraduated = meter.pricingModel === PricingModelENUM.GRADUATED;

  return (
    <div className="mt-3 space-y-3 border-t border-zinc-200 pt-3">
      <ReadOnlyMeterSettings
        displayName={meter.displayName}
        slug={meter.slug}
        unit={meter.unit}
        aggregation={meter.aggregation}
        pricingModel={meter.pricingModel}
        pricePerUnits={pricePerUnits}
        unitPriceUsd={meter.unitPriceUsd}
        packageSize={meter.packageSize}
        includedQuantity={isGraduated ? '' : meter.includedQuantity}
        minChargeUsd={meter.minChargeUsd}
        maxChargeUsd={meter.maxChargeUsd}
        tiers={meter.tiers}
      />
    </div>
  );
}

function rateCardToReadOnlyFields(card: MeterRateCardDTO) {
  return {
    pricingModel: card.pricingModel,
    pricePerUnits: 1,
    unitPriceUsd: card.unitPriceMicroCents ? microCentsToUsdInputExact(card.unitPriceMicroCents, 2) : '0.00',
    packageSize: card.packageSizeMicro ? microToDecimalString(card.packageSizeMicro) : '',
    includedQuantity:
      card.includedQuantityDecimal ||
      (card.includedQuantityMicro ? microToDecimalString(card.includedQuantityMicro) : ''),
    minChargeUsd: card.minimumChargeCents ? centsToUsdInput(card.minimumChargeCents) : '',
    maxChargeUsd: card.maximumChargeCents ? centsToUsdInput(card.maximumChargeCents) : '',
    tiers: (card.tiers ?? []).map((t) => ({
      upToUnits: t.upToUnitsMicro ? microToDecimalString(t.upToUnitsMicro) : '',
      unitPriceUsd: microCentsToUsdInputExact(t.unitPriceMicroCents, 2),
      flatFeeUsd: t.flatFeeCents ? centsToUsdInput(t.flatFeeCents) : '',
    })),
  };
}

function ExistingMeterDetailsPanel({
  meter,
  includeSimulator = true,
  qty = '10',
  onQtyChange,
}: {
  meter: MeterDTO;
  includeSimulator?: boolean;
  qty?: string;
  onQtyChange?: (qty: string) => void;
}) {
  const cards = useMeterRateCards(meter.id);

  const cardItems = cards.data?.items ?? [];
  const published = cardItems.find((c) => c.status === MeterRateCardStatusENUM.PUBLISHED) ?? null;
  const activeCard = published ?? cardItems[0] ?? null;

  return (
    <div className="mt-3 space-y-3 border-t border-zinc-200 pt-3">
      {cards.isPending && <p className="text-xs text-zinc-500">{STRINGS.state.loading}</p>}
      {cards.isError && <p role="alert" className="text-xs text-red-700">{STRINGS.state.networkError}</p>}

      {!cards.isPending && !cards.isError && !activeCard && (
        <p className="text-xs text-zinc-500">No rate card configured yet.</p>
      )}

      {activeCard && (
        <>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`rounded-full px-2 py-0.5 font-medium ${
                activeCard.status === MeterRateCardStatusENUM.PUBLISHED
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {activeCard.status === MeterRateCardStatusENUM.PUBLISHED ? 'Published' : activeCard.status} · v{activeCard.version}
            </span>
          </div>

          <ReadOnlyMeterSettings
            displayName={meter.displayName}
            slug={meter.slug}
            unit={meter.unit}
            aggregation={meter.aggregation}
            {...rateCardToReadOnlyFields(activeCard)}
          />

          {includeSimulator && published && (
            <ExistingMeterSimulatorBar
              meterId={meter.id}
              qty={qty}
              onQtyChange={onQtyChange ?? (() => {})}
              publishedCard={published}
              isPending={cards.isPending}
              isError={cards.isError}
            />
          )}
        </>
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
  const { http, routes } = useTokenSvc();
  const meters = useMeters();
  const [showCreate, setShowCreate] = useState(false);
  const [meterDraft, setMeterDraft] = useState<WizardNewMeterDraft>(() =>
    makeDefaultNewMeter('mtr-draft'),
  );
  const [slugEdited, setSlugEdited] = useState(false);
  const [previewQty, setPreviewQty] = useState('10');
  const [simQuantities, setSimQuantities] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const meterRows = meters.data?.items ?? [];
  const meterBySlug = new Map(meterRows.map((m) => [m.slug, m]));
  const availableMeters = meterRows.filter((m) => !draft.selectedMeterSlugs.includes(m.slug));
  const selectedCount = draft.newMeters.length + draft.selectedMeterSlugs.length;

  const selectedExistingRows = draft.selectedMeterSlugs
    .map((slug) => meterBySlug.get(slug))
    .filter((m): m is MeterDTO => Boolean(m));

  const selectedRateCardQueries = useQueries({
    queries: selectedExistingRows.map((row) => ({
      queryKey: cacheKeys.admin.meterRateCards(row.id),
      queryFn: async () =>
        (
          await http.get<{ items: MeterRateCardDTO[]; nextCursor: string | null }>(
            routes.adminMeterRateCards(row.id),
          )
        ).data,
    })),
  });

  const selectedCardStateById = new Map<
    string,
    { published: MeterRateCardDTO | null; isPending: boolean; isError: boolean }
  >();
  selectedExistingRows.forEach((row, idx) => {
    const q = selectedRateCardQueries[idx];
    const items = q?.data?.items ?? [];
    const published = items.find((c) => c.status === MeterRateCardStatusENUM.PUBLISHED) ?? null;
    selectedCardStateById.set(row.id, {
      published,
      isPending: q?.isPending ?? false,
      isError: q?.isError ?? false,
    });
  });

  function getSimQty(key: string): string {
    return simQuantities[key] ?? '10';
  }

  function setSimQty(key: string, qty: string) {
    setSimQuantities((prev) => ({ ...prev, [key]: qty }));
  }

  let monthlyTotalCents = 0n;
  let excludedCount = 0;
  for (const nm of draft.newMeters) {
    const est = estimateNewMeterCents(nm, getSimQty(`new:${nm.tempId}`));
    if (est !== null) monthlyTotalCents += est;
    else excludedCount += 1;
  }
  for (const slug of draft.selectedMeterSlugs) {
    const row = meterBySlug.get(slug);
    const state = row ? selectedCardStateById.get(row.id) : undefined;
    if (!row || !state?.published) {
      excludedCount += 1;
      continue;
    }
    const est = estimateRateCardCents(state.published, getSimQty(`existing:${slug}`));
    if (est !== null) monthlyTotalCents += est;
    else excludedCount += 1;
  }
  const annualizedTotalCents = monthlyTotalCents * 12n;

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

  function toggleExpanded(key: string) {
    setExpandedKey((prev) => (prev === key ? null : key));
  }

  function addExisting(slug: string) {
    if (draft.selectedMeterSlugs.includes(slug)) return;
    onChange({ selectedMeterSlugs: [...draft.selectedMeterSlugs, slug] });
  }

  function removeExisting(slug: string) {
    onChange({ selectedMeterSlugs: draft.selectedMeterSlugs.filter((s) => s !== slug) });
    if (expandedKey === `existing:${slug}`) setExpandedKey(null);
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
    setSimQuantities((prev) => ({ ...prev, [`new:${created.tempId}`]: previewQty }));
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

        {selectedCount > 0 && (
          <div className="mb-4 space-y-2 border-b border-zinc-200 pb-4">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Selected meters for this setup ({selectedCount})
            </h4>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800/50">
              <div>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">Estimated total</span>
                <span className="ml-2 text-zinc-500">from simulated quantities</span>
                {excludedCount > 0 && (
                  <span className="ml-2 text-zinc-500">
                    · excludes {excludedCount} unpriced {excludedCount === 1 ? 'meter' : 'meters'}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <span>
                  Monthly: <strong className="text-sm text-zinc-900 dark:text-zinc-100">{centsToUsdDisplay(monthlyTotalCents)}</strong>
                </span>
                <span>
                  Annualized: <strong className="text-sm text-zinc-900 dark:text-zinc-100">{centsToUsdDisplay(annualizedTotalCents)}</strong>
                </span>
              </div>
            </div>

            {draft.newMeters.map((nm) => {
              const rowKey = `new:${nm.tempId}`;
              const isExpanded = expandedKey === rowKey;
              const nmScale = nm.pricePerUnits ?? 1;
              const nmTerms =
                nm.pricingModel === PricingModelENUM.PACKAGE
                  ? ` · $${nm.unitPriceUsd || '0.00'} / ${nm.packageSize || '?'}`
                  : nm.pricingModel === PricingModelENUM.PER_UNIT
                    ? ` · $${nm.unitPriceUsd || '0.00'}${nmScale > 1 ? ` / ${nmScale.toLocaleString('en-US')}` : ''}`
                    : ` · ${nm.tiers.length} tier(s)`;
              const nmQty = getSimQty(rowKey);
              const nmEstimate = estimateNewMeterCents(nm, nmQty);
              return (
                <div key={nm.tempId} className="rounded-md border border-blue-200 bg-white p-3">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => toggleExpanded(rowKey)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-sm"
                    >
                      <span aria-hidden="true" className="text-xs text-zinc-500">
                        {isExpanded ? '▾' : '▸'}
                      </span>
                      <span className="truncate">
                        <strong>{nm.displayName}</strong> ({nm.slug}) · {pricingModelLabel(nm.pricingModel)}{nmTerms}
                      </span>
                      <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-medium text-blue-800">
                        New
                      </span>
                    </button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        onChange({ newMeters: draft.newMeters.filter((x) => x.tempId !== nm.tempId) });
                        if (isExpanded) setExpandedKey(null);
                      }}
                    >
                      {STRINGS.targets.remove}
                    </Button>
                  </div>
                  {isExpanded && <NewMeterDetailsPanel meter={nm} />}
                  <NewMeterSimulatorBar
                    meterSlug={nm.slug}
                    qty={nmQty}
                    onQtyChange={(q) => setSimQty(rowKey, q)}
                    estimateCents={nmEstimate}
                  />
                </div>
              );
            })}

            {draft.selectedMeterSlugs.map((slug) => {
              const row = meterBySlug.get(slug);
              const rowKey = `existing:${slug}`;
              const isExpanded = expandedKey === rowKey;
              const cardState = row ? selectedCardStateById.get(row.id) : undefined;
              return (
                <div key={slug} className="rounded-md border border-emerald-200 bg-white p-3">
                  <div className="flex items-center justify-between gap-2">
                    {row ? (
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => toggleExpanded(rowKey)}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-sm"
                      >
                        <span aria-hidden="true" className="text-xs text-zinc-500">
                          {isExpanded ? '▾' : '▸'}
                        </span>
                        <span className="truncate">
                          <strong>{row.displayName}</strong> ({row.slug}) · {row.unit} · {row.aggregation}
                        </span>
                        <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                          Existing
                        </span>
                      </button>
                    ) : (
                      <span className="flex items-center gap-2 text-sm">
                        <span className="font-mono">{slug}</span>
                        <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-[11px] font-medium text-zinc-700">
                          Existing
                        </span>
                      </span>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => removeExisting(slug)}
                    >
                      {STRINGS.targets.remove}
                    </Button>
                  </div>
                  {isExpanded && row && <ExistingMeterDetailsPanel meter={row} includeSimulator={false} />}
                  {row && (
                    <ExistingMeterSimulatorBar
                      meterId={row.id}
                      qty={getSimQty(rowKey)}
                      onQtyChange={(q) => setSimQty(rowKey, q)}
                      publishedCard={cardState?.published ?? null}
                      isPending={cardState?.isPending ?? false}
                      isError={cardState?.isError ?? false}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Available catalog meters
          </h4>

          {meters.isPending && <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>}
          {!meters.isPending && meterRows.length === 0 && draft.newMeters.length === 0 && (
            <p className="text-sm text-zinc-500">No existing meters yet. Click &ldquo;+ Create new meter&rdquo; above or skip to Step 4.</p>
          )}
          {!meters.isPending && meterRows.length > 0 && availableMeters.length === 0 && (
            <p className="text-xs text-zinc-500">All existing catalog meters are already added to this setup.</p>
          )}

          {availableMeters.map((m) => {
            const rowKey = `catalog:${m.slug}`;
            const isExpanded = expandedKey === rowKey;
            return (
              <div key={m.id} className="rounded-md border border-zinc-200 p-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleExpanded(rowKey)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 text-left text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span aria-hidden="true" className="text-xs text-zinc-500">
                        {isExpanded ? '▾' : '▸'}
                      </span>
                      <span className="truncate font-medium">{m.displayName}</span>
                    </span>
                    <span className="shrink-0 text-xs text-zinc-500">
                      {m.slug} · {m.unit} · {m.aggregation}
                    </span>
                  </button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    aria-label={`Add ${m.displayName}`}
                    onClick={() => addExisting(m.slug)}
                  >
                    Add
                  </Button>
                </div>
                {isExpanded && (
                  <ExistingMeterDetailsPanel
                    meter={m}
                    qty={getSimQty(rowKey)}
                    onQtyChange={(q) => setSimQty(rowKey, q)}
                  />
                )}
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
