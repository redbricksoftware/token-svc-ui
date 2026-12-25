import { useId, useMemo, useState } from 'react';
import { useCatalogLlms } from '../../../../../hooks/admin/useCatalogLlms';
import { useCatalogModels } from '../../../../../hooks/admin/useCatalogModels';
import { useCreditPeg } from '../../../../../hooks/admin/useCreditPeg';
import { useCreditRateCards } from '../../../../../hooks/admin/useCreditRateCards';
import { useModelPriceHistory } from '../../../../../hooks/admin/useModelPriceHistory';
import { usePlans } from '../../../../../hooks/admin/usePlans';
import { usePublicCatalogModels } from '../../../../../hooks/catalog/usePublicCatalogModels';
import {
  bumpVersionString,
  centsToUsdDisplay,
  centsToUsdInput,
  formatMarginReadout,
  hasSubCentMicroRemainder,
  markupPctToBps,
  microCentsToUsdDisplay,
  parseUsdToCents,
  roundDivBigInt,
  slugify,
  tokensPerCreditToUsdPer1M,
  usdParseErrorMessage,
  usdPer1MToTokensPerCredit,
  usdToMicroCentsString,
} from '../../../../../money/usdConfig';
import {
  CreditRateCardStatusENUM,
  type CreditRateCardDTO,
  type PublicModelPriceDTO,
} from '../../../../../types';
import { UsdInput } from '../../../../shared/UsdInput';
import { Button } from '../../../../shared/ui/Button';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { STRINGS } from '../../../../../strings';
import { planToCloneDraft } from '../planHelpers';
import type {
  WizardClientRateDraft,
  WizardDraft,
  WizardModelSelection,
  WizardNewModelDraft,
  WizardPlanDraft,
  WizardProviderCostDraft,
} from '../types';

function multiplyUsdPer1M(rawUsd: string, multiplierTenths: bigint): string {
  const parsed = parseUsdToCents(rawUsd);
  if ('error' in parsed) return '';
  return centsToUsdInput(roundDivBigInt(parsed.cents * multiplierTenths, 10n));
}

function priceToCostDraft(price: PublicModelPriceDTO): WizardProviderCostDraft {
  return {
    inUsd: centsToUsdInput(price.inputMicroCentsPerToken),
    outUsd: centsToUsdInput(price.outputMicroCentsPerToken),
    cacheReadUsd: centsToUsdInput(price.cacheReadMicroCentsPerToken),
    cacheWriteUsd: centsToUsdInput(price.cacheWriteMicroCentsPerToken),
  };
}

function makeDefaultClientRate(cost?: WizardProviderCostDraft): WizardClientRateDraft {
  if (!cost) {
    return { inUsd: '', outUsd: '', cacheReadUsd: '', cacheWriteUsd: '', targetMarkupPct: '50', floorMarkupPct: '20' };
  }
  return {
    inUsd: multiplyUsdPer1M(cost.inUsd, 20n),
    outUsd: multiplyUsdPer1M(cost.outUsd, 20n),
    cacheReadUsd: multiplyUsdPer1M(cost.cacheReadUsd, 20n),
    cacheWriteUsd: multiplyUsdPer1M(cost.cacheWriteUsd, 20n),
    targetMarkupPct: '50',
    floorMarkupPct: '20',
  };
}

function validateProviderCostDraft(cost: WizardProviderCostDraft | undefined, label: string): string | null {
  if (!cost) return `${label}: Provider cost is required.`;
  const entries: Array<[string, string]> = [
    ['Input', cost.inUsd],
    ['Output', cost.outUsd],
    ['Cache read', cost.cacheReadUsd],
    ['Cache write', cost.cacheWriteUsd],
  ];
  for (const [name, raw] of entries) {
    if (!raw.trim()) return `${label}: ${name} provider cost is required.`;
    const parsed = parseUsdToCents(raw);
    if ('error' in parsed) {
      return `${label} (${name} cost): ${usdParseErrorMessage(parsed.error)}`;
    }
  }
  return null;
}

