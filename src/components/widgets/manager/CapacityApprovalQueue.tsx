import { useState } from 'react';
import { useCreateOrgCreditGrant } from '../../../hooks/admin/useCreateOrgCreditGrant';
import {
  useCreateOrgMeterCap,
  useOrgMeterCaps,
  useUpdateOrgMeterCap,
} from '../../../hooks/admin/useFeesAndCaps';
import { MeterCapWindowENUM } from '../../../types';
import { useOptionalTokenSvc, useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';

export interface CapacityApprovalRequest {
  id: string;
  requesterName: string;
  subjectId?: string;
  meterSlug?: string;
  teamName?: string;
  currentPercent: number;
  projectedPercent?: number;
  requestedAmount: string;
  resourceLabel: string;
  justification: string;
}

export interface CapacityApprovalQueueProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  dimensionKey?: string;
  dimensionValue?: string;
  actorUserId?: string;
  applyOnApprove?: boolean;
  requests: CapacityApprovalRequest[];
  onApprove?: (req: CapacityApprovalRequest, approvedAmount: string) => void | Promise<void>;
  onDeny?: (req: CapacityApprovalRequest) => void | Promise<void>;
}

function CapacityApprovalQueueView(
  props: CapacityApprovalQueueProps & {
    handleApprove: (req: CapacityApprovalRequest, amt: string) => Promise<void>;
    handleDeny: (req: CapacityApprovalRequest) => Promise<void>;
  },
) {
  const { dimensionValue, requests, handleApprove, handleDeny } = props;
  const { rootProps, slotProps } = useWidgetStyling('capacity-approval-queue', props);

  const [amounts, setAmounts] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const r of requests) init[r.id] = r.requestedAmount;
    return init;
  });
  const [decisions, setDecisions] = useState<Record<string, { status: 'approved' | 'denied'; amount?: string }>>({});

  const pendingCount = requests.filter((r) => !decisions[r.id]).length;

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-center justify-between gap-2')}>
        <div>
          <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
            Pending Capacity Requests
          </h3>
          <p {...slotProps('subtitle', 'm-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]')}>
            {pendingCount} pending{dimensionValue ? ` · ${dimensionValue}` : ''}
          </p>
        </div>
      </div>

      <div {...slotProps('body', 'mt-3 overflow-x-auto')}>
        {requests.length === 0 ? (
          <p {...slotProps('empty', 'text-sm text-[var(--tsui-text-soft,#71717a)]')}>
            No pending requests.
          </p>
        ) : (
          <table {...slotProps('table', 'w-full border-collapse text-xs')}>
            <thead>
              <tr className="text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]">
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Requester</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Current / Proj.</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Request</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Approve Amt</th>
                <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right">Decision</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => {
                const dec = decisions[req.id];
                const amt = amounts[req.id] ?? req.requestedAmount;
                const badgeTone =
                  (req.projectedPercent ?? req.currentPercent) > 100
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-emerald-100 text-emerald-800';
                return (
                  <tr key={req.id} {...slotProps('row', 'border-b border-zinc-100 last:border-b-0')}>
                    <td className="py-2 pr-2">
                      <strong>{req.requesterName}</strong>
                      {req.teamName && (
                        <div className="text-[10.5px] text-[var(--tsui-text-soft,#71717a)]">
                          {req.teamName}
                        </div>
                      )}
                    </td>
                    <td className="py-2 pr-2">
                      <span {...slotProps('badge', `rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${badgeTone}`)}>
                        {req.currentPercent}%
                        {req.projectedPercent !== undefined ? ` → ${req.projectedPercent}%` : ''}
                      </span>
                    </td>
                    <td className="py-2 pr-2">
                      <strong className="font-mono">
                        +{req.requestedAmount} {req.resourceLabel}
                      </strong>
                      <div className="text-[11px] text-[var(--tsui-text-soft,#71717a)]">
                        {req.justification}
                      </div>
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        aria-label={`Approve amount for ${req.requesterName}`}
                        value={amt}
                        disabled={Boolean(dec)}
                        onChange={(e) => setAmounts((prev) => ({ ...prev, [req.id]: e.target.value }))}
                        {...slotProps('input', 'w-20 rounded border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2 py-1 font-mono text-xs disabled:opacity-50')}
                      />
                    </td>
                    <td className="py-2 text-right whitespace-nowrap">
                      {dec ? (
                        <span
                          {...slotProps(
                            'badge',
                            `rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                              dec.status === 'approved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-800'
                            }`,
                          )}
                        >
                          {dec.status === 'approved' ? `Approved (+${dec.amount})` : 'Denied'}
                        </span>
                      ) : (
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              void handleApprove(req, amt);
                              setDecisions((prev) => ({ ...prev, [req.id]: { status: 'approved', amount: amt } }));
                            }}
                            {...slotProps(
                              'cta',
                              'cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-2.5 py-1 text-xs font-semibold text-white',
                            )}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              void handleDeny(req);
                              setDecisions((prev) => ({ ...prev, [req.id]: { status: 'denied' } }));
                            }}
                            {...slotProps(
                              'button',
                              'cursor-pointer rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-transparent px-2.5 py-1 text-xs font-medium',
                            )}
                          >
                            Deny
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function CapacityApprovalQueueConnected(props: CapacityApprovalQueueProps) {
  const createGrant = useCreateOrgCreditGrant(props.orgId);
  const caps = useOrgMeterCaps(props.orgId);
  const createCap = useCreateOrgMeterCap(props.orgId);
  const updateCap = useUpdateOrgMeterCap(props.orgId);

  const shouldApply = props.applyOnApprove || !props.onApprove;

  return (
    <CapacityApprovalQueueView
      {...props}
      handleApprove={async (req, amt) => {
        if (shouldApply) {
          const isCredits = req.meterSlug === 'credits' || req.resourceLabel === 'cr';
          if (isCredits) {
            await createGrant.mutateAsync({
              amountCredits: amt,
              reason: req.justification || `Approved capacity request ${req.id}`,
              actorUserId: props.actorUserId ?? 'admin',
              idempotencyKey: `approval-${req.id}`,
            });
          } else {
            const slug = req.meterSlug ?? req.resourceLabel;
            const match = (caps.data?.items ?? []).find(
              (c) =>
                c.meterSlug === slug &&
                (req.subjectId ? c.dimensionKey === 'subjectId' && c.dimensionValue === req.subjectId : !c.dimensionKey),
            );
            if (match) {
              const cur = match.hardCapMicro ? Number(BigInt(match.hardCapMicro)) / 1_000_000 : 0;
              await updateCap.mutateAsync({
                capId: match.id,
                body: { hardCap: String(cur + Number(amt)) },
              });
            } else {
              await createCap.mutateAsync({
                meterSlug: slug,
                window: MeterCapWindowENUM.MONTH,
                ...(req.subjectId ? { dimensionKey: 'subjectId', dimensionValue: req.subjectId } : {}),
                hardCap: amt,
              });
            }
          }
        }
        await props.onApprove?.(req, amt);
      }}
      handleDeny={async (req) => {
        await props.onDeny?.(req);
      }}
    />
  );
}

export function CapacityApprovalQueue(props: CapacityApprovalQueueProps) {
  const ctx = useOptionalTokenSvc();
  if (ctx) return <CapacityApprovalQueueConnected {...props} />;
  return (
    <CapacityApprovalQueueView
      {...props}
      handleApprove={async (req, amt) => {
        await props.onApprove?.(req, amt);
      }}
      handleDeny={async (req) => {
        await props.onDeny?.(req);
      }}
    />
  );
}
