import { useState, type FormEvent } from 'react';
import {
  useAssignOrgDiscount,
  useDiscounts,
  useOrgDiscounts,
  useRevokeOrgDiscount,
  useUpdateOrgDiscount,
} from '../../../../../hooks/admin/useDiscounts';
import { useFeatures } from '../../../../../hooks/admin/useFeatures';
import { useMeters } from '../../../../../hooks/admin/useMeters';
import { parseTokenSvcError } from '../../../../../errors/parseTokenSvcError';
import {
  centsToUsdDisplay,
  creditsToUsdCents,
  decimalToMicroString,
  parseUsdToCents,
} from '../../../../../money/usdConfig';
import {
  DiscountScopeTypeENUM,
  DiscountTypeENUM,
  OrgBillingModeENUM,
  OrgDiscountStatusENUM,
  type AssignOrgDiscountInputDTO,
  type PlanDTO,
} from '../../../../../types';
import { Button } from '../../../../shared/ui/Button';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { UsdInput } from '../../../../shared/UsdInput';
import {
  discountScopeLabel,
  discountValueSummary,
} from '../../CatalogTab/DiscountsView';
import {
  computeFeesSummary,
  projectCreditPeriod,
  ZERO_PERIOD_TOTALS,
} from '../../SetupWizard/pricingCalculator';

function computeDraftDiscountImpactCents(
  draft: AssignOrgDiscountInputDTO,
  monthlyGrossCents: bigint,
  annualGrossCents: bigint,
): { monthlyDiscountCents: bigint; annualDiscountCents: bigint } {
  if (monthlyGrossCents <= 0n && annualGrossCents <= 0n) {
    return { monthlyDiscountCents: 0n, annualDiscountCents: 0n };
  }
  if (draft.discountType === DiscountTypeENUM.PERCENTAGE && draft.percentBps) {
    const monthly = (monthlyGrossCents * BigInt(draft.percentBps) + 5_000n) / 10_000n;
    const annual = (annualGrossCents * BigInt(draft.percentBps) + 5_000n) / 10_000n;
    return {
      monthlyDiscountCents: monthly > monthlyGrossCents ? monthlyGrossCents : monthly,
      annualDiscountCents: annual > annualGrossCents ? annualGrossCents : annual,
    };
  }
  if (draft.discountType === DiscountTypeENUM.FIXED_AMOUNT && draft.amountCents) {
    const amt = BigInt(draft.amountCents);
    const monthly = amt > monthlyGrossCents ? monthlyGrossCents : amt;
    const annual = amt * 12n > annualGrossCents ? annualGrossCents : amt * 12n;
    return { monthlyDiscountCents: monthly, annualDiscountCents: annual };
  }
  return { monthlyDiscountCents: 0n, annualDiscountCents: 0n };
}

export interface PlanDiscountDraftEditorProps {
  orgBillingMode?: OrgBillingModeENUM | null;
  billingOrgId?: string | null;
  selectedPlan: PlanDTO | null;
  activePegMicroCents?: string | null;
  value: AssignOrgDiscountInputDTO[];
  onChange: (next: AssignOrgDiscountInputDTO[]) => void;
}