function validateRateDraft(
  cost: WizardProviderCostDraft | undefined,
  rate: WizardClientRateDraft | undefined,
  pegMicroCents: string | null,
  label: string,
): string | null {
  if (!rate) return null;
  if (!pegMicroCents) return `${label}: Set a credit-to-currency ratio ($ / credit) first.`;
  const targetNum = rate.targetMarkupPct.trim() === '' ? NaN : Number(rate.targetMarkupPct);
  const floorNum = rate.floorMarkupPct.trim() === '' ? NaN : Number(rate.floorMarkupPct);
  if (!Number.isFinite(targetNum) || !Number.isFinite(floorNum)) {
    return `${label}: Enter valid markup percentages.`;
  }
  if (targetNum < floorNum) {
    return `${label}: Target markup % must be greater than or equal to minimum markup %.`;
  }
  const floorBps = markupPctToBps(floorNum);

  const fields: Array<[string, string, string | undefined]> = [
    ['Input', rate.inUsd, cost?.inUsd],
    ['Output', rate.outUsd, cost?.outUsd],
    ['Cache read', rate.cacheReadUsd, cost?.cacheReadUsd],
    ['Cache write', rate.cacheWriteUsd, cost?.cacheWriteUsd],
  ];

  for (const [name, clientRaw, costRaw] of fields) {
    if (!clientRaw.trim()) return `${label}: ${name} client rate is required.`;
    const parsedClient = parseUsdToCents(clientRaw);
    if ('error' in parsedClient) {
      return `${label} (${name}): ${usdParseErrorMessage(parsedClient.error)}`;
    }
    const conv = usdPer1MToTokensPerCredit(clientRaw, pegMicroCents);
    if ('error' in conv) {
      if (conv.error === 'EXCEEDS_PEG') return `${label} (${name}): ${STRINGS.money.exceedsPeg}`;
      if (conv.error === 'ZERO_RATE') return `${label} (${name}): Rate must be greater than $0.00.`;
      return `${label} (${name}): ${STRINGS.money.notANumber}`;
    }
    if (costRaw?.trim()) {
      const parsedCost = parseUsdToCents(costRaw);
      if (!('error' in parsedCost) && parsedCost.cents > 0n) {
        if (conv.effectiveCentsPer1M * 10_000n < parsedCost.cents * BigInt(floorBps)) {
          return `${label} (${name}): Effective client rate (${centsToUsdDisplay(conv.effectiveCentsPer1M)} / 1M) is below the ${floorNum}% minimum markup floor.`;
        }
      }
    }
  }
  return null;
}

function TokenRateHint({ rawUsd, pegMicroCents }: { rawUsd: string; pegMicroCents: string | null }) {
  if (!rawUsd.trim() || !pegMicroCents) return null;
  const conv = usdPer1MToTokensPerCredit(rawUsd, pegMicroCents);
  if ('error' in conv) return null;
  return (
    <span className="mt-0.5 block text-[11px] text-zinc-500">
      = {conv.tokensPerCredit.toLocaleString('en-US')} tok/cr ({centsToUsdDisplay(conv.effectiveCentsPer1M)} / 1M)
    </span>
  );
}

function LazyPriceProbe({
  modelId,
  onLoaded,
}: {
  modelId: string;
  onLoaded: (cost: WizardProviderCostDraft) => void;
}) {
  const history = useModelPriceHistory(modelId);
  const current = history.data?.items.find((p) => p.effectiveTo === null);
  if (history.isPending) return <span className="text-xs text-zinc-500">{STRINGS.state.loading}</span>;
  if (!current) return null;
  return (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      onClick={() =>
        onLoaded({
          inUsd: centsToUsdInput(current.inputMicroCentsPerToken),
          outUsd: centsToUsdInput(current.outputMicroCentsPerToken),
          cacheReadUsd: centsToUsdInput(current.cacheReadMicroCentsPerToken),
          cacheWriteUsd: centsToUsdInput(current.cacheWriteMicroCentsPerToken),
        })
      }
    >
      Load latest cost
    </Button>
  );
}

