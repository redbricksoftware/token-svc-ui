import { useState } from 'react';
import {
  useConsumeCreditReservation,
  useExtendCreditReservation,
  useReleaseCreditReservation,
} from '../../../hooks/admin/useCreditReservations';
import { useOptionalTokenSvc, useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { UtilizationBar } from '../shared/UtilizationBar';
import { formatCompactNumber, parseNumeric } from '../shared/formatDisplayValue';

export interface LiveReservationBadgeProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  reservationId: string;
  heldCredits: number | bigint | string;
  settledCredits: number | bigint | string;
  ttlSeconds?: number;
  extendTtlMs?: number;
  showBar?: boolean;
  showTtl?: boolean;
  actualPercent?: number;
  projectedPercent?: number;
  onExtendTtl?: (reservationId: string) => void;
  onSettle?: (reservationId: string) => void;
}

function formatTtl(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(clamped / 60)).padStart(2, '0');
  const ss = String(clamped % 60).padStart(2, '0');
  return `TTL ${mm}:${ss}`;
}

function LiveReservationBadgeView(
  props: LiveReservationBadgeProps & {
    handleExtend?: () => void;
    handleSettle?: () => void;
    localTtl?: number;
    statusMessage?: string | null;
    busy?: boolean;
  },
) {
  const {
    reservationId,
    heldCredits,
    settledCredits,
    ttlSeconds,
    showBar = true,
    showTtl = true,
    actualPercent = 58,
    projectedPercent,
    handleExtend,
    handleSettle,
    localTtl,
    statusMessage,
    busy = false,
  } = props;

  const { rootProps, slotProps } = useWidgetStyling('live-reservation-badge', props);

  const held = parseNumeric(heldCredits);
  const settled = parseNumeric(settledCredits);
  const release = Math.max(0, held - settled);
  const reservedPercent = held > 0 ? Math.min(25, (release / held) * 12) : 0;
  const effectiveTtl = localTtl ?? ttlSeconds;

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
        { 'data-tsui-state': release > 0 ? 'held' : 'settled' },
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-center justify-between gap-2')}>
        <div className="flex items-center gap-2">
          <h4 {...slotProps('title', 'm-0 text-sm font-semibold text-[var(--tsui-text,#18181b)]')}>
            In-Flight Hold
          </h4>
          <span {...slotProps('badge', 'rounded-full border border-[var(--tsui-border,#e4e4e7)] px-2 py-0.5 font-mono text-[11px]')}>
            {reservationId}
          </span>
        </div>
        {showTtl && effectiveTtl !== undefined && (
          <span {...slotProps('badge', 'rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-900')}>
            {formatTtl(effectiveTtl)}
          </span>
        )}
      </div>

      <div {...slotProps('kpiGrid', 'mt-3 grid grid-cols-3 gap-2')}>
        <div {...slotProps('kpiTile', 'rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2')}>
          <div className="text-[11px] text-[var(--tsui-text-soft,#71717a)]">Held</div>
          <div className="font-mono text-sm font-bold">{formatCompactNumber(held)} cr</div>
        </div>
        <div {...slotProps('kpiTile', 'rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2')}>
          <div className="text-[11px] text-[var(--tsui-text-soft,#71717a)]">Settled</div>
          <div className="font-mono text-sm font-bold">{formatCompactNumber(settled)} cr</div>
        </div>
        <div {...slotProps('kpiTile', 'rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2')}>
          <div className="text-[11px] text-[var(--tsui-text-soft,#71717a)]">Est. Release</div>
          <div className="font-mono text-sm font-bold text-emerald-700">{formatCompactNumber(release)} cr</div>
        </div>
      </div>

      {showBar && (
        <div {...slotProps('body', 'mt-3')}>
          <UtilizationBar
            actualPercent={actualPercent}
            reservedPercent={reservedPercent}
            projectedPercent={projectedPercent}
            showProjection={projectedPercent !== undefined}
            size="md"
            label={`Reservation ${reservationId}`}
            unstyled={props.unstyled}
          />
        </div>
      )}

      {statusMessage && (
        <p {...slotProps('caption', 'mt-2 m-0 text-xs text-emerald-700')} role="status">
          {statusMessage}
        </p>
      )}

      {(handleExtend || handleSettle) && (
        <div {...slotProps('footer', 'mt-3 flex flex-wrap justify-end gap-2')}>
          {handleExtend && (
            <button
              type="button"
              disabled={busy}
              onClick={handleExtend}
              {...slotProps(
                'button',
                'cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1 text-xs font-medium disabled:opacity-50',
              )}
            >
              Extend TTL
            </button>
          )}
          {handleSettle && (
            <button
              type="button"
              disabled={busy}
              onClick={handleSettle}
              {...slotProps(
                'cta',
                'cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-50',
              )}
            >
              Settle &amp; Release
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function LiveReservationBadgeConnected(props: LiveReservationBadgeProps) {
  const extend = useExtendCreditReservation(props.orgId);
  const consume = useConsumeCreditReservation(props.orgId);
  const release = useReleaseCreditReservation(props.orgId);
  const [localTtl, setLocalTtl] = useState<number | undefined>(props.ttlSeconds);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const ttlMs = props.extendTtlMs ?? 300_000;
  const settledNum = parseNumeric(props.settledCredits);
  const busy = extend.isPending || consume.isPending || release.isPending;

  async function onExtend() {
    const res = await extend.mutateAsync({ reservationId: props.reservationId, ttlMs });
    if (res.extended) {
      setLocalTtl((prev) => (prev ?? props.ttlSeconds ?? 0) + Math.round(ttlMs / 1000));
      setStatusMessage('Reservation TTL extended.');
    } else {
      setStatusMessage(`Hold status: ${res.status}`);
    }
    props.onExtendTtl?.(props.reservationId);
  }

  async function onSettle() {
    if (settledNum <= 0) {
      const res = await release.mutateAsync({ reservationId: props.reservationId });
      setStatusMessage(res.released ? 'Reservation released.' : `Hold status: ${res.status}`);
    } else {
      const actualCreditsMicro = (BigInt(Math.round(settledNum)) * 1_000_000n).toString();
      const res = await consume.mutateAsync({
        reservationId: props.reservationId,
        actualCreditsMicro,
      });
      setStatusMessage(res.consumed ? 'Reservation settled.' : `Hold status: ${res.status}`);
    }
    props.onSettle?.(props.reservationId);
  }

  return (
    <LiveReservationBadgeView
      {...props}
      localTtl={localTtl}
      statusMessage={statusMessage}
      busy={busy}
      handleExtend={() => void onExtend()}
      handleSettle={() => void onSettle()}
    />
  );
}

export function LiveReservationBadge(props: LiveReservationBadgeProps) {
  const ctx = useOptionalTokenSvc();
  if (ctx) return <LiveReservationBadgeConnected {...props} />;
  return (
    <LiveReservationBadgeView
      {...props}
      handleExtend={props.onExtendTtl ? () => props.onExtendTtl?.(props.reservationId) : undefined}
      handleSettle={props.onSettle ? () => props.onSettle?.(props.reservationId) : undefined}
    />
  );
}
