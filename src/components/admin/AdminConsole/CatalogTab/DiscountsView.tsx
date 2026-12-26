import { useState, type FormEvent } from 'react';
import {
  useCreateDiscount,
  useDeleteDiscount,
  useDiscounts,
  useUpdateDiscount,
} from '../../../../hooks/admin/useDiscounts';
import { useFeatures } from '../../../../hooks/admin/useFeatures';
import { useMeters } from '../../../../hooks/admin/useMeters';
import { usePlans } from '../../../../hooks/admin/usePlans';
import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';
import {
  centsToUsdDisplay,
  centsToUsdInput,
  decimalToMicroString,
  microToDecimalString,
  parseUsdToCents,
  parseUsdToMicroCents,
  slugify,
} from '../../../../money/usdConfig';
import {
  DiscountCompoundModeENUM,
  DiscountCreditImpactENUM,
  DiscountDurationTypeENUM,
  DiscountScopeTypeENUM,
  DiscountStackingModeENUM,
  DiscountTypeENUM,
  type CreateDiscountTemplateDTO,
  type DiscountScopeTargetsDTO,
  type DiscountTemplateDTO,
} from '../../../../types';
import { Button } from '../../../shared/ui/Button';
import { Card, CardTitle } from '../../../shared/ui/Card';
import { UsdInput } from '../../../shared/UsdInput';

export function discountValueSummary(d: {
  discountType: DiscountTypeENUM;
  percentBps: number | null;
  amountCents: string | null;
  bonusQuantityMicro: string | null;
  overrideUnitPriceMicroCents: string | null;
}): string {
  switch (d.discountType) {
    case DiscountTypeENUM.PERCENTAGE:
      return `${((d.percentBps ?? 0) / 100).toFixed((d.percentBps ?? 0) % 100 === 0 ? 0 : 2)}% off`;
    case DiscountTypeENUM.FIXED_AMOUNT:
      return d.amountCents ? `${centsToUsdDisplay(d.amountCents)} off` : '—';
    case DiscountTypeENUM.BONUS_UNITS:
      return d.bonusQuantityMicro ? `+${microToDecimalString(d.bonusQuantityMicro)} free units` : '—';
    case DiscountTypeENUM.FIXED_UNIT_PRICE:
      return d.overrideUnitPriceMicroCents
        ? `${centsToUsdDisplay(BigInt(d.overrideUnitPriceMicroCents) / 1_000_000n)}/unit`
        : '—';
  }
}

export function discountScopeLabel(scopeType: DiscountScopeTypeENUM, targets?: DiscountScopeTargetsDTO): string {
  const t = targets ?? {};
  switch (scopeType) {
    case DiscountScopeTypeENUM.ALL_CHARGES:
      return 'All charges';
    case DiscountScopeTypeENUM.ALL_METERS:
      return 'All meters';
    case DiscountScopeTypeENUM.METER:
      return `Meter: ${t.meterSlugs?.join(', ') || '—'}`;
    case DiscountScopeTypeENUM.ALL_FEES:
      return 'All fees';
    case DiscountScopeTypeENUM.FEE_SKU:
      return `Fee SKU: ${t.feeSkus?.join(', ') || '—'}`;
    case DiscountScopeTypeENUM.FEE_KIND:
      return `Fee kind: ${t.feeKind || '—'}`;
    case DiscountScopeTypeENUM.ALL_LLM:
      return 'All AI models';
    case DiscountScopeTypeENUM.LLM_MODEL:
      return `AI: ${t.llmSlug || '*'}${t.modelSlug ? `/${t.modelSlug}` : ''}`;
    case DiscountScopeTypeENUM.FEATURE_TAG:
      return `Feature: ${t.featureKeys?.join(', ') || '—'}`;
    case DiscountScopeTypeENUM.CREDIT_OVERAGE:
      return 'Credit overage';
  }
}

