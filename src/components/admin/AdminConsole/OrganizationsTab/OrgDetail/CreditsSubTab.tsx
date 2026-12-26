import { useState, type FormEvent } from 'react';
import { OrgCreditBalanceCard } from '../../../../org/OrgCreditBalanceCard';
import { useOrgCreditBalance } from '../../../../../hooks/org/useOrgCreditBalance';
import { useOrgCreditPolicy } from '../../../../../hooks/admin/useOrgCreditPolicy';
import { useUpdateOrgCreditPolicy } from '../../../../../hooks/admin/useUpdateOrgCreditPolicy';
import { useSetOrgCreditMetering } from '../../../../../hooks/admin/useSetOrgCreditMetering';
import { useOrgCreditGrants } from '../../../../../hooks/admin/useOrgCreditGrants';
import { useCreateOrgCreditGrant } from '../../../../../hooks/admin/useCreateOrgCreditGrant';
import { useCreditPeg } from '../../../../../hooks/admin/useCreditPeg';
import { useTokenSvc } from '../../../../../provider/tokenSvcContext';
import {
  useCreateOrgFeeSchedule,
  useCreateOrgMeterCap,
  useDeleteOrgFeeSchedule,
  useDeleteOrgMeterCap,
  useOrgFeeSchedules,
  useOrgMeterCaps,
} from '../../../../../hooks/admin/useFeesAndCaps';
import { parseTokenSvcError } from '../../../../../errors/parseTokenSvcError';
import {
  MICROS_PER_CENT,
  centsToUsdDisplay,
  centsToUsdInput,
  creditsToUsdCents,
  formatMicroUnitsDisplay,
  parseUsdToCents,
  roundDivBigInt,
  usdParseErrorMessage,
  usdToCreditsString,
} from '../../../../../money/usdConfig';
import {
  BillingModeENUM,
  ChargeCadenceENUM,
  ChargeKindENUM,
  CreditBillingPeriodENUM,
  CreditOutagePolicyENUM,
  MeterCapWindowENUM,
  type CreditPolicyDTO,
} from '../../../../../types';
import { UsdInput } from '../../../../shared/UsdInput';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { Button } from '../../../../shared/ui/Button';
import { LoadMore } from '../../../../shared/LoadMore';
import { STRINGS } from '../../../../../strings';

type CreditPolicyWithMetering = CreditPolicyDTO & {
  metering?: string;
  meteringReason?: string | null;
  meteringChangedAt?: string | null;
  meteringChangedBy?: string | null;
};

const DEFAULT_ACTOR_ID = '00000000-0000-4000-8000-000000000001';

function makeIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `grant-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function CreditPolicyForm({
  orgId,
  initialPolicy,
  activePeg,
}: {
  orgId: string;
  initialPolicy: CreditPolicyDTO | undefined;
  activePeg: string | null;
}) {
  const updatePolicy = useUpdateOrgCreditPolicy(orgId);
  const toUsd = (raw: string | null | undefined) => {
    if (!raw || !activePeg) return '';
    return centsToUsdInput(creditsToUsdCents(raw, activePeg));
  };
  const [billingMode, setBillingMode] = useState<BillingModeENUM>(initialPolicy?.billingMode ?? BillingModeENUM.PREPAID);
  const [billingPeriod, setBillingPeriod] = useState<CreditBillingPeriodENUM>(initialPolicy?.billingPeriod ?? CreditBillingPeriodENUM.MONTHLY);
  const [allotmentCredits, setAllotmentCredits] = useState(initialPolicy?.allotmentCredits ?? '0');
  const [overageCapCredits, setOverageCapCredits] = useState(initialPolicy?.overageCapCredits ?? '');
  const [rolloverPercent, setRolloverPercent] = useState(String(initialPolicy?.rolloverPercent ?? 0));
  const [thresholdPercents, setThresholdPercents] = useState((initialPolicy?.thresholdPercents ?? [80, 95]).join(','));
  const [dailyCutoffCredits, setDailyCutoffCredits] = useState(initialPolicy?.dailyCutoffCredits ?? '');
  const [weeklyCutoffCredits, setWeeklyCutoffCredits] = useState(initialPolicy?.weeklyCutoffCredits ?? '');
  const [dailyWarningCredits, setDailyWarningCredits] = useState(initialPolicy?.dailyWarningCredits ?? '');
  const [weeklyWarningCredits, setWeeklyWarningCredits] = useState(initialPolicy?.weeklyWarningCredits ?? '');
  const [outagePolicy, setOutagePolicy] = useState<CreditOutagePolicyENUM>(
    initialPolicy?.outagePolicy ?? CreditOutagePolicyENUM.FAIL_CLOSED,
  );
  const [policyUsd, setPolicyUsd] = useState({
    allotment: '',
    overage: '',
    dailyCutoff: '',
    weeklyCutoff: '',
    dailyWarning: '',
    weeklyWarning: '',
  });
  const [dirtyUsd, setDirtyUsd] = useState<Record<string, boolean>>({});
  const [policyMsg, setPolicyMsg] = useState<string | null>(null);
  const [policyErr, setPolicyErr] = useState<string | null>(null);

  const displayedUsd = (key: keyof typeof policyUsd, rawValue: string) =>
    dirtyUsd[key] ? policyUsd[key] : toUsd(rawValue);

  function resolveField(
    key: keyof typeof policyUsd,
    label: string,
    rawFallback: string,
    allowNull: boolean,
  ): { ok: true; value: string | null } | { ok: false; error: string } {
    if (!activePeg || !dirtyUsd[key]) {
      const trimmed = rawFallback.trim();
      return { ok: true, value: trimmed === '' ? (allowNull ? null : '0') : trimmed };
    }
    const v = policyUsd[key].trim();
    if (v === '') return { ok: true, value: allowNull ? null : '0' };
    const parsed = parseUsdToCents(v);
    if ('error' in parsed) {
      return { ok: false, error: `${label}: ${usdParseErrorMessage(parsed.error)}` };
    }
    return { ok: true, value: roundDivBigInt(parsed.cents * MICROS_PER_CENT, BigInt(activePeg)).toString() };
  }

  async function handlePolicySubmit(e: FormEvent) {
    e.preventDefault();
    setPolicyErr(null);
    setPolicyMsg(null);
    const parsedThresholds = thresholdPercents
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => Number(s))
      .filter((n) => Number.isFinite(n));
    const rAllot = resolveField('allotment', STRINGS.credits.allotment, allotmentCredits, false);
    if (!rAllot.ok) { setPolicyErr(rAllot.error); return; }
    const rOverage =
      billingMode === BillingModeENUM.POSTPAID
        ? resolveField('overage', STRINGS.credits.overageCap, overageCapCredits, true)
        : ({ ok: true as const, value: null });
    if (!rOverage.ok) { setPolicyErr(rOverage.error); return; }
    const rDc = resolveField('dailyCutoff', STRINGS.credits.dailyCutoff, dailyCutoffCredits, true);
    if (!rDc.ok) { setPolicyErr(rDc.error); return; }
    const rWc = resolveField('weeklyCutoff', STRINGS.credits.weeklyCutoff, weeklyCutoffCredits, true);
    if (!rWc.ok) { setPolicyErr(rWc.error); return; }
    const rDw = resolveField('dailyWarning', STRINGS.credits.dailyWarning, dailyWarningCredits, true);
    if (!rDw.ok) { setPolicyErr(rDw.error); return; }
    const rWw = resolveField('weeklyWarning', STRINGS.credits.weeklyWarning, weeklyWarningCredits, true);
    if (!rWw.ok) { setPolicyErr(rWw.error); return; }
    try {
      await updatePolicy.mutateAsync({
        billingMode,
        billingPeriod,
        allotmentCredits: rAllot.value ?? '0',
        overageCapCredits: rOverage.value,
        rolloverPercent: Number(rolloverPercent) || 0,
        thresholdPercents: parsedThresholds,
        dailyCutoffCredits: rDc.value,
        weeklyCutoffCredits: rWc.value,
        dailyWarningCredits: rDw.value,
        weeklyWarningCredits: rWw.value,
        outagePolicy,
      });
      setPolicyMsg(STRINGS.state.saved);
      setDirtyUsd({});
    } catch (err) {
      setPolicyErr(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  const usdFields: Array<{
    key: keyof typeof policyUsd;
    label: string;
    rawLabel: string;
    rawValue: string;
    setRaw: (v: string) => void;
    placeholder?: string;
  }> = [
    { key: 'allotment', label: STRINGS.credits.allotment, rawLabel: STRINGS.credits.allotmentCredits, rawValue: allotmentCredits, setRaw: setAllotmentCredits },
    { key: 'overage', label: STRINGS.credits.overageCap, rawLabel: STRINGS.credits.overageCapCredits, rawValue: overageCapCredits, setRaw: setOverageCapCredits, placeholder: 'Unlimited' },
    { key: 'dailyCutoff', label: STRINGS.credits.dailyCutoff, rawLabel: STRINGS.credits.dailyCutoffCredits, rawValue: dailyCutoffCredits, setRaw: setDailyCutoffCredits, placeholder: 'None' },
    { key: 'weeklyCutoff', label: STRINGS.credits.weeklyCutoff, rawLabel: STRINGS.credits.weeklyCutoffCredits, rawValue: weeklyCutoffCredits, setRaw: setWeeklyCutoffCredits, placeholder: 'None' },
    { key: 'dailyWarning', label: STRINGS.credits.dailyWarning, rawLabel: STRINGS.credits.dailyWarningCredits, rawValue: dailyWarningCredits, setRaw: setDailyWarningCredits, placeholder: 'None' },
    { key: 'weeklyWarning', label: STRINGS.credits.weeklyWarning, rawLabel: STRINGS.credits.weeklyWarningCredits, rawValue: weeklyWarningCredits, setRaw: setWeeklyWarningCredits, placeholder: 'None' },
  ];

  return (
    <form className="grid grid-cols-1 gap-3 sm:grid-cols-2" onSubmit={(e) => void handlePolicySubmit(e)}>
      <label className="block text-sm">
        {STRINGS.credits.billingMode}
        <select
          className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
          value={billingMode}
          onChange={(e) => setBillingMode(e.target.value as BillingModeENUM)}
        >
          <option value={BillingModeENUM.PREPAID}>PREPAID</option>
          <option value={BillingModeENUM.POSTPAID}>POSTPAID</option>
        </select>
      </label>
      <label className="block text-sm">
        {STRINGS.credits.billingPeriod}
        <select
          className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
          value={billingPeriod}
          onChange={(e) => setBillingPeriod(e.target.value as CreditBillingPeriodENUM)}
        >
          <option value={CreditBillingPeriodENUM.MONTHLY}>MONTHLY</option>
          <option value={CreditBillingPeriodENUM.QUARTERLY}>QUARTERLY</option>
          <option value={CreditBillingPeriodENUM.ANNUALLY}>ANNUALLY</option>
        </select>
      </label>
      {usdFields
        .slice(0, 2)
        .filter((f) => f.key !== 'overage' || billingMode === BillingModeENUM.POSTPAID)
        .map((f) =>
        activePeg ? (
          <div key={f.key} className="block text-sm">
            <label htmlFor={`policy-${f.key}`} className="block">{f.label}</label>
            <UsdInput
              id={`policy-${f.key}`}
              className="mt-1"
              placeholder={f.placeholder}
              value={displayedUsd(f.key, f.rawValue)}
              onChange={(v) => {
                setPolicyUsd((prev) => ({ ...prev, [f.key]: v }));
                setDirtyUsd((prev) => ({ ...prev, [f.key]: true }));
              }}
            />
            {displayedUsd(f.key, f.rawValue).trim() && usdToCreditsString(displayedUsd(f.key, f.rawValue), activePeg) !== null && (
              <span className="mt-0.5 block text-xs text-zinc-500">
                = {BigInt(usdToCreditsString(displayedUsd(f.key, f.rawValue), activePeg)!).toLocaleString('en-US')} credits
              </span>
            )}
          </div>
        ) : (
          <label key={f.key} className="block text-sm">
            {f.rawLabel}
            <input
              className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
              value={f.rawValue}
              onChange={(e) => f.setRaw(e.target.value)}
            />
          </label>
        ),
      )}
      <label className="block text-sm">
        {STRINGS.credits.rolloverPercent}
        <input
          className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
          value={rolloverPercent}
          onChange={(e) => setRolloverPercent(e.target.value)}
        />
      </label>
      <label className="block text-sm">
        {STRINGS.credits.thresholdPercents}
        <input
          className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
          value={thresholdPercents}
          onChange={(e) => setThresholdPercents(e.target.value)}
        />
      </label>
      {usdFields.slice(2).map((f) =>
        activePeg ? (
          <div key={f.key} className="block text-sm">
            <label htmlFor={`policy-${f.key}`} className="block">{f.label}</label>
            <UsdInput
              id={`policy-${f.key}`}
              className="mt-1"
              placeholder={f.placeholder}
              value={displayedUsd(f.key, f.rawValue)}
              onChange={(v) => {
                setPolicyUsd((prev) => ({ ...prev, [f.key]: v }));
                setDirtyUsd((prev) => ({ ...prev, [f.key]: true }));
              }}
            />
            {displayedUsd(f.key, f.rawValue).trim() && usdToCreditsString(displayedUsd(f.key, f.rawValue), activePeg) !== null && (
              <span className="mt-0.5 block text-xs text-zinc-500">
                = {BigInt(usdToCreditsString(displayedUsd(f.key, f.rawValue), activePeg)!).toLocaleString('en-US')} credits
              </span>
            )}
          </div>
        ) : (
          <label key={f.key} className="block text-sm">
            {f.rawLabel}
            <input
              className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
              value={f.rawValue}
              onChange={(e) => f.setRaw(e.target.value)}
            />
          </label>
        ),
      )}
      <label className="block text-sm sm:col-span-2">
        Credit gate outage policy
        <select
          className="mt-1 block h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm"
          value={outagePolicy}
          onChange={(e) => setOutagePolicy(e.target.value as CreditOutagePolicyENUM)}
        >
          <option value={CreditOutagePolicyENUM.FAIL_CLOSED}>Fail closed (strict prepaid protection)</option>
          <option value={CreditOutagePolicyENUM.FAIL_OPEN_CAPPED}>Fail open (capped emergency allowance)</option>
          <option value={CreditOutagePolicyENUM.FAIL_OPEN}>Fail open (postpaid / high availability)</option>
        </select>
      </label>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={updatePolicy.isPending}>
          {updatePolicy.isPending ? STRINGS.state.saving : STRINGS.cta.save}
        </Button>
        {policyMsg && <span className="ml-3 text-sm text-green-700">{policyMsg}</span>}
        {policyErr && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {policyErr}
          </p>
        )}
      </div>
    </form>
  );
}

export function CreditsSubTab({ orgId }: { orgId: string }) {
  const { config } = useTokenSvc();
  const isBff = config.apiStyle === 'bff';
  const balance = useOrgCreditBalance(orgId);
  const policy = useOrgCreditPolicy(orgId);
  const peg = useCreditPeg();
  const activePeg = peg.data?.creditValueMicroCents ?? null;
  const setMetering = useSetOrgCreditMetering(orgId);
  const grants = useOrgCreditGrants(orgId);
  const createGrant = useCreateOrgCreditGrant(orgId);
  const feeSchedules = useOrgFeeSchedules(orgId);
  const createFee = useCreateOrgFeeSchedule(orgId);
  const deleteFee = useDeleteOrgFeeSchedule(orgId);
  const meterCaps = useOrgMeterCaps(orgId);
  const createCap = useCreateOrgMeterCap(orgId);
  const deleteCap = useDeleteOrgMeterCap(orgId);

  const [feeKind, setFeeKind] = useState<ChargeKindENUM>(ChargeKindENUM.BASE_FEE);
  const [feeCadence, setFeeCadence] = useState<ChargeCadenceENUM>(ChargeCadenceENUM.MONTHLY);
  const [feeSku, setFeeSku] = useState('');
  const [feeName, setFeeName] = useState('');
  const [feeAmountUsd, setFeeAmountUsd] = useState('');
  const [feeErr, setFeeErr] = useState<string | null>(null);

  const [capMeterSlug, setCapMeterSlug] = useState('');
  const [capWindow, setCapWindow] = useState<MeterCapWindowENUM>(MeterCapWindowENUM.MONTH);
  const [capSoft, setCapSoft] = useState('');
  const [capHard, setCapHard] = useState('');
  const [capDimKey, setCapDimKey] = useState('');
  const [capDimVal, setCapDimVal] = useState('');
  const [capThresholds, setCapThresholds] = useState('');
  const [capEnforceHard, setCapEnforceHard] = useState(false);

  const policyMeta = policy.data as CreditPolicyWithMetering | undefined;
  const serverMetered =
    policyMeta?.metering === 'UNMETERED'
      ? false
      : policyMeta?.metering === 'METERED'
        ? true
        : balance.data
          ? balance.data.configured
          : null;
  const [meteredDraft, setMeteredDraft] = useState<boolean | null>(null);
  const effectiveMetered = meteredDraft ?? serverMetered ?? true;
  const [meteringReason, setMeteringReason] = useState('');
  const [meteringMsg, setMeteringMsg] = useState<string | null>(null);
  const [meteringErr, setMeteringErr] = useState<string | null>(null);

  const [grantAmount, setGrantAmount] = useState('');
  const [grantReason, setGrantReason] = useState('');
  const [actorUserId, setActorUserId] = useState(DEFAULT_ACTOR_ID);
  const [grantErr, setGrantErr] = useState<string | null>(null);

  async function handleMeteringSubmit(e: FormEvent) {
    e.preventDefault();
    setMeteringErr(null);
    setMeteringMsg(null);
    try {
      await setMetering.mutateAsync({ metered: effectiveMetered, reason: meteringReason.trim() });
      setMeteringReason('');
      setMeteredDraft(null);
      setMeteringMsg(STRINGS.state.saved);
    } catch (err) {
      setMeteringErr(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  async function handleGrantSubmit(e: FormEvent) {
    e.preventDefault();
    setGrantErr(null);
    let resolvedAmount: string;
    if (activePeg) {
      const parsed = parseUsdToCents(grantAmount, { allowNegative: true });
      if ('error' in parsed) {
        setGrantErr(usdParseErrorMessage(parsed.error));
        return;
      }
      resolvedAmount = roundDivBigInt(parsed.cents * MICROS_PER_CENT, BigInt(activePeg)).toString();
    } else {
      resolvedAmount = grantAmount.trim();
    }
    if (!resolvedAmount) {
      setGrantErr(STRINGS.money.notANumber);
      return;
    }
    try {
      await createGrant.mutateAsync({
        amountCredits: resolvedAmount,
        reason: grantReason.trim(),
        ...(isBff ? {} : { actorUserId: actorUserId.trim() }),
        idempotencyKey: makeIdempotencyKey(),
      });
      setGrantAmount('');
      setGrantReason('');
    } catch (err) {
      setGrantErr(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  const grantRows = grants.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-4">
      <OrgCreditBalanceCard orgId={orgId} />

      <Card>
        <CardTitle>{STRINGS.credits.policyTitle}</CardTitle>
        {policy.isPending && <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>}
        {policy.isError && (
          <p className="text-sm text-red-700" role="alert">
            {STRINGS.state.networkError}
          </p>
        )}
        {!policy.isPending && (
          <CreditPolicyForm
            key={`${orgId}:${policy.dataUpdatedAt}`}
            orgId={orgId}
            initialPolicy={policy.data}
            activePeg={activePeg}
          />
        )}
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>{STRINGS.credits.meteringTitle}</CardTitle>
          {serverMetered !== null && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                serverMetered
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-blue-100 text-blue-800'
              }`}
            >
              {serverMetered ? STRINGS.credits.metered : 'Unmetered (exempt)'}
            </span>
          )}
        </div>
        {serverMetered === false && (
          <p className="mt-1 mb-2 text-xs text-zinc-600">
            Credit metering and blocking are bypassed for this organization; usage is still tracked.
          </p>
        )}
        {policyMeta?.meteringReason && (
          <p className="mb-3 rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700">
            <span className="font-medium text-zinc-800">Reason:</span> {policyMeta.meteringReason}
            {policyMeta.meteringChangedAt && (
              <span className="text-zinc-500">
                {' '}· Updated {new Date(policyMeta.meteringChangedAt).toLocaleString()}
              </span>
            )}
          </p>
        )}
        <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => void handleMeteringSubmit(e)}>
          <label className="block text-sm">
            {STRINGS.fields.status}
            <select
              className="mt-1 block h-9 rounded-md border border-zinc-300 px-3"
              value={effectiveMetered ? 'metered' : 'unmetered'}
              onChange={(e) => setMeteredDraft(e.target.value === 'metered')}
            >
              <option value="metered">{STRINGS.credits.metered}</option>
              <option value="unmetered">{STRINGS.credits.unmetered}</option>
            </select>
          </label>
          <label className="block flex-1 text-sm">
            {STRINGS.credits.reason}
            <input
              required
              className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
              value={meteringReason}
              onChange={(e) => setMeteringReason(e.target.value)}
            />
          </label>
          <Button type="submit" disabled={setMetering.isPending || !meteringReason.trim()}>
            {STRINGS.cta.save}
          </Button>
        </form>
        {meteringMsg && <p className="mt-2 text-sm text-green-700">{meteringMsg}</p>}
        {meteringErr && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {meteringErr}
          </p>
        )}
      </Card>

      <Card>
        <CardTitle>{STRINGS.credits.grantsTitle}</CardTitle>
        <form
          className={`mb-4 grid grid-cols-1 gap-3 ${isBff ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}
          onSubmit={(e) => void handleGrantSubmit(e)}
        >
          {activePeg ? (
            <div className="block text-sm">
              <label htmlFor="grant-amount-usd" className="block">
                {STRINGS.credits.amountCredits}
              </label>
              <UsdInput
                id="grant-amount-usd"
                required
                allowNegative
                className="mt-1"
                value={grantAmount}
                onChange={setGrantAmount}
              />
              {grantAmount.trim() && usdToCreditsString(grantAmount, activePeg, { allowNegative: true }) !== null && (
                <span className="mt-0.5 block text-xs text-zinc-500">
                  = {BigInt(usdToCreditsString(grantAmount, activePeg, { allowNegative: true })!).toLocaleString('en-US')} credits
                </span>
              )}
            </div>
          ) : (
            <label className="block text-sm">
              {STRINGS.credits.amountCreditsRaw}
              <input
                required
                className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
                value={grantAmount}
                onChange={(e) => setGrantAmount(e.target.value)}
              />
            </label>
          )}
          <label className="block text-sm">
            {STRINGS.credits.reason}
            <input
              required
              className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
              value={grantReason}
              onChange={(e) => setGrantReason(e.target.value)}
            />
          </label>
          {!isBff && (
            <label className="block text-sm">
              {STRINGS.credits.actorUserId}
              <input
                required
                className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
                value={actorUserId}
                onChange={(e) => setActorUserId(e.target.value)}
              />
            </label>
          )}
          <div className={isBff ? 'sm:col-span-2' : 'sm:col-span-3'}>
            <Button type="submit" disabled={createGrant.isPending || !grantAmount.trim() || !grantReason.trim()}>
              {STRINGS.credits.issueGrant}
            </Button>
            {grantErr && (
              <p role="alert" className="mt-2 text-sm text-red-700">
                {grantErr}
              </p>
            )}
          </div>
        </form>

        {grants.isPending && <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>}
        {grants.isError && !grants.data && (
          <p className="text-sm text-red-700" role="alert">
            {STRINGS.state.networkError}
          </p>
        )}
        {!grants.isPending && !grants.isError && grantRows.length === 0 && (
          <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
        )}
        {grantRows.length > 0 && (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th scope="col">{STRINGS.fields.when}</th>
                <th scope="col">{STRINGS.credits.source}</th>
                <th scope="col" className="pr-4 text-right">{STRINGS.credits.amountCredits}</th>
                <th scope="col" className="pl-4">{STRINGS.credits.reason}</th>
              </tr>
            </thead>
            <tbody>
              {grantRows.map((g) => (
                <tr key={g.id} className="border-t border-zinc-200">
                  <td className="py-1">{new Date(g.createdAt).toLocaleString()}</td>
                  <td>{g.source}</td>
                  <td className="pr-4 text-right">
                    {activePeg
                      ? `${centsToUsdDisplay(creditsToUsdCents(g.amountCredits, activePeg))} (${g.amountCredits} credits)`
                      : g.amountCredits}
                  </td>
                  <td className="pl-4">{typeof g.metadata?.reason === 'string' ? g.metadata.reason : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <LoadMore query={grants} />
      </Card>

      <Card>
        <CardTitle>{STRINGS.meters.feeSchedulesTitle}</CardTitle>
        <form
          className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-5"
          onSubmit={(e) => {
            e.preventDefault();
            setFeeErr(null);
            const parsed = parseUsdToCents(feeAmountUsd);
            if ('error' in parsed) {
              setFeeErr(usdParseErrorMessage(parsed.error));
              return;
            }
            const cents = parsed.cents.toString();
            void createFee
              .mutateAsync({
                kind: feeKind,
                cadence: feeCadence,
                sku: feeSku.trim(),
                name: feeName.trim(),
                amountCents: cents,
                effectiveFrom: new Date().toISOString(),
              })
              .then(() => {
                setFeeSku('');
                setFeeName('');
                setFeeAmountUsd('');
              });
          }}
        >
          <select aria-label={STRINGS.meters.kind} className="h-9 rounded-md border border-zinc-300 px-2 text-xs" value={feeKind} onChange={(e) => setFeeKind(e.target.value as ChargeKindENUM)}>
            <option value={ChargeKindENUM.BASE_FEE}>BASE_FEE</option>
            <option value={ChargeKindENUM.FLAT_FEE}>FLAT_FEE</option>
          </select>
          <select aria-label={STRINGS.meters.cadence} className="h-9 rounded-md border border-zinc-300 px-2 text-xs" value={feeCadence} onChange={(e) => setFeeCadence(e.target.value as ChargeCadenceENUM)}>
            {Object.values(ChargeCadenceENUM).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input required placeholder={STRINGS.meters.sku} className="h-9 rounded-md border border-zinc-300 px-2 text-xs" value={feeSku} onChange={(e) => setFeeSku(e.target.value)} />
          <input required placeholder={STRINGS.fields.name} className="h-9 rounded-md border border-zinc-300 px-2 text-xs" value={feeName} onChange={(e) => setFeeName(e.target.value)} />
          <div className="flex gap-1">
            <UsdInput
              required
              ariaLabel={STRINGS.meters.amountCents}
              placeholder="0.00"
              value={feeAmountUsd}
              onChange={setFeeAmountUsd}
            />
            <Button type="submit" size="sm" disabled={createFee.isPending}>{STRINGS.meters.addFee}</Button>
          </div>
        </form>
        {feeErr && (
          <p role="alert" className="mb-2 text-xs text-red-700">
            {feeErr}
          </p>
        )}
        {(feeSchedules.data?.items ?? []).length === 0 ? (
          <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
        ) : (
          <table className="w-full text-sm">
            <tbody>
              {(feeSchedules.data?.items ?? []).map((f) => (
                <tr key={f.id} className="border-t border-zinc-200">
                  <td className="py-1 font-mono text-xs">{f.sku}</td>
                  <td>{f.name}</td>
                  <td>{f.kind} / {f.cadence}</td>
                  <td className="text-right">{centsToUsdDisplay(f.amountCents)}</td>
                  <td className="text-right">
                    <Button size="sm" variant="ghost" type="button" onClick={() => void deleteFee.mutateAsync(f.id)}>
                      {STRINGS.cta.delete}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Card>
        <CardTitle>{STRINGS.meters.meterCapsTitle}</CardTitle>
        <form
          className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-6"
          onSubmit={(e) => {
            e.preventDefault();
            const parsedThresholds = capThresholds
              .split(',')
              .map((s) => Number(s.trim()))
              .filter((n) => Number.isFinite(n) && n >= 1 && n <= 100);
            void createCap
              .mutateAsync({
                meterSlug: capMeterSlug.trim(),
                window: capWindow,
                softCap: capSoft.trim() || null,
                hardCap: capHard.trim() || null,
                dimensionKey: capDimKey.trim() || null,
                dimensionValue: capDimVal.trim() || null,
                ...(parsedThresholds.length > 0 ? { thresholdPercents: parsedThresholds } : {}),
                ...(capEnforceHard ? { enforceHardCap: true } : {}),
              })
              .then(() => {
                setCapMeterSlug('');
                setCapSoft('');
                setCapHard('');
                setCapDimKey('');
                setCapDimVal('');
                setCapThresholds('');
                setCapEnforceHard(false);
              });
          }}
        >
          <input required placeholder={STRINGS.meters.meterSlug} className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs" value={capMeterSlug} onChange={(e) => setCapMeterSlug(e.target.value)} />
          <select aria-label={STRINGS.meters.window} className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs" value={capWindow} onChange={(e) => setCapWindow(e.target.value as MeterCapWindowENUM)}>
            {Object.values(MeterCapWindowENUM).map((w) => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
          <input placeholder={STRINGS.meters.softCap} className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs" value={capSoft} onChange={(e) => setCapSoft(e.target.value)} />
          <input placeholder={STRINGS.meters.hardCap} className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs" value={capHard} onChange={(e) => setCapHard(e.target.value)} />
          <input placeholder={STRINGS.meters.dimensionKey} className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs" value={capDimKey} onChange={(e) => setCapDimKey(e.target.value)} />
          <input placeholder={STRINGS.meters.dimensionValue} className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs" value={capDimVal} onChange={(e) => setCapDimVal(e.target.value)} />
          <input
            aria-label={STRINGS.meters.thresholdPercents}
            placeholder="75, 90"
            className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs sm:col-span-2"
            value={capThresholds}
            onChange={(e) => setCapThresholds(e.target.value)}
          />
          <label className="inline-flex items-center gap-2 text-xs sm:col-span-3">
            <input
              type="checkbox"
              checked={capEnforceHard}
              onChange={(e) => setCapEnforceHard(e.target.checked)}
            />
            {STRINGS.meters.enforceHardCap}
          </label>
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={createCap.isPending}>{STRINGS.meters.addCap}</Button>
          </div>
        </form>
        {(meterCaps.data?.items ?? []).length === 0 ? (
          <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
        ) : (
          <table className="w-full text-sm">
            <tbody>
              {(meterCaps.data?.items ?? []).map((c) => (
                <tr key={c.id} className="border-t border-zinc-200">
                  <td className="py-1 font-medium">{c.meterSlug}</td>
                  <td>{c.window}</td>
                  <td>{c.dimensionKey ? `${c.dimensionKey}=${c.dimensionValue}` : 'org'}</td>
                  <td className="text-right">
                    {c.softCapMicro !== null ? formatMicroUnitsDisplay(c.softCapMicro) : '—'} /{' '}
                    {c.hardCapMicro !== null ? formatMicroUnitsDisplay(c.hardCapMicro) : '—'}
                    {c.thresholdPercents && c.thresholdPercents.length > 0 ? ` (${c.thresholdPercents.join(', ')}%)` : ''}
                    {c.enforceHardCap ? ` · ${STRINGS.meters.enforced}` : ''}
                  </td>
                  <td className="text-right">
                    <Button size="sm" variant="ghost" type="button" onClick={() => void deleteCap.mutateAsync(c.id)}>
                      {STRINGS.cta.delete}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
