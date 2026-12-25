import { useMemo } from 'react';
import { useCreditRateCards } from '../../../../hooks/admin/useCreditRateCards';
import { usePublicCatalogModels } from '../../../../hooks/catalog/usePublicCatalogModels';
import {
  centsToUsdDisplay,
  creditsToUsdCents,
  formatMarginReadout,
  microCentsToUsdDisplay,
  tokensPerCreditToUsdPer1M,
} from '../../../../money/usdConfig';
import {
  CreditRateCardStatusENUM,
  formatEntitlementValue,
  type PlanDTO,
  type PublicModelPriceDTO,
} from '../../../../types';
import { STRINGS } from '../../../../strings';

export interface PlanFullSetupViewProps {
  plan: PlanDTO;
  activePeg: string | null;
}

export function PlanFullSetupView({ plan, activePeg }: PlanFullSetupViewProps) {
  const publicModels = usePublicCatalogModels();
  const publishedCards = useCreditRateCards({ status: CreditRateCardStatusENUM.PUBLISHED });

  const allowedKeys = useMemo(() => {
    const raw = plan.entitlements?.allowedModels;
    if (typeof raw !== 'string' || !raw.trim()) return null;
    return new Set(
      raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    );
  }, [plan.entitlements]);

  const priceByKey = useMemo(() => {
    const map = new Map<string, PublicModelPriceDTO>();
    for (const m of publicModels.data?.items ?? []) {
      if (m.currentPrice && m.llm?.slug) {
        map.set(`${m.llm.slug}/${m.slug}`, m.currentPrice);
      }
    }
    return map;
  }, [publicModels.data?.items]);

  const resolvedCards = useMemo(() => {
    const all = publishedCards.data?.items ?? [];
    if (!allowedKeys) return all;
    return all.filter((c) => allowedKeys.has(`${c.llmSlug}/${c.modelSlug}`));
  }, [publishedCards.data?.items, allowedKeys]);

  const cpd = plan.creditPolicyDefaults;
  const entEntries = Object.entries(plan.entitlements ?? {});

  const fmtCredits = (raw: string | null | undefined) => {
    if (!raw) return '—';
    return activePeg ? centsToUsdDisplay(creditsToUsdCents(raw, activePeg)) : `${raw} credits`;
  };

  return (
    <div className="space-y-3 rounded-md border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-700">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-zinc-900">
            {plan.name}{' '}
            <span className="font-mono text-xs font-normal text-zinc-500">({plan.slug})</span>
          </h4>
          {plan.description && <p className="mt-0.5 text-zinc-600">{plan.description}</p>}
        </div>
        <div className="rounded bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 ring-1 ring-zinc-200">
          {STRINGS.credits.pegTitle}:{' '}
          <strong>{activePeg ? `${microCentsToUsdDisplay(activePeg)} / credit` : 'Not set'}</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded border border-zinc-200 bg-white p-2.5">
          <div className="font-semibold text-zinc-800">Credit Budget Defaults</div>
          {!cpd ? (
            <p className="mt-1 text-zinc-500">No credit budget defaults configured.</p>
          ) : (
            <ul className="mt-1 space-y-0.5">
              <li>
                Mode: <strong>{cpd.billingMode}</strong> / {cpd.billingPeriod}
              </li>
              <li>
                Allotment: <strong>{fmtCredits(cpd.allotmentCredits)}</strong>
              </li>
              <li>
                Overage cap: <strong>{cpd.overageCapCredits ? fmtCredits(cpd.overageCapCredits) : 'Unlimited'}</strong>
              </li>
              <li>Rollover: {cpd.rolloverPercent}%</li>
              {cpd.thresholdPercents && cpd.thresholdPercents.length > 0 && (
                <li>Thresholds: {cpd.thresholdPercents.join('%, ')}%</li>
              )}
              {(cpd.dailyWarningCredits || cpd.dailyCutoffCredits) && (
                <li>
                  Daily: warn {fmtCredits(cpd.dailyWarningCredits)} / stop {fmtCredits(cpd.dailyCutoffCredits)}
                </li>
              )}
              {(cpd.weeklyWarningCredits || cpd.weeklyCutoffCredits) && (
                <li>
                  Weekly: warn {fmtCredits(cpd.weeklyWarningCredits)} / stop {fmtCredits(cpd.weeklyCutoffCredits)}
                </li>
              )}
            </ul>
          )}
        </div>

        <div className="rounded border border-zinc-200 bg-white p-2.5">
          <div className="font-semibold text-zinc-800">Fees &amp; Meter Caps</div>
          {plan.feeDefaults.length === 0 && plan.meterCapDefaults.length === 0 ? (
            <p className="mt-1 text-zinc-500">No fee or meter cap defaults.</p>
          ) : (
            <ul className="mt-1 space-y-0.5">
              {plan.feeDefaults.map((f, idx) => (
                <li key={`fee-${idx}`}>
                  Fee: <strong>{f.name}</strong> ({centsToUsdDisplay(BigInt(f.amountCents))} · {f.cadence})
                </li>
              ))}
              {plan.meterCapDefaults.map((c, idx) => (
                <li key={`cap-${idx}`}>
                  Cap: <span className="font-mono">{c.meterSlug}</span> ({c.window} · soft {c.softCap ?? '—'} / hard {c.hardCap ?? '—'}
                  {c.enforceHardCap ? ' · 429' : ''})
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded border border-zinc-200 bg-white p-2.5">
          <div className="font-semibold text-zinc-800">Entitlements</div>
          {entEntries.length === 0 ? (
            <p className="mt-1 text-zinc-500">No feature entitlements configured.</p>
          ) : (
            <ul className="mt-1 space-y-0.5">
              {entEntries.map(([k, v]) => (
                <li key={k}>
                  <span className="font-mono">{k}</span>: <strong>{formatEntitlementValue(v)}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded border border-zinc-200 bg-white p-2.5">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-zinc-800">Models &amp; Pricing</span>
          <span className="text-[11px] text-zinc-500">
            {allowedKeys ? `Restricted to ${allowedKeys.size} allowed model(s)` : 'All published models (unrestricted)'}
          </span>
        </div>
        {(publicModels.isPending || publishedCards.isPending) && (
          <p className="text-zinc-500">{STRINGS.state.loading}</p>
        )}
        {!publishedCards.isPending && resolvedCards.length === 0 && (
          <p className="text-zinc-500">No matching published model rate cards.</p>
        )}
        {resolvedCards.length > 0 && (
          <ul className="divide-y divide-zinc-100">
            {resolvedCards.map((c) => {
              const key = `${c.llmSlug}/${c.modelSlug}`;
              const cost = priceByKey.get(key);
              return (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
                  <div>
                    <span className="font-mono font-medium text-zinc-900">{key}</span>{' '}
                    <span className="text-[11px] text-zinc-500">v{c.version}</span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-[11px]">
                    {cost && (
                      <span>
                        Vendor: in {centsToUsdDisplay(cost.inputMicroCentsPerToken)} · out {centsToUsdDisplay(cost.outputMicroCentsPerToken)} / 1M
                      </span>
                    )}
                    {activePeg && (
                      <span>
                        Client: in <strong>{centsToUsdDisplay(tokensPerCreditToUsdPer1M(c.inPerCredit, activePeg))}</strong> · out{' '}
                        <strong>{centsToUsdDisplay(tokensPerCreditToUsdPer1M(c.outPerCredit, activePeg))}</strong> / 1M
                      </span>
                    )}
                    {c.computedBlendedMarginBps !== null && (
                      <span className="font-medium text-emerald-700">
                        {formatMarginReadout(c.computedBlendedMarginBps)}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
