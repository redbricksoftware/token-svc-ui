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
  isZeroMicroCents,
  isZeroUsd,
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
import { makeUniquePlanSlug, planToCloneDraft } from '../planHelpers';
import { PricingProfileEditor } from './PricingProfileEditor';
import type {
  WizardClientRateDraft,
  WizardDraft,
  WizardModelSelection,
  WizardNewModelDraft,
  WizardNewProviderDraft,
  WizardPlanDraft,
  WizardProfileRateCardDraft,
  WizardProviderCostDraft,
} from '../types';

const MARKUP_PRESETS: Array<[string, string]> = [
  ['+50% (1.5x)', '50'],
  ['+100% (2x)', '100'],
  ['+200% (3x)', '200'],
];

const TOKEN_FIELDS: Array<['inUsd' | 'outUsd' | 'cacheReadUsd' | 'cacheWriteUsd', string]> = [
  ['inUsd', 'Input'],
  ['outUsd', 'Output'],
  ['cacheReadUsd', 'Cache read'],
  ['cacheWriteUsd', 'Cache write'],
];

function activeTokenFieldsForCost(
  cost: WizardProviderCostDraft | undefined,
): Array<['inUsd' | 'outUsd' | 'cacheReadUsd' | 'cacheWriteUsd', string]> {
  if (!cost) return TOKEN_FIELDS;
  const nonZero = TOKEN_FIELDS.filter(([k]) => !isZeroUsd(cost[k]));
  return nonZero.length > 0 ? nonZero : TOKEN_FIELDS;
}

function applyMarkupPctToUsdPer1M(rawUsd: string, markupPct: number): string {
  const parsed = parseUsdToCents(rawUsd);
  if ('error' in parsed || !Number.isFinite(markupPct) || markupPct < 0) return '';
  const bps = BigInt(markupPctToBps(markupPct));
  return centsToUsdInput(roundDivBigInt(parsed.cents * bps, 10_000n));
}

function computeRatesFromMarkup(
  cost: WizardProviderCostDraft | undefined,
  markupPctStr: string,
): { inUsd: string; outUsd: string; cacheReadUsd: string; cacheWriteUsd: string } {
  const num = markupPctStr.trim() === '' ? NaN : Number(markupPctStr);
  if (!cost || !Number.isFinite(num) || num < 0) {
    return { inUsd: '', outUsd: '', cacheReadUsd: '', cacheWriteUsd: '' };
  }
  return {
    inUsd: applyMarkupPctToUsdPer1M(cost.inUsd, num),
    outUsd: applyMarkupPctToUsdPer1M(cost.outUsd, num),
    cacheReadUsd: applyMarkupPctToUsdPer1M(cost.cacheReadUsd, num),
    cacheWriteUsd: applyMarkupPctToUsdPer1M(cost.cacheWriteUsd, num),
  };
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
  const flatMarkupPct = '100';
  const derived = computeRatesFromMarkup(cost, flatMarkupPct);
  return {
    ...derived,
    targetMarkupPct: '50',
    floorMarkupPct: '20',
    pricingMode: 'flat_markup',
    flatMarkupPct,
  };
}

function bpsToMarkupPctString(bps: number | null | undefined, fallback: string): string {
  if (typeof bps !== 'number' || !Number.isFinite(bps)) return fallback;
  const pct = (bps - 10_000) / 100;
  return Number.isFinite(pct) && pct >= 0 ? String(pct) : fallback;
}

function cardToClientRateDraft(
  card: CreditRateCardDTO,
  pegMicroCents: string | null,
  fallbackCost?: WizardProviderCostDraft,
): WizardClientRateDraft {
  if (!pegMicroCents) return makeDefaultClientRate(fallbackCost);
  return {
    inUsd: centsToUsdInput(tokensPerCreditToUsdPer1M(card.inPerCredit, pegMicroCents)),
    outUsd: centsToUsdInput(tokensPerCreditToUsdPer1M(card.outPerCredit, pegMicroCents)),
    cacheReadUsd: centsToUsdInput(tokensPerCreditToUsdPer1M(card.cacheReadPerCredit, pegMicroCents)),
    cacheWriteUsd: centsToUsdInput(tokensPerCreditToUsdPer1M(card.cacheWritePerCredit, pegMicroCents)),
    targetMarkupPct: bpsToMarkupPctString(card.marginTargetBps, '50'),
    floorMarkupPct: bpsToMarkupPctString(card.marginFloorBps, '20'),
    pricingMode: 'custom',
    flatMarkupPct: '100',
  };
}

function validateProviderCostDraft(cost: WizardProviderCostDraft | undefined, label: string): string | null {
  if (!cost) return `${label}: Vendor cost is required.`;
  const entries: Array<[string, string]> = [
    ['Input', cost.inUsd],
    ['Output', cost.outUsd],
    ['Cache read', cost.cacheReadUsd],
    ['Cache write', cost.cacheWriteUsd],
  ];
  for (const [name, raw] of entries) {
    if (!raw.trim()) return `${label}: ${name} vendor cost is required.`;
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
  if (rate.pricingMode === 'flat_markup') {
    const flatRaw = rate.flatMarkupPct ?? '';
    const flatNum = flatRaw.trim() === '' ? NaN : Number(flatRaw);
    if (!Number.isFinite(flatNum) || flatNum < 0) {
      return `${label}: Enter a valid non-negative flat markup %.`;
    }
  }
  const targetNum = rate.targetMarkupPct.trim() === '' ? NaN : Number(rate.targetMarkupPct);
  const floorNum = rate.floorMarkupPct.trim() === '' ? NaN : Number(rate.floorMarkupPct);
  if (!Number.isFinite(targetNum) || !Number.isFinite(floorNum)) {
    return `${label}: Enter valid margin guardrail percentages.`;
  }
  if (targetNum < floorNum) {
    return `${label}: Target margin alert % must be greater than or equal to minimum margin floor %.`;
  }
  const floorBps = markupPctToBps(floorNum);
  const hasAnyPositiveCost = Boolean(
    cost && TOKEN_FIELDS.some(([k]) => !isZeroUsd(cost[k])),
  );

  const fields: Array<[string, string, string | undefined]> = [
    ['Input', rate.inUsd, cost?.inUsd],
    ['Output', rate.outUsd, cost?.outUsd],
    ['Cache read', rate.cacheReadUsd, cost?.cacheReadUsd],
    ['Cache write', rate.cacheWriteUsd, cost?.cacheWriteUsd],
  ];

  for (const [name, clientRaw, costRaw] of fields) {
    if (hasAnyPositiveCost && isZeroUsd(costRaw) && isZeroUsd(clientRaw)) continue;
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
          return `${label} (${name}): Effective client rate (${centsToUsdDisplay(conv.effectiveCentsPer1M)} / 1M) is below the ${floorNum}% minimum margin floor.`;
        }
      }
    }
  }
  return null;
}

