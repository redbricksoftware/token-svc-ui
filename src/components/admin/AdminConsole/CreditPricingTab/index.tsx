import { useId, useMemo, useState, type FormEvent } from 'react';
import { useCreditPeg } from '../../../../hooks/admin/useCreditPeg';
import { useSetCreditPeg } from '../../../../hooks/admin/useSetCreditPeg';
import { useCreditRateCards } from '../../../../hooks/admin/useCreditRateCards';
import { useCreateCreditRateCard } from '../../../../hooks/admin/useCreateCreditRateCard';
import { useDeleteCreditRateCard } from '../../../../hooks/admin/useDeleteCreditRateCard';
import { usePublishCreditRateCard } from '../../../../hooks/admin/usePublishCreditRateCard';
import { useRetireCreditRateCard } from '../../../../hooks/admin/useRetireCreditRateCard';
import { useCreditRateCardMarginReadout } from '../../../../hooks/admin/useCreditRateCardMarginReadout';
import { useCreditReconciliation } from '../../../../hooks/admin/useCreditReconciliation';
import { useCatalogModels } from '../../../../hooks/admin/useCatalogModels';
import { useModelPriceHistory } from '../../../../hooks/admin/useModelPriceHistory';
import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';
import { periodBoundsUtc } from '../../../../period/periodBoundsUtc';
import { formatCredits } from '../../../../money/formatCredits';
import {
  MICROS_PER_CENT,
  centsToUsdDisplay,
  formatMarginReadout,
  hasSubCentMicroRemainder,
  isZeroUsd,
  markupPctToBps,
  microCentsToUsdDisplay,
  parseUsdToCents,
  tokensPerCreditToUsdPer1M,
  usdParseErrorMessage,
  usdPer1MToTokensPerCredit,
} from '../../../../money/usdConfig';
import { CreditRateCardStatusENUM } from '../../../../types';
import { UsdInput } from '../../../shared/UsdInput';
import { Card, CardTitle } from '../../../shared/ui/Card';
import { Button } from '../../../shared/ui/Button';
import { STRINGS } from '../../../../strings';

