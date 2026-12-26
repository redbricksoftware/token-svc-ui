import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { useTokenSvcOrg } from '../../../../../hooks/admin/useTokenSvcOrg';
import { useUpdateOrg } from '../../../../../hooks/admin/useUpdateOrg';
import {
  useAdminOrgEntitlements,
  useAssignOrgPlan,
  useOrgPlan,
  usePlans,
  useUnassignOrgPlan,
} from '../../../../../hooks/admin/usePlans';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { Button } from '../../../../shared/ui/Button';
import { STRINGS } from '../../../../../strings';
import { parseTokenSvcError } from '../../../../../errors/parseTokenSvcError';
import {
  OrgBillingModeENUM,
  OrgCreditPoolModeENUM,
  formatEntitlementValue,
  type SdkEntitlementValue,
  type UpdateOrgDTO,
} from '../../../../../types';
import {
  entitlementEntriesToRecord,
  FeatureEntitlementsEditor,
  recordToEntitlementEntries,
  type FeatureEntitlementEntry,
} from '../../PlansTab/FeatureEntitlementsEditor';

export function OverviewSubTab({ orgId }: { orgId: string }) {
  const org = useTokenSvcOrg(orgId);
  const update = useUpdateOrg(orgId);
  const plans = usePlans();
  const orgPlan = useOrgPlan(orgId);
  const assignPlan = useAssignOrgPlan(orgId);
  const unassignPlan = useUnassignOrgPlan(orgId);
  const entitlements = useAdminOrgEntitlements(orgId);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [selectedPlanSlug, setSelectedPlanSlug] = useState('');
  const [applyDefaults, setApplyDefaults] = useState(true);
  const [overrideRows, setOverrideRows] = useState<FeatureEntitlementEntry[]>([]);
  const [planError, setPlanError] = useState<string | null>(null);
  const lastSyncedKeyRef = useRef<string | null>(null);

  const activeAssignment =
    orgPlan.data && typeof orgPlan.data === 'object' && orgPlan.data.plan ? orgPlan.data : null;

  useEffect(() => {
    if (!orgPlan.isFetched) return;
    const syncKey = `${activeAssignment?.id ?? 'none'}:${JSON.stringify(activeAssignment?.entitlementOverrides ?? {})}`;
    if (lastSyncedKeyRef.current === syncKey) return;
    lastSyncedKeyRef.current = syncKey;
    setSelectedPlanSlug(activeAssignment?.plan?.slug ?? '');
    setOverrideRows(recordToEntitlementEntries(activeAssignment?.entitlementOverrides));
  }, [orgPlan.isFetched, activeAssignment]);
  const { register, handleSubmit, reset, formState } = useForm<UpdateOrgDTO>({
    values: org.data
      ? {
          name: org.data.name,
          isActive: org.data.isActive,
          billingExportDayOfMonth: org.data.billingExportDayOfMonth,
          billingMode: org.data.billingMode ?? OrgBillingModeENUM.INDEPENDENT,
          creditPoolMode: org.data.creditPoolMode ?? OrgCreditPoolModeENUM.ISOLATED,
          erpEntityCode: org.data.erpEntityCode ?? '',
          costCenterCode: org.data.costCenterCode ?? '',
          externalBillingId: org.data.externalBillingId ?? '',
        }
      : undefined,
  });

  if (org.isPending) {
    return (
      <Card>
        <CardTitle>{STRINGS.nav.overview}</CardTitle>
        <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>
      </Card>
    );
  }

  if (org.isError) {
    return (
      <Card>
        <CardTitle>{STRINGS.nav.overview}</CardTitle>
        <p className="text-sm text-red-700" role="alert">{STRINGS.state.networkError}</p>
      </Card>
    );
  }

  const onSubmit = handleSubmit(async (vals) => {
    setSubmitError(null);
    try {
      const updated = await update.mutateAsync({
        ...vals,
        erpEntityCode: vals.erpEntityCode?.trim() || null,
        costCenterCode: vals.costCenterCode?.trim() || null,
        externalBillingId: vals.externalBillingId?.trim() || null,
      });
      reset({
        name: updated.name,
        isActive: updated.isActive,
        billingExportDayOfMonth: updated.billingExportDayOfMonth,
        billingMode: updated.billingMode ?? OrgBillingModeENUM.INDEPENDENT,
        creditPoolMode: updated.creditPoolMode ?? OrgCreditPoolModeENUM.ISOLATED,
        erpEntityCode: updated.erpEntityCode ?? '',
        costCenterCode: updated.costCenterCode ?? '',
        externalBillingId: updated.externalBillingId ?? '',
      });
    } catch (err) {
      setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  });

  const planOptions = plans.data?.items ?? [];
  const snap = entitlements.data ?? null;
  const chosenPlan = planOptions.find((p) => p.slug === (selectedPlanSlug || planOptions[0]?.slug)) ?? null;
  const activeOverrides = activeAssignment?.entitlementOverrides ?? {};

  async function handleAssignPlan(e: FormEvent) {
    e.preventDefault();
    setPlanError(null);
    const chosenSlug = selectedPlanSlug || planOptions[0]?.slug || '';
    if (!chosenSlug) {
      setPlanError('Select a plan');
      return;
    }
    const entitlementOverrides = entitlementEntriesToRecord(overrideRows);
    try {
      await assignPlan.mutateAsync({
        planSlug: chosenSlug,
        applyDefaults,
        ...(Object.keys(entitlementOverrides).length > 0
          ? { entitlementOverrides: entitlementOverrides as Record<string, SdkEntitlementValue> }
          : {}),
      });
    } catch (err) {
      setPlanError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{STRINGS.nav.overview}</CardTitle>
        <form className="space-y-3" onSubmit={onSubmit}>
          <label className="block text-sm">
            {STRINGS.fields.name}
            <input
              className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-3"
              {...register('name')}
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...register('isActive')} /> {STRINGS.fields.active}
          </label>
          <label className="block text-sm">
            {STRINGS.fields.billingDay}
            <input
              type="number"
              min={1}
              max={28}
              className="mt-1 box-border block h-9 w-32 rounded-md border border-zinc-300 px-3"
              {...register('billingExportDayOfMonth', { valueAsNumber: true })}
            />
          </label>
          <div className="grid grid-cols-1 gap-3 border-t border-zinc-200 pt-3 sm:grid-cols-2">
            <label className="block text-sm">
              Billing ownership mode
              <select
                className="mt-1 block h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm"
                {...register('billingMode')}
              >
                <option value={OrgBillingModeENUM.INDEPENDENT}>Independent billing entity</option>
                <option value={OrgBillingModeENUM.ROLL_UP_TO_PARENT}>Roll up to parent</option>
              </select>
            </label>
            <label className="block text-sm">
              Credit pool mode
              <select
                className="mt-1 block h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm"
                {...register('creditPoolMode')}
              >
                <option value={OrgCreditPoolModeENUM.ISOLATED}>Isolated credit pool</option>
                <option value={OrgCreditPoolModeENUM.SHARED_WITH_PARENT}>Shared with parent pool</option>
              </select>
            </label>
            <label className="block text-sm">
              ERP entity code
              <input
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-3 text-sm"
                placeholder="e.g. ENT-US-01"
                {...register('erpEntityCode')}
              />
            </label>
            <label className="block text-sm">
              Cost center code
              <input
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-3 text-sm"
                placeholder="e.g. CC-4100"
                {...register('costCenterCode')}
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              External billing / ERP ID
              <input
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-3 text-sm"
                placeholder="e.g. NetSuite / SAP customer ID"
                {...register('externalBillingId')}
              />
            </label>
            {org.data?.parentOrgId && (
              <div className="text-xs text-zinc-500 sm:col-span-2">
                Parent org: <code>{org.data.parentOrgId}</code> · Depth: {org.data.depth ?? 0}
                {org.data.billingOrgId && <> · Billed to: <code>{org.data.billingOrgId}</code></>}
                {org.data.creditPoolOrgId && <> · Credit pool: <code>{org.data.creditPoolOrgId}</code></>}
              </div>
            )}
          </div>
          {submitError && (
            <p role="alert" className="mt-2 text-sm text-red-700">{submitError}</p>
          )}
          <Button type="submit" disabled={!formState.isDirty || update.isPending}>
            {update.isPending ? STRINGS.state.saving : STRINGS.cta.save}
          </Button>
        </form>
      </Card>

      {(activeAssignment || planOptions.length > 0 || (snap && (Object.keys(snap.entitlements).length > 0 || snap.meterCaps.length > 0))) && (
        <Card>
          <div className="mb-3 flex items-center justify-between gap-2">
            <CardTitle>{STRINGS.plans.assignTitle}</CardTitle>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-800">
                {activeAssignment?.plan
                  ? `${activeAssignment.plan.name} (${activeAssignment.plan.slug})`
                  : STRINGS.plans.noPlanAssigned}
              </span>
              {activeAssignment && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={unassignPlan.isPending}
                  onClick={() => {
                    void unassignPlan.mutateAsync().then(() => {
                      setOverrideRows([]);
                    });
                  }}
                >
                  {STRINGS.plans.unassignPlan}
                </Button>
              )}
            </div>
          </div>

          {planOptions.length > 0 && (
            <form className="mb-4 space-y-2.5" onSubmit={(e) => void handleAssignPlan(e)}>
              <label className="block max-w-md text-xs">
                {STRINGS.plans.assignedPlan}
                <select
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={selectedPlanSlug || planOptions[0]?.slug || ''}
                  onChange={(e) => setSelectedPlanSlug(e.target.value)}
                >
                  {planOptions.map((p) => (
                    <option key={p.id} value={p.slug}>
                      {p.name} ({p.slug})
                    </option>
                  ))}
                </select>
              </label>
              <FeatureEntitlementsEditor
                idPrefix="org-plan-override"
                title="Custom feature overrides (optional)"
                emptyMessage="No overrides — organization will inherit all selected plan defaults."
                value={overrideRows}
                onChange={setOverrideRows}
                baseValues={chosenPlan?.entitlements}
              />
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={applyDefaults}
                  onChange={(e) => setApplyDefaults(e.target.checked)}
                />
                {STRINGS.plans.applyDefaults}
              </label>
              {planError && (
                <p role="alert" className="text-sm text-red-700">
                  {planError}
                </p>
              )}
              <Button type="submit" size="sm" disabled={assignPlan.isPending}>
                {STRINGS.plans.assignPlan}
              </Button>
            </form>
          )}

          {snap && Object.keys(snap.entitlements).length > 0 && (
            <div className="mb-3 space-y-1.5">
              <div className="text-xs font-medium text-zinc-500">Effective entitlements</div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(snap.entitlements).map(([k, v]) => {
                  const isOverride = Object.prototype.hasOwnProperty.call(activeOverrides, k);
                  return (
                    <span
                      key={k}
                      className={`rounded border px-2 py-0.5 text-xs ${
                        isOverride
                          ? 'border-blue-300 bg-blue-50 text-blue-900'
                          : 'border-zinc-200 bg-zinc-50'
                      }`}
                    >
                      <span className="font-mono">{k}</span>: {formatEntitlementValue(v)}
                      {isOverride && <span className="ml-1 text-[10px] opacity-80">· override</span>}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {snap && snap.meterCaps.length > 0 && (
            <div className="space-y-2">
              {snap.meterCaps.map((cap) => {
                const pct = Math.min(100, Math.max(0, cap.utilizationPercent ?? 0));
                const barColor = cap.hardCapExceeded
                  ? 'bg-red-600'
                  : cap.softCapExceeded || pct >= 80
                    ? 'bg-amber-500'
                    : 'bg-emerald-600';
                return (
                  <div key={cap.capId} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{cap.meterSlug}</span>
                      <span>
                        {cap.usedDecimal} / {cap.hardCapDecimal ?? cap.softCapDecimal ?? '∞'} {cap.unit}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200">
                      <div className={`h-full ${barColor}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
