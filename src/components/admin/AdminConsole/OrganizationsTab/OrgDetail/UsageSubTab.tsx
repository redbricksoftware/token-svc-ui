import { useMemo, useState } from 'react';
import { useAdminUsage } from '../../../../../hooks/admin/useAdminUsage';
import { useAdminUsageRollups } from '../../../../../hooks/admin/useAdminUsageRollups';
import { useAdminUsageBreakdown } from '../../../../../hooks/admin/useAdminUsageBreakdown';
import {
  useOrgMeterEvents,
  useOrgRatingSummary,
  useSubmitMeterEvent,
  useVoidMeterEvent,
} from '../../../../../hooks/admin/useMeterEventsAndSummary';
import { useOrgMeterBreakdown } from '../../../../../hooks/admin/useMeterAnalytics';
import { periodBoundsUtc } from '../../../../../period/periodBoundsUtc';
import { formatCost } from '../../../../../money/formatCost';
import { formatCredits } from '../../../../../money/formatCredits';
import { parseTokenSvcError } from '../../../../../errors/parseTokenSvcError';
import { LoadMore } from '../../../../shared/LoadMore';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { Button } from '../../../../shared/ui/Button';
import { STRINGS } from '../../../../../strings';
import type { FormEvent } from 'react';

type Preset = '7d' | '30d' | 'month' | 'custom';

function computeRange(preset: Preset, now: Date): { from: string; to: string } {
  if (preset === '7d') {
    const start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return { from: start.toISOString(), to: now.toISOString() };
  }
  if (preset === '30d') {
    const start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    return { from: start.toISOString(), to: now.toISOString() };
  }
  const { start, end } = periodBoundsUtc('month', now);
  return { from: start.toISOString(), to: end.toISOString() };
}

