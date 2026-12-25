import { Fragment, useState, type FormEvent } from 'react';
import {
  useCreatePlan,
  useDeletePlan,
  usePlans,
  useUpdatePlan,
} from '../../../../hooks/admin/usePlans';
import { useMeters } from '../../../../hooks/admin/useMeters';
import { useCreditPeg } from '../../../../hooks/admin/useCreditPeg';
import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';
import {
  centsToUsdDisplay,
  centsToUsdInput,
  creditsToUsdCents,
  parseUsdToCents,
  roundDivBigInt,
  MICROS_PER_CENT,
  usdParseErrorMessage,
  usdToCreditsString,
} from '../../../../money/usdConfig';
import {
  BillingModeENUM,
  ChargeCadenceENUM,
  ChargeKindENUM,
  CreditBillingPeriodENUM,
  MeterCapWindowENUM,
  type EntitlementValue,
  type PlanDTO,
  type PlanFeeDefaultDTO,
  type PlanMeterCapDefaultDTO,
} from '../../../../types';
import { UsdInput } from '../../../shared/UsdInput';
import { Card, CardTitle } from '../../../shared/ui/Card';
import { Button } from '../../../shared/ui/Button';
import { STRINGS } from '../../../../strings';
import { PlanFullSetupView } from './PlanFullSetupView';

interface EntitlementDraftRow {
  key: string;
  kind: 'boolean' | 'number' | 'string';
  value: string;
}

interface FeeDraftRow extends Omit<PlanFeeDefaultDTO, 'amountCents'> {
  amountUsd: string;
}

function parseEntitlementRows(rows: EntitlementDraftRow[]): Record<string, EntitlementValue> {
  const out: Record<string, EntitlementValue> = {};
  for (const r of rows) {
    const key = r.key.trim();
    if (!key) continue;
    if (r.kind === 'boolean') {
      out[key] = r.value === 'true';
    } else if (r.kind === 'number') {
      const n = Number(r.value);
      if (Number.isFinite(n)) out[key] = n;
    } else {
      out[key] = r.value;
    }
  }
  return out;
}

function entitlementsToRows(map: Record<string, EntitlementValue>): EntitlementDraftRow[] {
  return Object.entries(map).map(([key, val]) => ({
    key,
    kind: typeof val === 'boolean' ? 'boolean' : typeof val === 'number' ? 'number' : 'string',
    value: String(val),
  }));
}

function formatCadenceShort(cadence: string): string {
  if (cadence === 'MONTHLY') return '/mo';
  if (cadence === 'QUARTERLY') return '/qtr';
  if (cadence === 'ANNUAL' || cadence === 'ANNUALLY') return '/yr';
  if (cadence === 'ONE_TIME') return ' once';
  return ` ${cadence.toLowerCase()}`;
}

