import { useId, useState } from 'react';
import { usePlans } from '../../../../../hooks/admin/usePlans';
import {
  centsToUsdInput,
  creditsToUsdCents,
  parseUsdToCents,
  slugify,
  usdParseErrorMessage,
  usdToCreditsString,
} from '../../../../../money/usdConfig';
import {
  BillingModeENUM,
  ChargeCadenceENUM,
  ChargeKindENUM,
  CreditBillingPeriodENUM,
  type EntitlementValue,
  type PlanDTO,
} from '../../../../../types';
import { UsdInput } from '../../../../shared/UsdInput';
import { Button } from '../../../../shared/ui/Button';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { STRINGS } from '../../../../../strings';
import { buildAllowedModelsValue } from '../applyWizardPlan';
import type {
  WizardDraft,
  WizardEntitlementDraft,
  WizardPlanDraft,
  WizardStep,
} from '../types';

function entitlementsToDrafts(map: Record<string, EntitlementValue>): WizardEntitlementDraft[] {
  return Object.entries(map).map(([key, val]) => ({
    key,
    kind: typeof val === 'boolean' ? 'boolean' : typeof val === 'number' ? 'number' : 'string',
    value: String(val),
  }));
}

function planToCloneDraft(plan: PlanDTO, activePegMicroCents: string | null): WizardPlanDraft {
  const cpd = plan.creditPolicyDefaults;
  const toUsd = (raw: string | null | undefined) =>
    raw && activePegMicroCents ? centsToUsdInput(creditsToUsdCents(raw, activePegMicroCents)) : '';
  return {
    mode: 'clone',
    sourcePlanId: plan.id,
    slug: `${plan.slug}-copy`,
    name: `${plan.name} (Copy)`,
    description: plan.description ?? '',
    includeCreditDefaults: Boolean(cpd),
    billingMode: cpd?.billingMode ?? BillingModeENUM.PREPAID,
    billingPeriod: cpd?.billingPeriod ?? CreditBillingPeriodENUM.MONTHLY,
    allotmentUsd: cpd ? (toUsd(cpd.allotmentCredits) || '50.00') : '50.00',
    overageCapUsd: toUsd(cpd?.overageCapCredits),
    rolloverPercent: String(cpd?.rolloverPercent ?? 0),
    thresholdPercentsRaw: (cpd?.thresholdPercents ?? [80, 95]).join(','),
    dailyWarningUsd: toUsd(cpd?.dailyWarningCredits),
    dailyCutoffUsd: toUsd(cpd?.dailyCutoffCredits),
    weeklyWarningUsd: toUsd(cpd?.weeklyWarningCredits),
    weeklyCutoffUsd: toUsd(cpd?.weeklyCutoffCredits),
    fees: (plan.feeDefaults ?? []).map((f) => ({
      kind: f.kind,
      cadence: f.cadence,
      sku: f.sku,
      name: f.name,
      amountUsd: centsToUsdInput(f.amountCents),
    })),
    entitlements: entitlementsToDrafts(plan.entitlements ?? {}),
  };
}

export interface Step3PlanAndFeesProps {
  draft: WizardDraft;
  activePegMicroCents: string | null;
  onChange: (patch: Partial<WizardDraft>) => void;
  onBack: () => void;
  onJumpToStep: (step: WizardStep) => void;
  onNext: () => void;
}

