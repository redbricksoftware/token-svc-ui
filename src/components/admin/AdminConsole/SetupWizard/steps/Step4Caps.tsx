import { useEffect, useMemo } from 'react';
import { useMeters } from '../../../../../hooks/admin/useMeters';
import { usePlans } from '../../../../../hooks/admin/usePlans';
import { MeterCapWindowENUM } from '../../../../../types';
import { Button } from '../../../../shared/ui/Button';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { STRINGS } from '../../../../../strings';
import { makeDefaultCap, type WizardCapDraft, type WizardDraft } from '../types';

export interface Step4CapsProps {
  draft: WizardDraft;
  onChange: (patch: Partial<WizardDraft>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step4Caps({ draft, onChange, onBack, onNext }: Step4CapsProps) {
  const meters = useMeters();
  const plans = usePlans();

  const availableMeterSlugs = useMemo(() => {
    const slugs = new Set<string>([
      ...draft.selectedMeterSlugs,
      ...draft.newMeters.map((m) => m.slug.trim()).filter(Boolean),
      ...(meters.data?.items ?? []).map((m) => m.slug),
    ]);
    return Array.from(slugs);
  }, [draft.selectedMeterSlugs, draft.newMeters, meters.data?.items]);

  // Pre-populate cap rows from Step 2 meters once per draft (never re-add after user deletes them).
  useEffect(() => {
    if (draft.plan.mode === 'reuse' || draft.plan.mode === 'skip') return;
    if (draft.capsInitialized) return;
    const step2Slugs = Array.from(
      new Set([
        ...draft.selectedMeterSlugs,
        ...draft.newMeters.map((m) => m.slug.trim()).filter(Boolean),
      ]),
    );
    if (draft.caps.length === 0 && step2Slugs.length > 0) {
      onChange({ caps: step2Slugs.map((slug) => makeDefaultCap(slug)), capsInitialized: true });
    } else {
      onChange({ capsInitialized: true });
    }
    // Only pre-populate once when entering Step 4 for the first time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reusedPlan =
    draft.plan.mode === 'reuse'
      ? (plans.data?.items ?? []).find((p) => p.id === draft.plan.sourcePlanId)
      : undefined;

  function updateCap(idx: number, patch: Partial<WizardCapDraft>) {
    onChange({ caps: draft.caps.map((c, i) => (i === idx ? { ...c, ...patch } : c)) });
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <CardTitle>{STRINGS.meters.meterCapsTitle}</CardTitle>
          {draft.plan.mode !== 'reuse' && draft.plan.mode !== 'skip' && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => onChange({ caps: [...draft.caps, makeDefaultCap(availableMeterSlugs[0] ?? '')] })}
            >
              {STRINGS.meters.addCap}
            </Button>
          )}
        </div>

        {draft.plan.mode === 'skip' ? (
          <p className="rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-600">
            Meter caps attach to a plan. Skipping plan creation — continue to Step 5 to review and apply your catalog &amp; pricing changes.
          </p>
        ) : draft.plan.mode === 'reuse' ? (
          <div className="space-y-2 text-sm">
            <p className="text-xs text-zinc-600">
              Reusing existing plan <strong>{reusedPlan?.name ?? draft.plan.name}</strong> as-is. Its caps below will remain unchanged.
            </p>
            {(reusedPlan?.meterCapDefaults ?? []).length === 0 ? (
              <p className="text-zinc-500">No meter caps configured on this plan.</p>
            ) : (
              <ul className="divide-y divide-zinc-200">
                {(reusedPlan?.meterCapDefaults ?? []).map((c, idx) => (
                  <li key={idx} className="py-1.5 text-xs">
                    <span className="font-mono">{c.meterSlug}</span> · {c.window} · soft {c.softCap ?? '—'} / hard {c.hardCap ?? '—'}
                    {c.enforceHardCap ? ' · 429' : ''}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : draft.caps.length === 0 ? (
          <p className="text-sm text-zinc-500">No meter caps added. Add a cap above or continue to Step 5.</p>
        ) : (
          <div className="space-y-3">
            {draft.caps.map((cap, idx) => (
              <div key={idx} className="grid grid-cols-2 items-end gap-2 rounded-md border border-zinc-200 p-3 sm:grid-cols-4">
                <label className="block text-xs">
                  {STRINGS.meters.meterSlug}
                  {availableMeterSlugs.length > 0 ? (
                    <select
                      className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs"
                      value={cap.meterSlug}
                      onChange={(e) => updateCap(idx, { meterSlug: e.target.value })}
                    >
                      <option value="">Select meter…</option>
                      {availableMeterSlugs.map((slug) => (
                        <option key={slug} value={slug}>{slug}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs"
                      value={cap.meterSlug}
                      onChange={(e) => updateCap(idx, { meterSlug: e.target.value })}
                    />
                  )}
                </label>
                <label className="block text-xs">
                  {STRINGS.meters.window}
                  <select
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs"
                    value={cap.window}
                    onChange={(e) => updateCap(idx, { window: e.target.value as MeterCapWindowENUM })}
                  >
                    {Object.values(MeterCapWindowENUM).map((w) => (
                      <option key={w} value={w}>{w}</option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs">
                  {STRINGS.meters.softCap}
                  <input
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs"
                    value={cap.softCap}
                    onChange={(e) => updateCap(idx, { softCap: e.target.value })}
                  />
                </label>
                <label className="block text-xs">
                  {STRINGS.meters.hardCap}
                  <input
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs"
                    value={cap.hardCap}
                    onChange={(e) => updateCap(idx, { hardCap: e.target.value })}
                  />
                </label>
                <label className="block text-xs">
                  {STRINGS.meters.dimensionKey}
                  <input
                    placeholder="e.g. region"
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs"
                    value={cap.dimensionKey}
                    onChange={(e) => updateCap(idx, { dimensionKey: e.target.value })}
                  />
                </label>
                <label className="block text-xs">
                  {STRINGS.meters.dimensionValue}
                  <input
                    placeholder="e.g. eu-west"
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs"
                    value={cap.dimensionValue}
                    onChange={(e) => updateCap(idx, { dimensionValue: e.target.value })}
                  />
                </label>
                <label className="block text-xs">
                  {STRINGS.meters.thresholdPercents}
                  <input
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-xs"
                    value={cap.thresholdPercentsRaw}
                    onChange={(e) => updateCap(idx, { thresholdPercentsRaw: e.target.value })}
                  />
                </label>
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs">
                    <input
                      type="checkbox"
                      checked={cap.enforceHardCap}
                      onChange={(e) => updateCap(idx, { enforceHardCap: e.target.checked })}
                    />
                    429
                  </label>
                  <Button type="button" size="sm" variant="ghost" onClick={() => onChange({ caps: draft.caps.filter((_, i) => i !== idx) })}>
                    {STRINGS.targets.remove}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="flex justify-between pr-24 pb-2">
        <Button type="button" variant="secondary" onClick={onBack}>
          {STRINGS.wizard.back}
        </Button>
        <Button type="button" onClick={onNext}>
          {STRINGS.wizard.next}
        </Button>
      </div>
    </div>
  );
}