export function PlansTab() {
  const plans = usePlans();
  const meters = useMeters();
  const peg = useCreditPeg();
  const activePeg = peg.data?.creditValueMicroCents ?? null;
  const createPlan = useCreatePlan();
  const updatePlan = useUpdatePlan();
  const deletePlan = useDeletePlan();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [slug, setSlug] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  // Optional credit policy defaults
  const [includeCreditDefaults, setIncludeCreditDefaults] = useState(false);
  const [billingMode, setBillingMode] = useState<BillingModeENUM>(BillingModeENUM.PREPAID);
  const [billingPeriod, setBillingPeriod] = useState<CreditBillingPeriodENUM>(CreditBillingPeriodENUM.MONTHLY);
  const [allotmentCredits, setAllotmentCredits] = useState('5000');
  const [overageCapCredits, setOverageCapCredits] = useState('');
  const [allotmentUsd, setAllotmentUsd] = useState('50.00');
  const [overageCapUsd, setOverageCapUsd] = useState('');
  const [dirtyUsd, setDirtyUsd] = useState<{ allotment?: boolean; overage?: boolean }>({});
  const [rolloverPercent, setRolloverPercent] = useState('0');
  const [thresholdPercentsRaw, setThresholdPercentsRaw] = useState('80,95');

  const [feeDefaults, setFeeDefaults] = useState<FeeDraftRow[]>([]);
  const [capDefaults, setCapDefaults] = useState<PlanMeterCapDefaultDTO[]>([]);
  const [entitlementRows, setEntitlementRows] = useState<EntitlementDraftRow[]>([]);
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const meterOptions = meters.data?.items ?? [];

  const displayedAllotmentUsd =
    editingId && activePeg && !dirtyUsd.allotment
      ? centsToUsdInput(creditsToUsdCents(allotmentCredits || '0', activePeg))
      : allotmentUsd;
  const displayedOverageCapUsd =
    editingId && activePeg && !dirtyUsd.overage
      ? (overageCapCredits ? centsToUsdInput(creditsToUsdCents(overageCapCredits, activePeg)) : '')
      : overageCapUsd;

  function resetForm() {
    setEditingId(null);
    setSlug('');
    setName('');
    setDescription('');
    setIncludeCreditDefaults(false);
    setBillingMode(BillingModeENUM.PREPAID);
    setBillingPeriod(CreditBillingPeriodENUM.MONTHLY);
    setAllotmentCredits('5000');
    setOverageCapCredits('');
    setAllotmentUsd('50.00');
    setOverageCapUsd('');
    setDirtyUsd({});
    setRolloverPercent('0');
    setThresholdPercentsRaw('80,95');
    setFeeDefaults([]);
    setCapDefaults([]);
    setEntitlementRows([]);
    setError(null);
  }

  function startEdit(plan: PlanDTO) {
    setEditingId(plan.id);
    setSlug(plan.slug);
    setName(plan.name);
    setDescription(plan.description ?? '');
    setDirtyUsd({});
    if (plan.creditPolicyDefaults) {
      setIncludeCreditDefaults(true);
      setBillingMode(plan.creditPolicyDefaults.billingMode ?? BillingModeENUM.PREPAID);
      setBillingPeriod(plan.creditPolicyDefaults.billingPeriod ?? CreditBillingPeriodENUM.MONTHLY);
      const rawAllot = plan.creditPolicyDefaults.allotmentCredits ?? '0';
      const rawOverage = plan.creditPolicyDefaults.overageCapCredits ?? '';
      setAllotmentCredits(rawAllot);
      setOverageCapCredits(rawOverage);
      if (activePeg) {
        setAllotmentUsd(centsToUsdInput(creditsToUsdCents(rawAllot, activePeg)));
        setOverageCapUsd(rawOverage ? centsToUsdInput(creditsToUsdCents(rawOverage, activePeg)) : '');
      }
      setRolloverPercent(String(plan.creditPolicyDefaults.rolloverPercent ?? 0));
      setThresholdPercentsRaw((plan.creditPolicyDefaults.thresholdPercents ?? [80, 95]).join(','));
    } else {
      setIncludeCreditDefaults(false);
    }
    setFeeDefaults(
      (plan.feeDefaults ?? []).map((f) => ({
        kind: f.kind,
        cadence: f.cadence,
        sku: f.sku,
        name: f.name,
        ...(f.currency ? { currency: f.currency } : {}),
        amountUsd: centsToUsdInput(f.amountCents),
      })),
    );
    setCapDefaults(plan.meterCapDefaults ?? []);
    setEntitlementRows(entitlementsToRows(plan.entitlements ?? {}));
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const parsedThresholds = thresholdPercentsRaw
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 100);

    let resolvedAllotment = allotmentCredits.trim() || '0';
    let resolvedOverage: string | null = overageCapCredits.trim() ? overageCapCredits.trim() : null;

    if (includeCreditDefaults && activePeg) {
      if (!editingId || dirtyUsd.allotment) {
        const parsedAllot = parseUsdToCents(allotmentUsd.trim() === '' ? '0' : allotmentUsd);
        if ('error' in parsedAllot) {
          setError(`Allotment: ${usdParseErrorMessage(parsedAllot.error)}`);
          return;
        }
        resolvedAllotment = roundDivBigInt(parsedAllot.cents * MICROS_PER_CENT, BigInt(activePeg)).toString();
      }
      if (!editingId || dirtyUsd.overage) {
        if (overageCapUsd.trim() === '') {
          resolvedOverage = null;
        } else {
          const parsedOverage = parseUsdToCents(overageCapUsd);
          if ('error' in parsedOverage) {
            setError(`Overage cap: ${usdParseErrorMessage(parsedOverage.error)}`);
            return;
          }
          resolvedOverage = roundDivBigInt(parsedOverage.cents * MICROS_PER_CENT, BigInt(activePeg)).toString();
        }
      }
    }

    const creditPolicyDefaults = includeCreditDefaults
      ? {
          billingMode,
          billingPeriod,
          allotmentCredits: resolvedAllotment,
          overageCapCredits: resolvedOverage,
          rolloverPercent: Number(rolloverPercent) || 0,
          thresholdPercents: parsedThresholds,
        }
      : null;

    const cleanFees: PlanFeeDefaultDTO[] = [];
    for (const f of feeDefaults) {
      if (!f.sku.trim() || !f.name.trim()) continue;
      const parsedFee = parseUsdToCents(f.amountUsd.trim() === '' ? '0' : f.amountUsd);
      if ('error' in parsedFee) {
        setError(`Fee "${f.name}": ${usdParseErrorMessage(parsedFee.error)}`);
        return;
      }
      cleanFees.push({
        kind: f.kind,
        cadence: f.cadence,
        sku: f.sku.trim(),
        name: f.name.trim(),
        amountCents: parsedFee.cents.toString(),
        ...(f.currency ? { currency: f.currency } : {}),
      });
    }
    const cleanCaps = capDefaults.filter((c) => c.meterSlug.trim());
    const entitlements = parseEntitlementRows(entitlementRows);

    try {
      if (editingId) {
        await updatePlan.mutateAsync({
          id: editingId,
          body: {
            name: name.trim(),
            description: description.trim() || null,
            creditPolicyDefaults,
            feeDefaults: cleanFees,
            meterCapDefaults: cleanCaps,
            entitlements,
          },
        });
      } else {
        await createPlan.mutateAsync({
          slug: slug.trim(),
          name: name.trim(),
          description: description.trim() || null,
          creditPolicyDefaults,
          feeDefaults: cleanFees,
          meterCapDefaults: cleanCaps,
          entitlements,
        });
      }
      resetForm();
    } catch (err) {
      setError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    try {
      await deletePlan.mutateAsync(id);
    } catch (err) {
      setError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  const rows = plans.data?.items ?? [];

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{editingId ? STRINGS.plans.editPlan : STRINGS.plans.createPlan}</CardTitle>
        <form className="space-y-4" onSubmit={(e) => void handleSubmit(e)}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block text-xs">
              {STRINGS.plans.slug}
              <input
                required
                disabled={Boolean(editingId)}
                placeholder="pro"
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm disabled:bg-zinc-100"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
            </label>
            <label className="block text-xs">
              {STRINGS.plans.name}
              <input
                required
                placeholder="Pro Plan"
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="block text-xs">
              {STRINGS.plans.description}
              <input
                placeholder="Optional description"
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
          </div>

          <div className="rounded-md border border-zinc-200 p-3 space-y-3">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={includeCreditDefaults}
                onChange={(e) => setIncludeCreditDefaults(e.target.checked)}
              />
              {STRINGS.plans.creditDefaultsTitle}
            </label>
            {includeCreditDefaults && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <label className="block text-xs">
                  {STRINGS.credits.billingMode}
                  <select
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                    value={billingMode}
                    onChange={(e) => setBillingMode(e.target.value as BillingModeENUM)}
                  >
                    <option value={BillingModeENUM.PREPAID}>PREPAID</option>
                    <option value={BillingModeENUM.POSTPAID}>POSTPAID</option>
                  </select>
                </label>
                <label className="block text-xs">
                  {STRINGS.credits.billingPeriod}
                  <select
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                    value={billingPeriod}
                    onChange={(e) => setBillingPeriod(e.target.value as CreditBillingPeriodENUM)}
                  >
                    <option value={CreditBillingPeriodENUM.MONTHLY}>MONTHLY</option>
                    <option value={CreditBillingPeriodENUM.QUARTERLY}>QUARTERLY</option>
                    <option value={CreditBillingPeriodENUM.ANNUALLY}>ANNUALLY</option>
                  </select>
                </label>
                {activePeg ? (
                  <>
                    <div className="block text-xs">
                      <label htmlFor="plan-allotment-usd" className="block">{STRINGS.credits.allotment}</label>
                      <UsdInput
                        id="plan-allotment-usd"
                        className="mt-1"
                        value={displayedAllotmentUsd}
                        onChange={(v) => {
                          setAllotmentUsd(v);
                          setDirtyUsd((prev) => ({ ...prev, allotment: true }));
                        }}
                      />
                      {usdToCreditsString(displayedAllotmentUsd || '0', activePeg) !== null && (
                        <span className="mt-0.5 block text-xs text-zinc-500">
                          = {BigInt(usdToCreditsString(displayedAllotmentUsd || '0', activePeg)!).toLocaleString('en-US')} credits
                        </span>
                      )}
                    </div>
                    <div className="block text-xs">
                      <label htmlFor="plan-overage-usd" className="block">{STRINGS.credits.overageCap}</label>
                      <UsdInput
                        id="plan-overage-usd"
                        className="mt-1"
                        placeholder="Unlimited"
                        value={displayedOverageCapUsd}
                        onChange={(v) => {
                          setOverageCapUsd(v);
                          setDirtyUsd((prev) => ({ ...prev, overage: true }));
                        }}
                      />
                      {displayedOverageCapUsd.trim() && usdToCreditsString(displayedOverageCapUsd, activePeg) !== null && (
                        <span className="mt-0.5 block text-xs text-zinc-500">
                          = {BigInt(usdToCreditsString(displayedOverageCapUsd, activePeg)!).toLocaleString('en-US')} credits
                        </span>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <p className="col-span-2 text-xs text-amber-700 sm:col-span-3">{STRINGS.credits.noPegConfigured}</p>
                    <label className="block text-xs">
                      {STRINGS.credits.allotmentCredits}
                      <input
                        className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                        value={allotmentCredits}
                        onChange={(e) => setAllotmentCredits(e.target.value)}
                      />
                    </label>
                    <label className="block text-xs">
                      {STRINGS.credits.overageCapCredits}
                      <input
                        className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                        value={overageCapCredits}
                        onChange={(e) => setOverageCapCredits(e.target.value)}
                      />
                    </label>
                  </>
                )}
                <label className="block text-xs">
                  {STRINGS.credits.rolloverPercent}
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                    value={rolloverPercent}
                    onChange={(e) => setRolloverPercent(e.target.value)}
                  />
                </label>
                <label className="block text-xs">
                  {STRINGS.credits.thresholdPercents}
                  <input
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                    value={thresholdPercentsRaw}
                    onChange={(e) => setThresholdPercentsRaw(e.target.value)}
                  />
                </label>
              </div>
            )}
          </div>

          <div className="rounded-md border border-zinc-200 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{STRINGS.plans.feeDefaultsTitle}</span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  setFeeDefaults((prev) => [
                    ...prev,
                    {
                      kind: ChargeKindENUM.BASE_FEE,
                      cadence: ChargeCadenceENUM.MONTHLY,
                      sku: '',
                      name: '',
                      amountUsd: '',
                    },
                  ])
                }
              >
                {STRINGS.plans.addFeeDefault}
              </Button>
            </div>
            {feeDefaults.map((f, idx) => (
              <div key={idx} className="grid grid-cols-2 gap-2 sm:grid-cols-6 items-end">
                <select
                  aria-label={`Fee kind ${idx + 1}`}
                  className="box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
                  value={f.kind}
                  onChange={(e) =>
                    setFeeDefaults((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, kind: e.target.value as ChargeKindENUM } : row)),
                    )
                  }
                >
                  <option value={ChargeKindENUM.BASE_FEE}>BASE_FEE</option>
                  <option value={ChargeKindENUM.FLAT_FEE}>FLAT_FEE</option>
                </select>
                <select
                  aria-label={`Fee cadence ${idx + 1}`}
                  className="box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
                  value={f.cadence}
                  onChange={(e) =>
                    setFeeDefaults((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, cadence: e.target.value as ChargeCadenceENUM } : row)),
                    )
                  }
                >
                  <option value={ChargeCadenceENUM.MONTHLY}>MONTHLY</option>
                  <option value={ChargeCadenceENUM.QUARTERLY}>QUARTERLY</option>
                  <option value={ChargeCadenceENUM.ANNUALLY}>ANNUALLY</option>
                  <option value={ChargeCadenceENUM.ONE_TIME}>ONE_TIME</option>
                </select>
                <input
                  aria-label={`Fee SKU ${idx + 1}`}
                  placeholder="SKU"
                  className="box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
                  value={f.sku}
                  onChange={(e) =>
                    setFeeDefaults((prev) => prev.map((row, i) => (i === idx ? { ...row, sku: e.target.value } : row)))
                  }
                />
                <input
                  aria-label={`Fee name ${idx + 1}`}
                  placeholder="Name"
                  className="box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
                  value={f.name}
                  onChange={(e) =>
                    setFeeDefaults((prev) => prev.map((row, i) => (i === idx ? { ...row, name: e.target.value } : row)))
                  }
                />
                <UsdInput
                  ariaLabel={`Fee amount ${idx + 1}`}
                  placeholder="0.00"
                  value={f.amountUsd}
                  onChange={(raw) => {
                    setFeeDefaults((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, amountUsd: raw } : row)),
                    );
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setFeeDefaults((prev) => prev.filter((_, i) => i !== idx))}
                >
                  {STRINGS.targets.remove}
                </Button>
              </div>
            ))}
          </div>

          <div className="rounded-md border border-zinc-200 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{STRINGS.plans.capDefaultsTitle}</span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  setCapDefaults((prev) => [
                    ...prev,
                    {
                      meterSlug: meterOptions[0]?.slug ?? '',
                      window: MeterCapWindowENUM.MONTH,
                      softCap: '',
                      hardCap: '',
                      enforceHardCap: false,
                    },
                  ])
                }
              >
                {STRINGS.plans.addCapDefault}
              </Button>
            </div>
            {capDefaults.map((c, idx) => (
              <div key={idx} className="grid grid-cols-2 gap-2 sm:grid-cols-6 items-center">
                {meterOptions.length > 0 ? (
                  <select
                    aria-label={`Cap meter ${idx + 1}`}
                    className="box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
                    value={c.meterSlug}
                    onChange={(e) =>
                      setCapDefaults((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, meterSlug: e.target.value } : row)),
                      )
                    }
                  >
                    <option value="">Select meter…</option>
                    {meterOptions.map((m) => (
                      <option key={m.id} value={m.slug}>
                        {m.slug}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    aria-label={`Cap meter ${idx + 1}`}
                    placeholder="meter-slug"
                    className="box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
                    value={c.meterSlug}
                    onChange={(e) =>
                      setCapDefaults((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, meterSlug: e.target.value } : row)),
                      )
                    }
                  />
                )}
                <select
                  aria-label={`Cap window ${idx + 1}`}
                  className="box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
                  value={c.window}
                  onChange={(e) =>
                    setCapDefaults((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, window: e.target.value as MeterCapWindowENUM } : row)),
                    )
                  }
                >
                  <option value={MeterCapWindowENUM.DAY}>DAY</option>
                  <option value={MeterCapWindowENUM.WEEK}>WEEK</option>
                  <option value={MeterCapWindowENUM.MONTH}>MONTH</option>
                  <option value={MeterCapWindowENUM.PERIOD}>PERIOD</option>
                </select>
                <input
                  aria-label={`Cap soft ${idx + 1}`}
                  placeholder="Soft cap"
                  className="box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
                  value={c.softCap ?? ''}
                  onChange={(e) =>
                    setCapDefaults((prev) => prev.map((row, i) => (i === idx ? { ...row, softCap: e.target.value } : row)))
                  }
                />
                <input
                  aria-label={`Cap hard ${idx + 1}`}
                  placeholder="Hard cap"
                  className="box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
                  value={c.hardCap ?? ''}
                  onChange={(e) =>
                    setCapDefaults((prev) => prev.map((row, i) => (i === idx ? { ...row, hardCap: e.target.value } : row)))
                  }
                />
                <label className="flex items-center gap-1 text-xs">
                  <input
                    type="checkbox"
                    checked={Boolean(c.enforceHardCap)}
                    onChange={(e) =>
                      setCapDefaults((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, enforceHardCap: e.target.checked } : row)),
                      )
                    }
                  />
                  429
                </label>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setCapDefaults((prev) => prev.filter((_, i) => i !== idx))}
                >
                  {STRINGS.targets.remove}
                </Button>
              </div>
            ))}
          </div>

          <div className="rounded-md border border-zinc-200 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{STRINGS.plans.entitlementsTitle}</span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  setEntitlementRows((prev) => [...prev, { key: '', kind: 'boolean', value: 'true' }])
                }
              >
                {STRINGS.plans.addEntitlement}
              </Button>
            </div>
            {entitlementRows.map((ent, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-4 items-center">
                <input
                  aria-label={`Entitlement key ${idx + 1}`}
                  placeholder="sso"
                  className="box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
                  value={ent.key}
                  onChange={(e) =>
                    setEntitlementRows((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, key: e.target.value } : row)),
                    )
                  }
                />
                <select
                  aria-label={`Entitlement type ${idx + 1}`}
                  className="box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
                  value={ent.kind}
                  onChange={(e) => {
                    const kind = e.target.value as 'boolean' | 'number' | 'string';
                    setEntitlementRows((prev) =>
                      prev.map((row, i) =>
                        i === idx
                          ? { ...row, kind, value: kind === 'boolean' ? 'true' : kind === 'number' ? '0' : '' }
                          : row,
                      ),
                    );
                  }}
                >
                  <option value="boolean">boolean</option>
                  <option value="number">number</option>
                  <option value="string">string</option>
                </select>
                {ent.kind === 'boolean' ? (
                  <select
                    aria-label={`Entitlement value ${idx + 1}`}
                    className="box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
                    value={ent.value}
                    onChange={(e) =>
                      setEntitlementRows((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, value: e.target.value } : row)),
                      )
                    }
                  >
                    <option value="true">true</option>
                    <option value="false">false</option>
                  </select>
                ) : (
                  <input
                    aria-label={`Entitlement value ${idx + 1}`}
                    type={ent.kind === 'number' ? 'number' : 'text'}
                    placeholder="Value"
                    className="box-border h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
                    value={ent.value}
                    onChange={(e) =>
                      setEntitlementRows((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, value: e.target.value } : row)),
                      )
                    }
                  />
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setEntitlementRows((prev) => prev.filter((_, i) => i !== idx))}
                >
                  {STRINGS.targets.remove}
                </Button>
              </div>
            ))}
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" disabled={createPlan.isPending || updatePlan.isPending}>
              {editingId ? STRINGS.targets.saveChanges : STRINGS.plans.createPlan}
            </Button>
            {editingId && (
              <Button type="button" variant="secondary" onClick={resetForm}>
                {STRINGS.targets.cancelEdit}
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card>
        <CardTitle>{STRINGS.plans.title}</CardTitle>
        {plans.isPending && <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>}
        {plans.isError && (
          <p role="alert" className="text-sm text-red-700">
            {STRINGS.state.networkError}
          </p>
        )}
        {!plans.isPending && !plans.isError && rows.length === 0 && (
          <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
        )}
        {rows.length > 0 && (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th scope="col">{STRINGS.fields.slug}</th>
                <th scope="col">{STRINGS.fields.name}</th>
                <th scope="col">Credits</th>
                <th scope="col">Fees</th>
                <th scope="col">Caps</th>
                <th scope="col">Flags</th>
                <th scope="col">{STRINGS.fields.status}</th>
                <th scope="col" className="text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const isExpanded = expandedPlanId === p.id;
                return (
                  <Fragment key={p.id}>
                    <tr className="border-t border-zinc-200">
                      <td className="py-1 font-mono text-xs">{p.slug}</td>
                      <td>{p.name}</td>
                      <td>
                        {p.creditPolicyDefaults?.allotmentCredits ? (
                          <div>
                            <span>
                              {activePeg
                                ? centsToUsdDisplay(creditsToUsdCents(p.creditPolicyDefaults.allotmentCredits, activePeg))
                                : `${p.creditPolicyDefaults.allotmentCredits} credits`}
                            </span>
                            {(p.creditPolicyDefaults.billingMode || p.creditPolicyDefaults.billingPeriod) && (
                              <span className="ml-1 text-xs text-zinc-500">
                                · {p.creditPolicyDefaults.billingMode?.toLowerCase() ?? ''}
                                {p.creditPolicyDefaults.billingPeriod
                                  ? formatCadenceShort(p.creditPolicyDefaults.billingPeriod)
                                  : ''}
                              </span>
                            )}
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="text-xs text-zinc-600">
                        {p.feeDefaults.length > 0
                          ? p.feeDefaults
                              .map((f) => `${centsToUsdDisplay(BigInt(f.amountCents))}${formatCadenceShort(f.cadence)}`)
                              .join(', ')
                          : '—'}
                      </td>
                      <td>{p.meterCapDefaults.length}</td>
                      <td>{Object.keys(p.entitlements).length}</td>
                      <td>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            p.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-200 text-zinc-700'
                          }`}
                        >
                          {p.isActive ? STRINGS.fields.active : STRINGS.fields.inactive}
                        </span>
                      </td>
                      <td className="py-1 text-right">
                        <div className="inline-flex gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            type="button"
                            onClick={() => setExpandedPlanId(isExpanded ? null : p.id)}
                          >
                            {isExpanded ? 'Hide setup' : 'View setup'}
                          </Button>
                          <Button size="sm" variant="ghost" type="button" onClick={() => startEdit(p)}>
                            {STRINGS.targets.editTarget}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            type="button"
                            onClick={() => void updatePlan.mutateAsync({ id: p.id, body: { isActive: !p.isActive } })}
                          >
                            {p.isActive ? STRINGS.targets.deactivate : STRINGS.targets.activate}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            type="button"
                            onClick={() => void handleDelete(p.id)}
                          >
                            {STRINGS.cta.delete}
                          </Button>
                        </div>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr>
                        <td colSpan={8} className="py-2">
                          <PlanFullSetupView plan={p} activePeg={activePeg} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
