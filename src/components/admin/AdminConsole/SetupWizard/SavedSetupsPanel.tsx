import { useState } from 'react';
import { formatEntitlementValue } from '../../../../types';
import { Button } from '../../../shared/ui/Button';
import { Card, CardTitle } from '../../../shared/ui/Card';
import type { SavedWizardSetup } from './savedSetups';
import { isAiEnabled, type WizardClientRateDraft, type WizardProviderCostDraft } from './types';

export interface SavedSetupsPanelProps {
  setups: SavedWizardSetup[];
  onLoad: (setup: SavedWizardSetup) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

function formatQuadUsd(q: WizardProviderCostDraft | WizardClientRateDraft): string {
  const fmt = (v: string) => (v.trim() ? `$${v.trim()}` : '—');
  return `in ${fmt(q.inUsd)} · out ${fmt(q.outUsd)} · cr ${fmt(q.cacheReadUsd)} · cw ${fmt(q.cacheWriteUsd)} / 1M`;
}

export function SavedSetupsPanel({
  setups,
  onLoad,
  onDelete,
  onClose,
}: SavedSetupsPanelProps) {
  const [expandedId, setExpandedId] = useState<string | null>(setups[0]?.id ?? null);

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <CardTitle>Saved setups</CardTitle>
          <p className="mt-0.5 text-xs text-zinc-600">
            Every completed wizard run is saved here automatically (and you can save drafts anytime) so you can inspect all settings together as one snapshot.
          </p>
        </div>
        <Button type="button" size="sm" variant="ghost" onClick={onClose}>
          Close
        </Button>
      </div>

      {setups.length === 0 ? (
        <p className="text-sm text-zinc-500">No saved setups yet. Apply a setup or click &ldquo;Save draft&rdquo; to keep a snapshot.</p>
      ) : (
        <ul className="divide-y divide-zinc-200">
          {setups.map((setup) => {
            const isExpanded = expandedId === setup.id;
            const d = setup.draft;
            const aiOn = isAiEnabled(d);
            const newProviders = aiOn ? (d.newProviders ?? []) : [];
            const hasModels = aiOn && (d.selectedModels.length > 0 || d.newModels.length > 0);
            const hasMeters = d.selectedMeterSlugs.length > 0 || d.newMeters.length > 0;

            return (
              <li key={setup.id} className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-zinc-900">{setup.title}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          setup.status === 'applied'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-zinc-200 text-zinc-700'
                        }`}
                      >
                        {setup.status === 'applied' ? 'Applied' : 'Draft'}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500">
                      {new Date(setup.savedAt).toLocaleString('en-US')}
                      {d.plan.mode !== 'skip' && d.plan.slug ? ` · plan: ${d.plan.slug}` : ' · catalog & pricing only'}
                      {hasModels ? ` · ${d.selectedModels.length + d.newModels.length} model(s)` : !aiOn ? ' · AI off' : ''}
                      {hasMeters ? ` · ${d.selectedMeterSlugs.length + d.newMeters.length} meter(s)` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => setExpandedId(isExpanded ? null : setup.id)}
                    >
                      {isExpanded ? 'Hide' : 'View details'}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => onLoad(setup)}
                    >
                      Load into wizard
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => onDelete(setup.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-3 space-y-3 rounded-md border border-zinc-200 bg-zinc-50 p-3 text-xs">
                    <div>
                      <h4 className="font-semibold text-zinc-800">Goal &amp; Plan</h4>
                      {d.plan.mode === 'skip' ? (
                        <p className="mt-0.5 text-zinc-600">Catalog &amp; pricing only (no plan).</p>
                      ) : (
                        <div className="mt-0.5 space-y-0.5 text-zinc-700">
                          <p>
                            Mode: <strong>{d.plan.mode}</strong> · <strong>{d.plan.name || '—'}</strong>{' '}
                            {d.plan.slug && <span className="font-mono text-zinc-500">({d.plan.slug})</span>}
                            {d.plan.description && ` — ${d.plan.description}`}
                          </p>
                          {d.plan.mode !== 'reuse' && d.plan.includeCreditDefaults && (
                            <p>
                              Credit budget: <strong>${d.plan.allotmentUsd}</strong> {d.plan.billingMode.toLowerCase()} / {d.plan.billingPeriod.toLowerCase()}
                              {d.plan.overageCapUsd.trim() ? ` · overage cap $${d.plan.overageCapUsd}` : ''}
                              {d.plan.rolloverPercent !== '0' ? ` · rollover ${d.plan.rolloverPercent}%` : ''}
                              {d.plan.dailyWarningUsd.trim() ? ` · daily warn $${d.plan.dailyWarningUsd}` : ''}
                              {d.plan.dailyCutoffUsd.trim() ? ` · daily stop $${d.plan.dailyCutoffUsd}` : ''}
                            </p>
                          )}
                          {d.plan.mode !== 'reuse' && d.plan.fees.length > 0 && (
                            <p>
                              Fees: {d.plan.fees.map((f) => `${f.name || f.sku} ($${f.amountUsd || '0.00'} ${f.cadence.toLowerCase()})`).join(', ')}
                            </p>
                          )}
                          {d.plan.mode !== 'reuse' && d.plan.entitlements.length > 0 && (
                            <p>
                              Entitlements:{' '}
                              {d.plan.entitlements
                                .map((e) =>
                                  `${e.key}=${e.kind === 'multi_select' ? formatEntitlementValue(e.selectedValues ?? []) : e.value}`,
                                )
                                .join(', ')}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="font-semibold text-zinc-800">Credit-to-Currency Ratio</h4>
                      <p className="mt-0.5 text-zinc-700">
                        {d.pegMode === 'set' && d.pendingPegUsd.trim()
                          ? `Set to $${d.pendingPegUsd} / credit`
                          : 'Kept current ratio'}
                      </p>
                    </div>

                    {newProviders.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-zinc-800">Providers added</h4>
                        <p className="mt-0.5 text-zinc-700">
                          {newProviders.map((p) => `${p.displayName} (${p.slug})`).join(', ')}
                        </p>
                      </div>
                    )}

                    {hasModels && (
                      <div>
                        <h4 className="font-semibold text-zinc-800">AI Models &amp; Pricing</h4>
                        <ul className="mt-1 space-y-1.5 text-zinc-700">
                          {d.selectedModels.map((m) => (
                            <li key={m.modelId} className="rounded border border-zinc-200 bg-white p-2">
                              <div className="font-medium">
                                {m.displayName}{' '}
                                <span className="font-mono text-[11px] text-zinc-500">({m.llmSlug}/{m.modelSlug})</span>{' '}
                                <span className="text-[11px] text-zinc-500">· {m.mode}</span>
                              </div>
                              {m.providerCostDraft && (
                                <div>Vendor cost: {formatQuadUsd(m.providerCostDraft)}</div>
                              )}
                              {m.clientRateDraft && (
                                <div>
                                  Client rate: {formatQuadUsd(m.clientRateDraft)}{' '}
                                  <span className="text-zinc-500">
                                    (alert {m.clientRateDraft.targetMarkupPct}% / floor {m.clientRateDraft.floorMarkupPct}%)
                                  </span>
                                </div>
                              )}
                              {(m.extraRateCards ?? []).map((extra) => (
                                <div key={extra.tempId} className="mt-1 text-blue-800">
                                  Profile <span className="font-mono">{extra.slug}</span>: {formatQuadUsd(extra.rate)}
                                </div>
                              ))}
                            </li>
                          ))}
                          {d.newModels.map((m) => (
                            <li key={m.tempId} className="rounded border border-zinc-200 bg-white p-2">
                              <div className="font-medium">
                                {m.modelDisplayName}{' '}
                                <span className="font-mono text-[11px] text-zinc-500">({m.llmSlug}/{m.modelSlug})</span>{' '}
                                <span className="text-[11px] text-blue-700">· new</span>
                              </div>
                              <div>Vendor cost: {formatQuadUsd(m.providerCost)}</div>
                              <div>
                                Client rate: {formatQuadUsd(m.clientRate)}{' '}
                                <span className="text-zinc-500">
                                  (alert {m.clientRate.targetMarkupPct}% / floor {m.clientRate.floorMarkupPct}%)
                                </span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {(hasMeters || d.caps.length > 0) && (
                      <div>
                        <h4 className="font-semibold text-zinc-800">Meters &amp; Caps</h4>
                        {hasMeters && (
                          <p className="mt-0.5 text-zinc-700">
                            Meters:{' '}
                            {[
                              ...d.selectedMeterSlugs,
                              ...d.newMeters.map((m) => `${m.displayName || m.slug} (${m.pricingModel})`),
                            ].join(', ')}
                          </p>
                        )}
                        {d.caps.length > 0 && (
                          <p className="mt-0.5 text-zinc-700">
                            Caps:{' '}
                            {d.caps
                              .map((c) => `${c.meterSlug} (${c.window}: soft ${c.softCap || '—'} / hard ${c.hardCap || '—'})`)
                              .join(', ')}
                          </p>
                        )}
                      </div>
                    )}

                    {d.clientAssignment.enabled && (
                      <div>
                        <h4 className="font-semibold text-zinc-800">Client Assignment</h4>
                        <p className="mt-0.5 text-zinc-700">
                          {d.clientAssignment.mode === 'new'
                            ? `New client: ${d.clientAssignment.newOrgName || '—'}`
                            : `Existing client ID: ${d.clientAssignment.existingOrgId || '—'}`}
                          {d.clientAssignment.grantAmountUsd.trim()
                            ? ` · $${d.clientAssignment.grantAmountUsd} promo grant`
                            : ''}
                          {d.clientAssignment.issueApiKey
                            ? ` · API key "${d.clientAssignment.apiKeyLabel}" (secret not stored)`
                            : ''}
                        </p>
                      </div>
                    )}

                    {setup.appliedLabels.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-zinc-800">Applied actions</h4>
                        <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-zinc-600">
                          {setup.appliedLabels.map((lbl, idx) => (
                            <li key={idx}>{lbl}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