export function PlanDiscountDraftEditor({
  orgBillingMode,
  billingOrgId,
  selectedPlan,
  activePegMicroCents = null,
  value,
  onChange,
}: PlanDiscountDraftEditorProps) {
  const templates = useDiscounts({ isActive: true });
  const features = useFeatures();
  const meters = useMeters();

  const [selectedTemplateCode, setSelectedTemplateCode] = useState('');
  const [bespokeName, setBespokeName] = useState('');
  const [bespokeType, setBespokeType] = useState<DiscountTypeENUM>(DiscountTypeENUM.PERCENTAGE);
  const [bespokePercent, setBespokePercent] = useState('15');
  const [bespokeAmountUsd, setBespokeAmountUsd] = useState('');
  const [bespokeBonus, setBespokeBonus] = useState('');
  const [bespokeScope, setBespokeScope] = useState<DiscountScopeTypeENUM>(DiscountScopeTypeENUM.ALL_CHARGES);
  const [bespokeTarget, setBespokeTarget] = useState('');
  const [bespokeKeep, setBespokeKeep] = useState(false);
  const [bespokeReason, setBespokeReason] = useState('');
  const [showAddBespoke, setShowAddBespoke] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);

  const tplList = (templates.data?.items ?? []).filter((t) => {
    if (!selectedPlan || !t.eligiblePlanSlugs?.length) return true;
    return t.eligiblePlanSlugs.includes(selectedPlan.slug);
  });

  // Compute live Gross -> Discount -> Net preview from selectedPlan
  const feesSummary = computeFeesSummary(
    (selectedPlan?.feeDefaults ?? []).map((f) => ({
      kind: f.kind,
      cadence: f.cadence,
      name: f.name,
      sku: f.sku,
      amountCents: BigInt(f.amountCents),
    })),
  );
  const cpd = selectedPlan?.creditPolicyDefaults;
  const creditTotals =
    cpd?.allotmentCredits && activePegMicroCents
      ? projectCreditPeriod(
          creditsToUsdCents(cpd.allotmentCredits, activePegMicroCents),
          cpd.billingPeriod ?? ('MONTHLY' as never),
        )
      : ZERO_PERIOD_TOTALS;

  const grossMonthly = feesSummary.recurringTotal.monthlyCents + creditTotals.monthlyCents;
  const grossQuarterly = feesSummary.recurringTotal.quarterlyCents + creditTotals.quarterlyCents;
  const grossAnnual = feesSummary.recurringTotal.annualCents + creditTotals.annualCents;

  let monthlyDiscount = 0n;
  let annualDiscount = 0n;
  for (const item of value) {
    const resolved = item.templateCode
      ? tplList.find((t) => t.code === item.templateCode)
      : null;
    const effective: AssignOrgDiscountInputDTO = resolved
      ? {
          ...item,
          discountType: resolved.discountType,
          percentBps: resolved.percentBps,
          amountCents: resolved.amountCents,
        }
      : item;
    const impact = computeDraftDiscountImpactCents(effective, grossMonthly, grossAnnual);
    monthlyDiscount += impact.monthlyDiscountCents;
    annualDiscount += impact.annualDiscountCents;
  }
  if (monthlyDiscount > grossMonthly) monthlyDiscount = grossMonthly;
  if (annualDiscount > grossAnnual) annualDiscount = grossAnnual;
  const quarterlyDiscount = monthlyDiscount * 3n > grossQuarterly ? grossQuarterly : monthlyDiscount * 3n;

  function addTemplate() {
    setDraftError(null);
    const chosenCode = selectedTemplateCode || tplList[0]?.code || '';
    const tpl = tplList.find((t) => t.code === chosenCode);
    if (!tpl) {
      setDraftError('Select a discount template.');
      return;
    }
    onChange([
      ...value,
      {
        templateId: tpl.id,
        templateCode: tpl.code,
        name: tpl.name,
        discountType: tpl.discountType,
        percentBps: tpl.percentBps,
        amountCents: tpl.amountCents,
        bonusQuantityMicro: tpl.bonusQuantityMicro,
        scopeType: tpl.scopeType,
        scopeTargets: tpl.scopeTargets,
        keepOnPlanChange: false,
      },
    ]);
  }

  function addBespoke() {
    setDraftError(null);
    if (!bespokeName.trim()) {
      setDraftError('Enter a name for the custom discount.');
      return;
    }
    const entry: AssignOrgDiscountInputDTO = {
      name: bespokeName.trim(),
      discountType: bespokeType,
      scopeType: bespokeScope,
      keepOnPlanChange: bespokeKeep,
      reason: bespokeReason.trim() || null,
      scopeTargets:
        bespokeScope === DiscountScopeTypeENUM.METER
          ? { meterSlugs: bespokeTarget.split(',').map((s) => s.trim()).filter(Boolean) }
          : bespokeScope === DiscountScopeTypeENUM.FEATURE_TAG
            ? { featureKeys: bespokeTarget.split(',').map((s) => s.trim()).filter(Boolean) }
            : bespokeScope === DiscountScopeTypeENUM.FEE_SKU
              ? { feeSkus: bespokeTarget.split(',').map((s) => s.trim()).filter(Boolean) }
              : {},
    };
    if (bespokeType === DiscountTypeENUM.PERCENTAGE) {
      const pct = Number(bespokePercent);
      if (!Number.isFinite(pct) || pct <= 0 || pct > 100) {
        setDraftError('Percentage must be between 0.01 and 100.');
        return;
      }
      entry.percentBps = Math.round(pct * 100);
    } else if (bespokeType === DiscountTypeENUM.FIXED_AMOUNT) {
      const parsed = parseUsdToCents(bespokeAmountUsd);
      if ('error' in parsed || parsed.cents <= 0n) {
        setDraftError('Enter a positive dollar amount.');
        return;
      }
      entry.amountCents = parsed.cents.toString();
    } else if (bespokeType === DiscountTypeENUM.BONUS_UNITS) {
      const micro = decimalToMicroString(bespokeBonus);
      if (!micro || BigInt(micro) <= 0n) {
        setDraftError('Enter a positive bonus unit quantity.');
        return;
      }
      entry.bonusQuantityMicro = micro;
    }

    onChange([...value, entry]);
    setBespokeName('');
    setBespokeTarget('');
    setBespokeReason('');
    setShowAddBespoke(false);
  }

  return (
    <div className="space-y-2.5 rounded-md border border-zinc-200 bg-zinc-50/50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-800">
          Discounts &amp; commercial adjustments (optional)
        </span>
        <Button type="button" size="sm" variant="ghost" onClick={() => setShowAddBespoke((v) => !v)}>
          {showAddBespoke ? 'Hide custom discount' : '+ Custom discount'}
        </Button>
      </div>

      {orgBillingMode === OrgBillingModeENUM.ROLL_UP_TO_PARENT && (
        <p role="note" className="rounded border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs text-amber-900">
          This organization rolls billing up to its parent{billingOrgId ? ` (${billingOrgId})` : ''}. Assign discounts on the paying parent org to affect its invoice.
        </p>
      )}

      {tplList.length > 0 && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="block min-w-[220px] flex-1 text-xs">
            Add from catalog
            <select
              aria-label="Add discount template"
              className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs"
              value={selectedTemplateCode || tplList[0]?.code || ''}
              onChange={(e) => setSelectedTemplateCode(e.target.value)}
            >
              {tplList.map((t) => (
                <option key={t.id} value={t.code}>
                  {t.name} ({t.code}) · {discountValueSummary(t)} · {discountScopeLabel(t.scopeType, t.scopeTargets)}
                </option>
              ))}
            </select>
          </label>
          <Button type="button" size="sm" variant="secondary" onClick={addTemplate}>
            Add template
          </Button>
        </div>
      )}

      {showAddBespoke && (
        <div className="space-y-2 rounded-md border border-blue-200 bg-white p-2.5 text-xs">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <label className="block">
              Discount name
              <input
                className="mt-1 box-border block h-8 w-full rounded border border-zinc-300 px-2"
                placeholder="e.g. Launch 20% off API"
                value={bespokeName}
                onChange={(e) => setBespokeName(e.target.value)}
              />
            </label>
            <label className="block">
              Type
              <select
                className="mt-1 box-border block h-8 w-full rounded border border-zinc-300 px-2"
                value={bespokeType}
                onChange={(e) => setBespokeType(e.target.value as DiscountTypeENUM)}
              >
                <option value={DiscountTypeENUM.PERCENTAGE}>Percentage (% off)</option>
                <option value={DiscountTypeENUM.FIXED_AMOUNT}>Fixed amount ($ off)</option>
                <option value={DiscountTypeENUM.BONUS_UNITS}>Bonus free units</option>
              </select>
            </label>
            {bespokeType === DiscountTypeENUM.PERCENTAGE && (
              <label className="block">
                Percent (%)
                <input
                  className="mt-1 box-border block h-8 w-full rounded border border-zinc-300 px-2"
                  value={bespokePercent}
                  onChange={(e) => setBespokePercent(e.target.value)}
                />
              </label>
            )}
            {bespokeType === DiscountTypeENUM.FIXED_AMOUNT && (
              <div className="block">
                <span className="block">Amount ($)</span>
                <UsdInput ariaLabel="Custom discount amount ($)" className="mt-1" value={bespokeAmountUsd} onChange={setBespokeAmountUsd} />
              </div>
            )}
            {bespokeType === DiscountTypeENUM.BONUS_UNITS && (
              <label className="block">
                Bonus units
                <input
                  className="mt-1 box-border block h-8 w-full rounded border border-zinc-300 px-2"
                  value={bespokeBonus}
                  onChange={(e) => setBespokeBonus(e.target.value)}
                />
              </label>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <label className="block">
              Scope
              <select
                className="mt-1 box-border block h-8 w-full rounded border border-zinc-300 px-2"
                value={bespokeScope}
                onChange={(e) => setBespokeScope(e.target.value as DiscountScopeTypeENUM)}
              >
                <option value={DiscountScopeTypeENUM.ALL_CHARGES}>All charges</option>
                <option value={DiscountScopeTypeENUM.METER}>Specific meter</option>
                <option value={DiscountScopeTypeENUM.ALL_METERS}>All meters</option>
                <option value={DiscountScopeTypeENUM.FEATURE_TAG}>Feature tag</option>
                <option value={DiscountScopeTypeENUM.FEE_SKU}>Specific fee SKU</option>
                <option value={DiscountScopeTypeENUM.ALL_FEES}>All fees</option>
                <option value={DiscountScopeTypeENUM.ALL_LLM}>All AI models</option>
                <option value={DiscountScopeTypeENUM.CREDIT_OVERAGE}>Credit overage</option>
              </select>
            </label>
            {(bespokeScope === DiscountScopeTypeENUM.METER ||
              bespokeScope === DiscountScopeTypeENUM.FEATURE_TAG ||
              bespokeScope === DiscountScopeTypeENUM.FEE_SKU) && (
              <label className="block">
                Target key / slug
                <input
                  list="org-disc-targets"
                  className="mt-1 box-border block h-8 w-full rounded border border-zinc-300 px-2"
                  value={bespokeTarget}
                  onChange={(e) => setBespokeTarget(e.target.value)}
                />
                <datalist id="org-disc-targets">
                  {bespokeScope === DiscountScopeTypeENUM.METER &&
                    (meters.data?.items ?? []).map((m) => <option key={m.id} value={m.slug} />)}
                  {bespokeScope === DiscountScopeTypeENUM.FEATURE_TAG &&
                    (features.data?.items ?? []).map((f) => <option key={f.id} value={f.key} />)}
                </datalist>
              </label>
            )}
            <label className="block">
              Reason (audit)
              <input
                className="mt-1 box-border block h-8 w-full rounded border border-zinc-300 px-2"
                placeholder="e.g. Q4 annual commit"
                value={bespokeReason}
                onChange={(e) => setBespokeReason(e.target.value)}
              />
            </label>
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={bespokeKeep}
              onChange={(e) => setBespokeKeep(e.target.checked)}
            />
            Keep discount when organization switches plans
          </label>
          <Button type="button" size="sm" onClick={addBespoke}>
            Add custom discount
          </Button>
        </div>
      )}

      {draftError && <p className="text-xs text-red-700">{draftError}</p>}

      {value.length > 0 && (
        <ul className="space-y-1.5 text-xs">
          {value.map((item, idx) => (
            <li
              key={idx}
              className="flex flex-wrap items-center justify-between gap-2 rounded border border-blue-200 bg-white px-2.5 py-1.5"
            >
              <span>
                <strong>{item.name ?? item.templateCode}</strong>
                {item.discountType && (
                  <span className="ml-1.5 text-zinc-600">
                    ·{' '}
                    {discountValueSummary({
                      discountType: item.discountType,
                      percentBps: item.percentBps ?? null,
                      amountCents: item.amountCents ?? null,
                      bonusQuantityMicro: item.bonusQuantityMicro ?? null,
                      overrideUnitPriceMicroCents: item.overrideUnitPriceMicroCents ?? null,
                    })}
                  </span>
                )}
                {item.scopeType && (
                  <span className="ml-1.5 text-zinc-500">
                    · {discountScopeLabel(item.scopeType, item.scopeTargets)}
                  </span>
                )}
                {item.keepOnPlanChange && (
                  <span className="ml-1.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] text-emerald-800">
                    Account-level
                  </span>
                )}
              </span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => onChange(value.filter((_, i) => i !== idx))}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}

      {(grossAnnual > 0n || value.length > 0) && (
        <div className="overflow-x-auto rounded border border-zinc-200 bg-white">
          <table className="w-full text-left text-[11px]">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
              <tr>
                <th className="px-2.5 py-1.5">Estimated plan pricing</th>
                <th className="px-2.5 py-1.5 text-right">Monthly</th>
                <th className="px-2.5 py-1.5 text-right">Quarterly</th>
                <th className="px-2.5 py-1.5 text-right">Annual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 font-mono">
              <tr>
                <td className="px-2.5 py-1 font-sans text-zinc-600">Gross (list)</td>
                <td className="px-2.5 py-1 text-right">{centsToUsdDisplay(grossMonthly)}</td>
                <td className="px-2.5 py-1 text-right">{centsToUsdDisplay(grossQuarterly)}</td>
                <td className="px-2.5 py-1 text-right">{centsToUsdDisplay(grossAnnual)}</td>
              </tr>
              {annualDiscount > 0n && (
                <tr className="text-emerald-700">
                  <td className="px-2.5 py-1 font-sans">Discounts</td>
                  <td className="px-2.5 py-1 text-right">-{centsToUsdDisplay(monthlyDiscount)}</td>
                  <td className="px-2.5 py-1 text-right">-{centsToUsdDisplay(quarterlyDiscount)}</td>
                  <td className="px-2.5 py-1 text-right">-{centsToUsdDisplay(annualDiscount)}</td>
                </tr>
              )}
              <tr className="bg-blue-50/50 font-semibold text-zinc-900">
                <td className="px-2.5 py-1.5 font-sans">Net recurring</td>
                <td className="px-2.5 py-1.5 text-right" data-testid="org-plan-net-monthly">
                  {centsToUsdDisplay(grossMonthly - monthlyDiscount)}
                </td>
                <td className="px-2.5 py-1.5 text-right">
                  {centsToUsdDisplay(grossQuarterly - quarterlyDiscount)}
                </td>
                <td className="px-2.5 py-1.5 text-right" data-testid="org-plan-net-annual">
                  {centsToUsdDisplay(grossAnnual - annualDiscount)}
                </td>
              </tr>
            </tbody>
          </table>
          {feesSummary.oneTimeTotalCents > 0n && (
            <div className="border-t border-zinc-200 px-2.5 py-1 text-[11px] text-zinc-600">
              + One-time fees: <strong className="font-mono">{centsToUsdDisplay(feesSummary.oneTimeTotalCents)}</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function OrgActiveDiscountsCard({
  orgId,
  orgBillingMode,
  billingOrgId,
}: {
  orgId: string;
  orgBillingMode?: OrgBillingModeENUM | null;
  billingOrgId?: string | null;
}) {
  const orgDiscounts = useOrgDiscounts(orgId);
  const assignDiscount = useAssignOrgDiscount(orgId);
  const updateDiscount = useUpdateOrgDiscount(orgId);
  const revokeDiscount = useRevokeOrgDiscount(orgId);
  const [showAdd, setShowAdd] = useState(false);
  const [drafts, setDrafts] = useState<AssignOrgDiscountInputDTO[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const items = orgDiscounts.data?.items ?? [];

  async function handleSaveNew(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      for (const d of drafts) {
        await assignDiscount.mutateAsync(d);
      }
      setDrafts([]);
      setShowAdd(false);
    } catch (error) {
      setErr(parseTokenSvcError(error).message || 'Could not assign discount.');
    }
  }

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <CardTitle>Active &amp; historical discounts</CardTitle>
        <Button type="button" size="sm" variant="secondary" onClick={() => setShowAdd((v) => !v)}>
          {showAdd ? 'Cancel' : '+ Add discount'}
        </Button>
      </div>

      {showAdd && (
        <form className="mb-4 space-y-2" onSubmit={(e) => void handleSaveNew(e)}>
          <PlanDiscountDraftEditor
            orgBillingMode={orgBillingMode}
            billingOrgId={billingOrgId}
            selectedPlan={null}
            value={drafts}
            onChange={setDrafts}
          />
          {err && <p role="alert" className="text-xs text-red-700">{err}</p>}
          <Button type="submit" size="sm" disabled={drafts.length === 0 || assignDiscount.isPending}>
            Apply {drafts.length} discount(s)
          </Button>
        </form>
      )}

      {orgDiscounts.isPending && <p className="text-xs text-zinc-500">Loading discounts…</p>}
      {!orgDiscounts.isPending && items.length === 0 && (
        <p className="text-xs text-zinc-500">No discounts assigned to this organization.</p>
      )}
      {items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 uppercase text-zinc-500">
              <tr>
                <th className="py-2 pr-3">Discount</th>
                <th className="py-2 pr-3">Value &amp; Scope</th>
                <th className="py-2 pr-3">Applied</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {items.map((d) => (
                <tr key={d.id}>
                  <td className="py-2 pr-3">
                    <div className="font-medium text-zinc-900">{d.name}</div>
                    {d.code && <div className="font-mono text-[11px] text-zinc-500">{d.code}</div>}
                    {d.reason && <div className="text-[11px] text-zinc-500">{d.reason}</div>}
                  </td>
                  <td className="py-2 pr-3">
                    <div>{discountValueSummary(d)}</div>
                    <div className="text-[11px] text-zinc-500">{discountScopeLabel(d.scopeType, d.scopeTargets)}</div>
                  </td>
                  <td className="py-2 pr-3 font-mono">
                    {centsToUsdDisplay(d.lifetimeAppliedCents ?? '0')}
                    {d.maxTotalDiscountCents ? ` / ${centsToUsdDisplay(d.maxTotalDiscountCents)}` : ''}
                  </td>
                  <td className="py-2 pr-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        d.status === OrgDiscountStatusENUM.ACTIVE
                          ? 'bg-emerald-100 text-emerald-800'
                          : d.status === OrgDiscountStatusENUM.PAUSED
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-zinc-200 text-zinc-700'
                      }`}
                    >
                      {d.status}
                    </span>
                  </td>
                  <td className="py-2 text-right">
                    {(d.status === OrgDiscountStatusENUM.ACTIVE || d.status === OrgDiscountStatusENUM.PAUSED) && (
                      <div className="inline-flex gap-1">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            void updateDiscount.mutateAsync({
                              discountId: d.id,
                              body: {
                                status:
                                  d.status === OrgDiscountStatusENUM.ACTIVE
                                    ? OrgDiscountStatusENUM.PAUSED
                                    : OrgDiscountStatusENUM.ACTIVE,
                              },
                            })
                          }
                        >
                          {d.status === OrgDiscountStatusENUM.ACTIVE ? 'Pause' : 'Resume'}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => void revokeDiscount.mutateAsync({ discountId: d.id })}
                        >
                          Revoke
                        </Button>
                      </div>
                    )}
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