export function Step3PlanAndFees({
  draft,
  activePegMicroCents,
  onChange,
  onBack,
  onJumpToStep,
  onNext,
}: Step3PlanAndFeesProps) {
  const uid = useId();
  const plans = usePlans();
  const [slugEdited, setSlugEdited] = useState(Boolean(draft.plan.slug));
  const planList = plans.data?.items ?? [];
  const p = draft.plan;

  function patchPlan(patch: Partial<WizardPlanDraft>) {
    onChange({ plan: { ...p, ...patch } });
  }

  const selectedSourcePlan = planList.find((item) => item.id === p.sourcePlanId) ?? planList[0];
  const allowedModelsPreview = draft.saveAllowedModels ? buildAllowedModelsValue(draft) : '';

  const planValidationError = (() => {
    if (p.mode === 'reuse') return null;
    if (p.includeCreditDefaults && activePegMicroCents) {
      const checks: Array<[string, string, boolean]> = [
        [STRINGS.credits.allotment, p.allotmentUsd, true],
        [STRINGS.credits.overageCap, p.overageCapUsd, false],
        [STRINGS.credits.dailyWarning, p.dailyWarningUsd, false],
        [STRINGS.credits.dailyCutoff, p.dailyCutoffUsd, false],
        [STRINGS.credits.weeklyWarning, p.weeklyWarningUsd, false],
        [STRINGS.credits.weeklyCutoff, p.weeklyCutoffUsd, false],
      ];
      for (const [label, raw, required] of checks) {
        if (!raw.trim()) {
          if (required) return `${label}: ${STRINGS.money.required}`;
          continue;
        }
        const parsed = parseUsdToCents(raw);
        if ('error' in parsed) return `${label}: ${usdParseErrorMessage(parsed.error)}`;
      }
    }
    for (const f of p.fees) {
      if (!f.sku.trim() || !f.name.trim()) continue;
      const parsed = parseUsdToCents(f.amountUsd.trim() === '' ? '0' : f.amountUsd);
      if ('error' in parsed) return `Fee "${f.name}": ${usdParseErrorMessage(parsed.error)}`;
    }
    return null;
  })();

  const canProceed =
    p.mode === 'reuse'
      ? Boolean(p.sourcePlanId || selectedSourcePlan?.id)
      : Boolean(p.name.trim() && (p.slug.trim() || slugify(p.name)) && !planValidationError);

  function handleNextClick() {
    if (p.mode === 'reuse' && !p.sourcePlanId && selectedSourcePlan) {
      patchPlan({
        sourcePlanId: selectedSourcePlan.id,
        slug: selectedSourcePlan.slug,
        name: selectedSourcePlan.name,
      });
    }
    onNext();
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{STRINGS.wizard.stepPlanFees}</CardTitle>
        <div className="mb-4 flex flex-wrap gap-4 text-sm">
          <label className="inline-flex items-center gap-2">
            <input
              type="radio"
              name={`${uid}-plan-mode`}
              checked={p.mode === 'create'}
              onChange={() => patchPlan({ mode: 'create', sourcePlanId: undefined })}
            />
            Create new plan
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="radio"
              name={`${uid}-plan-mode`}
              checked={p.mode === 'reuse'}
              onChange={() => {
                const first = selectedSourcePlan;
                patchPlan({
                  mode: 'reuse',
                  sourcePlanId: first?.id,
                  slug: first?.slug ?? '',
                  name: first?.name ?? '',
                });
              }}
            />
            Reuse existing plan as-is
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="radio"
              name={`${uid}-plan-mode`}
              checked={p.mode === 'clone'}
              onChange={() => {
                if (selectedSourcePlan) {
                  setSlugEdited(true);
                  onChange({ plan: planToCloneDraft(selectedSourcePlan, activePegMicroCents) });
                } else {
                  patchPlan({ mode: 'clone' });
                }
              }}
            />
            Clone & customize existing plan
          </label>
        </div>

        {(p.mode === 'reuse' || p.mode === 'clone') && (
          <div className="mb-4">
            <label className="block text-xs">
              Existing plan
              <select
                className="mt-1 box-border block h-9 w-full max-w-md rounded-md border border-zinc-300 px-2 text-sm"
                value={p.sourcePlanId ?? selectedSourcePlan?.id ?? ''}
                onChange={(e) => {
                  const chosen = planList.find((x) => x.id === e.target.value);
                  if (!chosen) return;
                  if (p.mode === 'reuse') {
                    patchPlan({ sourcePlanId: chosen.id, slug: chosen.slug, name: chosen.name });
                  } else {
                    setSlugEdited(true);
                    onChange({ plan: planToCloneDraft(chosen, activePegMicroCents) });
                  }
                }}
              >
                {planList.length === 0 && <option value="">No plans yet</option>}
                {planList.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.slug})
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {p.mode === 'reuse' && selectedSourcePlan && (
          <div className="space-y-3 rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm">
            <p className="font-medium">
              {selectedSourcePlan.name} <span className="font-mono text-xs text-zinc-500">({selectedSourcePlan.slug})</span>
            </p>
            <p className="text-xs text-zinc-600">
              {selectedSourcePlan.feeDefaults.length} fee default(s) · {selectedSourcePlan.meterCapDefaults.length} cap default(s) · {Object.keys(selectedSourcePlan.entitlements).length} entitlement(s)
            </p>
            {draft.saveAllowedModels && (
              <div className="space-y-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                <p>{STRINGS.wizard.allowedModelsReuseNotice}</p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setSlugEdited(true);
                      onChange({ plan: planToCloneDraft(selectedSourcePlan, activePegMicroCents) });
                    }}
                  >
                    {STRINGS.wizard.cloneToCustomize}
                  </Button>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={draft.clientAssignment.applyAllowedModelsAsClientOverride}
                      onChange={(e) =>
                        onChange({
                          clientAssignment: {
                            ...draft.clientAssignment,
                            applyAllowedModelsAsClientOverride: e.target.checked,
                          },
                        })
                      }
                    />
                    {STRINGS.wizard.applyAllowedModelsAsOverride}
                  </label>
                </div>
              </div>
            )}
          </div>
        )}

        {p.mode !== 'reuse' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block text-xs">
                {STRINGS.plans.name}
                <input
                  required
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={p.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    patchPlan({ name, ...(slugEdited ? {} : { slug: slugify(name) }) });
                  }}
                />
              </label>
              <label className="block text-xs">
                {STRINGS.plans.slug}
                <input
                  required
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={p.slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    patchPlan({ slug: e.target.value });
                  }}
                />
              </label>
              <label className="block text-xs">
                {STRINGS.plans.description}
                <input
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={p.description}
                  onChange={(e) => patchPlan({ description: e.target.value })}
                />
              </label>
            </div>

            <div className="space-y-3 rounded-md border border-zinc-200 p-3">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={p.includeCreditDefaults}
                  onChange={(e) => patchPlan({ includeCreditDefaults: e.target.checked })}
                />
                Include monthly credit budget
              </label>

              {p.includeCreditDefaults && !activePegMicroCents && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-amber-50 p-2 text-xs text-amber-800">
                  <span>{STRINGS.wizard.noPegCreditBudgetPrompt}</span>
                  <Button type="button" size="sm" variant="secondary" onClick={() => onJumpToStep(1)}>
                    {STRINGS.wizard.goToStep1}
                  </Button>
                </div>
              )}

              {p.includeCreditDefaults && activePegMicroCents && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <label className="block text-xs">
                    {STRINGS.credits.billingMode}
                    <select
                      className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                      value={p.billingMode}
                      onChange={(e) => patchPlan({ billingMode: e.target.value as BillingModeENUM })}
                    >
                      <option value={BillingModeENUM.PREPAID}>PREPAID</option>
                      <option value={BillingModeENUM.POSTPAID}>POSTPAID</option>
                    </select>
                  </label>
                  <label className="block text-xs">
                    {STRINGS.credits.billingPeriod}
                    <select
                      className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                      value={p.billingPeriod}
                      onChange={(e) => patchPlan({ billingPeriod: e.target.value as CreditBillingPeriodENUM })}
                    >
                      <option value={CreditBillingPeriodENUM.MONTHLY}>MONTHLY</option>
                      <option value={CreditBillingPeriodENUM.QUARTERLY}>QUARTERLY</option>
                      <option value={CreditBillingPeriodENUM.ANNUALLY}>ANNUALLY</option>
                    </select>
                  </label>
                  <div className="block text-xs">
                    <label htmlFor={`${uid}-allot`} className="block">{STRINGS.credits.allotment}</label>
                    <UsdInput id={`${uid}-allot`} className="mt-1" value={p.allotmentUsd} onChange={(v) => patchPlan({ allotmentUsd: v })} />
                    {usdToCreditsString(p.allotmentUsd || '0', activePegMicroCents) !== null && (
                      <span className="mt-0.5 block text-zinc-500">
                        = {BigInt(usdToCreditsString(p.allotmentUsd || '0', activePegMicroCents)!).toLocaleString('en-US')} credits
                      </span>
                    )}
                  </div>
                  <div className="block text-xs">
                    <label htmlFor={`${uid}-overage`} className="block">{STRINGS.credits.overageCap}</label>
                    <UsdInput id={`${uid}-overage`} className="mt-1" placeholder="Unlimited" value={p.overageCapUsd} onChange={(v) => patchPlan({ overageCapUsd: v })} />
                  </div>
                  <label className="block text-xs">
                    {STRINGS.credits.rolloverPercent}
                    <input type="number" min={0} max={100} className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={p.rolloverPercent} onChange={(e) => patchPlan({ rolloverPercent: e.target.value })} />
                  </label>
                  <label className="block text-xs">
                    {STRINGS.credits.thresholdPercents}
                    <input className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={p.thresholdPercentsRaw} onChange={(e) => patchPlan({ thresholdPercentsRaw: e.target.value })} />
                  </label>
                  <div className="block text-xs">
                    <label htmlFor={`${uid}-dw`} className="block">{STRINGS.credits.dailyWarning}</label>
                    <UsdInput id={`${uid}-dw`} className="mt-1" placeholder="None" value={p.dailyWarningUsd} onChange={(v) => patchPlan({ dailyWarningUsd: v })} />
                  </div>
                  <div className="block text-xs">
                    <label htmlFor={`${uid}-dc`} className="block">{STRINGS.credits.dailyCutoff}</label>
                    <UsdInput id={`${uid}-dc`} className="mt-1" placeholder="None" value={p.dailyCutoffUsd} onChange={(v) => patchPlan({ dailyCutoffUsd: v })} />
                  </div>
                  <div className="block text-xs">
                    <label htmlFor={`${uid}-ww`} className="block">{STRINGS.credits.weeklyWarning}</label>
                    <UsdInput id={`${uid}-ww`} className="mt-1" placeholder="None" value={p.weeklyWarningUsd} onChange={(v) => patchPlan({ weeklyWarningUsd: v })} />
                  </div>
                  <div className="block text-xs">
                    <label htmlFor={`${uid}-wc`} className="block">{STRINGS.credits.weeklyCutoff}</label>
                    <UsdInput id={`${uid}-wc`} className="mt-1" placeholder="None" value={p.weeklyCutoffUsd} onChange={(v) => patchPlan({ weeklyCutoffUsd: v })} />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2 rounded-md border border-zinc-200 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{STRINGS.plans.feeDefaultsTitle}</span>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    patchPlan({
                      fees: [
                        ...p.fees,
                        { kind: ChargeKindENUM.BASE_FEE, cadence: ChargeCadenceENUM.MONTHLY, sku: '', name: '', amountUsd: '' },
                      ],
                    })
                  }
                >
                  {STRINGS.plans.addFeeDefault}
                </Button>
              </div>
              {p.fees.map((f, idx) => (
                <div key={idx} className="grid grid-cols-2 items-end gap-2 sm:grid-cols-6">
                  <select
                    aria-label={`Wizard fee kind ${idx + 1}`}
                    className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs"
                    value={f.kind}
                    onChange={(e) => patchPlan({ fees: p.fees.map((row, i) => (i === idx ? { ...row, kind: e.target.value as ChargeKindENUM } : row)) })}
                  >
                    <option value={ChargeKindENUM.BASE_FEE}>BASE_FEE</option>
                    <option value={ChargeKindENUM.FLAT_FEE}>FLAT_FEE</option>
                  </select>
                  <select
                    aria-label={`Wizard fee cadence ${idx + 1}`}
                    className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs"
                    value={f.cadence}
                    onChange={(e) => patchPlan({ fees: p.fees.map((row, i) => (i === idx ? { ...row, cadence: e.target.value as ChargeCadenceENUM } : row)) })}
                  >
                    {Object.values(ChargeCadenceENUM).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    aria-label={`Wizard fee SKU ${idx + 1}`}
                    placeholder="SKU"
                    className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs"
                    value={f.sku}
                    onChange={(e) => patchPlan({ fees: p.fees.map((row, i) => (i === idx ? { ...row, sku: e.target.value } : row)) })}
                  />
                  <input
                    aria-label={`Wizard fee name ${idx + 1}`}
                    placeholder="Name"
                    className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs"
                    value={f.name}
                    onChange={(e) => patchPlan({ fees: p.fees.map((row, i) => (i === idx ? { ...row, name: e.target.value } : row)) })}
                  />
                  <UsdInput
                    ariaLabel={`Wizard fee amount ${idx + 1}`}
                    value={f.amountUsd}
                    onChange={(v) => patchPlan({ fees: p.fees.map((row, i) => (i === idx ? { ...row, amountUsd: v } : row)) })}
                  />
                  <Button type="button" size="sm" variant="ghost" onClick={() => patchPlan({ fees: p.fees.filter((_, i) => i !== idx) })}>
                    {STRINGS.targets.remove}
                  </Button>
                </div>
              ))}
            </div>

            <div className="space-y-2 rounded-md border border-zinc-200 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{STRINGS.plans.entitlementsTitle}</span>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => patchPlan({ entitlements: [...p.entitlements, { key: '', kind: 'boolean', value: 'true' }] })}
                >
                  {STRINGS.plans.addEntitlement}
                </Button>
              </div>
              {allowedModelsPreview && (
                <p className="rounded bg-zinc-50 px-2 py-1 font-mono text-xs text-zinc-700">
                  allowedModels = {allowedModelsPreview}
                </p>
              )}
              {p.entitlements.map((ent, idx) => (
                <div key={idx} className="grid grid-cols-1 items-center gap-2 sm:grid-cols-4">
                  <input
                    aria-label={`Wizard entitlement key ${idx + 1}`}
                    placeholder="sso"
                    className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs"
                    value={ent.key}
                    onChange={(e) => patchPlan({ entitlements: p.entitlements.map((row, i) => (i === idx ? { ...row, key: e.target.value } : row)) })}
                  />
                  <select
                    aria-label={`Wizard entitlement type ${idx + 1}`}
                    className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs"
                    value={ent.kind}
                    onChange={(e) => {
                      const kind = e.target.value as 'boolean' | 'number' | 'string';
                      patchPlan({
                        entitlements: p.entitlements.map((row, i) =>
                          i === idx ? { ...row, kind, value: kind === 'boolean' ? 'true' : kind === 'number' ? '0' : '' } : row,
                        ),
                      });
                    }}
                  >
                    <option value="boolean">boolean</option>
                    <option value="number">number</option>
                    <option value="string">string</option>
                  </select>
                  {ent.kind === 'boolean' ? (
                    <select
                      aria-label={`Wizard entitlement value ${idx + 1}`}
                      className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs"
                      value={ent.value}
                      onChange={(e) => patchPlan({ entitlements: p.entitlements.map((row, i) => (i === idx ? { ...row, value: e.target.value } : row)) })}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </select>
                  ) : (
                    <input
                      aria-label={`Wizard entitlement value ${idx + 1}`}
                      type={ent.kind === 'number' ? 'number' : 'text'}
                      className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs"
                      value={ent.value}
                      onChange={(e) => patchPlan({ entitlements: p.entitlements.map((row, i) => (i === idx ? { ...row, value: e.target.value } : row)) })}
                    />
                  )}
                  <Button type="button" size="sm" variant="ghost" onClick={() => patchPlan({ entitlements: p.entitlements.filter((_, i) => i !== idx) })}>
                    {STRINGS.targets.remove}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {planValidationError && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-700">
          {planValidationError}
        </p>
      )}

      <div className="flex justify-between">
        <Button type="button" variant="secondary" onClick={onBack}>
          {STRINGS.wizard.back}
        </Button>
        <Button
          type="button"
          disabled={!canProceed || (p.mode !== 'reuse' && p.includeCreditDefaults && !activePegMicroCents)}
          onClick={handleNextClick}
        >
          {STRINGS.wizard.next}
        </Button>
      </div>
    </div>
  );
}