function MarginReadoutPanel({ rateCardId }: { rateCardId: string }) {
  const readout = useCreditRateCardMarginReadout(rateCardId);
  if (readout.isPending) return <p className="text-xs text-zinc-500">{STRINGS.state.loading}</p>;
  if (readout.isError || !readout.data) {
    return (
      <p className="text-xs text-red-700" role="alert">
        {parseTokenSvcError(readout.error).message || STRINGS.state.networkError}
      </p>
    );
  }
  const d = readout.data;
  return (
    <div className="rounded-md bg-zinc-50 p-3 text-xs">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="font-semibold">
          {d.slug}@{d.version}
        </span>
        <span
          className={`rounded-full px-2 py-0.5 font-medium ${
            d.admissible ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {d.admissible ? STRINGS.credits.admissible : STRINGS.credits.belowFloor}
        </span>
        <span>
          {STRINGS.credits.blendedMargin}: {formatMarginReadout(d.blendedMarginBps)}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div>
          <span className="text-zinc-500">{STRINGS.fields.in}:</span> {formatMarginReadout(d.perTypeMarginBps.input)}
        </div>
        <div>
          <span className="text-zinc-500">{STRINGS.fields.out}:</span> {formatMarginReadout(d.perTypeMarginBps.output)}
        </div>
        <div>
          <span className="text-zinc-500">{STRINGS.fields.cr}:</span> {formatMarginReadout(d.perTypeMarginBps.cacheRead)}
        </div>
        <div>
          <span className="text-zinc-500">{STRINGS.fields.cw}:</span> {formatMarginReadout(d.perTypeMarginBps.cacheWrite)}
        </div>
      </div>
    </div>
  );
}

function RatePreviewHint({
  rawUsd,
  pegMicroCents,
}: {
  rawUsd: string;
  pegMicroCents: string | null;
}) {
  if (!rawUsd.trim() || !pegMicroCents || isZeroUsd(rawUsd)) return null;
  const res = usdPer1MToTokensPerCredit(rawUsd, pegMicroCents);
  if ('error' in res) return null;
  const parsed = parseUsdToCents(rawUsd);
  const roundedDiff = !('error' in parsed) && parsed.cents !== res.effectiveCentsPer1M;
  return (
    <span className="mt-1 block text-xs text-zinc-500">
      = {res.tokensPerCredit.toLocaleString('en-US')} tok/credit
      {roundedDiff ? ` (≈ ${centsToUsdDisplay(res.effectiveCentsPer1M)} / 1M)` : ''}
    </span>
  );
}

function formatCardClientRates(
  card: {
    inPerCredit: number;
    outPerCredit: number;
    cacheReadPerCredit: number;
    cacheWritePerCredit: number;
  },
  pegMicroCents: string,
): string {
  const entries: Array<[string, bigint]> = [
    ['in', tokensPerCreditToUsdPer1M(card.inPerCredit, pegMicroCents)],
    ['out', tokensPerCreditToUsdPer1M(card.outPerCredit, pegMicroCents)],
    ['cr', tokensPerCreditToUsdPer1M(card.cacheReadPerCredit, pegMicroCents)],
    ['cw', tokensPerCreditToUsdPer1M(card.cacheWritePerCredit, pegMicroCents)],
  ];
  const nonZero = entries.filter(([, cents]) => cents > 0n);
  return (nonZero.length > 0 ? nonZero : entries)
    .map(([lbl, cents]) => `${lbl} ${centsToUsdDisplay(cents)}`)
    .join(' · ');
}

function rateFieldError(rawUsd: string, pegMicroCents: string | null, allowZero = false): string | null {
  if (!rawUsd.trim() || !pegMicroCents) return null;
  const parsed = parseUsdToCents(rawUsd);
  if ('error' in parsed) return usdParseErrorMessage(parsed.error);
  const res = usdPer1MToTokensPerCredit(rawUsd, pegMicroCents, { allowZero });
  if (!('error' in res)) return null;
  if (res.error === 'EXCEEDS_PEG') return STRINGS.money.exceedsPeg;
  if (res.error === 'ZERO_RATE') return 'Enter a rate greater than $0.00.';
  return STRINGS.money.notANumber;
}

export function CreditPricingTab() {
  const uid = useId();
  const peg = useCreditPeg();
  const setPeg = useSetCreditPeg();
  const [pegValue, setPegValue] = useState('');
  const [pegEffectiveFrom, setPegEffectiveFrom] = useState(() => new Date().toISOString().slice(0, 16));
  const [pegError, setPegError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<CreditRateCardStatusENUM | ''>('');
  const rateCards = useCreditRateCards(statusFilter ? { status: statusFilter } : {});
  const createCard = useCreateCreditRateCard();
  const deleteCard = useDeleteCreditRateCard();
  const publishCard = usePublishCreditRateCard();
  const retireCard = useRetireCreditRateCard();

  const [inspectId, setInspectId] = useState<string | null>(null);
  const [cardError, setCardError] = useState<string | null>(null);

  const [slug, setSlug] = useState('');
  const [version, setVersion] = useState('1.0');
  const [llmSlug, setLlmSlug] = useState('');
  const [modelSlug, setModelSlug] = useState('');
  const [inUsd, setInUsd] = useState('');
  const [outUsd, setOutUsd] = useState('');
  const [cacheReadUsd, setCacheReadUsd] = useState('');
  const [cacheWriteUsd, setCacheWriteUsd] = useState('');
  const [targetMarkupPct, setTargetMarkupPct] = useState('50');
  const [floorMarkupPct, setFloorMarkupPct] = useState('20');
  const [rateChangeNote, setRateChangeNote] = useState('');

  const catalogModels = useCatalogModels({ enabled: true });
  const matchedModel = useMemo(
    () =>
      (catalogModels.data?.items ?? []).find(
        (m) =>
          m.slug === modelSlug.trim() &&
          (!llmSlug.trim() || m.llm?.slug === llmSlug.trim()),
      ),
    [catalogModels.data?.items, llmSlug, modelSlug],
  );
  const matchedPrices = useModelPriceHistory(
    matchedModel && !matchedModel.currentPrice ? matchedModel.id : '',
  );
  const currentCost = useMemo(
    () =>
      matchedModel?.currentPrice ??
      (matchedPrices.data?.items ?? []).find((p) => p.effectiveTo === null) ??
      null,
    [matchedModel?.currentPrice, matchedPrices.data?.items],
  );

  const defaultBounds = useMemo(() => periodBoundsUtc('month', new Date()), []);
  const [reconFrom, setReconFrom] = useState(defaultBounds.start.toISOString());
  const [reconTo, setReconTo] = useState(defaultBounds.end.toISOString());
  const [groupBy, setGroupBy] = useState<'org' | 'model' | 'period'>('model');
  const recon = useCreditReconciliation({ from: reconFrom, to: reconTo, groupBy });

  const activePegMicroCents = peg.data?.creditValueMicroCents ?? null;
  const inErr = rateFieldError(inUsd, activePegMicroCents);
  const outErr = rateFieldError(outUsd, activePegMicroCents);
  const crErr = rateFieldError(cacheReadUsd, activePegMicroCents, true);
  const cwErr = rateFieldError(cacheWriteUsd, activePegMicroCents, true);
  const hasRateError = Boolean(inErr || outErr || crErr || cwErr);

  const parsedFloorMarkup = floorMarkupPct.trim() === '' ? NaN : Number(floorMarkupPct);
  const floorBps = Number.isFinite(parsedFloorMarkup) ? markupPctToBps(parsedFloorMarkup) : 12000;
  const isBelowFloor = useMemo(() => {
    if (!currentCost || !activePegMicroCents) return false;
    const checks: Array<[string, string]> = [
      [inUsd, currentCost.inputMicroCentsPerToken],
      [outUsd, currentCost.outputMicroCentsPerToken],
      [cacheReadUsd, currentCost.cacheReadMicroCentsPerToken],
      [cacheWriteUsd, currentCost.cacheWriteMicroCentsPerToken],
    ];
    for (const [usd, costMicroStr] of checks) {
      if (!usd.trim()) continue;
      const conv = usdPer1MToTokensPerCredit(usd, activePegMicroCents);
      if ('error' in conv) continue;
      const costCents = BigInt(costMicroStr);
      if (costCents <= 0n) continue;
      if (conv.effectiveCentsPer1M * 10_000n < costCents * BigInt(floorBps)) {
        return true;
      }
    }
    return false;
  }, [currentCost, activePegMicroCents, inUsd, outUsd, cacheReadUsd, cacheWriteUsd, floorBps]);

  async function handleSetPeg(e: FormEvent) {
    e.preventDefault();
    setPegError(null);
    const parsed = parseUsdToCents(pegValue);
    if ('error' in parsed) {
      setPegError(usdParseErrorMessage(parsed.error));
      return;
    }
    if (parsed.cents < 1n) {
      setPegError(STRINGS.money.minAmount('0.01'));
      return;
    }
    try {
      await setPeg.mutateAsync({
        creditValueMicroCents: (parsed.cents * MICROS_PER_CENT).toString(),
        effectiveFrom: new Date(pegEffectiveFrom).toISOString(),
      });
      setPegValue('');
    } catch (err) {
      setPegError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  async function handleCreateCard(e: FormEvent) {
    e.preventDefault();
    setCardError(null);
    if (!activePegMicroCents) {
      setCardError(STRINGS.credits.setPegFirst);
      return;
    }
    const rIn = usdPer1MToTokensPerCredit(inUsd, activePegMicroCents);
    const rOut = usdPer1MToTokensPerCredit(outUsd, activePegMicroCents);
    const rCr = usdPer1MToTokensPerCredit(cacheReadUsd.trim() || '0.00', activePegMicroCents, { allowZero: true });
    const rCw = usdPer1MToTokensPerCredit(cacheWriteUsd.trim() || '0.00', activePegMicroCents, { allowZero: true });
    if ('error' in rIn || 'error' in rOut || 'error' in rCr || 'error' in rCw) {
      setCardError('Check client token rates above.');
      return;
    }
    const tMarkup = targetMarkupPct.trim() === '' ? NaN : Number(targetMarkupPct);
    const fMarkup = floorMarkupPct.trim() === '' ? NaN : Number(floorMarkupPct);
    if (!Number.isFinite(tMarkup) || !Number.isFinite(fMarkup)) {
      setCardError('Enter valid markup percentages.');
      return;
    }
    if (tMarkup < fMarkup) {
      setCardError('Target markup % must be greater than or equal to minimum markup %.');
      return;
    }
    try {
      await createCard.mutateAsync({
        slug: slug.trim(),
        version: version.trim(),
        llmSlug: llmSlug.trim(),
        modelSlug: modelSlug.trim(),
        inPerCredit: rIn.tokensPerCredit,
        outPerCredit: rOut.tokensPerCredit,
        cacheReadPerCredit: rCr.tokensPerCredit,
        cacheWritePerCredit: rCw.tokensPerCredit,
        marginTargetBps: markupPctToBps(tMarkup),
        marginFloorBps: markupPctToBps(fMarkup),
        rateChangeNote: rateChangeNote.trim() || undefined,
      });
      setSlug('');
      setRateChangeNote('');
    } catch (err) {
      setCardError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  async function handlePublish(id: string, revision: number) {
    setCardError(null);
    try {
      await publishCard.mutateAsync({ id, body: { expectedRevision: revision } });
    } catch (err) {
      setCardError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  async function handleRetire(id: string) {
    setCardError(null);
    try {
      await retireCard.mutateAsync(id);
    } catch (err) {
      setCardError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  async function handleDelete(id: string) {
    setCardError(null);
    try {
      await deleteCard.mutateAsync(id);
      if (inspectId === id) setInspectId(null);
    } catch (err) {
      setCardError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  const cards = rateCards.data?.items ?? [];
  const reconItems = recon.data?.items ?? [];
  const pegInputId = `${uid}-peg`;
  const inInputId = `${uid}-in`;
  const outInputId = `${uid}-out`;
  const crInputId = `${uid}-cr`;
  const cwInputId = `${uid}-cw`;

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{STRINGS.credits.pegTitle}</CardTitle>
        {peg.isPending && <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>}
        {peg.isError && (
          <p className="text-sm text-red-700" role="alert">
            {STRINGS.state.networkError}
          </p>
        )}
        {!peg.isPending && !peg.isError && (
          <div className="mb-3 text-sm">
            <p>
              {peg.data
                ? `${microCentsToUsdDisplay(peg.data.creditValueMicroCents)} / credit`
                : STRINGS.credits.noPegConfigured}
            </p>
            {peg.data && hasSubCentMicroRemainder(peg.data.creditValueMicroCents) && (
              <p className="text-xs text-amber-700">{STRINGS.credits.subCentPegNote}</p>
            )}
          </div>
        )}
        <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => void handleSetPeg(e)}>
          <div className="block w-44 text-sm">
            <label htmlFor={pegInputId} className="block">
              {STRINGS.credits.pegMicroCents}
            </label>
            <UsdInput
              id={pegInputId}
              required
              minCents={1n}
              className="mt-1"
              placeholder="0.01"
              value={pegValue}
              onChange={setPegValue}
            />
          </div>
          <label className="block text-sm">
            {STRINGS.credits.effectiveFrom}
            <input
              required
              type="datetime-local"
              className="mt-1 block h-9 rounded-md border border-zinc-300 px-3"
              value={pegEffectiveFrom}
              onChange={(e) => setPegEffectiveFrom(e.target.value)}
            />
          </label>
          <Button type="submit" disabled={setPeg.isPending || !pegValue.trim()}>
            {STRINGS.credits.setPeg}
          </Button>
        </form>
        {pegError && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {pegError}
          </p>
        )}
      </Card>

      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <CardTitle>{STRINGS.credits.rateCardsTitle}</CardTitle>
          <select
            aria-label={STRINGS.fields.status}
            className="h-9 rounded-md border border-zinc-300 px-3 text-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as CreditRateCardStatusENUM | '')}
          >
            <option value="">{STRINGS.cta.all}</option>
            <option value={CreditRateCardStatusENUM.DRAFT}>DRAFT</option>
            <option value={CreditRateCardStatusENUM.PUBLISHED}>PUBLISHED</option>
            <option value={CreditRateCardStatusENUM.RETIRED}>RETIRED</option>
          </select>
        </div>

        {!peg.isPending && !activePegMicroCents && (
          <p className="mb-3 rounded-md bg-amber-50 p-2 text-xs text-amber-800" role="status">
            {STRINGS.credits.setPegFirst}
          </p>
        )}

        <p className="mb-3 text-xs text-zinc-600">{STRINGS.credits.rateCardSlugHint}</p>

        <form className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4" onSubmit={(e) => void handleCreateCard(e)}>
          <label className="block text-xs">
            {STRINGS.credits.rateCardSlugLabel}
            <input required className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={slug} onChange={(e) => setSlug(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.credits.version}
            <input required className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={version} onChange={(e) => setVersion(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.credits.llmSlug}
            <input required className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={llmSlug} onChange={(e) => setLlmSlug(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.credits.modelSlug}
            <input required className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={modelSlug} onChange={(e) => setModelSlug(e.target.value)} />
          </label>
          <div className="block text-xs">
            <label htmlFor={inInputId} className="block">{STRINGS.credits.inPerCredit}</label>
            <UsdInput id={inInputId} required className="mt-1" value={inUsd} onChange={setInUsd} error={inErr} />
            <RatePreviewHint rawUsd={inUsd} pegMicroCents={activePegMicroCents} />
          </div>
          <div className="block text-xs">
            <label htmlFor={outInputId} className="block">{STRINGS.credits.outPerCredit}</label>
            <UsdInput id={outInputId} required className="mt-1" value={outUsd} onChange={setOutUsd} error={outErr} />
            <RatePreviewHint rawUsd={outUsd} pegMicroCents={activePegMicroCents} />
          </div>
          <div className="block text-xs">
            <label htmlFor={crInputId} className="block">{STRINGS.credits.cacheReadPerCredit}</label>
            <UsdInput id={crInputId} className="mt-1" value={cacheReadUsd} onChange={setCacheReadUsd} error={crErr} />
            <RatePreviewHint rawUsd={cacheReadUsd} pegMicroCents={activePegMicroCents} />
          </div>
          <div className="block text-xs">
            <label htmlFor={cwInputId} className="block">{STRINGS.credits.cacheWritePerCredit}</label>
            <UsdInput id={cwInputId} className="mt-1" value={cacheWriteUsd} onChange={setCacheWriteUsd} error={cwErr} />
            <RatePreviewHint rawUsd={cacheWriteUsd} pegMicroCents={activePegMicroCents} />
          </div>
          <label className="block text-xs">
            {STRINGS.credits.marginTargetBps}
            <input required inputMode="decimal" className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={targetMarkupPct} onChange={(e) => setTargetMarkupPct(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.credits.marginFloorBps}
            <input required inputMode="decimal" className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={floorMarkupPct} onChange={(e) => setFloorMarkupPct(e.target.value)} />
          </label>
          <label className="col-span-2 block text-xs">
            {STRINGS.credits.rateChangeNote}
            <input className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={rateChangeNote} onChange={(e) => setRateChangeNote(e.target.value)} />
          </label>
          {isBelowFloor && (
            <p role="status" className="col-span-2 rounded-md bg-amber-50 p-2 text-xs text-amber-800 sm:col-span-4">
              {STRINGS.credits.belowFloorWarning}
            </p>
          )}
          <div className="col-span-2 sm:col-span-4">
            <Button type="submit" disabled={createCard.isPending || !activePegMicroCents || hasRateError}>
              {STRINGS.credits.createDraft}
            </Button>
          </div>
        </form>

        {cardError && (
          <p role="alert" className="mb-3 text-sm text-red-700">
            {cardError}
          </p>
        )}
        {rateCards.isPending && <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>}
        {rateCards.isError && (
          <p className="text-sm text-red-700" role="alert">
            {STRINGS.state.networkError}
          </p>
        )}
        {!rateCards.isPending && !rateCards.isError && cards.length === 0 && (
          <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
        )}
        {cards.length > 0 && (
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th scope="col">{STRINGS.fields.slug}</th>
                <th scope="col">{STRINGS.fields.model}</th>
                <th scope="col">Client rates ($ / 1M)</th>
                <th scope="col">{STRINGS.fields.status}</th>
                <th scope="col" className="text-right">{STRINGS.credits.blendedMargin}</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {cards.map((c) => (
                <tr key={c.id} className="border-t border-zinc-200">
                  <td className="py-1 font-medium">
                    {c.slug}@{c.version}
                  </td>
                  <td>
                    {c.llmSlug}/{c.modelSlug}
                  </td>
                  <td className="text-xs text-zinc-600">
                    {activePegMicroCents
                      ? formatCardClientRates(c, activePegMicroCents)
                      : `in ${c.inPerCredit} · out ${c.outPerCredit} tok/cr`}
                  </td>
                  <td>{c.status}</td>
                  <td className="text-right">{formatMarginReadout(c.computedBlendedMarginBps)}</td>
                  <td className="py-1 text-right">
                    <div className="inline-flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        type="button"
                        onClick={() => setInspectId(inspectId === c.id ? null : c.id)}
                      >
                        {inspectId === c.id ? STRINGS.credits.hideMargin : STRINGS.credits.marginReadout}
                      </Button>
                      {c.status === CreditRateCardStatusENUM.DRAFT && (
                        <>
                          <Button size="sm" type="button" onClick={() => void handlePublish(c.id, c.revision)}>
                            {STRINGS.credits.publish}
                          </Button>
                          <Button size="sm" variant="danger" type="button" onClick={() => void handleDelete(c.id)}>
                            {STRINGS.cta.delete}
                          </Button>
                        </>
                      )}
                      {c.status === CreditRateCardStatusENUM.PUBLISHED && (
                        <Button size="sm" variant="secondary" type="button" onClick={() => void handleRetire(c.id)}>
                          {STRINGS.credits.retire}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
        {inspectId && (
          <div className="mt-3">
            <MarginReadoutPanel rateCardId={inspectId} />
          </div>
        )}
      </Card>

      <Card>
        <CardTitle>{STRINGS.credits.reconciliationTitle}</CardTitle>
        <div className="mb-3 flex flex-wrap items-end gap-3">
          <label className="block text-xs">
            {STRINGS.fields.from}
            <input className="mt-1 block h-9 rounded-md border border-zinc-300 px-2 text-sm" value={reconFrom} onChange={(e) => setReconFrom(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.fields.to}
            <input className="mt-1 block h-9 rounded-md border border-zinc-300 px-2 text-sm" value={reconTo} onChange={(e) => setReconTo(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.credits.groupBy}
            <select
              className="mt-1 block h-9 rounded-md border border-zinc-300 px-2 text-sm"
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value as 'org' | 'model' | 'period')}
            >
              <option value="model">model</option>
              <option value="org">org</option>
              <option value="period">period</option>
            </select>
          </label>
        </div>
        {recon.isPending && <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>}
        {recon.isError && (
          <p className="text-sm text-red-700" role="alert">
            {STRINGS.state.networkError}
          </p>
        )}
        {!recon.isPending && !recon.isError && reconItems.length === 0 && (
          <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
        )}
        {reconItems.length > 0 && (
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th scope="col">{groupBy}</th>
                <th scope="col" className="text-right">{STRINGS.usage.eventCount}</th>
                <th scope="col" className="text-right">{STRINGS.usage.creditsUsed}</th>
                <th scope="col" className="text-right">{STRINGS.credits.revenue}</th>
                <th scope="col" className="text-right">{STRINGS.credits.providerCost}</th>
                <th scope="col" className="text-right">{STRINGS.credits.realizedMargin}</th>
              </tr>
            </thead>
            <tbody>
              {reconItems.map((r) => (
                <tr key={r.key} className="border-t border-zinc-200">
                  <td className="py-1 font-medium">{r.key}</td>
                  <td className="text-right">{r.eventCount}</td>
                  <td className="text-right">{formatCredits({ microCredits: r.totalCreditsMicro })}</td>
                  <td className="text-right">{microCentsToUsdDisplay(r.revenueMicroCents)}</td>
                  <td className="text-right">{microCentsToUsdDisplay(r.costMicroCents)}</td>
                  <td className="text-right">{formatMarginReadout(r.realizedMarginBps)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </Card>
    </div>
  );
}
