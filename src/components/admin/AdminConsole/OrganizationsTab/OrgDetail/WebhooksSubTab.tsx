import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useOrgWebhooks } from '../../../../../hooks/admin/useOrgWebhooks';
import { useUpdateOrgWebhooks } from '../../../../../hooks/admin/useUpdateOrgWebhooks';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { Button } from '../../../../shared/ui/Button';
import { STRINGS } from '../../../../../strings';
import { parseTokenSvcError } from '../../../../../errors/parseTokenSvcError';
import type { UpdateOrgWebhooksDTO } from '../../../../../types';

export function WebhooksSubTab({ orgId }: { orgId: string }) {
  const cfg = useOrgWebhooks(orgId);
  const update = useUpdateOrgWebhooks(orgId);
  const [submitError, setSubmitError] = useState<string | null>(null);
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

  const onSubmit = handleSubmit(async (vals) => {
    setSubmitError(null);
    try {
      // An empty field means no webhook. '' is no URL, and svc would refuse it.
      await update.mutateAsync({ ...vals, alertWebhookUrl: vals.alertWebhookUrl?.trim() || null, billingWebhookUrl: vals.billingWebhookUrl?.trim() || null });
      // Clear the plaintext signing secrets from the inputs + form state immediately
      // after a successful save — the server is write-only for them and never returns
      // them, so leaving them seeded keeps cleartext HMAC secrets in the DOM/heap
      // longer than necessary (finding F5). reset() reseeds the non-secret fields and
      // marks the form pristine; setValue('') flushes the empty value to the (registered
      // but values-absent) secret inputs so the DOM/heap copy is wiped. The secret
      // registrations below use setValueAs to convert that '' back to undefined at
      // read time, so an untouched-since-save secret field is dropped from the next
      // save's body instead of serializing as '' and failing @MinLength(32) (TOKUI-BUG-001).
      reset({ ...vals, alertWebhookSecret: undefined, billingWebhookSecret: undefined });
      setValue('alertWebhookSecret', '', { shouldDirty: false, shouldTouch: false });
      setValue('billingWebhookSecret', '', { shouldDirty: false, shouldTouch: false });
    } catch (err) {
      setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  });

  return (
    <Card>
      <CardTitle>{STRINGS.nav.webhooks}</CardTitle>
      <form className="space-y-3" onSubmit={onSubmit}>
        <label className="block text-sm">
          {STRINGS.fields.alertWebhookUrl}
          <input
            className="mt-1 block w-full h-9 rounded-md border border-zinc-300 px-3"
            {...register('alertWebhookUrl')}
          />
        </label>
        <label className="block text-sm">
          {STRINGS.fields.alertWebhookSecret}
          <input
            type="password"
            autoComplete="new-password"
            className="mt-1 block w-full h-9 rounded-md border border-zinc-300 px-3"
            {...register('alertWebhookSecret', { setValueAs: (v: string) => (v === '' ? undefined : v) })}
          />
          <span className="text-xs text-zinc-500">
            {cfg.data.alertWebhookConfigured ? STRINGS.state.configured : STRINGS.state.notConfigured}
          </span>
        </label>
        <label className="block text-sm">
          {STRINGS.fields.billingWebhookUrl}
          <input
            className="mt-1 block w-full h-9 rounded-md border border-zinc-300 px-3"
            {...register('billingWebhookUrl')}
          />
        </label>
        <label className="block text-sm">
          {STRINGS.fields.billingWebhookSecret}
          <input
            type="password"
            autoComplete="new-password"
            className="mt-1 block w-full h-9 rounded-md border border-zinc-300 px-3"
            {...register('billingWebhookSecret', { setValueAs: (v: string) => (v === '' ? undefined : v) })}
          />
          <span className="text-xs text-zinc-500">
            {cfg.data.billingWebhookConfigured ? STRINGS.state.configured : STRINGS.state.notConfigured}
          </span>
        </label>
        {submitError && (
          <p role="alert" className="mt-2 text-sm text-red-700">{submitError}</p>
        )}
        <Button type="submit" disabled={!formState.isDirty || update.isPending}>
          {update.isPending ? STRINGS.state.saving : STRINGS.cta.save}
        </Button>
      </form>
    </Card>
  );
}
