import { useState } from 'react';
import { useParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { useSetModelPrice } from '../../../../hooks/admin/useSetModelPrice';
import { useModelPriceHistory } from '../../../../hooks/admin/useModelPriceHistory';
import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';
import {
  hasSubCentMicroRemainder,
  microCentsPerTokenToUsdPer1MDisplay,
  microCentsToUsdDisplay,
  parseUsdToCents,
  usdPer1MToMicroCentsPerToken,
  usdToMicroCentsString,
} from '../../../../money/usdConfig';
import { Card, CardTitle } from '../../../shared/ui/Card';
import { Button } from '../../../shared/ui/Button';
import { STRINGS } from '../../../../strings';
import type { SetModelPriceDTO } from '../../../../types';

// Price dates are ISO-8601 at midnight UTC; the yyyy-MM-dd is the first 10 chars.
function formatDate(iso: string): string {
  const datePart = iso.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(datePart) ? datePart : iso;
}

function historyErrorMessage(err: unknown): string {
  const parsed = parseTokenSvcError(err);
  if (parsed.status === null) return STRINGS.state.networkError;
  return parsed.message || STRINGS.state.networkError;
}

function validateUsdField(value: string | undefined, required: boolean): string | true {
  const raw = value ?? '';
  if (raw.trim() === '') return required ? STRINGS.money.required : true;
  const parsed = parseUsdToCents(raw);
  if ('error' in parsed) {
    if (parsed.error === 'TOO_MANY_DECIMALS') return STRINGS.money.tooManyDecimals;
    if (parsed.error === 'NEGATIVE') return STRINGS.money.nonNegative;
    return STRINGS.money.notANumber;
  }
  return true;
}

function formatAudioRate(raw: string | null | undefined): string {
  const val = raw ?? '0';
  const prefix = hasSubCentMicroRemainder(val) ? '≈ ' : '';
  return `${prefix}${microCentsToUsdDisplay(val)} / sec`;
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
  // omits, so a rate left blank here is sent as the current one verbatim.
  const speechPriceFields = [
    { field: 'audioSecondMicroCents' as const, label: STRINGS.fields.priceAudioSecond },
    { field: 'charMicroCents' as const, label: STRINGS.fields.priceChar },
  ] as const;
  const history = useModelPriceHistory(modelId);
  const setPrice = useSetModelPrice(modelId);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<SetModelPriceDTO>({
    mode: 'onChange',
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
    const inMicro = usdPer1MToMicroCentsPerToken(vals.inputMicroCentsPerToken);
    const outMicro = usdPer1MToMicroCentsPerToken(vals.outputMicroCentsPerToken);
    const cwMicro = usdPer1MToMicroCentsPerToken(vals.cacheWriteMicroCentsPerToken);
    const crMicro = usdPer1MToMicroCentsPerToken(vals.cacheReadMicroCentsPerToken);
    if (!inMicro || !outMicro || !cwMicro || !crMicro) {
      setSubmitError(STRINGS.money.notANumber);
      return;
    }
    const audioMicro = vals.audioSecondMicroCents?.trim()
      ? usdToMicroCentsString(vals.audioSecondMicroCents)
      : currentSpeechRates.audioSecondMicroCents;
    const charMicro = vals.charMicroCents?.trim()
      ? usdPer1MToMicroCentsPerToken(vals.charMicroCents)
      : currentSpeechRates.charMicroCents;
    if (audioMicro === null || charMicro === null) {
      setSubmitError(STRINGS.money.notANumber);
      return;
    }
    try {
      await setPrice.mutateAsync({
        inputMicroCentsPerToken: inMicro,
        outputMicroCentsPerToken: outMicro,
        cacheWriteMicroCentsPerToken: cwMicro,
        cacheReadMicroCentsPerToken: crMicro,
        audioSecondMicroCents: audioMicro,
        charMicroCents: charMicro,
      });
      form.reset();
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
                    <td className="text-right">{microCentsPerTokenToUsdPer1MDisplay(p.inputMicroCentsPerToken)}</td>
                    <td className="text-right">{microCentsPerTokenToUsdPer1MDisplay(p.outputMicroCentsPerToken)}</td>
                    <td className="text-right">{microCentsPerTokenToUsdPer1MDisplay(p.cacheWriteMicroCentsPerToken)}</td>
                    <td className="text-right">{microCentsPerTokenToUsdPer1MDisplay(p.cacheReadMicroCentsPerToken)}</td>
                    <td className="text-right">{formatAudioRate(p.audioSecondMicroCents)}</td>
                    <td className="text-right">{microCentsPerTokenToUsdPer1MDisplay(p.charMicroCents ?? '0')}</td>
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
              <div className="relative mt-1 flex items-center">
                <span aria-hidden="true" className="pointer-events-none absolute left-2.5 select-none text-sm text-zinc-500">$</span>
                <input
                  id={field}
                  className="box-border block h-9 w-full rounded-md border border-zinc-300 pl-6 pr-3"
                  inputMode="decimal"
                  placeholder="0.00"
                  aria-label={label}
                  {...form.register(field, {
                    validate: (v) => validateUsdField(v, true),
                  })}
                />
              </div>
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
              <div className="relative mt-1 flex items-center">
                <span aria-hidden="true" className="pointer-events-none absolute left-2.5 select-none text-sm text-zinc-500">$</span>
                <input
                  id={field}
                  className="box-border block h-9 w-full rounded-md border border-zinc-300 pl-6 pr-3"
                  inputMode="decimal"
                  aria-label={label}
                  placeholder={
                    history.isSuccess
                      ? STRINGS.catalog.keepsCurrentRate(
                          field === 'audioSecondMicroCents'
                            ? formatAudioRate(currentSpeechRates[field])
                            : microCentsPerTokenToUsdPer1MDisplay(currentSpeechRates[field]),
                        )
                      : undefined
                  }
                  {...form.register(field, {
                    validate: (v) => validateUsdField(v, false),
                  })}
                />
              </div>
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
