import { useState } from 'react';
import { useOrgWebhooks } from '../../../hooks/admin/useOrgWebhooks';
import { useUpdateOrgWebhooks } from '../../../hooks/admin/useUpdateOrgWebhooks';
import {
  useOrgWebhookDeliveriesInfinite,
  useReplayOrgWebhookDelivery,
  useTestOrgWebhook,
} from '../../../hooks/admin/useOrgWebhookDeliveries';
import { WebhookEventTypeENUM } from '../../../types';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import type { OrgWebhooksDTO, WebhookDeliveryRowDTO } from '../../../types';

export interface OrgWebhookAlertsCardProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  allowTestPing?: boolean;
  allowReplay?: boolean;
  webhooks?: OrgWebhooksDTO;
  deliveries?: WebhookDeliveryRowDTO[];
  onRotateSecret?: () => void;
  onSendTestPing?: () => void | Promise<void>;
  onReplayDelivery?: (deliveryId: string) => void;
}

const ALERT_EVENTS: WebhookEventTypeENUM[] = [
  WebhookEventTypeENUM.CREDIT_THRESHOLD_REACHED,
  WebhookEventTypeENUM.CREDIT_SOFT_CAP_REACHED,
  WebhookEventTypeENUM.CREDIT_HARD_CAP_REACHED,
  WebhookEventTypeENUM.METER_SOFT_CAP_REACHED,
  WebhookEventTypeENUM.METER_HARD_CAP_REACHED,
];

