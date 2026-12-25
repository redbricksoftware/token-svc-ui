import { useState, type FormEvent } from 'react';
import { OrgCreditBalanceCard } from '../../../../org/OrgCreditBalanceCard';
import { useOrgCreditPolicy } from '../../../../../hooks/admin/useOrgCreditPolicy';
import { useUpdateOrgCreditPolicy } from '../../../../../hooks/admin/useUpdateOrgCreditPolicy';
import { useSetOrgCreditMetering } from '../../../../../hooks/admin/useSetOrgCreditMetering';
import { useOrgCreditGrants } from '../../../../../hooks/admin/useOrgCreditGrants';
import { useCreateOrgCreditGrant } from '../../../../../hooks/admin/useCreateOrgCreditGrant';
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
  BillingModeENUM,
  ChargeCadenceENUM,
  ChargeKindENUM,
  CreditBillingPeriodENUM,
  MeterCapWindowENUM,
  type CreditPolicyDTO,
} from '../../../../../types';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { Button } from '../../../../shared/ui/Button';
import { LoadMore } from '../../../../shared/LoadMore';
import { STRINGS } from '../../../../../strings';

const DEFAULT_ACTOR_ID = '00000000-0000-4000-8000-000000000001';

function makeIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `grant-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function CreditPolicyForm({ orgId, initialPolicy }: { orgId: string; initialPolicy: CreditPolicyDTO | undefined }) {
  const updatePolicy = useUpdateOrgCreditPolicy(orgId);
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
  const [policyMsg, setPolicyMsg] = useState<string | null>(null);
  const [policyErr, setPolicyErr] = useState<string | null>(null);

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
    try {
      await updatePolicy.mutateAsync({
        billingMode,
        billingPeriod,
        allotmentCredits: allotmentCredits.trim() || '0',
        overageCapCredits: overageCapCredits.trim() === '' ? null : overageCapCredits.trim(),
        rolloverPercent: Number(rolloverPercent) || 0,
        thresholdPercents: parsedThresholds,
        dailyCutoffCredits: dailyCutoffCredits.trim() === '' ? null : dailyCutoffCredits.trim(),
        weeklyCutoffCredits: weeklyCutoffCredits.trim() === '' ? null : weeklyCutoffCredits.trim(),
        dailyWarningCredits: dailyWarningCredits.trim() === '' ? null : dailyWarningCredits.trim(),
        weeklyWarningCredits: weeklyWarningCredits.trim() === '' ? null : weeklyWarningCredits.trim(),
      });
      setPolicyMsg(STRINGS.state.saved);
    } catch (err) {
      setPolicyErr(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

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
      <label className="block text-sm">
        {STRINGS.credits.allotment}
        <input
          className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
          value={allotmentCredits}
          onChange={(e) => setAllotmentCredits(e.target.value)}
        />
      </label>
      <label className="block text-sm">
        {STRINGS.credits.overageCap}
        <input
          className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
          value={overageCapCredits}
          onChange={(e) => setOverageCapCredits(e.target.value)}
        />
      </label>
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
      <label className="block text-sm">
        {STRINGS.credits.dailyCutoff}
        <input
          className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
          value={dailyCutoffCredits}
          onChange={(e) => setDailyCutoffCredits(e.target.value)}
        />
      </label>
      <label className="block text-sm">
        {STRINGS.credits.weeklyCutoff}
        <input
          className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
          value={weeklyCutoffCredits}
          onChange={(e) => setWeeklyCutoffCredits(e.target.value)}
        />
      </label>
      <label className="block text-sm">
        {STRINGS.credits.dailyWarning}
        <input
          className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
          value={dailyWarningCredits}
          onChange={(e) => setDailyWarningCredits(e.target.value)}
        />
      </label>
      <label className="block text-sm">
        {STRINGS.credits.weeklyWarning}
        <input
          className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
          value={weeklyWarningCredits}
          onChange={(e) => setWeeklyWarningCredits(e.target.value)}
        />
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
  const policy = useOrgCreditPolicy(orgId);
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
  const [feeAmountCents, setFeeAmountCents] = useState('');

  const [capMeterSlug, setCapMeterSlug] = useState('');
  const [capWindow, setCapWindow] = useState<MeterCapWindowENUM>(MeterCapWindowENUM.MONTH);
  const [capSoft, setCapSoft] = useState('');
  const [capHard, setCapHard] = useState('');
  const [capDimKey, setCapDimKey] = useState('');
  const [capDimVal, setCapDimVal] = useState('');
  const [capThresholds, setCapThresholds] = useState('');
  const [capEnforceHard, setCapEnforceHard] = useState(false);

  const [metered, setMetered] = useState(true);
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
      await setMetering.mutateAsync({ metered, reason: meteringReason.trim() });
      setMeteringReason('');
      setMeteringMsg(STRINGS.state.saved);
    } catch (err) {
      setMeteringErr(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  async function handleGrantSubmit(e: FormEvent) {
    e.preventDefault();
    setGrantErr(null);
    try {
      await createGrant.mutateAsync({
        amountCredits: grantAmount.trim(),
        reason: grantReason.trim(),
        actorUserId: actorUserId.trim(),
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
          />
        )}
      </Card>

      <Card>
        <CardTitle>{STRINGS.credits.meteringTitle}</CardTitle>
        <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => void handleMeteringSubmit(e)}>
          <label className="block text-sm">
            {STRINGS.fields.status}
            <select
              className="mt-1 block h-9 rounded-md border border-zinc-300 px-3"
              value={metered ? 'metered' : 'unmetered'}
              onChange={(e) => setMetered(e.target.value === 'metered')}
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
        <form className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3" onSubmit={(e) => void handleGrantSubmit(e)}>
          <label className="block text-sm">
            {STRINGS.credits.amountCredits}
            <input
              required
              className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
              value={grantAmount}
              onChange={(e) => setGrantAmount(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            {STRINGS.credits.reason}
            <input
              required
              className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
              value={grantReason}
              onChange={(e) => setGrantReason(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            {STRINGS.credits.actorUserId}
            <input
              required
              className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-3"
              value={actorUserId}
              onChange={(e) => setActorUserId(e.target.value)}
            />
          </label>
          <div className="sm:col-span-3">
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
                <th scope="col" className="text-right">{STRINGS.credits.amountCredits}</th>
                <th scope="col">{STRINGS.credits.reason}</th>
              </tr>
            </thead>
            <tbody>
              {grantRows.map((g) => (
                <tr key={g.id} className="border-t border-zinc-200">
                  <td className="py-1">{new Date(g.createdAt).toLocaleString()}</td>
                  <td>{g.source}</td>
                  <td className="text-right">{g.amountCredits}</td>
                  <td>{typeof g.metadata?.reason === 'string' ? g.metadata.reason : '—'}</td>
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
            void createFee
              .mutateAsync({
                kind: feeKind,
                cadence: feeCadence,
                sku: feeSku.trim(),
                name: feeName.trim(),
                amountCents: feeAmountCents.trim(),
                effectiveFrom: new Date().toISOString(),
              })
              .then(() => {
                setFeeSku('');
                setFeeName('');
                setFeeAmountCents('');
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
            <input required placeholder={STRINGS.meters.amountCents} className="h-9 w-full rounded-md border border-zinc-300 px-2 text-xs" value={feeAmountCents} onChange={(e) => setFeeAmountCents(e.target.value)} />
            <Button type="submit" size="sm" disabled={createFee.isPending}>{STRINGS.meters.addFee}</Button>
          </div>
        </form>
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
                  <td className="text-right">{f.amountCents}¢</td>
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
                    {c.softCapMicro ?? '—'} / {c.hardCapMicro ?? '—'}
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
