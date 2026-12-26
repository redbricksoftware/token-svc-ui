import { useEffect, useId } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../../../provider/tokenSvcContext';
import { cacheKeys } from '../../../../hooks/cacheKeys';
import {
  centsToUsdDisplay,
  centsToUsdInput,
  parseUsdToCents,
  pricingModelLabel,
  tokensPerCreditToUsdPer1M,
} from '../../../../money/usdConfig';
import {
  BillingModeENUM,
  CreditBillingPeriodENUM,
  CreditRateCardStatusENUM,
  MeterRateCardStatusENUM,
  type CreditRateCardDTO,
  type MeterDTO,
  type MeterRateCardDTO,
  type PlanDTO,
  type PublicModelDTO,
} from '../../../../types';
import { UsdInput } from '../../../shared/UsdInput';
import { Button } from '../../../shared/ui/Button';
import { Card, CardTitle } from '../../../shared/ui/Card';
import {
  ZERO_PERIOD_TOTALS,
  addPeriodTotals,
  computeFeesSummary,
  estimateAiTokenChargeCents,
  estimateNewMeterCents,
  estimateRateCardCents,
  formatFeeCadenceLabel,
  resolvePlanFeesAndCredits,
  scaleMonthlyToPeriod,
  type PeriodTotals,
} from './pricingCalculator';
import { isAiEnabled, type WizardDraft } from './types';

export interface AiModelSimInput {
  inputM: string;
  outputM: string;
}

export interface WizardPricingCalculatorProps {
  draft: WizardDraft;
  activePegMicroCents: string | null;
  simQuantities: Record<string, string>;
  onSimQtyChange: (key: string, qty: string) => void;
  overageUsd: string;
  onOverageUsdChange: (val: string) => void;
  aiTokenSims: Record<string, AiModelSimInput>;
  onAiTokenSimChange: (key: string, next: AiModelSimInput) => void;
  onResetSimulations: () => void;
  variant?: 'card' | 'drawer';
}

interface AiModelCalcEntry {
  key: string;
  displayName: string;
  subtitle: string;
  clientInUsd: string | null;
  clientOutUsd: string | null;
  costInUsd: string | null;
  costOutUsd: string | null;
  missingRate: boolean;
}

function billingPeriodLabel(period: CreditBillingPeriodENUM): string {
  switch (period) {
    case CreditBillingPeriodENUM.QUARTERLY:
      return 'quarterly';
    case CreditBillingPeriodENUM.ANNUALLY:
      return 'annually';
    case CreditBillingPeriodENUM.MONTHLY:
    default:
      return 'monthly';
  }
}

