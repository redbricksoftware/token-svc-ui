import { useState } from 'react';
import { useOrgCreditPolicy } from '../../../hooks/admin/useOrgCreditPolicy';
import { useUpdateOrgCreditPolicy } from '../../../hooks/admin/useUpdateOrgCreditPolicy';
import { BillingModeENUM } from '../../../types';
import { useOptionalTokenSvc, useWidgetStyling } from '../../../styling/useWidgetStyling';
import type {
  CapBehaviorMode,
  StylableWidgetProps,
  WidgetSlotName,
} from '../../../styling/types';
import { formatCompactNumber, formatUsd } from '../shared/formatDisplayValue';

export interface AutoTopUpRule {
  enabled: boolean;
  thresholdPercent: number;
  packCredits: number;
  monthlyCapUsd: number;
  overageMode: CapBehaviorMode;
}

export interface AutoTopUpSettingsCardProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  defaultEnabled?: boolean;
  defaultThresholdPercent?: number;
  defaultPackCredits?: number;
  defaultMonthlyCapUsd?: number;
  defaultOverageMode?: CapBehaviorMode;
  packOptions?: Array<{ credits: number; priceUsd: number }>;
  spentThisMonthUsd?: number;
  onSave?: (rule: AutoTopUpRule) => void;
}

const DEFAULT_PACKS = [
  { credits: 10000, priceUsd: 20 },
  { credits: 50000, priceUsd: 85 },
  { credits: 200000, priceUsd: 290 },
];