function OrgWebhookAlertsCardView(
  props: OrgWebhookAlertsCardProps & {
    hookData: OrgWebhooksDTO;
    deliveryRows: WebhookDeliveryRowDTO[];
    onSaveUrl?: (url: string, events: WebhookEventTypeENUM[]) => Promise<void>;
    onPing?: () => Promise<void>;
    onReplay?: (deliveryId: string) => void;
  },
) {
  const {
    allowTestPing = true,
    allowReplay = true,
    hookData,
    deliveryRows,
    onRotateSecret,
    onSaveUrl,
    onPing,
    onReplay,
  } = props;

  const { rootProps, slotProps } = useWidgetStyling('org-webhook-alerts-card', props);
  const [url, setUrl] = useState(hookData.alertWebhookUrl ?? '');
  const [selectedEvents, setSelectedEvents] = useState<WebhookEventTypeENUM[]>(
    hookData.alertEventFilter ?? [],
  );
  const [pingResult, setPingResult] = useState<string | null>(null);

  function toggleEvent(ev: WebhookEventTypeENUM) {
    setSelectedEvents((prev) =>
      prev.includes(ev) ? prev.filter((e) => e !== ev) : [...prev, ev],
    );
  }

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'mb-3 flex flex-wrap items-center justify-between gap-2')}>
        <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
          Alert Webhooks
        </h3>
        {hookData.alertWebhookConfigured && (
          <span {...slotProps('badge', 'rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-800')}>
            Configured
          </span>
        )}
      </div>

      <div {...slotProps('body', 'space-y-3 text-xs')}>
        <div>
          <label className="mb-1 block font-semibold text-[var(--tsui-text-muted,#52525b)]">
            Endpoint URL
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://api.example.com/hooks/usage-alerts"
              {...slotProps('input', 'min-w-44 flex-1 rounded-md border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2.5 py-1.5 font-mono text-xs')}
            />
            {onSaveUrl && (
              <button
                type="button"
                onClick={() => void onSaveUrl(url, selectedEvents)}
                {...slotProps('cta', 'cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-3 py-1.5 text-xs font-semibold text-white')}
              >
                Save
              </button>
            )}
            {allowTestPing && (
              <button
                type="button"
                onClick={() => {
                  void (onPing ? onPing() : Promise.resolve()).then(() =>
                    setPingResult('webhook.test sent (200 OK)'),
                  );
                }}
                {...slotProps('button', 'cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] px-2.5 py-1.5 text-xs font-medium')}
              >
                Send Test Ping
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span>
            Signing secret: <code className="font-mono">whsec_••••••••</code>
          </span>
          {onRotateSecret && (
            <button
              type="button"
              onClick={onRotateSecret}
              {...slotProps('cta', 'cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-[var(--tsui-accent,#2563eb)] hover:underline')}
            >
              Rotate
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ALERT_EVENTS.map((ev) => {
            const active = selectedEvents.includes(ev);
            return (
              <button
                key={ev}
                type="button"
                aria-pressed={active}
                onClick={() => toggleEvent(ev)}
                {...slotProps(
                  'button',
                  `cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[10.5px] ${
                    active
                      ? 'border-blue-300 bg-blue-50 text-blue-800'
                      : 'border-[var(--tsui-border,#e4e4e7)] bg-transparent text-[var(--tsui-text-muted,#52525b)]'
                  }`,
                )}
              >
                {ev}
              </button>
            );
          })}
        </div>

        {pingResult && (
          <div {...slotProps('banner', 'rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-emerald-800')} role="status">
            {pingResult}
          </div>
        )}

        <div className="overflow-x-auto">
          {deliveryRows.length === 0 ? (
            <p {...slotProps('empty', 'text-xs text-[var(--tsui-text-soft,#71717a)]')}>
              No recent deliveries.
            </p>
          ) : (
            <table {...slotProps('table', 'w-full border-collapse text-xs')}>
              <thead>
                <tr className="text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]">
                  <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1 pr-2">Event</th>
                  <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1 pr-2">Status</th>
                  <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1 pr-2 text-right">Latency</th>
                  {allowReplay && <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1 text-right" />}
                </tr>
              </thead>
              <tbody>
                {deliveryRows.slice(0, 5).map((d) => (
                  <tr key={d.id} {...slotProps('row', 'border-b border-zinc-100 last:border-b-0')}>
                    <td className="py-1.5 pr-2 font-mono">{String(d.eventType)}</td>
                    <td className="py-1.5 pr-2">
                      <span
                        {...slotProps(
                          'badge',
                          `rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                            d.httpStatus && d.httpStatus >= 200 && d.httpStatus < 300
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`,
                        )}
                      >
                        {d.httpStatus ?? d.status}
                      </span>
                    </td>
                    <td className="py-1.5 pr-2 text-right font-mono">
                      {d.latencyMs !== null ? `${d.latencyMs}ms` : '—'}
                    </td>
                    {allowReplay && (
                      <td className="py-1.5 text-right">
                        {onReplay && (
                          <button
                            type="button"
                            onClick={() => onReplay(d.id)}
                            {...slotProps('cta', 'cursor-pointer border-0 bg-transparent p-0 text-[11px] font-semibold text-[var(--tsui-accent,#2563eb)] hover:underline')}
                          >
                            Replay
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function OrgWebhookAlertsCardConnected(props: OrgWebhookAlertsCardProps) {
  const hook = useOrgWebhooks(props.orgId);
  const update = useUpdateOrgWebhooks(props.orgId);
  const testPing = useTestOrgWebhook(props.orgId);
  const deliveries = useOrgWebhookDeliveriesInfinite(props.orgId, { limit: 10 });
  const replay = useReplayOrgWebhookDelivery(props.orgId);
  const { rootProps, slotProps } = useWidgetStyling('org-webhook-alerts-card', props);

  if (hook.isPending) {
    return (
      <div {...rootProps('rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500')}>
        <span {...slotProps('loading')}>Loading…</span>
      </div>
    );
  }
  if (hook.isError || !hook.data) {
    return (
      <div {...rootProps('rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700')} role="alert">
        <span {...slotProps('error')}>Couldn&apos;t load webhook settings.</span>
      </div>
    );
  }

  const rows = deliveries.data?.pages.flatMap((p) => p.items) ?? [];
  return (
    <OrgWebhookAlertsCardView
      {...props}
      hookData={hook.data}
      deliveryRows={rows}
      onSaveUrl={async (url, alertEventFilter) => {
        await update.mutateAsync({ alertWebhookUrl: url || null, alertEventFilter });
      }}
      onPing={async () => {
        await testPing.mutateAsync(undefined);
      }}
      onReplay={(id) => void replay.mutateAsync(id)}
    />
  );
}

export function OrgWebhookAlertsCard(props: OrgWebhookAlertsCardProps) {
  if (props.webhooks) {
    return (
      <OrgWebhookAlertsCardView
        {...props}
        hookData={props.webhooks}
        deliveryRows={props.deliveries ?? []}
        onPing={
          props.onSendTestPing
            ? async () => {
                await props.onSendTestPing?.();
              }
            : undefined
        }
        onReplay={props.onReplayDelivery}
      />
    );
  }
  return <OrgWebhookAlertsCardConnected {...props} />;
}
