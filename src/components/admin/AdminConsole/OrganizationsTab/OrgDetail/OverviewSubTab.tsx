import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTokenSvcOrg } from '../../../../../hooks/admin/useTokenSvcOrg';
import { useUpdateOrg } from '../../../../../hooks/admin/useUpdateOrg';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { Button } from '../../../../shared/ui/Button';
import { STRINGS } from '../../../../../strings';
import { parseTokenSvcError } from '../../../../../errors/parseTokenSvcError';
import type { UpdateOrgDTO } from '../../../../../types';

export function OverviewSubTab({ orgId }: { orgId: string }) {
  const org = useTokenSvcOrg(orgId);
  const update = useUpdateOrg(orgId);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState } = useForm<UpdateOrgDTO>({
    values: org.data
      ? {
          name: org.data.name,
          isActive: org.data.isActive,
          billingExportDayOfMonth: org.data.billingExportDayOfMonth,
        }
      : undefined,
  });

  if (org.isPending) {
    return (
      <Card>
        <CardTitle>{STRINGS.nav.overview}</CardTitle>
        <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>
      </Card>
    );
  }

  if (org.isError) {
    return (
      <Card>
        <CardTitle>{STRINGS.nav.overview}</CardTitle>
        <p className="text-sm text-red-700" role="alert">{STRINGS.state.networkError}</p>
      </Card>
    );
  }

  const onSubmit = handleSubmit(async (vals) => {
    setSubmitError(null);
    try {
      const updated = await update.mutateAsync(vals);
      reset({
        name: updated.name,
        isActive: updated.isActive,
        billingExportDayOfMonth: updated.billingExportDayOfMonth,
      });
    } catch (err) {
      setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  });

  return (
    <Card>
      <CardTitle>{STRINGS.nav.overview}</CardTitle>
      <form className="space-y-3" onSubmit={onSubmit}>
        <label className="block text-sm">
          {STRINGS.fields.name}
          <input
            className="mt-1 block w-full rounded-md border border-zinc-300 px-3 h-9"
            {...register('name')}
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register('isActive')} /> {STRINGS.fields.active}
        </label>
        <label className="block text-sm">
          {STRINGS.fields.billingDay}
          <input
            type="number"
            min={1}
            max={28}
            className="mt-1 block w-32 rounded-md border border-zinc-300 px-3 h-9"
            {...register('billingExportDayOfMonth', { valueAsNumber: true })}
          />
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