export function UsageSubTab({ orgId }: { orgId: string }) {
  const initial = useMemo(() => computeRange('month', new Date()), []);
  const [preset, setPreset] = useState<Preset>('month');
  const [customFrom, setCustomFrom] = useState(initial.from);
  const [customTo, setCustomTo] = useState(initial.to);
  const [breakdownBy, setBreakdownBy] = useState<'VENDOR' | 'MODEL'>('MODEL');
  const [analyticsMeterSlug, setAnalyticsMeterSlug] = useState('');
  const [analyticsGranularity, setAnalyticsGranularity] = useState<'day' | 'hour'>('day');
  const [analyticsGroupBy, setAnalyticsGroupBy] = useState('');

  const activeRange = useMemo(() => {
    if (preset === 'custom') return { from: customFrom, to: customTo };
    if (preset === 'month') return initial;
    return computeRange(preset, new Date());
  }, [preset, customFrom, customTo, initial]);

  const usage = useAdminUsage({ orgId, from: activeRange.from, to: activeRange.to });
  const rollups = useAdminUsageRollups({ orgId, from: activeRange.from, to: activeRange.to });
  const breakdown = useAdminUsageBreakdown({
    orgId,
    from: activeRange.from,
    to: activeRange.to,
    by: breakdownBy,
  });
  const ratingSummary = useOrgRatingSummary(orgId, activeRange.from, activeRange.to);
  const meterEvents = useOrgMeterEvents(orgId);
  const meterBreakdown = useOrgMeterBreakdown(
    orgId,
    {
      meterSlug: analyticsMeterSlug.trim(),
      from: activeRange.from,
      to: activeRange.to,
      granularity: analyticsGranularity,
      ...(analyticsGroupBy.trim() ? { groupBy: analyticsGroupBy.trim() } : {}),
    },
    Boolean(analyticsMeterSlug.trim()),
  );
  const voidMeterEvent = useVoidMeterEvent(orgId);
  const submitMeter = useSubmitMeterEvent(orgId);
  const [meterSlug, setMeterSlug] = useState('');
  const [meterQty, setMeterQty] = useState('1');
  const [meterSubjectId, setMeterSubjectId] = useState('');
  const [meterDesc, setMeterDesc] = useState('');
  const [meterErr, setMeterErr] = useState<string | null>(null);
  const [meterSaved, setMeterSaved] = useState(false);

  async function handleSubmitMeter(e: FormEvent) {
    e.preventDefault();
    setMeterErr(null);
    setMeterSaved(false);
    try {
      await submitMeter.mutateAsync({
        meterSlug: meterSlug.trim(),
        occurredAt: new Date().toISOString(),
        quantity: meterQty.trim(),
        subjectId: meterSubjectId.trim() || undefined,
        description: meterDesc.trim() || undefined,
      });
      setMeterSlug('');
      setMeterQty('1');
      setMeterSubjectId('');
      setMeterDesc('');
      setMeterSaved(true);
    } catch (err) {
      setMeterErr(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  const rows = usage.data?.pages.flatMap((p) => p.items) ?? [];
  const rollupItems = rollups.data?.items ?? [];
  const breakdownItems = breakdown.data?.items ?? [];
  const summaryLines = ratingSummary.data?.lines ?? [];
  const meterEventRows = meterEvents.data?.items ?? [];

  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <CardTitle>{STRINGS.usage.titleThisMonth}</CardTitle>
          <div className="flex flex-wrap items-center gap-1">
            {(['7d', '30d', 'month', 'custom'] as const).map((p) => (
              <Button
                key={p}
                type="button"
                size="sm"
                variant={preset === p ? 'primary' : 'secondary'}
                onClick={() => setPreset(p)}
              >
                {p === '7d'
                  ? STRINGS.usage.preset7d
                  : p === '30d'
                    ? STRINGS.usage.preset30d
                    : p === 'month'
                      ? STRINGS.usage.presetMonth
                      : STRINGS.usage.presetCustom}
              </Button>
            ))}
          </div>
        </div>
        {preset === 'custom' && (
          <div className="mb-3 flex flex-wrap gap-2">
            <label className="text-xs">
              {STRINGS.fields.from}
              <input
                className="ml-2 h-8 rounded-md border border-zinc-300 px-2 text-sm"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
              />
            </label>
            <label className="text-xs">
              {STRINGS.fields.to}
              <input
                className="ml-2 h-8 rounded-md border border-zinc-300 px-2 text-sm"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
              />
            </label>
          </div>
        )}

        {usage.isPending && (
          <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>
        )}
        {usage.isError && (
          <p className="text-sm text-red-700" role="alert">{STRINGS.state.networkError}</p>
        )}
        {!usage.isPending && !usage.isError && rows.length === 0 && (
          <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
        )}
        {rows.length > 0 && (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th>{STRINGS.fields.when}</th>
                <th>{STRINGS.fields.model}</th>
                <th>{STRINGS.fields.name}</th>
                <th className="text-right">{STRINGS.fields.cost}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-zinc-200">
                  <td className="py-1">{new Date(r.occurredAt).toLocaleString()}</td>
                  <td>{r.llm}/{r.model}</td>
                  <td>{r.name}</td>
                  <td className="text-right">
                    {formatCost({ cents: r.costCents, currency: r.currency })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <LoadMore query={usage} />
      </Card>

      {rollupItems.length > 0 && (
        <Card>
          <CardTitle>{STRINGS.usage.dailyRollupsTitle}</CardTitle>
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th scope="col">{STRINGS.fields.when}</th>
                <th scope="col" className="text-right">{STRINGS.usage.eventCount}</th>
                <th scope="col" className="text-right">{STRINGS.usage.creditsUsed}</th>
                <th scope="col" className="text-right">{STRINGS.fields.cost}</th>
              </tr>
            </thead>
            <tbody>
              {rollupItems.map((item) => (
                <tr key={item.day} className="border-t border-zinc-200">
                  <td className="py-1">{item.day}</td>
                  <td className="text-right">{item.eventCount}</td>
                  <td className="text-right">{formatCredits({ microCredits: item.totalCreditsMicro })}</td>
                  <td className="text-right">{formatCost({ cents: item.totalCostCents, currency: 'USD' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {breakdownItems.length > 0 && (
        <Card>
          <div className="mb-2 flex items-center justify-between gap-2">
            <CardTitle>{STRINGS.usage.breakdownTitle}</CardTitle>
            <select
              aria-label={STRINGS.usage.breakdownTitle}
              className="h-8 rounded-md border border-zinc-300 px-2 text-xs"
              value={breakdownBy}
              onChange={(e) => setBreakdownBy(e.target.value as 'VENDOR' | 'MODEL')}
            >
              <option value="MODEL">{STRINGS.usage.byModel}</option>
              <option value="VENDOR">{STRINGS.usage.byVendor}</option>
            </select>
          </div>
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th scope="col">{breakdownBy === 'VENDOR' ? STRINGS.usage.byVendor : STRINGS.usage.byModel}</th>
                <th scope="col" className="text-right">{STRINGS.usage.eventCount}</th>
                <th scope="col" className="text-right">{STRINGS.usage.creditsUsed}</th>
                <th scope="col" className="text-right">{STRINGS.fields.cost}</th>
              </tr>
            </thead>
            <tbody>
              {breakdownItems.map((item) => (
                <tr key={item.key} className="border-t border-zinc-200">
                  <td className="py-1">{item.key}</td>
                  <td className="text-right">{item.eventCount}</td>
                  <td className="text-right">{formatCredits({ microCredits: item.totalCreditsMicro })}</td>
                  <td className="text-right">{formatCost({ cents: item.totalCostCents, currency: 'USD' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {summaryLines.length > 0 && (
        <Card>
          <CardTitle>{STRINGS.meters.ratingSummaryTitle}</CardTitle>
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th scope="col">{STRINGS.meters.sku}</th>
                <th scope="col">{STRINGS.fields.name}</th>
                <th scope="col" className="text-right">{STRINGS.meters.quantity}</th>
                <th scope="col" className="text-right">{STRINGS.fields.total}</th>
              </tr>
            </thead>
            <tbody>
              {summaryLines.map((line) => (
                <tr key={`${line.kind}:${line.sku}`} className="border-t border-zinc-200">
                  <td className="py-1 font-mono text-xs">{line.sku}</td>
                  <td>{line.name}</td>
                  <td className="text-right">{line.quantityDecimal} {line.unit}</td>
                  <td className="text-right">{line.totalUsd}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {meterEventRows.length > 0 && (
        <Card>
          <CardTitle>{STRINGS.targets.submittedEventsTitle}</CardTitle>
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th scope="col">{STRINGS.fields.when}</th>
                <th scope="col">{STRINGS.meters.meterSlug}</th>
                <th scope="col">Source</th>
                <th scope="col" className="text-right">{STRINGS.meters.quantity}</th>
                <th scope="col">{STRINGS.meters.description}</th>
                <th scope="col">{STRINGS.fields.status}</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {meterEventRows.map((ev) => (
                <tr key={ev.id} className="border-t border-zinc-200">
                  <td className="py-1">{new Date(ev.occurredAt).toLocaleString()}</td>
                  <td className="font-mono text-xs">{ev.meterSlug}</td>
                  <td>{ev.source}</td>
                  <td className="text-right">{ev.quantityDecimal}</td>
                  <td>{ev.description ?? '—'}</td>
                  <td>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        ev.billable ? 'bg-green-100 text-green-800' : 'bg-zinc-200 text-zinc-700'
                      }`}
                    >
                      {ev.billable ? 'Billable' : STRINGS.targets.voided}
                    </span>
                  </td>
                  <td className="py-1 text-right">
                    {ev.billable && (
                      <Button
                        size="sm"
                        variant="ghost"
                        type="button"
                        onClick={() =>
                          void voidMeterEvent.mutateAsync({
                            eventId: ev.id,
                            body: { reason: 'Admin void' },
                          })
                        }
                      >
                        {STRINGS.targets.voidEvent}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Card>
        <CardTitle>{STRINGS.meters.breakdownTitle}</CardTitle>
        <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
          <div className="block">
            <span className="block">{STRINGS.meters.meterSlug}</span>
            <input
              aria-label="Analytics meter slug"
              placeholder="e.g. api-calls"
              className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2"
              value={analyticsMeterSlug}
              onChange={(e) => setAnalyticsMeterSlug(e.target.value)}
            />
          </div>
          <div className="block">
            <span className="block">Granularity</span>
            <select
              aria-label="Analytics granularity"
              className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2"
              value={analyticsGranularity}
              onChange={(e) => setAnalyticsGranularity(e.target.value as 'day' | 'hour')}
            >
              <option value="day">day</option>
              <option value="hour">hour</option>
            </select>
          </div>
          <div className="block">
            <span className="block">{STRINGS.credits.groupBy}</span>
            <input
              aria-label="Analytics group by"
              placeholder="region or subjectId"
              className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2"
              value={analyticsGroupBy}
              onChange={(e) => setAnalyticsGroupBy(e.target.value)}
            />
          </div>
        </div>
        {analyticsMeterSlug.trim() && meterBreakdown.isPending && (
          <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>
        )}
        {analyticsMeterSlug.trim() && meterBreakdown.isError && (
          <p role="alert" className="text-sm text-red-700">{STRINGS.state.networkError}</p>
        )}
        {analyticsMeterSlug.trim() && meterBreakdown.data && (
          <div className="space-y-2 text-xs">
            <p className="text-zinc-700">
              {STRINGS.fields.total}: <strong>{meterBreakdown.data.totalQuantityDecimal}</strong> {meterBreakdown.data.unit} ({meterBreakdown.data.totalEvents} events)
            </p>
            {meterBreakdown.data.buckets.length > 0 && (
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase text-zinc-500">
                  <tr>
                    <th scope="col">Bucket</th>
                    <th scope="col" className="text-right">{STRINGS.meters.quantity}</th>
                    <th scope="col" className="text-right">{STRINGS.usage.eventCount}</th>
                  </tr>
                </thead>
                <tbody>
                  {meterBreakdown.data.buckets.map((b) => (
                    <tr key={b.bucketStart} className="border-t border-zinc-200">
                      <td className="py-1 font-mono text-xs">{b.bucketStart}</td>
                      <td className="text-right">{b.quantityDecimal}</td>
                      <td className="text-right">{b.eventCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {meterBreakdown.data.groups.length > 0 && (
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase text-zinc-500">
                  <tr>
                    <th scope="col">{meterBreakdown.data.groupBy ?? 'Group'}</th>
                    <th scope="col" className="text-right">{STRINGS.meters.quantity}</th>
                    <th scope="col" className="text-right">{STRINGS.usage.eventCount}</th>
                  </tr>
                </thead>
                <tbody>
                  {meterBreakdown.data.groups.map((g) => (
                    <tr key={g.key} className="border-t border-zinc-200">
                      <td className="py-1 font-medium">{g.key}</td>
                      <td className="text-right">{g.quantityDecimal}</td>
                      <td className="text-right">{g.eventCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </Card>

      <Card>
        <CardTitle>{STRINGS.meters.submitUsageTitle}</CardTitle>
        <form className="grid grid-cols-1 gap-3 sm:grid-cols-4" onSubmit={(e) => void handleSubmitMeter(e)}>
          <label className="block text-xs">
            {STRINGS.meters.meterSlug}
            <input required className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={meterSlug} onChange={(e) => setMeterSlug(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.meters.quantity}
            <input required className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={meterQty} onChange={(e) => setMeterQty(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.meters.subjectId}
            <input className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={meterSubjectId} onChange={(e) => setMeterSubjectId(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.meters.description}
            <input className="mt-1 block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={meterDesc} onChange={(e) => setMeterDesc(e.target.value)} />
          </label>
          <div className="sm:col-span-4">
            <Button type="submit" disabled={submitMeter.isPending}>{STRINGS.meters.submitUsage}</Button>
            {meterSaved && <span className="ml-3 text-sm text-green-700">{STRINGS.state.saved}</span>}
            {meterErr && <p role="alert" className="mt-2 text-sm text-red-700">{meterErr}</p>}
          </div>
        </form>
      </Card>
    </div>
  );
}