export function WizardPricingCalculator({
  draft,
  activePegMicroCents,
  simQuantities,
  onSimQtyChange,
  overageUsd,
  onOverageUsdChange,
  aiTokenSims,
  onAiTokenSimChange,
  onResetSimulations,
  variant = 'card',
}: WizardPricingCalculatorProps) {
  const uid = useId();
  const { http, routes } = useTokenSvc();
  const aiEnabled = isAiEnabled(draft);

  const needsPlans = draft.plan.mode === 'reuse';
  const needsMeters = draft.selectedMeterSlugs.length > 0;
  const needsCreditRateCards =
    aiEnabled && draft.selectedModels.some((m) => !m.clientRateDraft);
  const needsPublicModels =
    aiEnabled && draft.selectedModels.some((m) => !m.providerCostDraft);

  const plansQuery = useQuery<{ items: PlanDTO[]; nextCursor: string | null }>({
    queryKey: cacheKeys.admin.plans,
    enabled: needsPlans,
    queryFn: async () => (await http.get(routes.adminPlans())).data,
  });

  const metersQuery = useQuery<{ items: MeterDTO[]; nextCursor: string | null }>({
    queryKey: cacheKeys.admin.meters,
    enabled: needsMeters,
    queryFn: async () => (await http.get(routes.adminMeters())).data,
  });

  const creditRateCardsQuery = useQuery<{ items: CreditRateCardDTO[]; nextCursor: string | null }>({
    queryKey: cacheKeys.admin.creditRateCards(CreditRateCardStatusENUM.PUBLISHED),
    enabled: needsCreditRateCards,
    queryFn: async () =>
      (
        await http.get(routes.adminCreditRateCards(), {
          params: { status: CreditRateCardStatusENUM.PUBLISHED },
        })
      ).data,
  });

  const publicModelsQuery = useQuery<{ items: PublicModelDTO[] }>({
    queryKey: cacheKeys.catalog.publicModels(undefined),
    enabled: needsPublicModels,
    staleTime: 5 * 60_000,
    queryFn: async () => (await http.get(routes.publicCatalogModels())).data,
  });

  const meterRows = metersQuery.data?.items ?? [];
  const meterBySlug = new Map(meterRows.map((m) => [m.slug, m]));
  const matchedExistingRows = draft.selectedMeterSlugs
    .map((slug) => meterBySlug.get(slug))
    .filter((m): m is MeterDTO => Boolean(m));

  const rateCardQueries = useQueries({
    queries: matchedExistingRows.map((row) => ({
      queryKey: cacheKeys.admin.meterRateCards(row.id),
      queryFn: async () =>
        (
          await http.get<{ items: MeterRateCardDTO[]; nextCursor: string | null }>(
            routes.adminMeterRateCards(row.id),
          )
        ).data,
    })),
  });

  const existingCardStateById = new Map<
    string,
    { published: MeterRateCardDTO | null; isPending: boolean; isError: boolean }
  >();
  matchedExistingRows.forEach((row, idx) => {
    const q = rateCardQueries[idx];
    const items = q?.data?.items ?? [];
    const published = items.find((c) => c.status === MeterRateCardStatusENUM.PUBLISHED) ?? null;
    existingCardStateById.set(row.id, {
      published,
      isPending: q?.isPending ?? false,
      isError: q?.isError ?? false,
    });
  });

  const planList = plansQuery.data?.items ?? [];
  const reusedPlan =
    draft.plan.mode === 'reuse'
      ? (planList.find((item) => item.id === draft.plan.sourcePlanId) ?? planList[0] ?? null)
      : null;

  const resolvedPlan = resolvePlanFeesAndCredits(draft, reusedPlan, activePegMicroCents);
  const feesSummary = computeFeesSummary(resolvedPlan.fees);
  const creditBudget = resolvedPlan.creditBudget;
  const creditTotals: PeriodTotals = creditBudget?.totals ?? ZERO_PERIOD_TOTALS;

  const isPostpaid = resolvedPlan.billingMode === BillingModeENUM.POSTPAID;
  const overageParsed = isPostpaid && overageUsd.trim() ? parseUsdToCents(overageUsd) : null;
  const overageMonthlyCents =
    overageParsed && !('error' in overageParsed) ? overageParsed.cents : 0n;
  const overageTotals =
    isPostpaid && overageMonthlyCents > 0n
      ? scaleMonthlyToPeriod(overageMonthlyCents)
      : ZERO_PERIOD_TOTALS;
  const overageExceedsCap =
    isPostpaid &&
    creditBudget?.overageCapCents !== null &&
    creditBudget?.overageCapCents !== undefined &&
    overageMonthlyCents > creditBudget.overageCapCents;

  function getSimQty(key: string): string {
    return simQuantities[key] ?? '10';
  }

  const newMeterRows = draft.newMeters.map((nm) => {
    const key = `new:${nm.tempId}`;
    const qty = getSimQty(key);
    const est = estimateNewMeterCents(nm, qty);
    return {
      key,
      slug: nm.slug,
      displayName: nm.displayName,
      subtitle: `${nm.slug} · ${pricingModelLabel(nm.pricingModel)}`,
      badge: 'New' as const,
      qty,
      monthlyCents: est,
      statusNote: null as string | null,
    };
  });

  const existingMeterRows = draft.selectedMeterSlugs.map((slug) => {
    const key = `existing:${slug}`;
    const qty = getSimQty(key);
    const row = meterBySlug.get(slug);
    if (!row) {
      const statusNote = metersQuery.isPending
        ? 'Loading meter…'
        : metersQuery.isError
          ? 'Could not load meter pricing'
          : 'Meter details unavailable';
      return {
        key,
        slug,
        displayName: slug,
        subtitle: slug,
        badge: 'Existing' as const,
        qty,
        monthlyCents: null as bigint | null,
        statusNote,
      };
    }
    const cardState = existingCardStateById.get(row.id);
    if (!cardState?.published) {
      const statusNote = cardState?.isPending
        ? 'Loading rate card…'
        : cardState?.isError
          ? 'Could not load rate card'
          : 'No published rate card';
      return {
        key,
        slug: row.slug,
        displayName: row.displayName,
        subtitle: `${row.slug} · ${row.unit} · ${row.aggregation}`,
        badge: 'Existing' as const,
        qty,
        monthlyCents: null as bigint | null,
        statusNote,
      };
    }
    const est = estimateRateCardCents(cardState.published, qty);
    return {
      key,
      slug: row.slug,
      displayName: row.displayName,
      subtitle: `${row.slug} · ${row.unit} · ${row.aggregation}`,
      badge: 'Existing' as const,
      qty,
      monthlyCents: est,
      statusNote: null as string | null,
    };
  });

  const allMeterRows = [...newMeterRows, ...existingMeterRows];
  let metersMonthlyCents = 0n;
  let unpricedMetersCount = 0;
  for (const row of allMeterRows) {
    if (row.monthlyCents !== null) metersMonthlyCents += row.monthlyCents;
    else unpricedMetersCount += 1;
  }
  const hasMeters = allMeterRows.length > 0;
  const meterTotals = hasMeters ? scaleMonthlyToPeriod(metersMonthlyCents) : ZERO_PERIOD_TOTALS;

  const publishedRateCards = creditRateCardsQuery.data?.items ?? [];
  const publicModels = publicModelsQuery.data?.items ?? [];

  const aiEntries: AiModelCalcEntry[] = aiEnabled
    ? [
        ...draft.selectedModels.map((m) => {
          const matchedCard =
            publishedRateCards.find(
              (c) =>
                c.llmSlug === m.llmSlug &&
                c.modelSlug === m.modelSlug &&
                (!m.existingRateCardSlug || c.slug === m.existingRateCardSlug),
            ) ??
            publishedRateCards.find(
              (c) => c.llmSlug === m.llmSlug && c.modelSlug === m.modelSlug,
            );
          const matchedPublic = publicModels.find(
            (pm) => pm.id === m.modelId || (pm.llm?.slug === m.llmSlug && pm.slug === m.modelSlug),
          );

          const clientInUsd =
            m.clientRateDraft?.inUsd ??
            (matchedCard && activePegMicroCents
              ? centsToUsdInput(tokensPerCreditToUsdPer1M(matchedCard.inPerCredit, activePegMicroCents))
              : null);
          const clientOutUsd =
            m.clientRateDraft?.outUsd ??
            (matchedCard && activePegMicroCents
              ? centsToUsdInput(tokensPerCreditToUsdPer1M(matchedCard.outPerCredit, activePegMicroCents))
              : null);
          const costInUsd =
            m.providerCostDraft?.inUsd ??
            (matchedPublic?.currentPrice
              ? centsToUsdInput(matchedPublic.currentPrice.inputMicroCentsPerToken)
              : null);
          const costOutUsd =
            m.providerCostDraft?.outUsd ??
            (matchedPublic?.currentPrice
              ? centsToUsdInput(matchedPublic.currentPrice.outputMicroCentsPerToken)
              : null);

          return {
            key: `sel:${m.modelId}`,
            displayName: m.displayName,
            subtitle: `${m.llmSlug}/${m.modelSlug}`,
            clientInUsd,
            clientOutUsd,
            costInUsd,
            costOutUsd,
            missingRate: clientInUsd === null && clientOutUsd === null,
          };
        }),
        ...draft.newModels.map((m) => ({
          key: `new:${m.tempId}`,
          displayName: m.modelDisplayName,
          subtitle: `${m.llmSlug}/${m.modelSlug}`,
          clientInUsd: m.clientRate.inUsd || null,
          clientOutUsd: m.clientRate.outUsd || null,
          costInUsd: m.providerCost.inUsd || null,
          costOutUsd: m.providerCost.outUsd || null,
          missingRate: !m.clientRate.inUsd && !m.clientRate.outUsd,
        })),
      ]
    : [];

  const computedAiRows = aiEntries.map((entry) => {
    const sim = aiTokenSims[entry.key] ?? { inputM: '0', outputM: '0' };
    const revIn = entry.clientInUsd !== null ? estimateAiTokenChargeCents(sim.inputM, entry.clientInUsd) : null;
    const revOut = entry.clientOutUsd !== null ? estimateAiTokenChargeCents(sim.outputM, entry.clientOutUsd) : null;
    const revMonthly =
      revIn !== null || revOut !== null ? (revIn ?? 0n) + (revOut ?? 0n) : null;

    const costIn = entry.costInUsd !== null ? estimateAiTokenChargeCents(sim.inputM, entry.costInUsd) : null;
    const costOut = entry.costOutUsd !== null ? estimateAiTokenChargeCents(sim.outputM, entry.costOutUsd) : null;
    const hasCost = costIn !== null || costOut !== null;
    const costMonthly = hasCost ? (costIn ?? 0n) + (costOut ?? 0n) : null;

    return { entry, sim, revMonthly, costMonthly };
  });

  let aiRevenueMonthlyCents = 0n;
  let aiCostMonthlyCents = 0n;
  let aiHasCostData = false;
  for (const row of computedAiRows) {
    if (row.revMonthly !== null) aiRevenueMonthlyCents += row.revMonthly;
    if (row.costMonthly !== null) {
      aiCostMonthlyCents += row.costMonthly;
      aiHasCostData = true;
    }
  }

  const hasAiModels = computedAiRows.length > 0;
  const aiTotals = hasAiModels ? scaleMonthlyToPeriod(aiRevenueMonthlyCents) : ZERO_PERIOD_TOTALS;
  const aiMarginCents = aiRevenueMonthlyCents - aiCostMonthlyCents;
  const aiMarginPct =
    aiHasCostData && aiRevenueMonthlyCents > 0n
      ? ((Number(aiMarginCents) / Number(aiRevenueMonthlyCents)) * 100).toFixed(1)
      : null;

  const totalRecurring = addPeriodTotals(
    feesSummary.recurringTotal,
    creditTotals,
    overageTotals,
    meterTotals,
    aiTotals,
  );
  const year1TotalCents = totalRecurring.annualCents + feesSummary.oneTimeTotalCents;

  const hasFees = feesSummary.rows.length > 0;
  const hasAnything = hasFees || Boolean(creditBudget) || hasMeters || hasAiModels;
  const hasSimInput =
    Object.keys(simQuantities).length > 0 ||
    overageUsd.trim() !== '' ||
    Object.keys(aiTokenSims).length > 0;

  const content = (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          {variant === 'card' && <CardTitle>Pricing Calculator</CardTitle>}
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Project recurring monthly, quarterly, and annual totals by combining plan fees, credit budget, and simulated usage.
          </p>
        </div>
        {hasSimInput && (
          <Button type="button" size="sm" variant="ghost" onClick={onResetSimulations}>
            Reset simulations
          </Button>
        )}
      </div>

      {!hasAnything ? (
        <p className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-3 text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-400">
          Add fees, a credit budget, meters, or AI models to project pricing.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-md border border-zinc-200 dark:border-zinc-700">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300">
                  <th className="px-3 py-2 font-semibold">Component</th>
                  <th className="px-3 py-2 text-right font-semibold">Monthly</th>
                  <th className="px-3 py-2 text-right font-semibold">Quarterly</th>
                  <th className="px-3 py-2 text-right font-semibold">Annual</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-700">
                {hasFees && (
                  <tr>
                    <td className="px-3 py-2 align-top">
                      <div className="font-medium text-zinc-900 dark:text-zinc-100">Platform fees</div>
                      <ul className="mt-1 space-y-0.5 text-[11px] text-zinc-500">
                        {feesSummary.rows.map((row, idx) => (
                          <li key={idx}>
                            {row.label} ({centsToUsdDisplay(row.amountCents)} {formatFeeCadenceLabel(row.cadence)})
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-3 py-2 text-right align-top font-mono">
                      {centsToUsdDisplay(feesSummary.recurringTotal.monthlyCents)}
                    </td>
                    <td className="px-3 py-2 text-right align-top font-mono">
                      {centsToUsdDisplay(feesSummary.recurringTotal.quarterlyCents)}
                    </td>
                    <td className="px-3 py-2 text-right align-top font-mono">
                      {centsToUsdDisplay(feesSummary.recurringTotal.annualCents)}
                    </td>
                  </tr>
                )}

                {creditBudget && (
                  <tr>
                    <td className="px-3 py-2">
                      <div className="font-medium text-zinc-900 dark:text-zinc-100">Credit budget</div>
                      <div className="text-[11px] text-zinc-500">
                        {creditBudget.billingMode === BillingModeENUM.PREPAID ? 'Prepaid' : 'Postpaid'} ·{' '}
                        {billingPeriodLabel(creditBudget.billingPeriod)}
                        {creditBudget.missingPeg && ' · set credit-to-currency ratio to display USD'}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {creditBudget.totals ? centsToUsdDisplay(creditBudget.totals.monthlyCents) : '—'}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {creditBudget.totals ? centsToUsdDisplay(creditBudget.totals.quarterlyCents) : '—'}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {creditBudget.totals ? centsToUsdDisplay(creditBudget.totals.annualCents) : '—'}
                    </td>
                  </tr>
                )}

                {isPostpaid && overageMonthlyCents > 0n && (
                  <tr>
                    <td className="px-3 py-2">
                      <div className="font-medium text-zinc-900 dark:text-zinc-100">Simulated overage</div>
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {centsToUsdDisplay(overageTotals.monthlyCents)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {centsToUsdDisplay(overageTotals.quarterlyCents)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {centsToUsdDisplay(overageTotals.annualCents)}
                    </td>
                  </tr>
                )}

                {hasMeters && (
                  <tr>
                    <td className="px-3 py-2">
                      <div className="font-medium text-zinc-900 dark:text-zinc-100">Billable meters</div>
                      {unpricedMetersCount > 0 && (
                        <div className="text-[11px] text-zinc-500">
                          Excludes {unpricedMetersCount} unpriced {unpricedMetersCount === 1 ? 'meter' : 'meters'}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {centsToUsdDisplay(meterTotals.monthlyCents)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {centsToUsdDisplay(meterTotals.quarterlyCents)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {centsToUsdDisplay(meterTotals.annualCents)}
                    </td>
                  </tr>
                )}

                {hasAiModels && (
                  <tr>
                    <td className="px-3 py-2">
                      <div className="font-medium text-zinc-900 dark:text-zinc-100">AI model usage</div>
                      {aiHasCostData && (
                        <div className="text-[11px] text-zinc-500">
                          Vendor cost: {centsToUsdDisplay(aiCostMonthlyCents)}/mo
                          {aiMarginPct !== null && (
                            <> · Margin: {centsToUsdDisplay(aiMarginCents)}/mo ({aiMarginPct}%)</>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {centsToUsdDisplay(aiTotals.monthlyCents)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {centsToUsdDisplay(aiTotals.quarterlyCents)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {centsToUsdDisplay(aiTotals.annualCents)}
                    </td>
                  </tr>
                )}

                <tr className="bg-blue-50/70 font-semibold text-zinc-900 dark:bg-blue-950/40 dark:text-zinc-100">
                  <td className="px-3 py-2.5">Total recurring</td>
                  <td className="px-3 py-2.5 text-right font-mono" data-testid="calc-total-monthly">
                    {centsToUsdDisplay(totalRecurring.monthlyCents)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono" data-testid="calc-total-quarterly">
                    {centsToUsdDisplay(totalRecurring.quarterlyCents)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono" data-testid="calc-total-annual">
                    {centsToUsdDisplay(totalRecurring.annualCents)}
                  </td>
                </tr>
              </tbody>
            </table>

            {feesSummary.oneTimeTotalCents > 0n && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800/50">
                <span className="text-zinc-600 dark:text-zinc-300">
                  + One-time fees: <strong className="font-mono">{centsToUsdDisplay(feesSummary.oneTimeTotalCents)}</strong>
                </span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100" data-testid="calc-year1-total">
                  Year 1 total (incl. one-time): <span className="font-mono">{centsToUsdDisplay(year1TotalCents)}</span>
                </span>
              </div>
            )}
          </div>

          {draft.plan.mode === 'reuse' && plansQuery.isPending && (
            <p className="text-xs text-zinc-500">Loading selected plan fees &amp; credit budget…</p>
          )}
          {draft.plan.mode === 'reuse' && plansQuery.isError && (
            <p className="text-xs text-zinc-500">Could not load selected plan details for pricing projection.</p>
          )}

          {isPostpaid && (
            <div className="space-y-2 rounded-md border border-zinc-200 p-3 dark:border-zinc-700">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Postpaid overage
              </h4>
              <div className="flex flex-wrap items-end gap-3">
                <div className="w-48 text-xs">
                  <label htmlFor={`${uid}-overage`} className="block text-zinc-700 dark:text-zinc-300">
                    Simulated monthly overage ($)
                  </label>
                  <UsdInput
                    id={`${uid}-overage`}
                    ariaLabel="Simulated monthly overage ($)"
                    className="mt-1"
                    placeholder="0.00"
                    value={overageUsd}
                    onChange={onOverageUsdChange}
                  />
                </div>
                {creditBudget?.overageCapCents !== null && creditBudget?.overageCapCents !== undefined && (
                  <p className="pb-2 text-xs text-zinc-500">
                    Configured overage cap: {centsToUsdDisplay(creditBudget.overageCapCents)}
                  </p>
                )}
              </div>
              {overageExceedsCap && (
                <p className="text-xs text-amber-800 dark:text-amber-300">
                  Simulated overage exceeds the configured overage cap ({centsToUsdDisplay(creditBudget!.overageCapCents!)}).
                </p>
              )}
            </div>
          )}

          {hasMeters && (
            <div className="space-y-2 rounded-md border border-zinc-200 p-3 dark:border-zinc-700">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Billable meters (monthly usage)
              </h4>
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {allMeterRows.map((row) => {
                  const rowPeriod = row.monthlyCents !== null ? scaleMonthlyToPeriod(row.monthlyCents) : null;
                  return (
                    <div key={row.key} className="flex flex-wrap items-center justify-between gap-3 py-2 text-xs">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                            {row.displayName}
                          </span>
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                              row.badge === 'New'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {row.badge}
                          </span>
                        </div>
                        <div className="truncate text-[11px] text-zinc-500">{row.subtitle}</div>
                      </div>
                      <label className="inline-flex items-center gap-1.5">
                        <span className="text-zinc-500">Qty/mo</span>
                        <input
                          aria-label={`Calculator quantity ${row.slug}`}
                          className="h-8 w-24 rounded border border-zinc-300 bg-white px-2 text-xs dark:border-zinc-600 dark:bg-zinc-900"
                          value={row.qty}
                          onChange={(e) => onSimQtyChange(row.key, e.target.value)}
                        />
                      </label>
                      <div className="min-w-[190px] text-right font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
                        {rowPeriod ? (
                          <span>
                            {centsToUsdDisplay(rowPeriod.monthlyCents)}/mo ·{' '}
                            {centsToUsdDisplay(rowPeriod.quarterlyCents)}/qtr ·{' '}
                            {centsToUsdDisplay(rowPeriod.annualCents)}/yr
                          </span>
                        ) : (
                          <span className="font-sans text-zinc-500">{row.statusNote ?? '—'}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {hasAiModels && (
            <div className="space-y-2 rounded-md border border-zinc-200 p-3 dark:border-zinc-700">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                AI model usage (monthly tokens)
              </h4>
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {computedAiRows.map(({ entry, sim, revMonthly, costMonthly }) => {
                  const rowMarginPct =
                    costMonthly !== null && revMonthly !== null && revMonthly > 0n
                      ? (((Number(revMonthly) - Number(costMonthly)) / Number(revMonthly)) * 100).toFixed(1)
                      : null;
                  return (
                    <div key={entry.key} className="space-y-2 py-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-medium text-zinc-900 dark:text-zinc-100">{entry.displayName}</span>
                          <span className="ml-2 font-mono text-[11px] text-zinc-500">{entry.subtitle}</span>
                        </div>
                        <div className="text-right font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
                          {entry.missingRate ? (
                            <span className="font-sans text-zinc-500">No published client rate</span>
                          ) : (
                            <>
                              <span>{revMonthly !== null ? centsToUsdDisplay(revMonthly) : '—'}/mo</span>
                              {costMonthly !== null && (
                                <span className="ml-2 text-zinc-500">
                                  cost {centsToUsdDisplay(costMonthly)}/mo
                                  {rowMarginPct !== null ? ` · ${rowMarginPct}% margin` : ''}
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-1.5">
                          <span className="text-zinc-500">Input (M tokens)</span>
                          <input
                            aria-label={`AI input M tokens ${entry.subtitle}`}
                            className="h-8 w-20 rounded border border-zinc-300 bg-white px-2 text-xs dark:border-zinc-600 dark:bg-zinc-900"
                            value={sim.inputM}
                            onChange={(e) =>
                              onAiTokenSimChange(entry.key, { ...sim, inputM: e.target.value })
                            }
                          />
                        </label>
                        <label className="inline-flex items-center gap-1.5">
                          <span className="text-zinc-500">Output (M tokens)</span>
                          <input
                            aria-label={`AI output M tokens ${entry.subtitle}`}
                            className="h-8 w-20 rounded border border-zinc-300 bg-white px-2 text-xs dark:border-zinc-600 dark:bg-zinc-900"
                            value={sim.outputM}
                            onChange={(e) =>
                              onAiTokenSimChange(entry.key, { ...sim, outputM: e.target.value })
                            }
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );

  if (variant === 'drawer') {
    return content;
  }
  return <Card>{content}</Card>;
}

export interface WizardPricingCalculatorDrawerProps extends Omit<WizardPricingCalculatorProps, 'variant'> {
  open: boolean;
  onClose: () => void;
}

export function WizardPricingCalculatorDrawer({
  open,
  onClose,
  ...calcProps
}: WizardPricingCalculatorDrawerProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-black/30"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Pricing calculator"
        className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-xl dark:bg-zinc-900"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3 dark:border-zinc-700">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Pricing Calculator
          </h3>
          <Button type="button" size="sm" variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <WizardPricingCalculator {...calcProps} variant="drawer" />
        </div>
      </aside>
    </div>
  );
}
