import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useOrgWebhooks } from '../../../../../hooks/admin/useOrgWebhooks';
import { useUpdateOrgWebhooks } from '../../../../../hooks/admin/useUpdateOrgWebhooks';
import {
  useOrgWebhookDeliveriesInfinite,
  useReplayOrgWebhookDelivery,
  useTestOrgWebhook,
} from '../../../../../hooks/admin/useOrgWebhookDeliveries';
import { LoadMore } from '../../../../shared/LoadMore';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { Button } from '../../../../shared/ui/Button';
import { STRINGS } from '../../../../../strings';
import { parseTokenSvcError } from '../../../../../errors/parseTokenSvcError';
import {
  WebhookDeliveryStatusENUM,
  WebhookEventTypeENUM,
  type UpdateOrgWebhooksDTO,
} from '../../../../../types';

const ALL_ALERT_EVENTS = Object.values(WebhookEventTypeENUM).filter(
  (e) => e !== WebhookEventTypeENUM.WEBHOOK_TEST,
);

export function WebhooksSubTab({ orgId }: { orgId: string }) {
  const cfg = useOrgWebhooks(orgId);
  const update = useUpdateOrgWebhooks(orgId);
  const deliveries = useOrgWebhookDeliveriesInfinite(orgId);
  const replay = useReplayOrgWebhookDelivery(orgId);
  const testWebhook = useTestOrgWebhook(orgId);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [inspectedDeliveryId, setInspectedDeliveryId] = useState<string | null>(null);
  const [selectedEventsDraft, setSelectedEventsDraft] = useState<WebhookEventTypeENUM[] | null>(null);

  const { register, handleSubmit, reset, setValue, formState } = useForm<UpdateOrgWebhooksDTO>({
    values: cfg.data
      ? {
          alertWebhookUrl: cfg.data.alertWebhookUrl ?? undefined,
          billingWebhookUrl: cfg.data.billingWebhookUrl ?? undefined,
          emailRecipients: cfg.data.emailRecipients,
          billingExportDayOfMonth: cfg.data.billingExportDayOfMonth,
        }
      : undefined,
  });

  if (cfg.isPending) {
    return (
      <Card>
        <CardTitle>{STRINGS.nav.webhooks}</CardTitle>
        <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>
      </Card>
    );
  }

  if (cfg.isError) {
    return (
      <Card>
        <CardTitle>{STRINGS.nav.webhooks}</CardTitle>
        <p className="text-sm text-red-700" role="alert">{STRINGS.state.networkError}</p>
      </Card>
    );
  }

  const activeFilter: WebhookEventTypeENUM[] =
    selectedEventsDraft !== null ? selectedEventsDraft : (cfg.data.alertEventFilter ?? []);
  const filterDirty = selectedEventsDraft !== null;

  function toggleEvent(ev: WebhookEventTypeENUM) {
    const next = activeFilter.includes(ev)
      ? activeFilter.filter((item) => item !== ev)
      : [...activeFilter, ev];
    setSelectedEventsDraft(next);
  }

  const onSubmit = handleSubmit(async (vals) => {
    setSubmitError(null);
    const payload: UpdateOrgWebhooksDTO = {};
    if (formState.dirtyFields.alertWebhookUrl) {
      payload.alertWebhookUrl = vals.alertWebhookUrl?.trim() || null;
    }
    if (formState.dirtyFields.alertWebhookSecret && vals.alertWebhookSecret) {
      payload.alertWebhookSecret = vals.alertWebhookSecret;
    }
    if (formState.dirtyFields.billingWebhookUrl) {
      payload.billingWebhookUrl = vals.billingWebhookUrl?.trim() || null;
    }
    if (formState.dirtyFields.billingWebhookSecret && vals.billingWebhookSecret) {
      payload.billingWebhookSecret = vals.billingWebhookSecret;
    }
    if (selectedEventsDraft !== null) {
      payload.alertEventFilter = selectedEventsDraft.length > 0 ? selectedEventsDraft : null;
    }
    try {
      await update.mutateAsync(payload);
      setSelectedEventsDraft(null);
      reset({ ...vals, alertWebhookSecret: undefined, billingWebhookSecret: undefined });
      setValue('alertWebhookSecret', '', { shouldDirty: false, shouldTouch: false });
      setValue('billingWebhookSecret', '', { shouldDirty: false, shouldTouch: false });
    } catch (err) {
      setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  });

  async function handleTestWebhook() {
    setTestResult(null);
    try {
      const res = await testWebhook.mutateAsync({ message: 'Test ping from token-svc-ui' });
      const statusCode = res.delivery.httpStatus ?? '—';
      setTestResult(
        res.delivered
          ? { ok: true, text: `Delivered (${statusCode})` }
          : { ok: false, text: res.delivery.errorMessage || `Failed (${statusCode})` },
      );
    } catch (err) {
      setTestResult({ ok: false, text: parseTokenSvcError(err).message || STRINGS.state.couldntSave });
    }
  }

  const deliveryRows = deliveries.data?.pages.flatMap((p) => p.items) ?? [];
  const canSendTest = Boolean(cfg.data.alertWebhookUrl && cfg.data.alertWebhookConfigured);

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{STRINGS.nav.webhooks}</CardTitle>
        <form className="space-y-3" onSubmit={onSubmit}>
          <label className="block text-sm">
            {STRINGS.fields.alertWebhookUrl}
            <input
              className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-3"
              {...register('alertWebhookUrl')}
            />
          </label>
          <label className="block text-sm">
            {STRINGS.fields.alertWebhookSecret}
            <input
              type="password"
              autoComplete="new-password"
              className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-3"
              {...register('alertWebhookSecret', { setValueAs: (v: string) => (v === '' ? undefined : v) })}
            />
            <span className="text-xs text-zinc-500">
              {cfg.data.alertWebhookConfigured ? STRINGS.state.configured : STRINGS.state.notConfigured}
            </span>
          </label>

          <fieldset className="rounded-md border border-zinc-200 p-3">
            <legend className="px-1 text-xs font-medium text-zinc-700">
              {STRINGS.webhooks.eventFilterLabel}
            </legend>
            <p className="mb-2 text-xs text-zinc-500">{STRINGS.webhooks.eventFilterHint}</p>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {ALL_ALERT_EVENTS.map((ev) => (
                <label key={ev} className="inline-flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={activeFilter.includes(ev)}
                    onChange={() => toggleEvent(ev)}
                  />
                  <span className="font-mono">{ev}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="block text-sm">
            {STRINGS.fields.billingWebhookUrl}
            <input
              className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-3"
              {...register('billingWebhookUrl')}
            />
          </label>
          <label className="block text-sm">
            {STRINGS.fields.billingWebhookSecret}
            <input
              type="password"
              autoComplete="new-password"
              className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-3"
              {...register('billingWebhookSecret', { setValueAs: (v: string) => (v === '' ? undefined : v) })}
            />
            <span className="text-xs text-zinc-500">
              {cfg.data.billingWebhookConfigured ? STRINGS.state.configured : STRINGS.state.notConfigured}
            </span>
          </label>
          {submitError && (
            <p role="alert" className="mt-2 text-sm text-red-700">{submitError}</p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" disabled={(!formState.isDirty && !filterDirty) || update.isPending}>
              {update.isPending ? STRINGS.state.saving : STRINGS.cta.save}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={!canSendTest || testWebhook.isPending}
              onClick={() => void handleTestWebhook()}
            >
              {testWebhook.isPending ? STRINGS.webhooks.sendingTest : STRINGS.webhooks.sendTest}
            </Button>
            {testResult && (
              <span
                role="status"
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  testResult.ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}
              >
                {testResult.text}
              </span>
            )}
          </div>
        </form>
      </Card>

      {deliveryRows.length > 0 && (
        <Card>
          <CardTitle>{STRINGS.webhooks.deliveriesTitle}</CardTitle>
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th scope="col">{STRINGS.webhooks.eventType}</th>
                <th scope="col">{STRINGS.fields.status}</th>
                <th scope="col" className="text-right">{STRINGS.webhooks.httpStatus}</th>
                <th scope="col" className="text-right">{STRINGS.webhooks.latency}</th>
                <th scope="col" className="text-right">{STRINGS.fields.attempts}</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {deliveryRows.map((d) => {
                const isInspected = inspectedDeliveryId === d.id;
                return (
                  <tr key={d.id} className="border-t border-zinc-200 align-top">
                    <td className="py-1 font-mono text-xs">{d.eventType}</td>
                    <td>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          d.status === WebhookDeliveryStatusENUM.DELIVERED
                            ? 'bg-green-100 text-green-800'
                            : d.status === WebhookDeliveryStatusENUM.SKIPPED
                              ? 'bg-zinc-200 text-zinc-700'
                              : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="text-right">{d.httpStatus ?? '—'}</td>
                    <td className="text-right">{d.latencyMs !== null ? `${d.latencyMs}ms` : '—'}</td>
                    <td className="text-right">{d.attempts}</td>
                    <td className="py-1 text-right">
                      <div className="inline-flex gap-1">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setInspectedDeliveryId(isInspected ? null : d.id)}
                        >
                          {isInspected ? STRINGS.targets.hideOutput : STRINGS.targets.inspect}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={replay.isPending}
                          onClick={() => {
                            replay.mutate(d.id);
                          }}
                        >
                          {STRINGS.webhooks.replay}
                        </Button>
                      </div>
                      {replay.isError && replay.variables === d.id && (
                        <p role="alert" className="mt-1 rounded bg-red-50 px-2 py-1 text-left text-xs text-red-700">
                          {replay.error instanceof Error ? replay.error.message : 'Replay failed'}
                        </p>
                      )}
                      {isInspected && (
                        <div className="mt-2 text-left">
                          {d.errorMessage && (
                            <p role="alert" className="mb-1 rounded bg-red-50 px-2 py-1 text-xs text-red-700">
                              {d.errorMessage}
                            </p>
                          )}
                          <pre className="max-h-48 overflow-auto rounded bg-zinc-900 p-2 text-xs text-zinc-100">
                            {JSON.stringify(d.payload, null, 2)}
                          </pre>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <LoadMore query={deliveries} />
        </Card>
      )}
    </div>
  );
}
