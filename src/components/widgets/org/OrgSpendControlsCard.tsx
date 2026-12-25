import { useState } from 'react';
import { useOrgCreditPolicy } from '../../../hooks/admin/useOrgCreditPolicy';
import { useUpdateOrgCreditPolicy } from '../../../hooks/admin/useUpdateOrgCreditPolicy';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import type { CreditPolicyDTO, UpdateCreditPolicyDTO } from '../../../types';

export interface OrgSpendControlsCardProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  allowVelocityCaps?: boolean;
  allowAlertThresholds?: boolean;
  policy?: CreditPolicyDTO;
  onSaved?: (updated: UpdateCreditPolicyDTO) => void;
}

const THRESHOLD_OPTIONS = [50, 75, 90, 100];

function OrgSpendControlsCardView(
  props: OrgSpendControlsCardProps & {
    seed: CreditPolicyDTO;
    onPersist?: (payload: UpdateCreditPolicyDTO) => Promise<void>;
  },
) {
  const { allowVelocityCaps = true, allowAlertThresholds = true, seed, onSaved, onPersist } = props;
  const { rootProps, slotProps } = useWidgetStyling('org-spend-controls-card', props);

  const [dailyWarning, setDailyWarning] = useState(seed.dailyWarningCredits ?? '');
  const [dailyCutoff, setDailyCutoff] = useState(seed.dailyCutoffCredits ?? '');
  const [weeklyWarning, setWeeklyWarning] = useState(seed.weeklyWarningCredits ?? '');
  const [weeklyCutoff, setWeeklyCutoff] = useState(seed.weeklyCutoffCredits ?? '');
  const [thresholds, setThresholds] = useState<number[]>(seed.thresholdPercents ?? [75, 90]);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  function toggleThreshold(val: number) {
    setThresholds((prev) =>
      prev.includes(val) ? prev.filter((n) => n !== val) : [...prev, val].sort((a, b) => a - b),
    );
    setSavedMsg(null);
  }

  async function handleSave() {
    const payload: UpdateCreditPolicyDTO = {
      dailyWarningCredits: dailyWarning.trim() || null,
      dailyCutoffCredits: dailyCutoff.trim() || null,
      weeklyWarningCredits: weeklyWarning.trim() || null,
      weeklyCutoffCredits: weeklyCutoff.trim() || null,
      thresholdPercents: thresholds,
    };
    if (onPersist) await onPersist(payload);
    onSaved?.(payload);
    setSavedMsg('Controls saved.');
  }

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'mb-3')}>
        <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
          Spend Guardrails &amp; Alerts
        </h3>
      </div>

      <div {...slotProps('body', 'space-y-3 text-xs')}>
        {allowVelocityCaps && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1 block font-semibold text-[var(--tsui-text-muted,#52525b)]">
                Daily Warning / Cutoff (cr)
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  aria-label="Daily warning credits"
                  value={dailyWarning}
                  onChange={(e) => setDailyWarning(e.target.value)}
                  {...slotProps('input', 'w-24 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 font-mono text-xs')}
                />
                <span>/</span>
                <input
                  aria-label="Daily cutoff credits"
                  value={dailyCutoff}
                  onChange={(e) => setDailyCutoff(e.target.value)}
                  {...slotProps('input', 'w-24 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 font-mono text-xs')}
                />
              </div>
            </div>
            <div>
              <span className="mb-1 block font-semibold text-[var(--tsui-text-muted,#52525b)]">
                Weekly Warning / Cutoff (cr)
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  aria-label="Weekly warning credits"
                  value={weeklyWarning}
                  onChange={(e) => setWeeklyWarning(e.target.value)}
                  {...slotProps('input', 'w-24 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 font-mono text-xs')}
                />
                <span>/</span>
                <input
                  aria-label="Weekly cutoff credits"
                  value={weeklyCutoff}
                  onChange={(e) => setWeeklyCutoff(e.target.value)}
                  {...slotProps('input', 'w-24 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 font-mono text-xs')}
                />
              </div>
            </div>
          </div>
        )}

        {allowAlertThresholds && (
          <div>
            <span className="mb-1.5 block font-semibold text-[var(--tsui-text-muted,#52525b)]">
              Alert Thresholds
            </span>
            <div className="flex flex-wrap gap-1.5">
              {THRESHOLD_OPTIONS.map((pct) => {
                const active = thresholds.includes(pct);
                return (
                  <button
                    key={pct}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleThreshold(pct)}
                    {...slotProps(
                      'button',
                      `cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        active
                          ? 'border-blue-300 bg-blue-50 text-blue-800'
                          : 'border-[var(--tsui-border,#e4e4e7)] bg-transparent text-[var(--tsui-text-muted,#52525b)]'
                      }`,
                    )}
                  >
                    {pct}%
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div {...slotProps('footer', 'mt-3 flex items-center justify-between gap-2')}>
        <span className="text-xs text-emerald-700" role="status">
          {savedMsg ?? ''}
        </span>
        <button
          type="button"
          onClick={() => void handleSave()}
          {...slotProps(
            'cta',
            'cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-3.5 py-1.5 text-xs font-semibold text-white',
          )}
        >
          Save Controls
        </button>
      </div>
    </div>
  );
}

function OrgSpendControlsCardConnected(props: OrgSpendControlsCardProps) {
  const query = useOrgCreditPolicy(props.orgId);
  const update = useUpdateOrgCreditPolicy(props.orgId);
  const { rootProps, slotProps } = useWidgetStyling('org-spend-controls-card', props);

  if (query.isPending) {
    return (
      <div {...rootProps('rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500')}>
        <span {...slotProps('loading')}>Loading…</span>
      </div>
    );
  }
  if (query.isError || !query.data) {
    return (
      <div {...rootProps('rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700')} role="alert">
        <span {...slotProps('error')}>Couldn&apos;t load spend policy.</span>
      </div>
    );
  }

  return (
    <OrgSpendControlsCardView
      {...props}
      seed={query.data}
      onPersist={async (payload) => {
        await update.mutateAsync(payload);
      }}
    />
  );
}

export function OrgSpendControlsCard(props: OrgSpendControlsCardProps) {
  if (props.policy) return <OrgSpendControlsCardView {...props} seed={props.policy} />;
  return <OrgSpendControlsCardConnected {...props} />;
}
