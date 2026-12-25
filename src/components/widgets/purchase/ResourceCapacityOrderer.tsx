import { useState } from 'react';
import {
  useCreateOrgMeterCap,
  useOrgMeterCaps,
  useUpdateOrgMeterCap,
} from '../../../hooks/admin/useFeesAndCaps';
import { useMeters } from '../../../hooks/admin/useMeters';
import { MeterCapWindowENUM } from '../../../types';
import { useOptionalTokenSvc, useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { formatUsd } from '../shared/formatDisplayValue';

export interface CapacityOrderItemConfig {
  meterSlug: string;
  label: string;
  unitPriceUsd: number;
  unitLabel: string;
  stepSize?: number;
  currentLabel?: string;
  initialQty?: number;
  existingCapId?: string;
  existingHardCap?: number;
}

export interface ResourceCapacityOrdererProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  items?: CapacityOrderItemConfig[];
  showPricingPreview?: boolean;
  applyCapsDirectly?: boolean;
  onOrder?: (order: {
    items: Array<{ meterSlug: string; quantity: number; subtotalUsd: number }>;
    totalUsd: number;
  }) => void;
}

function ResourceCapacityOrdererView(
  props: ResourceCapacityOrdererProps & {
    resolvedItems: CapacityOrderItemConfig[];
    onPersist?: (lines: Array<{ item: CapacityOrderItemConfig; quantity: number }>) => Promise<void>;
  },
) {
  const { showPricingPreview = true, onOrder, resolvedItems, onPersist } = props;
  const { rootProps, slotProps } = useWidgetStyling('resource-capacity-orderer', props);

  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const item of resolvedItems) {
      init[item.meterSlug] = item.initialQty ?? 0;
    }
    return init;
  });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const orderLines = resolvedItems.map((item) => {
    const qty = quantities[item.meterSlug] ?? 0;
    return {
      item,
      meterSlug: item.meterSlug,
      quantity: qty,
      subtotalUsd: qty * item.unitPriceUsd,
    };
  });
  const totalUsd = orderLines.reduce((acc, line) => acc + line.subtotalUsd, 0);

  async function handleSubmit() {
    const active = orderLines.filter((l) => l.quantity > 0);
    if (onPersist) {
      await onPersist(active.map((a) => ({ item: a.item, quantity: a.quantity })));
      setStatusMsg('Capacity updated.');
    }
    onOrder?.({
      items: active.map(({ meterSlug, quantity, subtotalUsd }) => ({
        meterSlug,
        quantity,
        subtotalUsd,
      })),
      totalUsd,
    });
  }

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'mb-2')}>
        <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
          Order Additional Capacity
        </h3>
      </div>

      <div {...slotProps('body', 'divide-y divide-zinc-100')}>
        {resolvedItems.length === 0 ? (
          <p {...slotProps('empty', 'py-2 text-xs text-[var(--tsui-text-soft,#71717a)]')}>
            No meters available.
          </p>
        ) : (
          resolvedItems.map((item) => {
            const qty = quantities[item.meterSlug] ?? 0;
            const step = item.stepSize ?? 1;
            return (
              <div
                key={item.meterSlug}
                {...slotProps('row', 'flex items-center justify-between gap-3 py-2.5')}
              >
                <div>
                  <div className="text-sm font-medium text-[var(--tsui-text,#18181b)]">{item.label}</div>
                  <div className="text-xs text-[var(--tsui-text-soft,#71717a)]">
                    {formatUsd(item.unitPriceUsd)} / {item.unitLabel}
                    {item.currentLabel ? ` · Current: ${item.currentLabel}` : ''}
                  </div>
                </div>
                <div className="inline-flex items-center overflow-hidden rounded-md border border-[var(--tsui-border-strong,#d4d4d8)]">
                  <button
                    type="button"
                    aria-label={`Decrease ${item.label}`}
                    onClick={() =>
                      setQuantities((prev) => ({
                        ...prev,
                        [item.meterSlug]: Math.max(0, (prev[item.meterSlug] ?? 0) - step),
                      }))
                    }
                    {...slotProps(
                      'button',
                      'h-7 w-7 cursor-pointer border-0 bg-[var(--tsui-surface-subtle,#fafafa)] text-sm font-bold hover:bg-zinc-200',
                    )}
                  >
                    −
                  </button>
                  <span className="min-w-8 text-center font-mono text-xs font-semibold">{qty}</span>
                  <button
                    type="button"
                    aria-label={`Increase ${item.label}`}
                    onClick={() =>
                      setQuantities((prev) => ({
                        ...prev,
                        [item.meterSlug]: (prev[item.meterSlug] ?? 0) + step,
                      }))
                    }
                    {...slotProps(
                      'button',
                      'h-7 w-7 cursor-pointer border-0 bg-[var(--tsui-surface-subtle,#fafafa)] text-sm font-bold hover:bg-zinc-200',
                    )}
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {showPricingPreview && (
        <div
          {...slotProps(
            'kpiTile',
            'mt-3 flex items-center justify-between rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-3 py-2 text-xs',
          )}
        >
          <span className="text-[var(--tsui-text-muted,#52525b)]">Estimated delta</span>
          <strong className="font-mono text-base">+{formatUsd(totalUsd)}</strong>
        </div>
      )}

      {statusMsg && (
        <p {...slotProps('caption', 'mt-2 m-0 text-xs text-emerald-700')} role="status">
          {statusMsg}
        </p>
      )}

      <div {...slotProps('footer', 'mt-3')}>
        <button
          type="button"
          disabled={orderLines.every((l) => l.quantity <= 0)}
          onClick={() => void handleSubmit()}
          {...slotProps(
            'cta',
            'w-full cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          Order Capacity · +{formatUsd(totalUsd)}
        </button>
      </div>
    </div>
  );
}

function ResourceCapacityOrdererConnected(props: ResourceCapacityOrdererProps) {
  const meters = useMeters();
  const caps = useOrgMeterCaps(props.orgId);
  const createCap = useCreateOrgMeterCap(props.orgId);
  const updateCap = useUpdateOrgMeterCap(props.orgId);

  const resolvedItems: CapacityOrderItemConfig[] =
    props.items ??
    (meters.data?.items ?? []).map((m) => {
      const cap = (caps.data?.items ?? []).find((c) => c.meterSlug === m.slug && !c.dimensionKey);
      const existingHard = cap?.hardCapMicro ? Number(BigInt(cap.hardCapMicro)) / 1_000_000 : 0;
      return {
        meterSlug: m.slug,
        label: m.displayName,
        unitPriceUsd: 0,
        unitLabel: m.unit,
        currentLabel: cap?.hardCapMicro ? `${existingHard} ${m.unit}` : 'Unlimited',
        existingCapId: cap?.id,
        existingHardCap: existingHard,
      };
    });

  const shouldPersist = props.applyCapsDirectly || !props.onOrder;

  return (
    <ResourceCapacityOrdererView
      {...props}
      resolvedItems={resolvedItems}
      onPersist={
        shouldPersist
          ? async (lines) => {
              for (const { item, quantity } of lines) {
                const nextCap = String((item.existingHardCap ?? 0) + quantity);
                if (item.existingCapId) {
                  await updateCap.mutateAsync({
                    capId: item.existingCapId,
                    body: { hardCap: nextCap },
                  });
                } else {
                  await createCap.mutateAsync({
                    meterSlug: item.meterSlug,
                    window: MeterCapWindowENUM.MONTH,
                    hardCap: nextCap,
                  });
                }
              }
            }
          : undefined
      }
    />
  );
}

export function ResourceCapacityOrderer(props: ResourceCapacityOrdererProps) {
  const ctx = useOptionalTokenSvc();
  if (ctx) return <ResourceCapacityOrdererConnected {...props} />;
  return <ResourceCapacityOrdererView {...props} resolvedItems={props.items ?? []} />;
}
