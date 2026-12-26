import { useId, useMemo, useState } from 'react';
import { useCreditPeg } from '../../../../../hooks/admin/useCreditPeg';
import { useCreditRateCards } from '../../../../../hooks/admin/useCreditRateCards';
import { usePlans } from '../../../../../hooks/admin/usePlans';
import {
  hasSubCentMicroRemainder,
  microCentsToUsdDisplay,
  parseUsdToCents,
  slugify,
  usdParseErrorMessage,
  usdToMicroCentsString,
} from '../../../../../money/usdConfig';
import { CreditRateCardStatusENUM } from '../../../../../types';
import { UsdInput } from '../../../../shared/UsdInput';
import { Button } from '../../../../shared/ui/Button';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { STRINGS } from '../../../../../strings';
import { makeUniquePlanSlug, planToCloneDraft } from '../planHelpers';
import type { WizardDraft, WizardPlanDraft } from '../types';

export interface Step1SetupAndGoalProps {
  draft: WizardDraft;
  onChange: (patch: Partial<WizardDraft>) => void;
  onNext: () => void;
}

export function Step1SetupAndGoal({ draft, onChange, onNext }: Step1SetupAndGoalProps) {
  const uid = useId();
  const peg = useCreditPeg();
  const publishedCards = useCreditRateCards({ status: CreditRateCardStatusENUM.PUBLISHED });
  const plans = usePlans();

  const [planSlugEdited, setPlanSlugEdited] = useState(false);

  const activePegMicroCents = peg.data?.creditValueMicroCents ?? null;
  const effectivePegMicroCents =
    draft.pegMode === 'set'
      ? usdToMicroCentsString(draft.pendingPegUsd)
      : activePegMicroCents;

  const cards = useMemo(() => publishedCards.data?.items ?? [], [publishedCards.data?.items]);
  const planList = useMemo(() => plans.data?.items ?? [], [plans.data?.items]);
  const existingPlanSlugs = useMemo(() => new Set(planList.map((item) => item.slug)), [planList]);
  const p = draft.plan;
  const selectedSourcePlan = planList.find((item) => item.id === p.sourcePlanId) ?? planList[0];
  const resolvedPlanSlug = (p.mode === 'create' || p.mode === 'clone')
    ? (p.slug.trim() || slugify(p.name))
    : '';
  const planSlugCollision = Boolean(resolvedPlanSlug && existingPlanSlugs.has(resolvedPlanSlug));

  function patchPlan(patch: Partial<WizardPlanDraft>) {
    onChange({ plan: { ...p, ...patch } });
  }

  const validationError = useMemo(() => {
    if (planSlugCollision) {
      return `Plan slug "${resolvedPlanSlug}" already exists. Choose a different slug or switch to "Reuse existing plan".`;
    }
    if (draft.pegMode === 'set') {
      if (!draft.pendingPegUsd.trim()) {
        return 'Enter a new credit-to-currency ratio ($ / credit) or keep the current value.';
      }
      const parsedPeg = parseUsdToCents(draft.pendingPegUsd);
      if ('error' in parsedPeg) {
        return `Credit-to-currency ratio: ${usdParseErrorMessage(parsedPeg.error)}`;
      }
      if (parsedPeg.cents < 1n || !usdToMicroCentsString(draft.pendingPegUsd)) {
        return STRINGS.money.minAmount('0.01');
      }
    }
    return null;
  }, [draft.pegMode, draft.pendingPegUsd, planSlugCollision, resolvedPlanSlug]);

  const pegId = `${uid}-peg`;

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{STRINGS.wizard.planHeaderTitle}</CardTitle>
        <div className="mb-3 flex flex-wrap gap-4 text-sm">
          <label className="inline-flex items-center gap-2">
            <input
              type="radio"
              name={`${uid}-step1-plan-mode`}
              checked={p.mode === 'create'}
              onChange={() => {
                if (p.mode === 'reuse' || existingPlanSlugs.has(p.slug)) {
                  setPlanSlugEdited(false);
                  patchPlan({ mode: 'create', sourcePlanId: undefined, name: '', slug: '', description: '' });
                } else {
                  patchPlan({ mode: 'create', sourcePlanId: undefined });
                }
              }}
            />
            {STRINGS.wizard.modeCreatePlan}
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="radio"
              name={`${uid}-step1-plan-mode`}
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
            {STRINGS.wizard.modeReusePlan}
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="radio"
              name={`${uid}-step1-plan-mode`}
              checked={p.mode === 'clone'}
              onChange={() => {
                if (selectedSourcePlan) {
                  setPlanSlugEdited(true);
                  onChange({ plan: planToCloneDraft(selectedSourcePlan, effectivePegMicroCents, existingPlanSlugs) });
                } else {
                  patchPlan({ mode: 'clone' });
                }
              }}
            />
            {STRINGS.wizard.modeClonePlan}
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="radio"
              name={`${uid}-step1-plan-mode`}
              checked={p.mode === 'skip'}
              onChange={() =>
                onChange({
                  plan: { ...p, mode: 'skip', sourcePlanId: undefined },
                  saveAllowedModels: false,
                })
              }
            />
            {STRINGS.wizard.modeSkipPlan}
          </label>
        </div>

        {(p.mode === 'reuse' || p.mode === 'clone') && (
          <div className="mb-3">
            <label className="block max-w-md text-xs">
              Existing plan
              <select
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={p.sourcePlanId ?? selectedSourcePlan?.id ?? ''}
                onChange={(e) => {
                  const chosen = planList.find((x) => x.id === e.target.value);
                  if (!chosen) return;
                  if (p.mode === 'reuse') {
                    patchPlan({ sourcePlanId: chosen.id, slug: chosen.slug, name: chosen.name });
                  } else {
                    setPlanSlugEdited(true);
                    onChange({ plan: planToCloneDraft(chosen, effectivePegMicroCents, existingPlanSlugs) });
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
          <p className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
            <strong className="text-zinc-800">{selectedSourcePlan.name}</strong> ({selectedSourcePlan.slug}) ·{' '}
            {selectedSourcePlan.feeDefaults.length} fee default(s) · {selectedSourcePlan.meterCapDefaults.length} cap default(s) ·{' '}
            {Object.keys(selectedSourcePlan.entitlements).length} entitlement(s)
          </p>
        )}

        {(p.mode === 'create' || p.mode === 'clone') && (
          <div className="space-y-2">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block text-xs">
                {STRINGS.plans.name}
                <input
                  placeholder="e.g. Starter Plan"
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={p.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    const shouldAutoSlug = !planSlugEdited || existingPlanSlugs.has(p.slug);
                    patchPlan({ name, ...(shouldAutoSlug ? { slug: slugify(name) } : {}) });
                  }}
                />
              </label>
              <label className="block text-xs">
                {STRINGS.plans.slug}
                <input
                  placeholder="e.g. starter-plan"
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={p.slug}
                  onChange={(e) => {
                    setPlanSlugEdited(true);
                    patchPlan({ slug: e.target.value });
                  }}
                />
              </label>
              <label className="block text-xs">
                {STRINGS.plans.description}
                <input
                  placeholder="Optional short description"
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={p.description}
                  onChange={(e) => patchPlan({ description: e.target.value })}
                />
              </label>
            </div>
            {planSlugCollision && (
              <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                <span>
                  Plan slug <strong className="font-mono">&ldquo;{resolvedPlanSlug}&rdquo;</strong> already exists. Choose a different slug or switch to &ldquo;Reuse existing plan&rdquo;.
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    const unique = makeUniquePlanSlug(resolvedPlanSlug, existingPlanSlugs);
                    setPlanSlugEdited(true);
                    patchPlan({ slug: unique });
                  }}
                >
                  Use &ldquo;{makeUniquePlanSlug(resolvedPlanSlug, existingPlanSlugs)}&rdquo;
                </Button>
              </div>
            )}
          </div>
        )}

        {p.mode === 'skip' && (
          <p className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
            {STRINGS.wizard.skipPlanNotice}
          </p>
        )}
      </Card>

      <Card>
        <CardTitle>{STRINGS.credits.pegTitle}</CardTitle>
        <p className="mb-3 text-sm text-zinc-700">
          {activePegMicroCents
            ? `Current: ${microCentsToUsdDisplay(activePegMicroCents)} / credit`
            : STRINGS.credits.noPegConfigured}
          {activePegMicroCents && hasSubCentMicroRemainder(activePegMicroCents) && (
            <span className="ml-2 text-xs text-amber-700">{STRINGS.credits.subCentPegNote}</span>
          )}
        </p>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="inline-flex items-center gap-2">
            <input
              type="radio"
              name={`${uid}-peg-mode`}
              checked={draft.pegMode === 'keep'}
              onChange={() => onChange({ pegMode: 'keep' })}
            />
            Keep current
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="radio"
              name={`${uid}-peg-mode`}
              checked={draft.pegMode === 'set'}
              onChange={() => onChange({ pegMode: 'set' })}
            />
            Set new ($ / credit)
          </label>
        </div>
        {draft.pegMode === 'set' && (
          <div className="mt-3 space-y-2">
            {cards.length > 0 && (
              <p role="status" className="rounded-md bg-amber-50 p-2 text-xs text-amber-800">
                {STRINGS.wizard.pegBlastRadiusWarning}
              </p>
            )}
            <div className="w-56 text-sm">
              <label htmlFor={pegId} className="block">{STRINGS.credits.pegMicroCents}</label>
              <UsdInput
                id={pegId}
                minCents={1n}
                className="mt-1"
                placeholder="0.01"
                value={draft.pendingPegUsd}
                onChange={(v) => onChange({ pendingPegUsd: v })}
              />
            </div>
          </div>
        )}
      </Card>

      {validationError && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-700">
          {validationError}
        </p>
      )}

      <div className="flex justify-end pr-24 pb-2">
        <Button type="button" disabled={Boolean(validationError)} onClick={onNext}>
          {STRINGS.wizard.next}
        </Button>
      </div>
    </div>
  );
}
