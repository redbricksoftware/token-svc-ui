import { useMemo, useState, type FormEvent } from 'react';
import { useCreditPeg } from '../../../../hooks/admin/useCreditPeg';
import { useSetCreditPeg } from '../../../../hooks/admin/useSetCreditPeg';
import { useCreditRateCards } from '../../../../hooks/admin/useCreditRateCards';
import { useCreateCreditRateCard } from '../../../../hooks/admin/useCreateCreditRateCard';
import { useDeleteCreditRateCard } from '../../../../hooks/admin/useDeleteCreditRateCard';
import { usePublishCreditRateCard } from '../../../../hooks/admin/usePublishCreditRateCard';
import { useRetireCreditRateCard } from '../../../../hooks/admin/useRetireCreditRateCard';
import { useCreditRateCardMarginReadout } from '../../../../hooks/admin/useCreditRateCardMarginReadout';
import { useCreditReconciliation } from '../../../../hooks/admin/useCreditReconciliation';
import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';
import { periodBoundsUtc } from '../../../../period/periodBoundsUtc';
import { formatCredits } from '../../../../money/formatCredits';
import { CreditRateCardStatusENUM } from '../../../../types';
import { Card, CardTitle } from '../../../shared/ui/Card';
import { Button } from '../../../shared/ui/Button';
import { STRINGS } from '../../../../strings';

function formatBpsPercent(bps: number | null): string {
  if (bps === null) return '—';
  return `${(bps / 100).toFixed(1)}%`;
}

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
      <div className="mb-2 flex items-center gap-2">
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
          {STRINGS.credits.blendedMargin}: {formatBpsPercent(d.blendedMarginBps)}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div>
          <span className="text-zinc-500">{STRINGS.fields.in}:</span> {formatBpsPercent(d.perTypeMarginBps.input)}
        </div>
        <div>
          <span className="text-zinc-500">{STRINGS.fields.out}:</span> {formatBpsPercent(d.perTypeMarginBps.output)}
        </div>
        <div>
          <span className="text-zinc-500">{STRINGS.fields.cr}:</span> {formatBpsPercent(d.perTypeMarginBps.cacheRead)}
        </div>
        <div>
          <span className="text-zinc-500">{STRINGS.fields.cw}:</span> {formatBpsPercent(d.perTypeMarginBps.cacheWrite)}
        </div>
      </div>
    </div>
  );
}

export function CreditPricingTab() {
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
  const [inPerCredit, setInPerCredit] = useState('');
  const [outPerCredit, setOutPerCredit] = useState('');
  const [cacheReadPerCredit, setCacheReadPerCredit] = useState('');
  const [cacheWritePerCredit, setCacheWritePerCredit] = useState('');
  const [marginTargetBps, setMarginTargetBps] = useState('15000');
  const [marginFloorBps, setMarginFloorBps] = useState('12000');
  const [rateChangeNote, setRateChangeNote] = useState('');

  const defaultBounds = useMemo(() => periodBoundsUtc('month', new Date()), []);
  const [reconFrom, setReconFrom] = useState(defaultBounds.start.toISOString());
  const [reconTo, setReconTo] = useState(defaultBounds.end.toISOString());
  const [groupBy, setGroupBy] = useState<'org' | 'model' | 'period'>('model');
  const recon = useCreditReconciliation({ from: reconFrom, to: reconTo, groupBy });

  async function handleSetPeg(e: FormEvent) {
    e.preventDefault();
    setPegError(null);
    try {
      await setPeg.mutateAsync({
        creditValueMicroCents: pegValue.trim(),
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
    try {
      await createCard.mutateAsync({
        slug: slug.trim(),
        version: version.trim(),
        llmSlug: llmSlug.trim(),
        modelSlug: modelSlug.trim(),
        inPerCredit: Number(inPerCredit),
        outPerCredit: Number(outPerCredit),
        cacheReadPerCredit: Number(cacheReadPerCredit),
        cacheWritePerCredit: Number(cacheWritePerCredit),
        marginTargetBps: Number(marginTargetBps),
        marginFloorBps: Number(marginFloorBps),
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
          <p className="mb-3 text-sm">
            {peg.data ? `${peg.data.creditValueMicroCents} ${STRINGS.catalog.microCents}` : STRINGS.credits.noPegConfigured}
          </p>
        )}
        <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => void handleSetPeg(e)}>
          <label className="block text-sm">
            {STRINGS.credits.pegMicroCents}
            <input
              required
              inputMode="numeric"
              className="mt-1 block h-9 rounded-md border border-zinc-300 px-3"
              value={pegValue}
              onChange={(e) => setPegValue(e.target.value)}
            />
          </label>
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

        <form className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4" onSubmit={(e) => void handleCreateCard(e)}>
          <label className="block text-xs">
            {STRINGS.fields.slug}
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
          <label className="block text-xs">
            {STRINGS.credits.inPerCredit}
            <input required inputMode="numeric" className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={inPerCredit} onChange={(e) => setInPerCredit(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.credits.outPerCredit}
            <input required inputMode="numeric" className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={outPerCredit} onChange={(e) => setOutPerCredit(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.credits.cacheReadPerCredit}
            <input required inputMode="numeric" className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={cacheReadPerCredit} onChange={(e) => setCacheReadPerCredit(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.credits.cacheWritePerCredit}
            <input required inputMode="numeric" className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={cacheWritePerCredit} onChange={(e) => setCacheWritePerCredit(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.credits.marginTargetBps}
            <input required inputMode="numeric" className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={marginTargetBps} onChange={(e) => setMarginTargetBps(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.credits.marginFloorBps}
            <input required inputMode="numeric" className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={marginFloorBps} onChange={(e) => setMarginFloorBps(e.target.value)} />
          </label>
          <label className="col-span-2 block text-xs">
            {STRINGS.credits.rateChangeNote}
            <input className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={rateChangeNote} onChange={(e) => setRateChangeNote(e.target.value)} />
          </label>
          <div className="col-span-2 sm:col-span-4">
            <Button type="submit" disabled={createCard.isPending}>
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
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th scope="col">{STRINGS.fields.slug}</th>
                <th scope="col">{STRINGS.fields.model}</th>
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
                  <td>{c.status}</td>
                  <td className="text-right">{formatBpsPercent(c.computedBlendedMarginBps)}</td>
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
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th scope="col">{groupBy}</th>
                <th scope="col" className="text-right">{STRINGS.usage.eventCount}</th>
                <th scope="col" className="text-right">{STRINGS.usage.creditsUsed}</th>
                <th scope="col" className="text-right">{STRINGS.credits.revenue} <span className="normal-case">({STRINGS.catalog.microCents})</span></th>
                <th scope="col" className="text-right">{STRINGS.credits.providerCost} <span className="normal-case">({STRINGS.catalog.microCents})</span></th>
                <th scope="col" className="text-right">{STRINGS.credits.realizedMargin}</th>
              </tr>
            </thead>
            <tbody>
              {reconItems.map((r) => (
                <tr key={r.key} className="border-t border-zinc-200">
                  <td className="py-1 font-medium">{r.key}</td>
                  <td className="text-right">{r.eventCount}</td>
                  <td className="text-right">{formatCredits({ microCredits: r.totalCreditsMicro })}</td>
                  <td className="text-right">{r.revenueMicroCents}</td>
                  <td className="text-right">{r.costMicroCents}</td>
                  <td className="text-right">{formatBpsPercent(r.realizedMarginBps)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