function formatMultiplier(markupPctStr: string): string | null {
  const num = markupPctStr.trim() === '' ? NaN : Number(markupPctStr);
  if (!Number.isFinite(num) || num < 0) return null;
  return `${(1 + num / 100).toFixed(2).replace(/\.00$/, '.0').replace(/(\.\d)0$/, '$1')}x vendor cost`;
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

  const [planSlugEdited, setPlanSlugEdited] = useState(false);
  const [editingCostModelIds, setEditingCostModelIds] = useState<Record<string, boolean>>({});
  const [costEditErrors, setCostEditErrors] = useState<Record<string, string | null>>({});
  const [addingProfileModelIds, setAddingProfileModelIds] = useState<Record<string, boolean>>({});
  const [showAddProvider, setShowAddProvider] = useState(false);
  const [providerNameInput, setProviderNameInput] = useState('');
  const [providerSlugInput, setProviderSlugInput] = useState('');
  const [providerSlugEdited, setProviderSlugEdited] = useState(false);
  const [providerFormError, setProviderFormError] = useState<string | null>(null);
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
    pricingMode: 'flat_markup',
    flatMarkupPct: '100',
  });
  const [newModelError, setNewModelError] = useState<string | null>(null);

  const activePegMicroCents = peg.data?.creditValueMicroCents ?? null;
  const effectivePegMicroCents =
    draft.pegMode === 'set'
      ? usdToMicroCentsString(draft.pendingPegUsd)
      : activePegMicroCents;

  const llmItems = useMemo(() => llms.data?.items ?? [], [llms.data?.items]);
  const stagedProviders = useMemo(() => draft.newProviders ?? [], [draft.newProviders]);
  const selectedProviderSlugs = useMemo(() => draft.selectedProviderSlugs ?? [], [draft.selectedProviderSlugs]);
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

  const cardsByModelKey = useMemo(() => {
    const map = new Map<string, CreditRateCardDTO[]>();
    const bestByModelAndSlug = new Map<string, CreditRateCardDTO>();
    for (const c of cards) {
      const slugKey = `${c.llmSlug}/${c.modelSlug}::${c.slug}`;
      const existing = bestByModelAndSlug.get(slugKey);
      if (!existing) {
        bestByModelAndSlug.set(slugKey, c);
        continue;
      }
      const nextTs = c.publishedAt ?? c.createdAt;
      const existingTs = existing.publishedAt ?? existing.createdAt;
      if (nextTs >= existingTs) {
        bestByModelAndSlug.set(slugKey, c);
      }
    }
    for (const c of bestByModelAndSlug.values()) {
      const modelKey = `${c.llmSlug}/${c.modelSlug}`;
      if (!map.has(modelKey)) map.set(modelKey, []);
      map.get(modelKey)!.push(c);
    }
    return map;
  }, [cards]);

  const modelsByProvider = useMemo(() => {
    const llmById = new Map(llmItems.map((l) => [l.id, l]));
    const groups = new Map<string, { slug: string; name: string; isNew?: boolean; models: Array<{ id: string; slug: string; displayName: string; llmSlug: string; price?: PublicModelPriceDTO; card?: CreditRateCardDTO; cards: CreditRateCardDTO[] }> }>();
    for (const np of stagedProviders) {
      if (!groups.has(np.slug)) {
        groups.set(np.slug, { slug: np.slug, name: np.displayName, isNew: true, models: [] });
      }
    }
    for (const m of adminModels.data?.items ?? []) {
      if (!m.isActive) continue;
      const raw = m as { id: string; slug: string; displayName: string; llmId?: string; llmSlug?: string };
      const llm = raw.llmId ? llmById.get(raw.llmId) : llmItems.find((l) => l.slug === raw.llmSlug);
      const llmSlug = llm?.slug ?? raw.llmSlug ?? 'unknown';
      const llmName = llm?.displayName ?? llmSlug;
      if (!groups.has(llmSlug)) {
        groups.set(llmSlug, { slug: llmSlug, name: llmName, models: [] });
      }
      const modelCards = cardsByModelKey.get(`${llmSlug}/${m.slug}`) ?? [];
      groups.get(llmSlug)!.models.push({
        id: m.id,
        slug: m.slug,
        displayName: m.displayName,
        llmSlug,
        price: priceByModelId.get(m.id),
        card: modelCards[0],
        cards: modelCards,
      });
    }
    const all = Array.from(groups.values());
    if (selectedProviderSlugs.length === 0) return all;
    return all.filter((g) => selectedProviderSlugs.includes(g.slug));
  }, [adminModels.data?.items, llmItems, stagedProviders, selectedProviderSlugs, priceByModelId, cardsByModelKey]);

  const allProviderOptions = useMemo(() => {
    const seen = new Set<string>();
    const out: Array<{ slug: string; displayName: string; isNew: boolean }> = [];
    for (const l of llmItems) {
      if (seen.has(l.slug)) continue;
      seen.add(l.slug);
      out.push({ slug: l.slug, displayName: l.displayName, isNew: false });
    }
    for (const np of stagedProviders) {
      if (seen.has(np.slug)) continue;
      seen.add(np.slug);
      out.push({ slug: np.slug, displayName: np.displayName, isNew: true });
    }
    return out;
  }, [llmItems, stagedProviders]);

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
      if (parsedPeg.cents < 1n) {
        return STRINGS.money.minAmount('0.01');
      }
    }
    for (const sel of draft.selectedModels) {
      if (sel.providerCostDraft) {
        const costErr = validateProviderCostDraft(sel.providerCostDraft, sel.displayName);
        if (costErr) return costErr;
      }
      const price = priceByModelId.get(sel.modelId);
      const costDraft = sel.providerCostDraft ?? (price ? priceToCostDraft(price) : undefined);
      if (sel.mode !== 'reuse') {
        const err = validateRateDraft(costDraft, sel.clientRateDraft, effectivePegMicroCents, sel.displayName);
        if (err) return err;
      }
      for (const extra of sel.extraRateCards ?? []) {
        const err = validateRateDraft(costDraft, extra.rate, effectivePegMicroCents, `${sel.displayName} (${extra.slug})`);
        if (err) return err;
      }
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
  }, [draft, effectivePegMicroCents, planSlugCollision, priceByModelId, resolvedPlanSlug]);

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

  function toggleProviderFilter(slug: string) {
    const next = selectedProviderSlugs.includes(slug)
      ? selectedProviderSlugs.filter((s) => s !== slug)
      : [...selectedProviderSlugs, slug];
    onChange({ selectedProviderSlugs: next });
  }

  function handleAddProvider() {
    setProviderFormError(null);
    const displayName = providerNameInput.trim();
    const slug = (providerSlugInput.trim() || slugify(displayName)).trim();
    if (!displayName || !slug) {
      setProviderFormError('Enter a provider name and slug.');
      return;
    }
    if (allProviderOptions.some((o) => o.slug === slug)) {
      setProviderFormError(`Provider "${slug}" already exists.`);
      return;
    }
    const nextNew: WizardNewProviderDraft[] = [...stagedProviders, { slug, displayName }];
    const nextSelected = selectedProviderSlugs.length > 0 ? [...selectedProviderSlugs, slug] : selectedProviderSlugs;
    onChange({ newProviders: nextNew, selectedProviderSlugs: nextSelected });
    setProviderNameInput('');
    setProviderSlugInput('');
    setProviderSlugEdited(false);
    setShowAddProvider(false);
  }

  function handleRemoveStagedProvider(slug: string) {
    onChange({
      newProviders: stagedProviders.filter((p) => p.slug !== slug),
      selectedProviderSlugs: selectedProviderSlugs.filter((s) => s !== slug),
      newModels: draft.newModels.filter((nm) => nm.llmSlug !== slug),
    });
  }

  function openNewModelForProvider(slug: string) {
    const staged = stagedProviders.find((sp) => sp.slug === slug);
    setNewLlmMode('existing');
    setNewLlmSlug(slug);
    setNewLlmName(staged?.displayName ?? '');
    setNewModelError(null);
    setShowNewModel(true);
  }

  function handleAddNewModel() {
    setNewModelError(null);
    const stagedMatch = newLlmMode === 'existing' ? stagedProviders.find((sp) => sp.slug === newLlmSlug) : undefined;
    const resolvedLlmSlug = newLlmMode === 'existing' ? newLlmSlug : (newLlmSlug.trim() || slugify(newLlmName));
    const resolvedLlmMode: 'existing' | 'new' = stagedMatch ? 'new' : newLlmMode;
    const resolvedLlmName = stagedMatch ? stagedMatch.displayName : (newLlmName.trim() || resolvedLlmSlug);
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
      llmMode: resolvedLlmMode,
      llmSlug: resolvedLlmSlug,
      llmDisplayName: resolvedLlmName,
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
    setNewRate({
      inUsd: '',
      outUsd: '',
      cacheReadUsd: '',
      cacheWriteUsd: '',
      targetMarkupPct: '50',
      floorMarkupPct: '20',
      pricingMode: 'flat_markup',
      flatMarkupPct: '100',
    });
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

      <Card>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>{STRINGS.wizard.providersTitle}</CardTitle>
            <p className="mt-1 text-xs text-zinc-600">{STRINGS.wizard.providersSubtitle}</p>
          </div>
          <Button type="button" size="sm" variant="secondary" onClick={() => setShowAddProvider((v) => !v)}>
            {showAddProvider ? STRINGS.cta.cancel : '+ Add provider'}
          </Button>
        </div>

        {allProviderOptions.length === 0 ? (
          <p className="text-xs text-zinc-500">No providers yet. Click &ldquo;+ Add provider&rdquo; to add Anthropic, OpenAI, AWS Bedrock, Google Vertex, etc.</p>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {allProviderOptions.map((prov) => {
              const checked = selectedProviderSlugs.includes(prov.slug);
              return (
                <div
                  key={prov.slug}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${
                    checked ? 'border-blue-500 bg-blue-50 text-blue-900' : 'border-zinc-300 bg-white text-zinc-700'
                  }`}
                >
                  <label className="inline-flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleProviderFilter(prov.slug)}
                    />
                    <span className="font-medium">{prov.displayName}</span>
                  </label>
                  {prov.isNew && (
                    <>
                      <span className="rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-800">
                        {STRINGS.wizard.badgeWillCreate}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove provider ${prov.displayName}`}
                        className="ml-0.5 cursor-pointer text-zinc-500 hover:text-red-600"
                        onClick={() => handleRemoveStagedProvider(prov.slug)}
                      >
                        ×
                      </button>
                    </>
                  )}
                </div>
              );
            })}
            {selectedProviderSlugs.length > 0 && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => onChange({ selectedProviderSlugs: [] })}
              >
                Show all providers
              </Button>
            )}
          </div>
        )}

        {showAddProvider && (
          <div className="mt-3 space-y-2 rounded-md border border-blue-200 bg-blue-50/40 p-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="block text-xs">
                New provider name
                <input
                  placeholder="e.g. AWS Bedrock"
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm"
                  value={providerNameInput}
                  onChange={(e) => {
                    const name = e.target.value;
                    setProviderNameInput(name);
                    if (!providerSlugEdited) setProviderSlugInput(slugify(name));
                  }}
                />
              </label>
              <label className="block text-xs">
                New provider slug
                <input
                  placeholder="e.g. aws-bedrock"
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm"
                  value={providerSlugInput}
                  onChange={(e) => {
                    setProviderSlugEdited(true);
                    setProviderSlugInput(e.target.value);
                  }}
                />
              </label>
            </div>
            {providerFormError && (
              <p role="alert" className="text-xs text-red-700">{providerFormError}</p>
            )}
            <Button type="button" size="sm" onClick={handleAddProvider}>
              Add provider
            </Button>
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  {group.name}
                  {group.isNew && (
                    <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium normal-case text-blue-800">
                      {STRINGS.wizard.badgeWillCreate}
                    </span>
                  )}
                </h4>
                {group.models.length === 0 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => openNewModelForProvider(group.slug)}
                  >
                    + Add model for {group.name}
                  </Button>
                )}
              </div>
              {group.models.length === 0 && (
                <p className="rounded-md border border-dashed border-zinc-200 px-3 py-2 text-xs text-zinc-500">
                  No catalog models under {group.name} yet.
                </p>
              )}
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
                      </div>
                    </div>

                    {!sel && (m.price || (m.card && effectivePegMicroCents)) && (
                      <p className="mt-1 text-xs text-zinc-500">
                        {m.price && (() => {
                          const entries: Array<[string, string]> = [
                            ['in', m.price.inputMicroCentsPerToken],
                            ['out', m.price.outputMicroCentsPerToken],
                            ['cr', m.price.cacheReadMicroCentsPerToken],
                            ['cw', m.price.cacheWriteMicroCentsPerToken],
                          ];
                          const nonZero = entries.filter(([, val]) => !isZeroMicroCents(val));
                          const shown = (nonZero.length > 0 ? nonZero : entries)
                            .map(([lbl, val]) => `${lbl} ${centsToUsdDisplay(val)}`)
                            .join(' · ');
                          return <span>Vendor: {shown} / 1M</span>;
                        })()}
                        {m.price && m.card && effectivePegMicroCents && ' · '}
                        {m.card && effectivePegMicroCents && (
                          <span>
                            Client: in {centsToUsdDisplay(tokensPerCreditToUsdPer1M(m.card.inPerCredit, effectivePegMicroCents))} · out {centsToUsdDisplay(tokensPerCreditToUsdPer1M(m.card.outPerCredit, effectivePegMicroCents))} / 1M
                            {effectivePegMicroCents === activePegMicroCents && m.card.computedBlendedMarginBps !== null
                              ? ` (${formatMarginReadout(m.card.computedBlendedMarginBps)})`
                              : ''}
                            {m.cards.length > 1 && ` · ${m.cards.length} profiles live`}
                          </span>
                        )}
                      </p>
                    )}

                    {sel && (() => {
                      const isCostExpanded = m.price
                        ? Boolean(editingCostModelIds[m.id])
                        : editingCostModelIds[m.id] !== false;
                      const displayCost = sel.providerCostDraft ?? (m.price ? priceToCostDraft(m.price) : undefined);
                      const hasStagedCost = Boolean(sel.providerCostDraft);
                      const costErrMsg = costEditErrors[m.id];

                      const formatCostPart = (raw: string | undefined) => {
                        if (!raw?.trim()) return '—';
                        const parsed = parseUsdToCents(raw);
                        return 'error' in parsed ? raw : centsToUsdDisplay(parsed.cents);
                      };

                      return (
                      <div className="mt-3 space-y-3 border-t border-zinc-200 pt-3">
                        <div className="space-y-2 rounded-md border border-zinc-200 bg-zinc-50 p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-semibold text-zinc-800">
                                1. Vendor cost (what {group.name} charges you — $ / 1M tokens)
                              </span>
                              {!isCostExpanded && hasStagedCost && (
                                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-800">
                                  Will update (on Step 5)
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {!isCostExpanded && (
                                <>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => {
                                      setCostEditErrors((prev) => ({ ...prev, [m.id]: null }));
                                      setEditingCostModelIds((prev) => ({ ...prev, [m.id]: true }));
                                      if (!sel.providerCostDraft) {
                                        updateSelected(m.id, {
                                          providerCostDraft: m.price
                                            ? priceToCostDraft(m.price)
                                            : { inUsd: '', outUsd: '', cacheReadUsd: '', cacheWriteUsd: '' },
                                        });
                                      }
                                    }}
                                  >
                                    Edit vendor cost
                                  </Button>
                                  {m.price && hasStagedCost && (
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => {
                                        const origCost = priceToCostDraft(m.price!);
                                        const nextRate =
                                          sel.clientRateDraft && sel.clientRateDraft.pricingMode !== 'custom'
                                            ? {
                                                ...sel.clientRateDraft,
                                                ...computeRatesFromMarkup(origCost, sel.clientRateDraft.flatMarkupPct ?? '100'),
                                              }
                                            : sel.clientRateDraft;
                                        setCostEditErrors((prev) => ({ ...prev, [m.id]: null }));
                                        updateSelected(m.id, {
                                          providerCostDraft: undefined,
                                          clientRateDraft: nextRate,
                                        });
                                      }}
                                    >
                                      Revert
                                    </Button>
                                  )}
                                </>
                              )}
                              {isCostExpanded && (
                                <>
                                  {!m.price && (
                                    <LazyPriceProbe
                                      modelId={m.id}
                                      onLoaded={(cost) => {
                                        const nextRate = sel.clientRateDraft
                                          ? sel.clientRateDraft.pricingMode !== 'custom'
                                            ? {
                                                ...sel.clientRateDraft,
                                                ...computeRatesFromMarkup(cost, sel.clientRateDraft.flatMarkupPct ?? '100'),
                                              }
                                            : sel.clientRateDraft
                                          : makeDefaultClientRate(cost);
                                        setCostEditErrors((prev) => ({ ...prev, [m.id]: null }));
                                        updateSelected(m.id, {
                                          providerCostDraft: cost,
                                          clientRateDraft: nextRate,
                                        });
                                      }}
                                    />
                                  )}
                                  {m.price && (
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => {
                                        const origCost = priceToCostDraft(m.price!);
                                        const nextRate =
                                          sel.clientRateDraft && sel.clientRateDraft.pricingMode !== 'custom'
                                            ? {
                                                ...sel.clientRateDraft,
                                                ...computeRatesFromMarkup(origCost, sel.clientRateDraft.flatMarkupPct ?? '100'),
                                              }
                                            : sel.clientRateDraft;
                                        setCostEditErrors((prev) => ({ ...prev, [m.id]: null }));
                                        setEditingCostModelIds((prev) => ({ ...prev, [m.id]: false }));
                                        updateSelected(m.id, {
                                          providerCostDraft: undefined,
                                          clientRateDraft: nextRate,
                                        });
                                      }}
                                    >
                                      Cancel
                                    </Button>
                                  )}
                                  <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => {
                                      const err = validateProviderCostDraft(sel.providerCostDraft, m.displayName);
                                      if (err) {
                                        setCostEditErrors((prev) => ({ ...prev, [m.id]: err }));
                                        return;
                                      }
                                      setCostEditErrors((prev) => ({ ...prev, [m.id]: null }));
                                      setEditingCostModelIds((prev) => ({ ...prev, [m.id]: false }));
                                    }}
                                  >
                                    Save
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>

                          {!isCostExpanded && displayCost ? (
                            <p className="text-xs text-zinc-700">
                              {activeTokenFieldsForCost(displayCost).map(([k, lbl], idx) => (
                                <span key={k}>
                                  {idx > 0 && ' · '}
                                  {lbl} <strong>{formatCostPart(displayCost[k])}</strong>
                                </span>
                              ))}{' '}
                              <span className="text-zinc-500">/ 1M tokens</span>
                            </p>
                          ) : isCostExpanded && sel.providerCostDraft ? (
                            <>
                              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                {TOKEN_FIELDS.map(([k, lbl]) => (
                                  <div key={k} className="text-xs">
                                    <label htmlFor={`${uid}-${m.id}-cost-${k}`} className="block">
                                      {m.displayName} Cost {lbl}
                                    </label>
                                    <UsdInput
                                      id={`${uid}-${m.id}-cost-${k}`}
                                      className="mt-1"
                                      value={sel.providerCostDraft![k]}
                                      onChange={(v) => {
                                        const nextCost = { ...sel.providerCostDraft!, [k]: v };
                                        const nextRate =
                                          sel.clientRateDraft && sel.clientRateDraft.pricingMode !== 'custom'
                                            ? {
                                                ...sel.clientRateDraft,
                                                ...computeRatesFromMarkup(nextCost, sel.clientRateDraft.flatMarkupPct ?? '100'),
                                              }
                                            : sel.clientRateDraft;
                                        setCostEditErrors((prev) => ({ ...prev, [m.id]: null }));
                                        updateSelected(m.id, {
                                          providerCostDraft: nextCost,
                                          clientRateDraft: nextRate,
                                        });
                                      }}
                                    />
                                  </div>
                                ))}
                              </div>
                              {costErrMsg && (
                                <p role="alert" className="text-xs text-red-700">{costErrMsg}</p>
                              )}
                              <p className="text-[11px] text-zinc-500">
                                Click Save to confirm your vendor cost edit (changes are applied to the server on Step 5).
                              </p>
                            </>
                          ) : (
                            <p className="text-xs text-zinc-500">No vendor cost recorded yet.</p>
                          )}
                        </div>

                        {m.cards.length > 0 && !sel.clientRateDraft && (
                          <div className="space-y-2 rounded-md border border-blue-200 bg-blue-50/30 p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-zinc-800">
                                2. Client pricing (what you charge customers — $ / 1M tokens)
                              </span>
                              <Button
                                type="button"
                                size="sm"
                                variant="secondary"
                                onClick={() =>
                                  setAddingProfileModelIds((prev) => ({
                                    ...prev,
                                    [m.id]: !prev[m.id],
                                  }))
                                }
                              >
                                {addingProfileModelIds[m.id] ? STRINGS.cta.cancel : STRINGS.wizard.addPricingProfile}
                              </Button>
                            </div>
                            <p className="text-[11px] text-zinc-600">{STRINGS.wizard.pricingProfileHint}</p>

                            <div className="space-y-2">
                              {m.cards.map((c) => (
                                <div key={c.id} className="rounded border border-blue-100 bg-white p-2.5">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <code className="text-xs font-semibold text-zinc-900">{c.slug}</code>
                                      <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600">
                                        v{c.version}
                                      </span>
                                    </div>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="secondary"
                                      onClick={() =>
                                        updateSelected(m.id, {
                                          mode: 'reprice',
                                          existingRateCardSlug: c.slug,
                                          existingRateCardVersion: c.version,
                                          clientRateDraft: {
                                            ...cardToClientRateDraft(c, effectivePegMicroCents, costForSel),
                                            rateCardSlug: c.slug,
                                          },
                                        })
                                      }
                                    >
                                      Edit client pricing
                                    </Button>
                                  </div>
                                  {effectivePegMicroCents ? (() => {
                                    const entries: Array<[string, bigint]> = [
                                      ['Input', tokensPerCreditToUsdPer1M(c.inPerCredit, effectivePegMicroCents)],
                                      ['Output', tokensPerCreditToUsdPer1M(c.outPerCredit, effectivePegMicroCents)],
                                      ['Cache read', tokensPerCreditToUsdPer1M(c.cacheReadPerCredit, effectivePegMicroCents)],
                                      ['Cache write', tokensPerCreditToUsdPer1M(c.cacheWritePerCredit, effectivePegMicroCents)],
                                    ];
                                    const nonZero = entries.filter(([, cents]) => cents > 0n);
                                    const shown = nonZero.length > 0 ? nonZero : entries;
                                    return (
                                      <p className="mt-1 text-xs text-zinc-700">
                                        {shown.map(([lbl, cents], idx) => (
                                          <span key={lbl}>
                                            {idx > 0 && ' · '}
                                            {lbl} <strong>{centsToUsdDisplay(cents)}</strong>
                                          </span>
                                        ))}{' '}
                                        <span className="text-zinc-500">/ 1M tokens</span>
                                        {effectivePegMicroCents !== activePegMicroCents ? (
                                          <span className="ml-2 text-amber-700">· markup shifts after ratio update</span>
                                        ) : c.computedBlendedMarginBps !== null ? (
                                          <span className="ml-2 font-medium text-emerald-700">
                                            · {formatMarginReadout(c.computedBlendedMarginBps)}
                                          </span>
                                        ) : null}
                                      </p>
                                    );
                                  })() : (
                                    <p className="mt-1 text-xs text-zinc-500">
                                      Set a credit-to-currency ratio above to preview USD / 1M rates.
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>

                            {(sel.extraRateCards ?? []).length > 0 && (
                              <div className="space-y-1.5 border-t border-blue-200 pt-2">
                                {(sel.extraRateCards ?? []).map((extra: WizardProfileRateCardDraft) => (
                                  <div
                                    key={extra.tempId}
                                    className="flex flex-wrap items-center justify-between gap-2 rounded border border-blue-200 bg-white px-2.5 py-2 text-xs"
                                  >
                                    <div>
                                      <code className="font-semibold text-zinc-900">{extra.slug}</code>
                                      {extra.label && <span className="ml-1.5 text-zinc-600">({extra.label})</span>}
                                      <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-800">
                                        Will publish v1.0
                                      </span>
                                      <div className="mt-0.5 text-zinc-600">
                                        {activeTokenFieldsForCost(costForSel)
                                          .map(([k]) => {
                                            const short = k === 'inUsd' ? 'in' : k === 'outUsd' ? 'out' : k === 'cacheReadUsd' ? 'cr' : 'cw';
                                            return `${short} $${extra.rate[k] || '0.00'}`;
                                          })
                                          .join(' · ')}{' '}
                                        / 1M
                                      </div>
                                    </div>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      onClick={() =>
                                        updateSelected(m.id, {
                                          extraRateCards: (sel.extraRateCards ?? []).filter((x) => x.tempId !== extra.tempId),
                                        })
                                      }
                                    >
                                      {STRINGS.targets.remove}
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            )}

                            {addingProfileModelIds[m.id] && (
                              <PricingProfileEditor
                                modelDisplayName={m.displayName}
                                cost={costForSel}
                                pegMicroCents={effectivePegMicroCents}
                                existingSlugs={[
                                  ...m.cards.map((c) => c.slug),
                                  ...(sel.extraRateCards ?? []).map((x) => x.slug),
                                ]}
                                onAdd={(profile) => {
                                  updateSelected(m.id, {
                                    extraRateCards: [...(sel.extraRateCards ?? []), profile],
                                  });
                                  setAddingProfileModelIds((prev) => ({ ...prev, [m.id]: false }));
                                }}
                                onCancel={() =>
                                  setAddingProfileModelIds((prev) => ({ ...prev, [m.id]: false }))
                                }
                              />
                            )}
                          </div>
                        )}

                        {sel.clientRateDraft && (() => {
                          const rate = sel.clientRateDraft!;
                          const mode = rate.pricingMode ?? 'custom';
                          const flatPct = rate.flatMarkupPct ?? '100';
                          const multText = formatMultiplier(flatPct);
                          return (
                            <div className="space-y-3 rounded-md border border-blue-200 bg-blue-50/30 p-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-semibold text-zinc-800">
                                    2. Client pricing (what you charge customers)
                                  </span>
                                  {sel.mode === 'reprice' && sel.existingRateCardSlug && (
                                    <code className="rounded bg-white px-1.5 py-0.5 text-[10px] text-zinc-700 ring-1 ring-zinc-200">
                                      {sel.existingRateCardSlug}
                                    </code>
                                  )}
                                  {sel.mode === 'reprice' && sel.existingRateCardVersion && (
                                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-800">
                                      Will publish as v{bumpVersionString(sel.existingRateCardVersion)}
                                    </span>
                                  )}
                                </div>
                                <div className="flex flex-wrap items-center gap-3 text-xs">
                                  <label className="inline-flex items-center gap-1.5">
                                    <input
                                      type="radio"
                                      name={`${uid}-${m.id}-pricing-mode`}
                                      checked={mode === 'flat_markup'}
                                      onChange={() =>
                                        updateSelected(m.id, {
                                          clientRateDraft: {
                                            ...rate,
                                            pricingMode: 'flat_markup',
                                            flatMarkupPct: flatPct,
                                            ...computeRatesFromMarkup(costForSel, flatPct),
                                          },
                                        })
                                      }
                                    />
                                    {STRINGS.wizard.pricingModeFlat}
                                  </label>
                                  <label className="inline-flex items-center gap-1.5">
                                    <input
                                      type="radio"
                                      name={`${uid}-${m.id}-pricing-mode`}
                                      checked={mode === 'custom'}
                                      onChange={() =>
                                        updateSelected(m.id, {
                                          clientRateDraft: { ...rate, pricingMode: 'custom' },
                                        })
                                      }
                                    />
                                    {STRINGS.wizard.pricingModeCustom}
                                  </label>
                                  {sel.mode === 'reprice' && m.card && (
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      onClick={() =>
                                        updateSelected(m.id, { mode: 'reuse', clientRateDraft: undefined })
                                      }
                                    >
                                      Cancel
                                    </Button>
                                  )}
                                </div>
                              </div>

                              {mode === 'flat_markup' ? (
                                <div className="space-y-2">
                                  <div className="flex flex-wrap items-end gap-3">
                                    <label className="block text-xs">
                                      Markup over vendor cost (%)
                                      <input
                                        aria-label={`${m.displayName} flat markup %`}
                                        className="mt-1 box-border block h-9 w-28 rounded-md border border-zinc-300 bg-white px-2 text-sm"
                                        value={flatPct}
                                        onChange={(e) => {
                                          const nextPct = e.target.value;
                                          updateSelected(m.id, {
                                            clientRateDraft: {
                                              ...rate,
                                              pricingMode: 'flat_markup',
                                              flatMarkupPct: nextPct,
                                              ...computeRatesFromMarkup(costForSel, nextPct),
                                            },
                                          });
                                        }}
                                      />
                                    </label>
                                    {multText && (
                                      <span className="pb-2 text-xs font-medium text-blue-700">= {multText}</span>
                                    )}
                                    <div className="flex flex-wrap gap-1 pb-1">
                                      {MARKUP_PRESETS.map(([lbl, pct]) => (
                                        <Button
                                          key={lbl}
                                          type="button"
                                          size="sm"
                                          variant={flatPct === pct ? 'primary' : 'secondary'}
                                          onClick={() =>
                                            updateSelected(m.id, {
                                              clientRateDraft: {
                                                ...rate,
                                                pricingMode: 'flat_markup',
                                                flatMarkupPct: pct,
                                                ...computeRatesFromMarkup(costForSel, pct),
                                              },
                                            })
                                          }
                                        >
                                          {lbl}
                                        </Button>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                    {activeTokenFieldsForCost(costForSel).map(([k, lbl]) => {
                                      const costVal = costForSel?.[k];
                                      const clientVal = rate[k];
                                      const parsedCost = costVal ? parseUsdToCents(costVal) : null;
                                      const parsedClient = clientVal ? parseUsdToCents(clientVal) : null;
                                      return (
                                        <div key={k} className="rounded border border-zinc-200 bg-white p-2 text-xs">
                                          <div className="font-medium text-zinc-700">{lbl}</div>
                                          <div className="mt-0.5 text-zinc-900">
                                            {parsedCost && !('error' in parsedCost) ? centsToUsdDisplay(parsedCost.cents) : '—'}
                                            {' → '}
                                            <strong>
                                              {parsedClient && !('error' in parsedClient) ? centsToUsdDisplay(parsedClient.cents) : '—'}
                                            </strong>
                                            <span className="text-zinc-500"> / 1M</span>
                                          </div>
                                          <TokenRateHint rawUsd={clientVal} pegMicroCents={effectivePegMicroCents} />
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  {costForSel && (
                                    <div className="flex flex-wrap justify-end gap-1">
                                      {MARKUP_PRESETS.map(([lbl, pct]) => (
                                        <Button
                                          key={lbl}
                                          type="button"
                                          size="sm"
                                          variant="secondary"
                                          onClick={() =>
                                            updateSelected(m.id, {
                                              clientRateDraft: {
                                                ...rate,
                                                pricingMode: 'custom',
                                                flatMarkupPct: pct,
                                                ...computeRatesFromMarkup(costForSel, pct),
                                              },
                                            })
                                          }
                                        >
                                          {lbl}
                                        </Button>
                                      ))}
                                    </div>
                                  )}
                                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                    {activeTokenFieldsForCost(costForSel).map(([k, lbl]) => {
                                      const parsedCost = costForSel?.[k] ? parseUsdToCents(costForSel[k]) : null;
                                      return (
                                        <div key={k} className="text-xs">
                                          <label htmlFor={`${uid}-${m.id}-rate-${k}`} className="block">
                                            {m.displayName} {lbl} ($ / 1M)
                                          </label>
                                          <UsdInput
                                            id={`${uid}-${m.id}-rate-${k}`}
                                            className="mt-1"
                                            value={rate[k]}
                                            onChange={(v) =>
                                              updateSelected(m.id, {
                                                clientRateDraft: { ...rate, pricingMode: 'custom', [k]: v },
                                              })
                                            }
                                          />
                                          {parsedCost && !('error' in parsedCost) && (
                                            <span className="mt-0.5 block text-[11px] text-zinc-500">
                                              Vendor: {centsToUsdDisplay(parsedCost.cents)}
                                            </span>
                                          )}
                                          <TokenRateHint rawUsd={rate[k]} pegMicroCents={effectivePegMicroCents} />
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}

                              <div className="space-y-2 border-t border-zinc-200 pt-2">
                                <span className="block text-xs font-medium text-zinc-700">
                                  Margin guardrails (publish safety checks)
                                </span>
                                <div className="grid grid-cols-2 gap-2 sm:w-96">
                                  <label className="block text-xs">
                                    {STRINGS.credits.marginTargetBps}
                                    <input
                                      className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs"
                                      value={rate.targetMarkupPct}
                                      onChange={(e) =>
                                        updateSelected(m.id, {
                                          clientRateDraft: { ...rate, targetMarkupPct: e.target.value },
                                        })
                                      }
                                    />
                                  </label>
                                  <label className="block text-xs">
                                    {STRINGS.credits.marginFloorBps}
                                    <input
                                      className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs"
                                      value={rate.floorMarkupPct}
                                      onChange={(e) =>
                                        updateSelected(m.id, {
                                          clientRateDraft: { ...rate, floorMarkupPct: e.target.value },
                                        })
                                      }
                                    />
                                  </label>
                                </div>
                                <p className="text-[11px] text-zinc-500">{STRINGS.wizard.guardrailsNote}</p>
                              </div>

                              {sel.mode === 'configure' && (
                                <div className="space-y-2 border-t border-zinc-200 pt-2">
                                  <div className="flex flex-wrap items-end justify-between gap-2">
                                    <label className="block max-w-xs flex-1 text-xs">
                                      {STRINGS.credits.rateCardSlugLabel}
                                      <input
                                        placeholder={`${m.llmSlug}-${m.slug}-card`}
                                        className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 font-mono text-xs"
                                        value={rate.rateCardSlug ?? ''}
                                        onChange={(e) =>
                                          updateSelected(m.id, {
                                            clientRateDraft: { ...rate, rateCardSlug: e.target.value },
                                          })
                                        }
                                      />
                                    </label>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="secondary"
                                      onClick={() =>
                                        setAddingProfileModelIds((prev) => ({
                                          ...prev,
                                          [m.id]: !prev[m.id],
                                        }))
                                      }
                                    >
                                      {addingProfileModelIds[m.id] ? STRINGS.cta.cancel : STRINGS.wizard.addPricingProfile}
                                    </Button>
                                  </div>
                                  {(sel.extraRateCards ?? []).map((extra: WizardProfileRateCardDraft) => (
                                    <div
                                      key={extra.tempId}
                                      className="flex flex-wrap items-center justify-between gap-2 rounded border border-blue-200 bg-white px-2.5 py-2 text-xs"
                                    >
                                      <div>
                                        <code className="font-semibold text-zinc-900">{extra.slug}</code>
                                        <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-800">
                                          Will publish v1.0
                                        </span>
                                      </div>
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        onClick={() =>
                                          updateSelected(m.id, {
                                            extraRateCards: (sel.extraRateCards ?? []).filter((x) => x.tempId !== extra.tempId),
                                          })
                                        }
                                      >
                                        {STRINGS.targets.remove}
                                      </Button>
                                    </div>
                                  ))}
                                  {addingProfileModelIds[m.id] && (
                                    <PricingProfileEditor
                                      modelDisplayName={m.displayName}
                                      cost={costForSel}
                                      pegMicroCents={effectivePegMicroCents}
                                      existingSlugs={[
                                        rate.rateCardSlug?.trim() || `${m.llmSlug}-${m.slug}-card`,
                                        ...(sel.extraRateCards ?? []).map((x) => x.slug),
                                      ]}
                                      onAdd={(profile) => {
                                        updateSelected(m.id, {
                                          extraRateCards: [...(sel.extraRateCards ?? []), profile],
                                        });
                                        setAddingProfileModelIds((prev) => ({ ...prev, [m.id]: false }));
                                      }}
                                      onCancel={() =>
                                        setAddingProfileModelIds((prev) => ({ ...prev, [m.id]: false }))
                                      }
                                    />
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                      );
                    })()}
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
                    {allProviderOptions.map((l) => (
                      <option key={l.slug} value={l.slug}>
                        {l.displayName}{l.isNew ? ' (new)' : ''}
                      </option>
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
            <div className="space-y-2 rounded-md border border-zinc-200 bg-white p-3">
              <span className="block text-xs font-semibold text-zinc-800">
                1. Vendor cost (what the provider charges you — $ / 1M tokens)
              </span>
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
                      onChange={(v) => {
                        const nextCost = { ...newCost, [k]: v };
                        setNewCost(nextCost);
                        if ((newRate.pricingMode ?? 'flat_markup') === 'flat_markup') {
                          setNewRate((prev) => ({
                            ...prev,
                            ...computeRatesFromMarkup(nextCost, prev.flatMarkupPct ?? '100'),
                          }));
                        }
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {(() => {
              const mode = newRate.pricingMode ?? 'flat_markup';
              const flatPct = newRate.flatMarkupPct ?? '100';
              const multText = formatMultiplier(flatPct);
              return (
                <div className="space-y-3 rounded-md border border-blue-200 bg-white p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-800">
                      2. Client pricing (what you charge customers)
                    </span>
                    <div className="flex flex-wrap gap-3 text-xs">
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="radio"
                          name={`${uid}-new-pricing-mode`}
                          checked={mode === 'flat_markup'}
                          onChange={() =>
                            setNewRate((prev) => ({
                              ...prev,
                              pricingMode: 'flat_markup',
                              flatMarkupPct: flatPct,
                              ...computeRatesFromMarkup(newCost, flatPct),
                            }))
                          }
                        />
                        {STRINGS.wizard.pricingModeFlat}
                      </label>
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="radio"
                          name={`${uid}-new-pricing-mode`}
                          checked={mode === 'custom'}
                          onChange={() => setNewRate((prev) => ({ ...prev, pricingMode: 'custom' }))}
                        />
                        {STRINGS.wizard.pricingModeCustom}
                      </label>
                    </div>
                  </div>

                  {mode === 'flat_markup' ? (
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-end gap-3">
                        <label className="block text-xs">
                          Markup over vendor cost (%)
                          <input
                            aria-label="New model flat markup %"
                            className="mt-1 box-border block h-9 w-28 rounded-md border border-zinc-300 bg-white px-2 text-sm"
                            value={flatPct}
                            onChange={(e) => {
                              const nextPct = e.target.value;
                              setNewRate((prev) => ({
                                ...prev,
                                pricingMode: 'flat_markup',
                                flatMarkupPct: nextPct,
                                ...computeRatesFromMarkup(newCost, nextPct),
                              }));
                            }}
                          />
                        </label>
                        {multText && (
                          <span className="pb-2 text-xs font-medium text-blue-700">= {multText}</span>
                        )}
                        <div className="flex flex-wrap gap-1 pb-1">
                          {MARKUP_PRESETS.map(([lbl, pct]) => (
                            <Button
                              key={lbl}
                              type="button"
                              size="sm"
                              variant={flatPct === pct ? 'primary' : 'secondary'}
                              onClick={() =>
                                setNewRate((prev) => ({
                                  ...prev,
                                  pricingMode: 'flat_markup',
                                  flatMarkupPct: pct,
                                  ...computeRatesFromMarkup(newCost, pct),
                                }))
                              }
                            >
                              {lbl}
                            </Button>
                          ))}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {activeTokenFieldsForCost(newCost).map(([k, lbl]) => {
                          const parsedCost = newCost[k] ? parseUsdToCents(newCost[k]) : null;
                          const parsedClient = newRate[k] ? parseUsdToCents(newRate[k]) : null;
                          return (
                            <div key={k} className="rounded border border-zinc-200 bg-zinc-50 p-2 text-xs">
                              <div className="font-medium text-zinc-700">{lbl}</div>
                              <div className="mt-0.5 text-zinc-900">
                                {parsedCost && !('error' in parsedCost) ? centsToUsdDisplay(parsedCost.cents) : '—'}
                                {' → '}
                                <strong>
                                  {parsedClient && !('error' in parsedClient) ? centsToUsdDisplay(parsedClient.cents) : '—'}
                                </strong>
                                <span className="text-zinc-500"> / 1M</span>
                              </div>
                              <TokenRateHint rawUsd={newRate[k]} pegMicroCents={effectivePegMicroCents} />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex flex-wrap justify-end gap-1">
                        {MARKUP_PRESETS.map(([lbl, pct]) => (
                          <Button
                            key={lbl}
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              setNewRate((prev) => ({
                                ...prev,
                                pricingMode: 'custom',
                                flatMarkupPct: pct,
                                ...computeRatesFromMarkup(newCost, pct),
                              }))
                            }
                          >
                            {lbl}
                          </Button>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {([
                          ['inUsd', 'New model client input'],
                          ['outUsd', 'New model client output'],
                          ['cacheReadUsd', 'New model client cache read'],
                          ['cacheWriteUsd', 'New model client cache write'],
                        ] as const)
                          .filter(([k]) => activeTokenFieldsForCost(newCost).some(([ak]) => ak === k))
                          .map(([k, lbl]) => {
                          const parsedCost = newCost[k] ? parseUsdToCents(newCost[k]) : null;
                          return (
                            <div key={k} className="text-xs">
                              <label htmlFor={`${uid}-new-rate-${k}`} className="block">{lbl}</label>
                              <UsdInput
                                id={`${uid}-new-rate-${k}`}
                                className="mt-1"
                                value={newRate[k]}
                                onChange={(v) => setNewRate((prev) => ({ ...prev, pricingMode: 'custom', [k]: v }))}
                              />
                              {parsedCost && !('error' in parsedCost) && (
                                <span className="mt-0.5 block text-[11px] text-zinc-500">
                                  Vendor: {centsToUsdDisplay(parsedCost.cents)}
                                </span>
                              )}
                              <TokenRateHint rawUsd={newRate[k]} pegMicroCents={effectivePegMicroCents} />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2 border-t border-zinc-200 pt-2">
                    <label className="block max-w-xs text-xs">
                      {STRINGS.credits.rateCardSlugLabel}
                      <input
                        placeholder="Optional (defaults to provider-model-card)"
                        className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 font-mono text-xs"
                        value={newRate.rateCardSlug ?? ''}
                        onChange={(e) => setNewRate((prev) => ({ ...prev, rateCardSlug: e.target.value }))}
                      />
                    </label>
                    <p className="text-[11px] text-zinc-500">{STRINGS.wizard.pricingProfileHint}</p>
                  </div>

                  <div className="space-y-2 border-t border-zinc-200 pt-2">
                    <span className="block text-xs font-medium text-zinc-700">
                      Margin guardrails (publish safety checks)
                    </span>
                    <div className="grid grid-cols-2 gap-2 sm:w-96">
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
                    <p className="text-[11px] text-zinc-500">{STRINGS.wizard.guardrailsNote}</p>
                  </div>
                </div>
              );
            })()}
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

      <div className="flex justify-end pr-24 pb-2">
        <Button type="button" disabled={Boolean(validationError)} onClick={onNext}>
          {STRINGS.wizard.next}
        </Button>
      </div>
    </div>
  );
}
