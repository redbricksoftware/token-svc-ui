import { useState } from 'react';
import { useOrgCreditGrants } from '../../../hooks/admin/useOrgCreditGrants';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import type { CreditGrantRowDTO } from '../../../types';
import { UtilizationBar } from '../shared/UtilizationBar';
import { formatCompactNumber, parseNumeric } from '../shared/formatDisplayValue';

export interface CreditBucketItem {
  id: string;
  label: string;
  remainingCredits: number;
  totalCredits: number;
  expiresLabel?: string;
  expiringSoon?: boolean;
}

export interface CreditGrantLedgerProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  showBurnOrder?: boolean;
  burnOrderLabel?: string;
  showExpiringSoon?: boolean;
  buckets?: CreditBucketItem[];
  /** Controlled override — skips network fetch when provided. */
  grants?: CreditGrantRowDTO[];
}

function CreditGrantLedgerView(
  props: CreditGrantLedgerProps & { grantRows: CreditGrantRowDTO[] },
) {
  const {
    showBurnOrder = true,
    burnOrderLabel = 'Burn order: FIFO (expiring soonest)',
    showExpiringSoon = true,
    buckets,
    grantRows,
  } = props;

  const { rootProps, slotProps } = useWidgetStyling('credit-grant-ledger', props);
  const [nowMs] = useState(() => Date.now());

  const derivedBuckets: CreditBucketItem[] =
    buckets ??
    grantRows
      .filter((g) => parseNumeric(g.amountCredits) > 0)
      .slice(0, 5)
      .map((g) => {
        const amt = parseNumeric(g.amountCredits);
        const daysLeft = g.expiresAt
          ? Math.ceil((new Date(g.expiresAt).getTime() - nowMs) / 86_400_000)
          : null;
        return {
          id: g.id,
          label: `${g.source}`,
          remainingCredits: amt,
          totalCredits: amt,
          expiresLabel: g.expiresAt
            ? `Expires ${new Date(g.expiresAt).toLocaleDateString()}`
            : 'No expiration',
          expiringSoon: daysLeft !== null && daysLeft <= 14,
        };
      });

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-center justify-between gap-2')}>
        <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
          Credit Buckets &amp; Expirations
        </h3>
        {showBurnOrder && (
          <span {...slotProps('badge', 'rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-800')}>
            {burnOrderLabel}
          </span>
        )}
      </div>

      <div {...slotProps('body', 'mt-3 space-y-3')}>
        {derivedBuckets.length > 0 && (
          <div className="space-y-2">
            {derivedBuckets.map((bucket) => {
              const pct = bucket.totalCredits > 0 ? (bucket.remainingCredits / bucket.totalCredits) * 100 : 0;
              return (
                <div
                  key={bucket.id}
                  {...slotProps(
                    'kpiTile',
                    'rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface-subtle,#fafafa)] p-2.5',
                  )}
                >
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 font-medium">
                      {bucket.label}
                      {showExpiringSoon && bucket.expiresLabel && (
                        <span
                          {...slotProps(
                            'badge',
                            `rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                              bucket.expiringSoon
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-zinc-100 text-zinc-700'
                            }`,
                          )}
                        >
                          {bucket.expiresLabel}
                        </span>
                      )}
                    </span>
                    <span className="font-mono">
                      <strong>{formatCompactNumber(bucket.remainingCredits)}</strong> /{' '}
                      {formatCompactNumber(bucket.totalCredits)} cr
                    </span>
                  </div>
                  <UtilizationBar
                    actualPercent={pct}
                    size="sm"
                    hideCaption
                    label={`${bucket.label} remaining`}
                    unstyled={props.unstyled}
                  />
                </div>
              );
            })}
          </div>
        )}

        <div className="overflow-x-auto">
          {grantRows.length === 0 ? (
            <p {...slotProps('empty', 'text-xs text-[var(--tsui-text-soft,#71717a)]')}>
              No grants recorded yet.
            </p>
          ) : (
            <table {...slotProps('table', 'w-full border-collapse text-xs')}>
              <thead>
                <tr className="text-left text-[11px] uppercase text-[var(--tsui-text-soft,#71717a)]">
                  <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Date</th>
                  <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Source</th>
                  <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 pr-2">Reason</th>
                  <th className="border-b border-[var(--tsui-border,#e4e4e7)] py-1.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {grantRows.map((g) => {
                  const amt = parseNumeric(g.amountCredits);
                  const reason =
                    typeof g.metadata?.reason === 'string' ? g.metadata.reason : g.periodKey ?? '—';
                  return (
                    <tr key={g.id} {...slotProps('row', 'border-b border-zinc-100 last:border-b-0')}>
                      <td className="py-1.5 pr-2 text-[var(--tsui-text-soft,#71717a)] whitespace-nowrap">
                        {new Date(g.grantedAt).toLocaleDateString()}
                      </td>
                      <td className="py-1.5 pr-2">
                        <span {...slotProps('badge', 'rounded-full bg-zinc-100 px-2 py-0.5 text-[10.5px] font-medium')}>
                          {g.source}
                        </span>
                      </td>
                      <td className="py-1.5 pr-2">{reason}</td>
                      <td
                        className={`py-1.5 text-right font-mono font-semibold ${
                          amt < 0 ? 'text-red-700' : 'text-emerald-700'
                        }`}
                      >
                        {amt >= 0 ? '+' : ''}
                        {formatCompactNumber(amt)} cr
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function CreditGrantLedgerConnected(props: CreditGrantLedgerProps) {
  const query = useOrgCreditGrants(props.orgId);
  const { rootProps, slotProps } = useWidgetStyling('credit-grant-ledger', props);

  if (query.isPending) {
    return (
      <div {...rootProps('rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500')}>
        <span {...slotProps('loading')}>Loading…</span>
      </div>
    );
  }

  if (query.isError) {
    return (
      <div {...rootProps('rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700')} role="alert">
        <span {...slotProps('error')}>Couldn&apos;t load credit grants.</span>
      </div>
    );
  }

  const rows = query.data?.pages.flatMap((p) => p.items) ?? [];
  return <CreditGrantLedgerView {...props} grantRows={rows} />;
}

export function CreditGrantLedger(props: CreditGrantLedgerProps) {
  if (props.grants) return <CreditGrantLedgerView {...props} grantRows={props.grants} />;
  return <CreditGrantLedgerConnected {...props} />;
}