export function DiscountsView() {
  const discounts = useDiscounts();
  const createDiscount = useCreateDiscount();
  const updateDiscount = useUpdateDiscount();
  const deleteDiscount = useDeleteDiscount();
  const features = useFeatures();
  const meters = useMeters();
  const plans = usePlans();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [codeEdited, setCodeEdited] = useState(false);
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<DiscountTypeENUM>(DiscountTypeENUM.PERCENTAGE);
  const [percentInput, setPercentInput] = useState('20');
  const [amountUsd, setAmountUsd] = useState('');
  const [bonusUnits, setBonusUnits] = useState('');
  const [overrideUnitUsd, setOverrideUnitUsd] = useState('');
  const [scopeType, setScopeType] = useState<DiscountScopeTypeENUM>(DiscountScopeTypeENUM.METER);
  const [meterSlugTarget, setMeterSlugTarget] = useState('');
  const [feeSkuTarget, setFeeSkuTarget] = useState('');
  const [featureKeyTarget, setFeatureKeyTarget] = useState('');
  const [llmSlugTarget, setLlmSlugTarget] = useState('');
  const [modelSlugTarget, setModelSlugTarget] = useState('');
  const [stackingMode, setStackingMode] = useState<DiscountStackingModeENUM>(DiscountStackingModeENUM.STACKABLE);
  const [compoundMode, setCompoundMode] = useState<DiscountCompoundModeENUM>(DiscountCompoundModeENUM.COMPOUND);
  const [creditImpact, setCreditImpact] = useState<DiscountCreditImpactENUM>(DiscountCreditImpactENUM.BILLING_ONLY);
  const [durationType, setDurationType] = useState<DiscountDurationTypeENUM>(DiscountDurationTypeENUM.FOREVER);
  const [durationPeriods, setDurationPeriods] = useState('');
  const [maxPerPeriodUsd, setMaxPerPeriodUsd] = useState('');
  const [maxTotalUsd, setMaxTotalUsd] = useState('');
  const [minSubtotalUsd, setMinSubtotalUsd] = useState('');
  const [eligiblePlanSlug, setEligiblePlanSlug] = useState('');
  const [error, setError] = useState<string | null>(null);

  const rows = discounts.data?.items ?? [];

  function resetForm() {
    setEditingId(null);
    setName('');
    setCode('');
    setCodeEdited(false);
    setDescription('');
    setDiscountType(DiscountTypeENUM.PERCENTAGE);
    setPercentInput('20');
    setAmountUsd('');
    setBonusUnits('');
    setOverrideUnitUsd('');
    setScopeType(DiscountScopeTypeENUM.METER);
    setMeterSlugTarget('');
    setFeeSkuTarget('');
    setFeatureKeyTarget('');
    setLlmSlugTarget('');
    setModelSlugTarget('');
    setStackingMode(DiscountStackingModeENUM.STACKABLE);
    setCompoundMode(DiscountCompoundModeENUM.COMPOUND);
    setCreditImpact(DiscountCreditImpactENUM.BILLING_ONLY);
    setDurationType(DiscountDurationTypeENUM.FOREVER);
    setDurationPeriods('');
    setMaxPerPeriodUsd('');
    setMaxTotalUsd('');
    setMinSubtotalUsd('');
    setEligiblePlanSlug('');
    setError(null);
  }

  function startEdit(d: DiscountTemplateDTO) {
    setEditingId(d.id);
    setName(d.name);
    setCode(d.code);
    setCodeEdited(true);
    setDescription(d.description ?? '');
    setDiscountType(d.discountType);
    setPercentInput(d.percentBps !== null ? String(d.percentBps / 100) : '20');
    setAmountUsd(d.amountCents !== null ? centsToUsdInput(d.amountCents) : '');
    setBonusUnits(d.bonusQuantityMicro !== null ? microToDecimalString(d.bonusQuantityMicro) : '');
    setOverrideUnitUsd('');
    setScopeType(d.scopeType);
    setMeterSlugTarget(d.scopeTargets?.meterSlugs?.join(', ') ?? '');
    setFeeSkuTarget(d.scopeTargets?.feeSkus?.join(', ') ?? '');
    setFeatureKeyTarget(d.scopeTargets?.featureKeys?.join(', ') ?? '');
    setLlmSlugTarget(d.scopeTargets?.llmSlug ?? '');
    setModelSlugTarget(d.scopeTargets?.modelSlug ?? '');
    setStackingMode(d.stackingMode);
    setCompoundMode(d.compoundMode);
    setCreditImpact(d.creditImpact);
    setDurationType(d.durationType);
    setDurationPeriods(d.durationPeriods !== null ? String(d.durationPeriods) : '');
    setMaxPerPeriodUsd(d.maxDiscountCentsPerPeriod !== null ? centsToUsdInput(d.maxDiscountCentsPerPeriod) : '');
    setMaxTotalUsd(d.maxTotalDiscountCents !== null ? centsToUsdInput(d.maxTotalDiscountCents) : '');
    setMinSubtotalUsd(d.minSubtotalCents !== null ? centsToUsdInput(d.minSubtotalCents) : '');
    setEligiblePlanSlug(d.eligiblePlanSlugs?.join(', ') ?? '');
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const resolvedCode = (code.trim() || slugify(name).toUpperCase().replace(/-/g, '_')).trim();
    if (!resolvedCode || !name.trim()) {
      setError('Name and code are required.');
      return;
    }

    const scopeTargets: DiscountScopeTargetsDTO = {};
    if (scopeType === DiscountScopeTypeENUM.METER) {
      scopeTargets.meterSlugs = meterSlugTarget.split(',').map((s) => s.trim()).filter(Boolean);
    } else if (scopeType === DiscountScopeTypeENUM.FEE_SKU) {
      scopeTargets.feeSkus = feeSkuTarget.split(',').map((s) => s.trim()).filter(Boolean);
    } else if (scopeType === DiscountScopeTypeENUM.FEATURE_TAG) {
      scopeTargets.featureKeys = featureKeyTarget.split(',').map((s) => s.trim()).filter(Boolean);
    } else if (scopeType === DiscountScopeTypeENUM.LLM_MODEL) {
      scopeTargets.llmSlug = llmSlugTarget.trim() || null;
      scopeTargets.modelSlug = modelSlugTarget.trim() || null;
    }

    let percentBps: number | null = null;
    let amountCents: string | null = null;
    let bonusQuantityMicro: string | null = null;
    let overrideUnitPriceMicroCents: string | null = null;

    if (discountType === DiscountTypeENUM.PERCENTAGE) {
      const pct = Number(percentInput);
      if (!Number.isFinite(pct) || pct <= 0 || pct > 100) {
        setError('Percentage must be between 0.01 and 100.');
        return;
      }
      percentBps = Math.round(pct * 100);
    } else if (discountType === DiscountTypeENUM.FIXED_AMOUNT) {
      const parsed = parseUsdToCents(amountUsd);
      if ('error' in parsed || parsed.cents <= 0n) {
        setError('Enter a valid positive dollar amount.');
        return;
      }
      amountCents = parsed.cents.toString();
    } else if (discountType === DiscountTypeENUM.BONUS_UNITS) {
      const micro = decimalToMicroString(bonusUnits);
      if (!micro || BigInt(micro) <= 0n) {
        setError('Enter a positive bonus quantity.');
        return;
      }
      bonusQuantityMicro = micro;
    } else if (discountType === DiscountTypeENUM.FIXED_UNIT_PRICE) {
      const parsed = parseUsdToMicroCents(overrideUnitUsd);
      if ('error' in parsed) {
        setError('Enter a valid unit price override.');
        return;
      }
      overrideUnitPriceMicroCents = parsed.microCents.toString();
    }

    const parseOptCents = (raw: string): string | null => {
      if (!raw.trim()) return null;
      const p = parseUsdToCents(raw);
      return 'error' in p ? null : p.cents.toString();
    };

    const eligiblePlanSlugs = eligiblePlanSlug.trim()
      ? eligiblePlanSlug.split(',').map((s) => s.trim()).filter(Boolean)
      : null;

    const payload: CreateDiscountTemplateDTO = {
      code: resolvedCode,
      name: name.trim(),
      description: description.trim() || null,
      discountType,
      percentBps,
      amountCents,
      bonusQuantityMicro,
      overrideUnitPriceMicroCents,
      scopeType,
      scopeTargets,
      stackingMode,
      compoundMode,
      creditImpact,
      durationType,
      durationPeriods: durationType === DiscountDurationTypeENUM.FIXED_PERIODS ? (Number(durationPeriods) || null) : null,
      maxDiscountCentsPerPeriod: parseOptCents(maxPerPeriodUsd),
      maxTotalDiscountCents: parseOptCents(maxTotalUsd),
      minSubtotalCents: parseOptCents(minSubtotalUsd),
      eligiblePlanSlugs,
    };

    try {
      if (editingId) {
        await updateDiscount.mutateAsync({ id: editingId, body: payload });
      } else {
        await createDiscount.mutateAsync(payload);
      }
      resetForm();
    } catch (err) {
      setError(parseTokenSvcError(err).message || 'Could not save discount template.');
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{editingId ? 'Edit discount template' : 'Create discount template'}</CardTitle>
        <form className="space-y-3" onSubmit={(e) => void handleSubmit(e)}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block text-xs">
              Name
              <input
                required
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={name}
                onChange={(e) => {
                  const next = e.target.value;
                  setName(next);
                  if (!codeEdited) {
                    setCode(slugify(next).toUpperCase().replace(/-/g, '_'));
                  }
                }}
              />
            </label>
            <label className="block text-xs">
              Code
              <input
                required
                disabled={Boolean(editingId)}
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 font-mono text-sm disabled:bg-zinc-100"
                value={code}
                onChange={(e) => {
                  setCodeEdited(true);
                  setCode(e.target.value);
                }}
              />
            </label>
            <label className="block text-xs">
              Description
              <input
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label className="block text-xs">
              Discount type
              <select
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={discountType}
                disabled={Boolean(editingId)}
                onChange={(e) => setDiscountType(e.target.value as DiscountTypeENUM)}
              >
                <option value={DiscountTypeENUM.PERCENTAGE}>Percentage (% off)</option>
                <option value={DiscountTypeENUM.FIXED_AMOUNT}>Fixed amount ($ off)</option>
                <option value={DiscountTypeENUM.BONUS_UNITS}>Bonus free units</option>
                <option value={DiscountTypeENUM.FIXED_UNIT_PRICE}>Fixed unit price</option>
              </select>
            </label>

            {discountType === DiscountTypeENUM.PERCENTAGE && (
              <label className="block text-xs">
                Percent off (%)
                <input
                  inputMode="decimal"
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={percentInput}
                  onChange={(e) => setPercentInput(e.target.value)}
                />
              </label>
            )}
            {discountType === DiscountTypeENUM.FIXED_AMOUNT && (
              <div className="block text-xs">
                <span className="block">Amount off ($)</span>
                <UsdInput ariaLabel="Discount amount off ($)" className="mt-1" value={amountUsd} onChange={setAmountUsd} />
              </div>
            )}
            {discountType === DiscountTypeENUM.BONUS_UNITS && (
              <label className="block text-xs">
                Bonus free units
                <input
                  inputMode="decimal"
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={bonusUnits}
                  onChange={(e) => setBonusUnits(e.target.value)}
                />
              </label>
            )}
            {discountType === DiscountTypeENUM.FIXED_UNIT_PRICE && (
              <div className="block text-xs">
                <span className="block">Override unit price ($)</span>
                <UsdInput
                  ariaLabel="Override unit price ($)"
                  maxDecimals={4}
                  className="mt-1"
                  value={overrideUnitUsd}
                  onChange={setOverrideUnitUsd}
                />
              </div>
            )}

            <label className="block text-xs">
              Scope
              <select
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={scopeType}
                disabled={Boolean(editingId)}
                onChange={(e) => setScopeType(e.target.value as DiscountScopeTypeENUM)}
              >
                <option value={DiscountScopeTypeENUM.METER}>Specific meter</option>
                <option value={DiscountScopeTypeENUM.ALL_METERS}>All meters</option>
                <option value={DiscountScopeTypeENUM.FEATURE_TAG}>Feature tag</option>
                <option value={DiscountScopeTypeENUM.FEE_SKU}>Specific fee SKU</option>
                <option value={DiscountScopeTypeENUM.ALL_FEES}>All fees</option>
                <option value={DiscountScopeTypeENUM.LLM_MODEL}>AI model</option>
                <option value={DiscountScopeTypeENUM.ALL_LLM}>All AI models</option>
                <option value={DiscountScopeTypeENUM.ALL_CHARGES}>All charges (invoice)</option>
                <option value={DiscountScopeTypeENUM.CREDIT_OVERAGE}>Credit overage</option>
              </select>
            </label>

            {scopeType === DiscountScopeTypeENUM.METER && (
              <label className="block text-xs">
                Meter slug(s)
                <input
                  list="discount-meter-slugs"
                  placeholder="api-calls"
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={meterSlugTarget}
                  onChange={(e) => setMeterSlugTarget(e.target.value)}
                />
                <datalist id="discount-meter-slugs">
                  {(meters.data?.items ?? []).map((m) => (
                    <option key={m.id} value={m.slug} />
                  ))}
                </datalist>
              </label>
            )}
            {scopeType === DiscountScopeTypeENUM.FEATURE_TAG && (
              <label className="block text-xs">
                Feature key(s)
                <input
                  list="discount-feature-keys"
                  placeholder="doc_ai"
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={featureKeyTarget}
                  onChange={(e) => setFeatureKeyTarget(e.target.value)}
                />
                <datalist id="discount-feature-keys">
                  {(features.data?.items ?? []).map((f) => (
                    <option key={f.id} value={f.key} />
                  ))}
                </datalist>
              </label>
            )}
            {scopeType === DiscountScopeTypeENUM.FEE_SKU && (
              <label className="block text-xs">
                Fee SKU(s)
                <input
                  placeholder="fee:onboarding"
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={feeSkuTarget}
                  onChange={(e) => setFeeSkuTarget(e.target.value)}
                />
              </label>
            )}
            {scopeType === DiscountScopeTypeENUM.LLM_MODEL && (
              <>
                <label className="block text-xs">
                  Provider slug
                  <input
                    placeholder="anthropic"
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                    value={llmSlugTarget}
                    onChange={(e) => setLlmSlugTarget(e.target.value)}
                  />
                </label>
                <label className="block text-xs">
                  Model slug (optional)
                  <input
                    placeholder="claude-opus"
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                    value={modelSlugTarget}
                    onChange={(e) => setModelSlugTarget(e.target.value)}
                  />
                </label>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label className="block text-xs">
              Stacking mode
              <select
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={stackingMode}
                onChange={(e) => setStackingMode(e.target.value as DiscountStackingModeENUM)}
              >
                <option value={DiscountStackingModeENUM.STACKABLE}>Stackable</option>
                <option value={DiscountStackingModeENUM.BEST_ONLY}>Best only</option>
                <option value={DiscountStackingModeENUM.EXCLUSIVE}>Exclusive</option>
              </select>
            </label>
            <label className="block text-xs">
              Compound mode
              <select
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={compoundMode}
                onChange={(e) => setCompoundMode(e.target.value as DiscountCompoundModeENUM)}
              >
                <option value={DiscountCompoundModeENUM.COMPOUND}>Compound</option>
                <option value={DiscountCompoundModeENUM.ADDITIVE}>Additive</option>
              </select>
            </label>
            <label className="block text-xs">
              Credit impact
              <select
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={creditImpact}
                onChange={(e) => setCreditImpact(e.target.value as DiscountCreditImpactENUM)}
              >
                <option value={DiscountCreditImpactENUM.BILLING_ONLY}>Billing only (default)</option>
                <option value={DiscountCreditImpactENUM.REDUCE_CREDITS}>Reduce credits</option>
              </select>
            </label>
            <label className="block text-xs">
              Duration
              <select
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={durationType}
                onChange={(e) => setDurationType(e.target.value as DiscountDurationTypeENUM)}
              >
                <option value={DiscountDurationTypeENUM.FOREVER}>Forever</option>
                <option value={DiscountDurationTypeENUM.FIXED_PERIODS}>Fixed periods (months)</option>
                <option value={DiscountDurationTypeENUM.DATE_RANGE}>Date range</option>
                <option value={DiscountDurationTypeENUM.ONE_TIME}>One-time</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {durationType === DiscountDurationTypeENUM.FIXED_PERIODS && (
              <label className="block text-xs">
                Duration periods
                <input
                  type="number"
                  min={1}
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={durationPeriods}
                  onChange={(e) => setDurationPeriods(e.target.value)}
                />
              </label>
            )}
            <div className="block text-xs">
              <span className="block">Max / period ($)</span>
              <UsdInput ariaLabel="Max discount per period ($)" className="mt-1" placeholder="Uncapped" value={maxPerPeriodUsd} onChange={setMaxPerPeriodUsd} />
            </div>
            <div className="block text-xs">
              <span className="block">Max lifetime ($)</span>
              <UsdInput ariaLabel="Max lifetime discount ($)" className="mt-1" placeholder="Uncapped" value={maxTotalUsd} onChange={setMaxTotalUsd} />
            </div>
            <div className="block text-xs">
              <span className="block">Min subtotal ($)</span>
              <UsdInput ariaLabel="Min subtotal ($)" className="mt-1" placeholder="Any" value={minSubtotalUsd} onChange={setMinSubtotalUsd} />
            </div>
            <label className="block text-xs">
              Eligible plan slug(s)
              <input
                list="discount-plan-slugs"
                placeholder="All plans"
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={eligiblePlanSlug}
                onChange={(e) => setEligiblePlanSlug(e.target.value)}
              />
              <datalist id="discount-plan-slugs">
                {(plans.data?.items ?? []).map((p) => (
                  <option key={p.id} value={p.slug} />
                ))}
              </datalist>
            </label>
          </div>

          {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
          <div className="flex items-center gap-2">
            <Button type="submit" size="sm" disabled={createDiscount.isPending || updateDiscount.isPending}>
              {editingId ? 'Save changes' : 'Create discount template'}
            </Button>
            {editingId && (
              <Button type="button" size="sm" variant="ghost" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card>
        <CardTitle>Discount templates ({rows.length})</CardTitle>
        {discounts.isPending && <p className="text-sm text-zinc-500">Loading…</p>}
        {!discounts.isPending && rows.length === 0 && (
          <p className="text-sm text-zinc-500">No reusable discount templates yet.</p>
        )}
        {rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 uppercase text-zinc-500">
                <tr>
                  <th className="py-2 pr-3">Name / Code</th>
                  <th className="py-2 pr-3">Value</th>
                  <th className="py-2 pr-3">Scope</th>
                  <th className="py-2 pr-3">Stacking</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {rows.map((d) => (
                  <tr key={d.id}>
                    <td className="py-2 pr-3">
                      <div className="font-medium text-zinc-900">{d.name}</div>
                      <div className="font-mono text-[11px] text-zinc-500">{d.code}</div>
                    </td>
                    <td className="py-2 pr-3 font-medium">{discountValueSummary(d)}</td>
                    <td className="py-2 pr-3">{discountScopeLabel(d.scopeType, d.scopeTargets)}</td>
                    <td className="py-2 pr-3">
                      {d.stackingMode} · {d.creditImpact === DiscountCreditImpactENUM.REDUCE_CREDITS ? 'Credits' : 'Billing'}
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          d.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-200 text-zinc-700'
                        }`}
                      >
                        {d.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-2 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button type="button" size="sm" variant="ghost" onClick={() => startEdit(d)}>
                          Edit
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => void updateDiscount.mutateAsync({ id: d.id, body: { isActive: !d.isActive } })}
                        >
                          {d.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => void deleteDiscount.mutateAsync(d.id).catch((err) => setError(parseTokenSvcError(err).message))}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
