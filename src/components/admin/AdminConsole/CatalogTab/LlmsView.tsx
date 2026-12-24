import { type FormEvent, useState } from 'react';
import { useCatalogLlms } from '../../../../hooks/admin/useCatalogLlms';
import { useCreateLlm } from '../../../../hooks/admin/useCreateLlm';
import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';
import { Card, CardTitle } from '../../../shared/ui/Card';
import { Button } from '../../../shared/ui/Button';
import { STRINGS } from '../../../../strings';

export function LlmsView() {
  const llms = useCatalogLlms();
  const create = useCreateLlm();
  const [slug, setSlug] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const rows = llms.data?.items ?? [];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!slug.trim() || !displayName.trim()) return;
    setSubmitError(null);
    try {
      await create.mutateAsync({ slug: slug.trim(), displayName: displayName.trim() });
      setSlug('');
      setDisplayName('');
    } catch (err) {
      setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  };

  return (
    <Card>
      <CardTitle>{STRINGS.catalog.llmsTitle}</CardTitle>
      <form className="mb-4 flex gap-2" onSubmit={handleSubmit}>
        <input
          className="h-9 w-32 rounded-md border border-zinc-300 px-3 text-sm"
          placeholder={STRINGS.placeholders.slug}
          aria-label={STRINGS.fields.slug}
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
        />
        <input
          className="h-9 flex-1 rounded-md border border-zinc-300 px-3 text-sm"
          placeholder={STRINGS.placeholders.displayName}
          aria-label={STRINGS.fields.displayName}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />
        <Button type="submit" disabled={create.isPending || !slug.trim() || !displayName.trim()}>
          {STRINGS.cta.addLlm}
        </Button>
      </form>
      {submitError && <p role="alert" className="mb-2 text-sm text-red-700">{submitError}</p>}
      {llms.isPending && <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>}
      {llms.isError && <p className="text-sm text-red-700" role="alert">{STRINGS.state.networkError}</p>}
      {!llms.isPending && !llms.isError && rows.length === 0 && (
        <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
      )}
      {!llms.isPending && !llms.isError && rows.length > 0 && (
        <ul className="divide-y divide-zinc-200">
          {rows.map((l) => (
            <li key={l.id} className="py-2 text-sm">
              <code className="text-xs">{l.slug}</code> · {l.displayName}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
