import { type FormEvent, useState } from 'react';
import { NavLink } from 'react-router';
import { useCatalogLlms } from '../../../../hooks/admin/useCatalogLlms';
import { useCatalogModels } from '../../../../hooks/admin/useCatalogModels';
import { useCreateModel } from '../../../../hooks/admin/useCreateModel';
import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';
import { centsToUsdDisplay, isZeroMicroCents, microCentsToUsdDisplay } from '../../../../money/usdConfig';
import { Card, CardTitle } from '../../../shared/ui/Card';
import { Button } from '../../../shared/ui/Button';
import { STRINGS } from '../../../../strings';

export function ModelsView({ basePath }: { basePath: string }) {
  const llms = useCatalogLlms();
  const [filter, setFilter] = useState<string | undefined>(undefined);
  // The admin catalog browser intentionally lists EVERY model when no provider
  // filter is selected (the "All" tab), so it opts into the unfiltered fetch.
  // useCatalogModels otherwise gates on `llm` by default (roulette 1-6b).
  const models = useCatalogModels({ llm: filter, enabled: true });

  const create = useCreateModel();
  const [llmSlug, setLlmSlug] = useState('');
  const [slug, setSlug] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    try {
      await create.mutateAsync({ llmSlug, slug, displayName });
      setLlmSlug(filter ?? '');
      setSlug('');
      setDisplayName('');
    } catch (err) {
      setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  };

  const modelRows = models.data?.items ?? [];
  const llmById = new Map((llms.data?.items ?? []).map((l) => [l.id, l]));

  function formatVendorPrice(price: NonNullable<(typeof modelRows)[number]['currentPrice']>): string {
    const tokenEntries: Array<[string, string]> = [
      ['in', price.inputMicroCentsPerToken],
      ['out', price.outputMicroCentsPerToken],
      ['cr', price.cacheReadMicroCentsPerToken],
      ['cw', price.cacheWriteMicroCentsPerToken],
    ];
    const nonZero = tokenEntries.filter(([, val]) => !isZeroMicroCents(val));
    const parts = (nonZero.length > 0 ? nonZero : tokenEntries).map(
      ([lbl, val]) => `${lbl} ${centsToUsdDisplay(val)}`,
    );
    let summary = `${parts.join(' · ')} / 1M`;
    const extras: string[] = [];
    if (price.audioSecondMicroCents && price.audioSecondMicroCents !== '0') {
      extras.push(`audio ${microCentsToUsdDisplay(price.audioSecondMicroCents)}/s`);
    }
    if (price.charMicroCents && price.charMicroCents !== '0') {
      extras.push(`chars ${centsToUsdDisplay(price.charMicroCents)}/1M`);
    }
    if (extras.length > 0) summary += ` · ${extras.join(' · ')}`;
    return summary;
  }

  return (
    <Card>
      <CardTitle>{STRINGS.catalog.modelsTitle}</CardTitle>
      <div className="mb-3 flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={!filter ? 'primary' : 'ghost'}
          onClick={() => {
            setFilter(undefined);
            setLlmSlug('');
          }}
        >
          {STRINGS.cta.all}
        </Button>
        {llms.data?.items.map((l) => (
          <Button
            key={l.id}
            size="sm"
            variant={filter === l.slug ? 'primary' : 'ghost'}
            onClick={() => {
              setFilter(l.slug);
              setLlmSlug(l.slug);
            }}
          >
            {l.displayName}
          </Button>
        ))}
      </div>
      <form className="mb-4 grid grid-cols-4 gap-2" onSubmit={handleSubmit}>
        <select
          className="h-9 rounded-md border border-zinc-300 px-3 text-sm"
          aria-label={STRINGS.fields.model}
          value={llmSlug}
          onChange={(e) => setLlmSlug(e.target.value)}
        >
          <option value="">{STRINGS.catalog.pickLlm}</option>
          {llms.data?.items.map((l) => <option key={l.id} value={l.slug}>{l.displayName}</option>)}
        </select>
        <input
          className="h-9 rounded-md border border-zinc-300 px-3 text-sm"
          placeholder={STRINGS.placeholders.slug}
          aria-label={STRINGS.fields.slug}
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
        />
        <input
          className="h-9 rounded-md border border-zinc-300 px-3 text-sm"
          placeholder={STRINGS.placeholders.displayName}
          aria-label={STRINGS.fields.displayName}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />
        <Button type="submit" disabled={create.isPending || !llmSlug || !slug || !displayName}>
          {STRINGS.cta.addModel}
        </Button>
      </form>
      {submitError && <p role="alert" className="mb-2 text-sm text-red-700">{submitError}</p>}
      {models.isPending && <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>}
      {models.isError && <p className="text-sm text-red-700" role="alert">{STRINGS.state.networkError}</p>}
      {!models.isPending && !models.isError && modelRows.length === 0 && (
        <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
      )}
      {!models.isPending && !models.isError && modelRows.length > 0 && (
        <ul className="divide-y divide-zinc-200">
          {modelRows.map((m) => {
            const providerLabel =
              m.llm?.displayName ?? llmById.get((m as { llmId?: string }).llmId ?? '')?.displayName;
            return (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div className="flex flex-wrap items-center gap-2">
                  {providerLabel && (
                    <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600">
                      {providerLabel}
                    </span>
                  )}
                  <NavLink to={`${basePath}/models/${m.id}`} className="text-sm hover:underline">
                    <code className="text-xs">{m.slug}</code> · {m.displayName}
                  </NavLink>
                  {!m.isActive && <span className="text-xs text-zinc-500">{STRINGS.state.retired}</span>}
                </div>
                <span className="text-xs text-zinc-600">
                  {m.currentPrice ? formatVendorPrice(m.currentPrice) : (
                    <span className="text-zinc-400">No vendor cost</span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