function AutoTopUpSettingsCardView(
  props: AutoTopUpSettingsCardProps & {
    initThreshold: number;
    initOverageMode: CapBehaviorMode;
    onPersist?: (rule: AutoTopUpRule) => Promise<void>;
  },
) {
  const {
    defaultEnabled = true,
    defaultPackCredits = 50000,
    defaultMonthlyCapUsd = 500,
    packOptions = DEFAULT_PACKS,
    spentThisMonthUsd = 0,
    onSave,
    initThreshold,
    initOverageMode,
    onPersist,
  } = props;

  const { rootProps, slotProps } = useWidgetStyling('auto-top-up-settings-card', props);

  const [enabled, setEnabled] = useState(defaultEnabled);
  const [thresholdPercent, setThresholdPercent] = useState(initThreshold);
  const [packCredits, setPackCredits] = useState(defaultPackCredits);
  const [monthlyCapUsd, setMonthlyCapUsd] = useState(String(defaultMonthlyCapUsd));
  const [overageMode, setOverageMode] = useState<CapBehaviorMode>(initOverageMode);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  async function handleSave() {
    const rule: AutoTopUpRule = {
      enabled,
      thresholdPercent,
      packCredits,
      monthlyCapUsd: Number(monthlyCapUsd) || 0,
      overageMode,
    };
    if (onPersist) {
      await onPersist(rule);
      setSavedMsg('Policy updated.');
    }
    onSave?.(rule);
  }

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
        { 'data-tsui-state': enabled ? 'enabled' : 'disabled' },
      )}
    >
      <div {...slotProps('header', 'flex items-center justify-between gap-3')}>
        <div>
          <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
            Auto Top-Up &amp; Overages
          </h3>
          <p {...slotProps('subtitle', 'm-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]')}>
            Prevent workflow interruptions automatically
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Enable auto top-up"
          onClick={() => setEnabled((prev) => !prev)}
          {...slotProps(
            'button',
            `relative h-5 w-9 cursor-pointer rounded-full border-0 p-0 transition-colors ${
              enabled ? 'bg-[var(--tsui-accent,#2563eb)]' : 'bg-zinc-300'
            }`,
          )}
        >
          <span
            className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
              enabled ? 'translate-x-4.5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      <div
        {...slotProps(
          'body',
          `mt-3 space-y-2 rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-3 text-xs ${
            enabled ? '' : 'opacity-50'
          }`,
        )}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span>When balance drops below</span>
          <select
            aria-label="Trigger threshold percent"
            disabled={!enabled}
            value={thresholdPercent}
            onChange={(e) => setThresholdPercent(Number(e.target.value))}
            {...slotProps('input', 'rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 text-xs')}
          >
            <option value={10}>10%</option>
            <option value={20}>20%</option>
            <option value={30}>30%</option>
          </select>
          <span>buy</span>
          <select
            aria-label="Auto top-up pack"
            disabled={!enabled}
            value={packCredits}
            onChange={(e) => setPackCredits(Number(e.target.value))}
            {...slotProps('input', 'rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 text-xs')}
          >
            {packOptions.map((opt) => (
              <option key={opt.credits} value={opt.credits}>
                {formatCompactNumber(opt.credits)} cr ({formatUsd(opt.priceUsd)})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span>Monthly safety limit ($):</span>
          <input
            type="number"
            min={0}
            aria-label="Monthly safety limit USD"
            disabled={!enabled}
            value={monthlyCapUsd}
            onChange={(e) => setMonthlyCapUsd(e.target.value)}
            {...slotProps('input', 'w-24 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 font-mono text-xs')}
          />
          <span className="text-[var(--tsui-text-soft,#71717a)]">
            · Spent this month: <span className="font-mono">{formatUsd(spentThisMonthUsd)}</span>
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>Overage behavior:</span>
        <div
          {...slotProps('tabs', 'inline-flex rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-zinc-100 p-0.5')}
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={overageMode === 'overage'}
            onClick={() => setOverageMode('overage')}
            {...slotProps(
              'tab',
              `cursor-pointer rounded px-2.5 py-1 text-xs font-medium ${
                overageMode === 'overage' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'
              }`,
            )}
          >
            Allow overages up to cap
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={overageMode === 'hard_stop'}
            onClick={() => setOverageMode('hard_stop')}
            {...slotProps(
              'tab',
              `cursor-pointer rounded px-2.5 py-1 text-xs font-medium ${
                overageMode === 'hard_stop' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'
              }`,
            )}
          >
            Hard stop (429)
          </button>
        </div>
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
          Save Rule
        </button>
      </div>
    </div>
  );
}

function AutoTopUpSettingsCardConnected(props: AutoTopUpSettingsCardProps) {
  const policy = useOrgCreditPolicy(props.orgId);
  const update = useUpdateOrgCreditPolicy(props.orgId);

  const serverMode: CapBehaviorMode =
    policy.data?.billingMode === BillingModeENUM.PREPAID ? 'hard_stop' : 'overage';
  const serverThreshold =
    policy.data?.thresholdPercents?.[0] !== undefined
      ? Math.max(10, Math.min(30, 100 - policy.data.thresholdPercents[0]))
      : 20;

  return (
    <AutoTopUpSettingsCardView
      {...props}
      initThreshold={props.defaultThresholdPercent ?? serverThreshold}
      initOverageMode={props.defaultOverageMode ?? serverMode}
      onPersist={async (rule) => {
        const triggerAtUsedPct = Math.max(1, Math.min(99, 100 - rule.thresholdPercent));
        await update.mutateAsync({
          billingMode:
            rule.overageMode === 'hard_stop'
              ? BillingModeENUM.PREPAID
              : BillingModeENUM.POSTPAID,
          thresholdPercents: [triggerAtUsedPct, 95],
        });
      }}
    />
  );
}

export function AutoTopUpSettingsCard(props: AutoTopUpSettingsCardProps) {
  const ctx = useOptionalTokenSvc();
  if (ctx) return <AutoTopUpSettingsCardConnected {...props} />;
  return (
    <AutoTopUpSettingsCardView
      {...props}
      initThreshold={props.defaultThresholdPercent ?? 20}
      initOverageMode={props.defaultOverageMode ?? 'overage'}
    />
  );
}
