import { useState } from 'react';
import { useCreateOrgCreditGrant } from '../../../hooks/admin/useCreateOrgCreditGrant';
import { useOrgCreditBalance } from '../../../hooks/org/useOrgCreditBalance';
import { useOptionalTokenSvc, useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { formatCompactNumber, formatUsd, parseNumeric } from '../shared/formatDisplayValue';

export interface CreditPackOption {
  id?: string;
  credits: number;
  priceUsd: number;
  badge?: string;
  description?: string;
}

export interface CreditTopUpPickerProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  packs: CreditPackOption[];
  allowCustomAmount?: boolean;
  customRateUsdPerCredit?: number;
  currentBalanceCredits?: number;
  applyGrantDirectly?: boolean;
  actorUserId?: string;
  onCheckout?: (selection: { credits: number; priceUsd: number; packId?: string }) => void;
}

function CreditTopUpPickerView(
  props: CreditTopUpPickerProps & {
    baseBalance: number;
    handleProceed: (selection: { credits: number; priceUsd: number; packId?: string }) => void;
  },
) {
  const {
    packs,
    allowCustomAmount = false,
    customRateUsdPerCredit = 0.0018,
    baseBalance,
    handleProceed,
  } = props;

  const { rootProps, slotProps } = useWidgetStyling('credit-top-up-picker', props);
  const initialIndex = packs.length > 1 ? 1 : 0;
  const [selectedIndex, setSelectedIndex] = useState<number | null>(packs.length > 0 ? initialIndex : null);
  const [customInput, setCustomInput] = useState('');

  const selectedPack = selectedIndex !== null ? packs[selectedIndex] : undefined;
  const parsedCustom = customInput.trim() ? Math.max(0, Math.round(Number(customInput))) : 0;
  const activeCredits = selectedPack ? selectedPack.credits : Number.isFinite(parsedCustom) ? parsedCustom : 0;
  const activePrice = selectedPack
    ? selectedPack.priceUsd
    : Math.round(activeCredits * customRateUsdPerCredit * 100) / 100;

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-center justify-between gap-2')}>
        <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
          Add Credits
        </h3>
        <span {...slotProps('subtitle', 'text-xs text-[var(--tsui-text-soft,#71717a)]')}>
          Current remaining: <strong className="font-mono">{formatCompactNumber(baseBalance)} cr</strong>
        </span>
      </div>

      <div {...slotProps('body', 'mt-3 space-y-3')}>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {packs.map((pack, idx) => {
            const selected = selectedIndex === idx;
            return (
              <button
                key={pack.id ?? `${pack.credits}-${idx}`}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  setSelectedIndex(idx);
                  setCustomInput('');
                }}
                {...slotProps(
                  'button',
                  `relative cursor-pointer rounded-lg border p-3 text-left transition-colors ${
                    selected
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] hover:border-blue-300'
                  }`,
                )}
              >
                {pack.badge && (
                  <span
                    {...slotProps(
                      'badge',
                      'absolute -top-2 right-2 rounded-full bg-[var(--tsui-accent,#2563eb)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white',
                    )}
                  >
                    {pack.badge}
                  </span>
                )}
                <div className="font-mono text-base font-bold text-[var(--tsui-text,#18181b)]">
                  {formatCompactNumber(pack.credits)} cr
                </div>
                <div className="text-xs font-semibold text-[var(--tsui-text-muted,#52525b)]">
                  {formatUsd(pack.priceUsd)}
                </div>
                {pack.description && (
                  <div className="mt-0.5 text-[11px] text-[var(--tsui-text-soft,#71717a)]">
                    {pack.description}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          {allowCustomAmount ? (
            <label className="flex items-center gap-2 text-[var(--tsui-text-muted,#52525b)]">
              <span>Custom credits:</span>
              <input
                type="number"
                min={1000}
                step={1000}
                value={customInput}
                placeholder="e.g. 25000"
                onChange={(e) => {
                  setCustomInput(e.target.value);
                  if (e.target.value.trim()) setSelectedIndex(null);
                }}
                {...slotProps(
                  'input',
                  'w-28 rounded-md border border-[var(--tsui-border-strong,#d4d4d8)] bg-[var(--tsui-surface,#ffffff)] px-2 py-1 font-mono text-xs',
                )}
              />
            </label>
          ) : (
            <span />
          )}
          <span>
            New balance:{' '}
            <strong className="font-mono">{formatCompactNumber(baseBalance + activeCredits)} cr</strong>
          </span>
        </div>
      </div>

      <div {...slotProps('footer', 'mt-3')}>
        <button
          type="button"
          disabled={activeCredits <= 0}
          onClick={() =>
            handleProceed({
              credits: activeCredits,
              priceUsd: activePrice,
              ...(selectedPack?.id ? { packId: selectedPack.id } : {}),
            })
          }
          {...slotProps(
            'cta',
            'w-full cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          Continue to Checkout · {formatUsd(activePrice)}
        </button>
      </div>
    </div>
  );
}

function CreditTopUpPickerConnected(props: CreditTopUpPickerProps) {
  const balance = useOrgCreditBalance(props.orgId);
  const createGrant = useCreateOrgCreditGrant(props.orgId);
  const baseBalance =
    props.currentBalanceCredits ?? (balance.data ? parseNumeric(balance.data.remainingCredits) : 0);
  const shouldGrant = props.applyGrantDirectly || !props.onCheckout;

  return (
    <CreditTopUpPickerView
      {...props}
      baseBalance={baseBalance}
      handleProceed={(selection) => {
        if (shouldGrant) {
          void createGrant.mutateAsync({
            amountCredits: String(selection.credits),
            reason: selection.packId ? `Top-up pack ${selection.packId}` : 'Self-service top-up',
            actorUserId: props.actorUserId ?? 'org-self-service',
            idempotencyKey: `topup-${props.orgId}-${selection.credits}-${selection.packId ?? 'custom'}`,
          });
        }
        props.onCheckout?.(selection);
      }}
    />
  );
}

export function CreditTopUpPicker(props: CreditTopUpPickerProps) {
  const ctx = useOptionalTokenSvc();
  if (ctx) return <CreditTopUpPickerConnected {...props} />;
  return (
    <CreditTopUpPickerView
      {...props}
      baseBalance={props.currentBalanceCredits ?? 0}
      handleProceed={(selection) => props.onCheckout?.(selection)}
    />
  );
}
