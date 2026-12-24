import { useState } from 'react';
import { useParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { useSetModelPrice } from '../../../../hooks/admin/useSetModelPrice';
import { useModelPriceHistory } from '../../../../hooks/admin/useModelPriceHistory';
import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';
import { Card, CardTitle } from '../../../shared/ui/Card';
import { Button } from '../../../shared/ui/Button';
import { STRINGS } from '../../../../strings';
import type { SetModelPriceDTO } from '../../../../types';

// Price dates are ISO-8601 at midnight UTC; the yyyy-MM-dd is the first 10 chars.
// Slicing the string (rather than Date-based formatting) avoids the local-timezone
// off-by-one that would flip the date for westward users on midnight-UTC values.
function formatDate(iso: string): string {
  const datePart = iso.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(datePart) ? datePart : iso;
}

// A failed price-history load is either a real backend error (403/404/500 with a message
// body — an HTTP status is present) or a genuine connectivity failure (no HTTP response,
// status === null). Surface the parsed backend message in the former case; fall back to
// the generic network-error copy only for a true network failure. Previously this branch
// unconditionally rendered networkError, misattributing a 403/404/500 as a connectivity error.
function historyErrorMessage(err: unknown): string {
  const parsed = parseTokenSvcError(err);
  if (parsed.status === null) return STRINGS.state.networkError;
  return parsed.message || STRINGS.state.networkError;
}

export function ModelDetailView() {
  const { modelId } = useParams<{ modelId: string }>();

  if (!modelId) {
    return <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>;
  }

  return <ModelDetailViewInner modelId={modelId} />;
}

function ModelDetailViewInner({ modelId }: { modelId: string }) {
  const priceFields = [
    { field: 'inputMicroCentsPerToken' as const, label: STRINGS.fields.priceIn },
    { field: 'outputMicroCentsPerToken' as const, label: STRINGS.fields.priceOut },
    { field: 'cacheWriteMicroCentsPerToken' as const, label: STRINGS.fields.priceCacheWrite },
    { field: 'cacheReadMicroCentsPerToken' as const, label: STRINGS.fields.priceCacheRead },
  ] as const;

  // token-svc closes the current price and stores 0 for a speech rate the request
  // omits, so a rate left blank here is sent as the current one, never dropped.
  const speechPriceFields = [
    { field: 'audioSecondMicroCents' as const, label: STRINGS.fields.priceAudioSecond },
    { field: 'charMicroCents' as const, label: STRINGS.fields.priceChar },
  ] as const;
  const history = useModelPriceHistory(modelId);
  const setPrice = useSetModelPrice(modelId);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<SetModelPriceDTO>({
    mode: 'onChange',
    // Micro-cents default to '' (not '0') so the `required` rule keeps Submit DISABLED
    // both on first render and after the post-save form.reset() — the admin must
    // explicitly enter each price. Defaulting to '0' made all-zeros a valid, submittable
    // state, so an accidental 2nd click after a save POSTed a zero current price.
    defaultValues: {
      inputMicroCentsPerToken: '',
      outputMicroCentsPerToken: '',
      cacheWriteMicroCentsPerToken: '',
      cacheReadMicroCentsPerToken: '',
      audioSecondMicroCents: '',
      charMicroCents: '',
    },
  });

  const priceRows = history.data?.items ?? [];
  const currentPrice = priceRows.find((p) => p.effectiveTo === null);
  const currentSpeechRates = {
    audioSecondMicroCents: currentPrice?.audioSecondMicroCents ?? '0',
    charMicroCents: currentPrice?.charMicroCents ?? '0',
  };

  const onSubmit = form.handleSubmit(async (vals) => {
    setSubmitError(null);
    try {
      await setPrice.mutateAsync({
        ...vals,
        audioSecondMicroCents: vals.audioSecondMicroCents || currentSpeechRates.audioSecondMicroCents,
        charMicroCents: vals.charMicroCents || currentSpeechRates.charMicroCents,
      });
      form.reset(); // intentional: clear the form for the next price entry (history table refreshes via invalidation)
    } catch (err) {
      setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{STRINGS.catalog.priceHistory}</CardTitle>
        {history.isPending && <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>}
        {history.isError && <p className="text-sm text-red-700" role="alert">{historyErrorMessage(history.error)}</p>}
        {!history.isPending && !history.isError && priceRows.length === 0 && (
          <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
        )}
        {!history.isPending && !history.isError && priceRows.length > 0 && (
          <>
            <p className="mb-1 text-xs text-zinc-500">
              {STRINGS.fields.in} = {STRINGS.fields.priceIn},&nbsp;
              {STRINGS.fields.out} = {STRINGS.fields.priceOut},&nbsp;
              {STRINGS.fields.cw} = {STRINGS.fields.priceCacheWrite},&nbsp;
              {STRINGS.fields.cr} = {STRINGS.fields.priceCacheRead},&nbsp;
              {STRINGS.fields.as} = {STRINGS.fields.priceAudioSecond},&nbsp;
              {STRINGS.fields.ch} = {STRINGS.fields.priceChar}
            </p>
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-zinc-500">
                <tr>
                  <th scope="col">{STRINGS.fields.from}</th>
                  <th scope="col">{STRINGS.fields.to}</th>
                  <th scope="col" className="text-right" title={STRINGS.fields.priceIn}>{STRINGS.fields.in}</th>
                  <th scope="col" className="text-right" title={STRINGS.fields.priceOut}>{STRINGS.fields.out}</th>
                  <th scope="col" className="text-right" title={STRINGS.fields.priceCacheWrite}>{STRINGS.fields.cw}</th>
                  <th scope="col" className="text-right" title={STRINGS.fields.priceCacheRead}>{STRINGS.fields.cr}</th>
                  <th scope="col" className="text-right" title={STRINGS.fields.priceAudioSecond}>{STRINGS.fields.as}</th>
                  <th scope="col" className="text-right" title={STRINGS.fields.priceChar}>{STRINGS.fields.ch}</th>
                </tr>
              </thead>
              <tbody>
                {priceRows.map((p) => (
                  <tr key={p.id} className="border-t border-zinc-200">
                    <td className="py-1">{formatDate(p.effectiveFrom)}</td>
                    <td>{p.effectiveTo ? formatDate(p.effectiveTo) : STRINGS.catalog.current}</td>
                    <td className="text-right">{p.inputMicroCentsPerToken}{STRINGS.catalog.microCents}</td>
                    <td className="text-right">{p.outputMicroCentsPerToken}{STRINGS.catalog.microCents}</td>
                    <td className="text-right">{p.cacheWriteMicroCentsPerToken}{STRINGS.catalog.microCents}</td>
                    <td className="text-right">{p.cacheReadMicroCentsPerToken}{STRINGS.catalog.microCents}</td>
                    <td className="text-right">{p.audioSecondMicroCents ?? '0'}{STRINGS.catalog.microCents}</td>
                    <td className="text-right">{p.charMicroCents ?? '0'}{STRINGS.catalog.microCents}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </Card>
      <Card>
        <CardTitle>{STRINGS.cta.newPrice}</CardTitle>
        <form className="grid grid-cols-2 gap-3" onSubmit={onSubmit}>
          {priceFields.map(({ field, label }) => (
            <label key={field} className="block text-sm">
              {label}
              <input
                id={field}
                className="mt-1 block w-full h-9 rounded-md border border-zinc-300 px-3"
                inputMode="numeric"
                aria-label={label}
                {...form.register(field, {
                  required: STRINGS.money.required,
                  pattern: { value: /^\d+$/, message: STRINGS.money.wholeNumber },
                })}
              />
              {form.formState.errors[field] && (
                <span className="mt-1 block text-xs text-red-700" role="alert">
                  {form.formState.errors[field]?.message}
                </span>
              )}
            </label>
          ))}
          {speechPriceFields.map(({ field, label }) => (
            <label key={field} className="block text-sm">
              {label}
              <input
                id={field}
                className="mt-1 block w-full h-9 rounded-md border border-zinc-300 px-3"
                inputMode="numeric"
                aria-label={label}
                placeholder={history.isSuccess ? STRINGS.catalog.keepsCurrentRate(currentSpeechRates[field]) : undefined}
                {...form.register(field, { pattern: { value: /^\d+$/, message: STRINGS.money.wholeNumber } })}
              />
              {form.formState.errors[field] && (
                <span className="mt-1 block text-xs text-red-700" role="alert">
                  {form.formState.errors[field]?.message}
                </span>
              )}
            </label>
          ))}
          <div className="col-span-2">
            <Button type="submit" disabled={setPrice.isPending || !form.formState.isValid || !history.isSuccess || history.isFetching}>
              {STRINGS.cta.setPrice}
            </Button>
          </div>
        </form>
        {submitError && <p role="alert" className="mt-2 text-sm text-red-700">{submitError}</p>}
      </Card>
    </div>
  );
}
