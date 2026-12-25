import { type FormEvent, useState } from 'react';
import { NavLink } from 'react-router';
import { useCatalogLlms } from '../../../../hooks/admin/useCatalogLlms';
import { useCatalogModels } from '../../../../hooks/admin/useCatalogModels';
import { useCreateModel } from '../../../../hooks/admin/useCreateModel';
import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';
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
          {modelRows.map((m) => (
            <li key={m.id} className="py-2">
              <NavLink to={`${basePath}/models/${m.id}`} className="text-sm hover:underline">
                <code className="text-xs">{m.slug}</code> · {m.displayName}
              </NavLink>
              {!m.isActive && <span className="ml-2 text-xs text-zinc-500">{STRINGS.state.retired}</span>}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
