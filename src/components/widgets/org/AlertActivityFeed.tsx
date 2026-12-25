import {
  useOrgWebhookDeliveriesInfinite,
  useReplayOrgWebhookDelivery,
} from '../../../hooks/admin/useOrgWebhookDeliveries';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';

export interface AlertActivityItem {
  id: string;
  eventType: string;
  message: string;
  timestampLabel: string;
  severity: 'info' | 'warning' | 'critical';
  deliveryId?: string;
}

export interface AlertActivityFeedProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  limit?: number;
  onAdjustCap?: (event: AlertActivityItem) => void;
  onReplayDelivery?: (deliveryId: string) => void;
  /** Controlled override — skips network fetch when provided. */
  items?: AlertActivityItem[];
}

function AlertActivityFeedView(
  props: AlertActivityFeedProps & {
    rows: AlertActivityItem[];
    onReplay?: (deliveryId: string) => void;
  },
) {
  const { onAdjustCap, rows, onReplay } = props;
  const { rootProps, slotProps } = useWidgetStyling('alert-activity-feed', props);

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'mb-2')}>
        <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
          Alert Activity Feed
        </h3>
      </div>

      <div {...slotProps('body', 'divide-y divide-zinc-100')}>
        {rows.length === 0 ? (
          <p {...slotProps('empty', 'py-2 text-sm text-[var(--tsui-text-soft,#71717a)]')}>
            No recent alerts.
          </p>
        ) : (
          rows.map((ev) => {
            const tone =
              ev.severity === 'critical'
                ? 'bg-red-100 text-red-800'
                : ev.severity === 'warning'
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-zinc-100 text-zinc-700';
            return (
              <div key={ev.id} {...slotProps('row', 'flex items-start justify-between gap-3 py-2.5 text-xs')}>
                <div className="space-y-1">
                  <span {...slotProps('badge', `rounded-full px-2 py-0.5 font-mono text-[10.5px] font-semibold ${tone}`)}>
                    {ev.eventType}
                  </span>
                  <div className="text-[var(--tsui-text,#18181b)]">{ev.message}</div>
                  <div className="text-[11px] text-[var(--tsui-text-soft,#71717a)]">
                    {ev.timestampLabel}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {onAdjustCap && (
                    <button
                      type="button"
                      onClick={() => onAdjustCap(ev)}
                      {...slotProps('button', 'cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-transparent px-2 py-1 text-[11px] font-medium')}
                    >
                      Adjust Cap
                    </button>
                  )}
                  {onReplay && ev.deliveryId && (
                    <button
                      type="button"
                      onClick={() => onReplay(ev.deliveryId!)}
                      {...slotProps('cta', 'cursor-pointer border-0 bg-transparent p-0 text-[11px] font-semibold text-[var(--tsui-accent,#2563eb)] hover:underline')}
                    >
                      Replay
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function AlertActivityFeedConnected(props: AlertActivityFeedProps) {
  const deliveries = useOrgWebhookDeliveriesInfinite(props.orgId, { limit: props.limit ?? 10 });
  const replay = useReplayOrgWebhookDelivery(props.orgId);

  const raw = deliveries.data?.pages.flatMap((p) => p.items) ?? [];
  const rows: AlertActivityItem[] = raw.slice(0, props.limit ?? 10).map((d) => ({
    id: d.id,
    eventType: String(d.eventType),
    message: d.errorMessage ?? `Delivered to ${d.url} (${d.httpStatus ?? d.status})`,
    timestampLabel: new Date(d.createdAt).toLocaleString(),
    severity: String(d.eventType).includes('hard_cap')
      ? 'critical'
      : String(d.eventType).includes('soft_cap') || String(d.eventType).includes('cutoff')
        ? 'warning'
        : 'info',
    deliveryId: d.id,
  }));

  return (
    <AlertActivityFeedView
      {...props}
      rows={rows}
      onReplay={(id) => {
        if (props.onReplayDelivery) props.onReplayDelivery(id);
        else void replay.mutateAsync(id);
      }}
    />
  );
}

export function AlertActivityFeed(props: AlertActivityFeedProps) {
  if (props.items) {
    return (
      <AlertActivityFeedView
        {...props}
        rows={props.items}
        onReplay={props.onReplayDelivery}
      />
    );
  }
  return <AlertActivityFeedConnected {...props} />;
}