export interface Step1CreditAndModelsProps {
  draft: WizardDraft;
  onChange: (patch: Partial<WizardDraft>) => void;
  onNext: () => void;
}

export function Step1CreditAndModels({ draft, onChange, onNext }: Step1CreditAndModelsProps) {
  const uid = useId();
  const peg = useCreditPeg();
  const llms = useCatalogLlms();
  const adminModels = useCatalogModels({ enabled: true });
  const publicModels = usePublicCatalogModels();
  const publishedCards = useCreditRateCards({ status: CreditRateCardStatusENUM.PUBLISHED });
  const plans = usePlans();

  const [planSlugEdited, setPlanSlugEdited] = useState(Boolean(draft.plan.slug));
  const [showNewModel, setShowNewModel] = useState(false);
  const [newLlmMode, setNewLlmMode] = useState<'existing' | 'new'>('existing');
  const [newLlmSlug, setNewLlmSlug] = useState('');
  const [newLlmName, setNewLlmName] = useState('');
  const [newLlmSlugEdited, setNewLlmSlugEdited] = useState(false);
  const [newModelName, setNewModelName] = useState('');
  const [newModelSlug, setNewModelSlug] = useState('');
  const [newModelSlugEdited, setNewModelSlugEdited] = useState(false);
  const [newCost, setNewCost] = useState<WizardProviderCostDraft>({
    inUsd: '',
    outUsd: '',
    cacheReadUsd: '',
    cacheWriteUsd: '',
  });
  const [newRate, setNewRate] = useState<WizardClientRateDraft>({
    inUsd: '',
    outUsd: '',
    cacheReadUsd: '',
    cacheWriteUsd: '',
    targetMarkupPct: '50',
    floorMarkupPct: '20',
  });
  const [newModelError, setNewModelError] = useState<string | null>(null);

  const activePegMicroCents = peg.data?.creditValueMicroCents ?? null;
  const effectivePegMicroCents =
    draft.pegMode === 'set'
      ? usdToMicroCentsString(draft.pendingPegUsd)
      : activePegMicroCents;

  const llmItems = useMemo(() => llms.data?.items ?? [], [llms.data?.items]);
  const cards = useMemo(() => publishedCards.data?.items ?? [], [publishedCards.data?.items]);
  const planList = plans.data?.items ?? [];
  const p = draft.plan;
  const selectedSourcePlan = planList.find((item) => item.id === p.sourcePlanId) ?? planList[0];

  function patchPlan(patch: Partial<WizardPlanDraft>) {
    onChange({ plan: { ...p, ...patch } });
  }

  const priceByModelId = useMemo(() => {
    const map = new Map<string, PublicModelPriceDTO>();
    for (const m of publicModels.data?.items ?? []) {
      if (m.currentPrice) map.set(m.id, m.currentPrice);
    }
    for (const m of adminModels.data?.items ?? []) {
      if (m.currentPrice && !map.has(m.id)) map.set(m.id, m.currentPrice);
    }
    return map;
  }, [publicModels.data?.items, adminModels.data?.items]);

  const cardByModelKey = useMemo(() => {
    const map = new Map<string, CreditRateCardDTO>();
    for (const c of cards) {
      const key = `${c.llmSlug}/${c.modelSlug}`;
      const existing = map.get(key);
      if (!existing) {
        map.set(key, c);
        continue;
      }
      const nextTs = c.publishedAt ?? c.createdAt;
      const existingTs = existing.publishedAt ?? existing.createdAt;
      if (nextTs >= existingTs) {
        map.set(key, c);
      }
    }
    return map;
  }, [cards]);

  const modelsByProvider = useMemo(() => {
    const llmById = new Map(llmItems.map((l) => [l.id, l]));
    const groups = new Map<string, { slug: string; name: string; models: Array<{ id: string; slug: string; displayName: string; llmSlug: string; price?: PublicModelPriceDTO; card?: CreditRateCardDTO }> }>();
    for (const m of adminModels.data?.items ?? []) {
      if (!m.isActive) continue;
      const raw = m as { id: string; slug: string; displayName: string; llmId?: string; llmSlug?: string };
      const llm = raw.llmId ? llmById.get(raw.llmId) : llmItems.find((l) => l.slug === raw.llmSlug);
      const llmSlug = llm?.slug ?? raw.llmSlug ?? 'unknown';
      const llmName = llm?.displayName ?? llmSlug;
      if (!groups.has(llmSlug)) {
        groups.set(llmSlug, { slug: llmSlug, name: llmName, models: [] });
      }
      groups.get(llmSlug)!.models.push({
        id: m.id,
        slug: m.slug,
        displayName: m.displayName,
        llmSlug,
        price: priceByModelId.get(m.id),
        card: cardByModelKey.get(`${llmSlug}/${m.slug}`),
      });
    }
    return Array.from(groups.values());
  }, [adminModels.data?.items, llmItems, priceByModelId, cardByModelKey]);

  const validationError = useMemo(() => {
    if (draft.pegMode === 'set') {
      if (!draft.pendingPegUsd.trim()) {
        return 'Enter a new credit-to-currency ratio ($ / credit) or keep the current value.';
      }
      const parsedPeg = parseUsdToCents(draft.pendingPegUsd);
      if ('error' in parsedPeg) {
        return `Credit-to-currency ratio: ${usdParseErrorMessage(parsedPeg.error)}`;
      }
      if (parsedPeg.cents < 1n) {
        return STRINGS.money.minAmount('0.01');
      }
    }
    for (const sel of draft.selectedModels) {
      if (sel.mode === 'reuse') continue;
      if (sel.providerCostDraft) {
        const costErr = validateProviderCostDraft(sel.providerCostDraft, sel.displayName);
        if (costErr) return costErr;
      }
      const price = priceByModelId.get(sel.modelId);
      const costDraft = sel.providerCostDraft ?? (price ? priceToCostDraft(price) : undefined);
      const err = validateRateDraft(costDraft, sel.clientRateDraft, effectivePegMicroCents, sel.displayName);
      if (err) return err;
    }
    for (const nm of draft.newModels) {
      if (!nm.llmSlug.trim() || !nm.modelSlug.trim()) {
        return 'New model requires a provider and model slug.';
      }
      const costErr = validateProviderCostDraft(nm.providerCost, nm.modelDisplayName || nm.modelSlug);
      if (costErr) return costErr;
      const err = validateRateDraft(nm.providerCost, nm.clientRate, effectivePegMicroCents, nm.modelDisplayName || nm.modelSlug);
      if (err) return err;
    }
    return null;
  }, [draft, effectivePegMicroCents, priceByModelId]);

  function toggleExistingModel(m: { id: string; slug: string; displayName: string; llmSlug: string; price?: PublicModelPriceDTO; card?: CreditRateCardDTO }) {
    const exists = draft.selectedModels.find((s) => s.modelId === m.id);
    if (exists) {
      onChange({ selectedModels: draft.selectedModels.filter((s) => s.modelId !== m.id) });
      return;
    }
    const costDraft = m.price ? priceToCostDraft(m.price) : undefined;
    const isReady = Boolean(m.price && m.card);
    const nextSel: WizardModelSelection = isReady
      ? {
          modelId: m.id,
          llmSlug: m.llmSlug,
          modelSlug: m.slug,
          displayName: m.displayName,
          mode: 'reuse',
          existingRateCardSlug: m.card!.slug,
          existingRateCardVersion: m.card!.version,
        }
      : {
          modelId: m.id,
          llmSlug: m.llmSlug,
          modelSlug: m.slug,
          displayName: m.displayName,
          mode: 'configure',
          providerCostDraft: m.price ? undefined : { inUsd: '', outUsd: '', cacheReadUsd: '', cacheWriteUsd: '' },
          clientRateDraft: makeDefaultClientRate(costDraft),
        };
    onChange({ selectedModels: [...draft.selectedModels, nextSel] });
  }

  function updateSelected(modelId: string, patch: Partial<WizardModelSelection>) {
    onChange({
      selectedModels: draft.selectedModels.map((s) => (s.modelId === modelId ? { ...s, ...patch } : s)),
    });
  }

  function handleAddNewModel() {
    setNewModelError(null);
    const resolvedLlmSlug = newLlmMode === 'existing' ? newLlmSlug : (newLlmSlug.trim() || slugify(newLlmName));
    const resolvedModelSlug = newModelSlug.trim() || slugify(newModelName);
    if (!resolvedLlmSlug || !resolvedModelSlug) {
      setNewModelError('Enter a provider and model name.');
      return;
    }
    const costErr = validateProviderCostDraft(newCost, newModelName || resolvedModelSlug);
    if (costErr) {
      setNewModelError(costErr);
      return;
    }
    const err = validateRateDraft(newCost, newRate, effectivePegMicroCents, newModelName || resolvedModelSlug);
    if (err) {
      setNewModelError(err);
      return;
    }
    const item: WizardNewModelDraft = {
      tempId: `nm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      llmMode: newLlmMode,
      llmSlug: resolvedLlmSlug,
      llmDisplayName: newLlmName.trim() || resolvedLlmSlug,
      modelSlug: resolvedModelSlug,
      modelDisplayName: newModelName.trim() || resolvedModelSlug,
      providerCost: { ...newCost },
      clientRate: { ...newRate },
    };
    onChange({ newModels: [...draft.newModels, item] });
    setNewModelName('');
    setNewModelSlug('');
    setNewModelSlugEdited(false);
    setNewCost({ inUsd: '', outUsd: '', cacheReadUsd: '', cacheWriteUsd: '' });
    setNewRate({ inUsd: '', outUsd: '', cacheReadUsd: '', cacheWriteUsd: '', targetMarkupPct: '50', floorMarkupPct: '20' });
    setShowNewModel(false);
  }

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
              onChange={() => patchPlan({ mode: 'create', sourcePlanId: undefined })}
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
                  onChange({ plan: planToCloneDraft(selectedSourcePlan, effectivePegMicroCents) });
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
                    onChange({ plan: planToCloneDraft(chosen, effectivePegMicroCents) });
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block text-xs">
              {STRINGS.plans.name}
              <input
                placeholder="e.g. Starter Plan"
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={p.name}
                onChange={(e) => {
                  const name = e.target.value;
                  patchPlan({ name, ...(planSlugEdited ? {} : { slug: slugify(name) }) });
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

      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <CardTitle>AI Models</CardTitle>
          <Button type="button" size="sm" variant="secondary" onClick={() => setShowNewModel((v) => !v)}>
            {showNewModel ? STRINGS.cta.cancel : '+ Add new model'}
          </Button>
        </div>

        {modelsByProvider.length === 0 && (
          <p className="mb-3 text-sm text-zinc-500">No models in catalog yet. Add a model below or continue for a meter-only plan.</p>
        )}

        <div className="space-y-4">
          {modelsByProvider.map((group) => (
            <div key={group.slug} className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{group.name}</h4>
              {group.models.map((m) => {
                const sel = draft.selectedModels.find((s) => s.modelId === m.id);
                const isReady = Boolean(m.price && m.card);
                const badgeText = isReady
                  ? STRINGS.wizard.badgeReady
                  : m.price
                    ? STRINGS.wizard.badgeNeedsPricing
                    : STRINGS.wizard.badgeNeedsCost;
                const badgeClass = isReady
                  ? 'bg-emerald-100 text-emerald-800'
                  : m.price
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-zinc-200 text-zinc-700';

                const costForSel = sel?.providerCostDraft ?? (m.price ? priceToCostDraft(m.price) : undefined);

                return (
                  <div key={m.id} className="rounded-md border border-zinc-200 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-2 text-sm font-medium">
                        <input
                          type="checkbox"
                          checked={Boolean(sel)}
                          onChange={() => toggleExistingModel(m)}
                        />
                        {m.displayName}
                      </label>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${badgeClass}`}>
                          {badgeText}
                        </span>
                        {sel && isReady && (
                          <Button
                            type="button"
                            size="sm"
                            variant={sel.mode === 'reprice' ? 'primary' : 'ghost'}
                            onClick={() => {
                              if (sel.mode === 'reprice') {
                                updateSelected(m.id, { mode: 'reuse', clientRateDraft: undefined });
                              } else {
                                updateSelected(m.id, {
                                  mode: 'reprice',
                                  clientRateDraft: makeDefaultClientRate(costForSel),
                                });
                              }
                            }}
                          >
                            {sel.mode === 'reprice' ? 'Keep current rate' : 'Reprice'}
                          </Button>
                        )}
                      </div>
                    </div>

                    {sel && m.card && effectivePegMicroCents && (
                      <p className="mt-1 text-xs text-zinc-600">
                        Current rate ({m.card.slug}@{m.card.version}): in {centsToUsdDisplay(tokensPerCreditToUsdPer1M(m.card.inPerCredit, effectivePegMicroCents))} / 1M · out {centsToUsdDisplay(tokensPerCreditToUsdPer1M(m.card.outPerCredit, effectivePegMicroCents))} / 1M
                        {effectivePegMicroCents !== activePegMicroCents
                          ? ' · markup shifts after ratio update'
                          : m.card.computedBlendedMarginBps !== null
                            ? ` · ${formatMarginReadout(m.card.computedBlendedMarginBps)}`
                            : ''}
                      </p>
                    )}

                    {sel && sel.mode === 'reprice' && m.card && (
                      <p className="mt-1 text-xs font-medium text-blue-700">
                        Will reprice as v{bumpVersionString(m.card.version)}
                      </p>
                    )}

                    {sel && (sel.mode === 'configure' || sel.mode === 'reprice') && (
                      <div className="mt-3 space-y-3 border-t border-zinc-200 pt-3">
                        {sel.providerCostDraft && (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium text-zinc-700">Provider cost ($ / 1M tokens)</span>
                              <LazyPriceProbe
                                modelId={m.id}
                                onLoaded={(cost) =>
                                  updateSelected(m.id, {
                                    providerCostDraft: cost,
                                    clientRateDraft: sel.clientRateDraft ?? makeDefaultClientRate(cost),
                                  })
                                }
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                              {(['inUsd', 'outUsd', 'cacheReadUsd', 'cacheWriteUsd'] as const).map((k) => (
                                <div key={k} className="text-xs">
                                  <label htmlFor={`${uid}-${m.id}-cost-${k}`} className="block">
                                    {m.displayName} Cost {k.replace('Usd', '')}
                                  </label>
                                  <UsdInput
                                    id={`${uid}-${m.id}-cost-${k}`}
                                    className="mt-1"
                                    value={sel.providerCostDraft![k]}
                                    onChange={(v) =>
                                      updateSelected(m.id, {
                                        providerCostDraft: { ...sel.providerCostDraft!, [k]: v },
                                      })
                                    }
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {sel.clientRateDraft && (
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-medium text-zinc-700">Client rate ($ / 1M tokens)</span>
                              {costForSel && (
                                <div className="flex gap-1">
                                  {([['1.5x', 15n], ['2x', 20n], ['3x', 30n]] as const).map(([lbl, mult]) => (
                                    <Button
                                      key={lbl}
                                      type="button"
                                      size="sm"
                                      variant="secondary"
                                      onClick={() =>
                                        updateSelected(m.id, {
                                          clientRateDraft: {
                                            ...sel.clientRateDraft!,
                                            inUsd: multiplyUsdPer1M(costForSel.inUsd, mult),
                                            outUsd: multiplyUsdPer1M(costForSel.outUsd, mult),
                                            cacheReadUsd: multiplyUsdPer1M(costForSel.cacheReadUsd, mult),
                                            cacheWriteUsd: multiplyUsdPer1M(costForSel.cacheWriteUsd, mult),
                                          },
                                        })
                                      }
                                    >
                                      {lbl}
                                    </Button>
                                  ))}
                                </div>
                              )}
                            </div>
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                              {([
                                ['inUsd', 'Input'],
                                ['outUsd', 'Output'],
                                ['cacheReadUsd', 'Cache read'],
                                ['cacheWriteUsd', 'Cache write'],
                              ] as const).map(([k, lbl]) => (
                                <div key={k} className="text-xs">
                                  <label htmlFor={`${uid}-${m.id}-rate-${k}`} className="block">
                                    {m.displayName} {lbl} ($ / 1M)
                                  </label>
                                  <UsdInput
                                    id={`${uid}-${m.id}-rate-${k}`}
                                    className="mt-1"
                                    value={sel.clientRateDraft![k]}
                                    onChange={(v) =>
                                      updateSelected(m.id, {
                                        clientRateDraft: { ...sel.clientRateDraft!, [k]: v },
                                      })
                                    }
                                  />
                                  <TokenRateHint rawUsd={sel.clientRateDraft![k]} pegMicroCents={effectivePegMicroCents} />
                                </div>
                              ))}
                            </div>
                            <div className="grid grid-cols-2 gap-2 sm:w-80">
                              <label className="block text-xs">
                                {STRINGS.credits.marginTargetBps}
                                <input
                                  className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
                                  value={sel.clientRateDraft.targetMarkupPct}
                                  onChange={(e) =>
                                    updateSelected(m.id, {
                                      clientRateDraft: { ...sel.clientRateDraft!, targetMarkupPct: e.target.value },
                                    })
                                  }
                                />
                              </label>
                              <label className="block text-xs">
                                {STRINGS.credits.marginFloorBps}
                                <input
                                  className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2 text-xs"
                                  value={sel.clientRateDraft.floorMarkupPct}
                                  onChange={(e) =>
                                    updateSelected(m.id, {
                                      clientRateDraft: { ...sel.clientRateDraft!, floorMarkupPct: e.target.value },
                                    })
                                  }
                                />
                              </label>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {draft.newModels.length > 0 && (
          <div className="mt-4 space-y-2 border-t border-zinc-200 pt-3">
            <h4 className="text-xs font-semibold uppercase text-zinc-500">New models to create</h4>
            {draft.newModels.map((nm) => (
              <div key={nm.tempId} className="flex items-center justify-between rounded border border-zinc-200 p-2 text-sm">
                <span>
                  <strong>{nm.modelDisplayName}</strong> ({nm.llmSlug}/{nm.modelSlug}) — in ${nm.clientRate.inUsd} / out ${nm.clientRate.outUsd} per 1M
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => onChange({ newModels: draft.newModels.filter((x) => x.tempId !== nm.tempId) })}
                >
                  {STRINGS.targets.remove}
                </Button>
              </div>
            ))}
          </div>
        )}

        {showNewModel && (
          <div className="mt-4 space-y-3 rounded-md border border-blue-200 bg-blue-50/40 p-3">
            <div className="flex gap-4 text-xs">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="radio"
                  name={`${uid}-llm-mode`}
                  checked={newLlmMode === 'existing'}
                  onChange={() => setNewLlmMode('existing')}
                />
                Existing provider
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="radio"
                  name={`${uid}-llm-mode`}
                  checked={newLlmMode === 'new'}
                  onChange={() => setNewLlmMode('new')}
                />
                New provider
              </label>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {newLlmMode === 'existing' ? (
                <label className="block text-xs">
                  Provider
                  <select
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm"
                    value={newLlmSlug}
                    onChange={(e) => setNewLlmSlug(e.target.value)}
                  >
                    <option value="">{STRINGS.catalog.pickLlm}</option>
                    {llmItems.map((l) => (
                      <option key={l.id} value={l.slug}>{l.displayName}</option>
                    ))}
                  </select>
                </label>
              ) : (
                <>
                  <label className="block text-xs">
                    Provider name
                    <input
                      className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm"
                      value={newLlmName}
                      onChange={(e) => {
                        setNewLlmName(e.target.value);
                        if (!newLlmSlugEdited) setNewLlmSlug(slugify(e.target.value));
                      }}
                    />
                  </label>
                  <label className="block text-xs">
                    Provider slug
                    <input
                      className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm"
                      value={newLlmSlug}
                      onChange={(e) => {
                        setNewLlmSlugEdited(true);
                        setNewLlmSlug(e.target.value);
                      }}
                    />
                  </label>
                </>
              )}
              <label className="block text-xs">
                Model name
                <input
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm"
                  value={newModelName}
                  onChange={(e) => {
                    setNewModelName(e.target.value);
                    if (!newModelSlugEdited) setNewModelSlug(slugify(e.target.value));
                  }}
                />
              </label>
              <label className="block text-xs">
                Model slug
                <input
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm"
                  value={newModelSlug}
                  onChange={(e) => {
                    setNewModelSlugEdited(true);
                    setNewModelSlug(e.target.value);
                  }}
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {([
                ['inUsd', 'New model cost input'],
                ['outUsd', 'New model cost output'],
                ['cacheReadUsd', 'New model cost cache read'],
                ['cacheWriteUsd', 'New model cost cache write'],
              ] as const).map(([k, lbl]) => (
                <div key={k} className="text-xs">
                  <label htmlFor={`${uid}-new-cost-${k}`} className="block">{lbl}</label>
                  <UsdInput
                    id={`${uid}-new-cost-${k}`}
                    className="mt-1"
                    value={newCost[k]}
                    onChange={(v) => setNewCost((prev) => ({ ...prev, [k]: v }))}
                  />
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-700">Client rate ($ / 1M tokens)</span>
              <div className="flex gap-1">
                {([['Apply 1.5x', 15n], ['Apply 2x', 20n], ['Apply 3x', 30n]] as const).map(([lbl, mult]) => (
                  <Button
                    key={lbl}
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setNewRate((prev) => ({
                        ...prev,
                        inUsd: multiplyUsdPer1M(newCost.inUsd, mult),
                        outUsd: multiplyUsdPer1M(newCost.outUsd, mult),
                        cacheReadUsd: multiplyUsdPer1M(newCost.cacheReadUsd, mult),
                        cacheWriteUsd: multiplyUsdPer1M(newCost.cacheWriteUsd, mult),
                      }))
                    }
                  >
                    {lbl}
                  </Button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {([
                ['inUsd', 'New model client input'],
                ['outUsd', 'New model client output'],
                ['cacheReadUsd', 'New model client cache read'],
                ['cacheWriteUsd', 'New model client cache write'],
              ] as const).map(([k, lbl]) => (
                <div key={k} className="text-xs">
                  <label htmlFor={`${uid}-new-rate-${k}`} className="block">{lbl}</label>
                  <UsdInput
                    id={`${uid}-new-rate-${k}`}
                    className="mt-1"
                    value={newRate[k]}
                    onChange={(v) => setNewRate((prev) => ({ ...prev, [k]: v }))}
                  />
                  <TokenRateHint rawUsd={newRate[k]} pegMicroCents={effectivePegMicroCents} />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:w-80">
              <label className="block text-xs">
                {STRINGS.credits.marginTargetBps}
                <input
                  className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs"
                  value={newRate.targetMarkupPct}
                  onChange={(e) => setNewRate((prev) => ({ ...prev, targetMarkupPct: e.target.value }))}
                />
              </label>
              <label className="block text-xs">
                {STRINGS.credits.marginFloorBps}
                <input
                  className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs"
                  value={newRate.floorMarkupPct}
                  onChange={(e) => setNewRate((prev) => ({ ...prev, floorMarkupPct: e.target.value }))}
                />
              </label>
            </div>
            {newModelError && (
              <p role="alert" className="text-xs text-red-700">{newModelError}</p>
            )}
            <Button type="button" size="sm" onClick={handleAddNewModel}>
              Add model to setup
            </Button>
          </div>
        )}

        {p.mode !== 'skip' && (
          <label className="mt-4 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.saveAllowedModels}
              onChange={(e) => onChange({ saveAllowedModels: e.target.checked })}
            />
            {STRINGS.wizard.saveAllowedModels}
          </label>
        )}
      </Card>

      {validationError && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-700">
          {validationError}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="button" disabled={Boolean(validationError)} onClick={onNext}>
          {STRINGS.wizard.next}
        </Button>
      </div>
    </div>
  );
}
