import { useId, useState } from 'react';
import { NavLink } from 'react-router';
import { useTokenSvcOrgs } from '../../../../../hooks/admin/useTokenSvcOrgs';
import { parseUsdToCents, usdToCreditsString, usdToMicroCentsString } from '../../../../../money/usdConfig';
import { UsdInput } from '../../../../shared/UsdInput';
import { Button } from '../../../../shared/ui/Button';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { STRINGS } from '../../../../../strings';
import { buildAllowedModelsValue, effectivePlanAllowedModelsMode } from '../applyWizardPlan';
import type {
  WizardClientAssignmentDraft,
  WizardDraft,
  WizardExecutionState,
  WizardStep,
} from '../types';

export interface Step5ReviewAndAssignProps {
  draft: WizardDraft;
  execution: WizardExecutionState;
  activePegMicroCents: string | null;
  actorUserId: string;
  onActorUserIdChange?: (value: string) => void;
  isApplying: boolean;
  noOpCompleted?: boolean;
  issuedApiKeyPlaintext?: string;
  onChange: (patch: Partial<WizardDraft>) => void;
  onBack: () => void;
  onJumpToStep: (step: WizardStep) => void;
  onApply: () => void;
  onReset: () => void;
  basePath?: string;
}

function Badge({ label, tone }: { label: string; tone: 'gray' | 'blue' | 'emerald' | 'amber' }) {
  const cls =
    tone === 'emerald'
      ? 'bg-emerald-100 text-emerald-800'
      : tone === 'blue'
        ? 'bg-blue-100 text-blue-800'
        : tone === 'amber'
          ? 'bg-amber-100 text-amber-800'
          : 'bg-zinc-200 text-zinc-700';
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{label}</span>;
}

export function Step5ReviewAndAssign({
  draft,
  execution,
  activePegMicroCents,
  actorUserId,
  onActorUserIdChange,
  isApplying,
  noOpCompleted,
  issuedApiKeyPlaintext,
  onChange,
  onBack,
  onJumpToStep,
  onApply,
  onReset,
  basePath,
}: Step5ReviewAndAssignProps) {
  const uid = useId();
  const orgs = useTokenSvcOrgs();
  const [copied, setCopied] = useState(false);

  const ca = draft.clientAssignment;
  function patchClient(patch: Partial<WizardClientAssignmentDraft>) {
    onChange({ clientAssignment: { ...ca, ...patch } });
  }

  const execItems = Object.values(execution.items);
  const failedItem = execItems.find((i) => i.status === 'failed');
  const hasDone = execItems.some((i) => i.status === 'done');
  const isComplete = hasDone && !failedItem && !isApplying && execItems.every((i) => i.status === 'done');

  const allowedMode = effectivePlanAllowedModelsMode(draft);
  const allowedModelsPreview = draft.saveAllowedModels ? buildAllowedModelsValue(draft) : '';
  const effectivePegMicroCents =
    draft.pegMode === 'set'
      ? usdToMicroCentsString(draft.pendingPegUsd)
      : activePegMicroCents;
  const effectivePegExists = Boolean(effectivePegMicroCents);
  const grantInvalid =
    ca.enabled &&
    ca.grantAmountUsd.trim() !== '' &&
    'error' in parseUsdToCents(ca.grantAmountUsd);
  const clientMissing =
    ca.enabled &&
    ((ca.mode === 'existing' && !ca.existingOrgId.trim()) ||
      (ca.mode === 'new' && !ca.newOrgName.trim()));
  const applyDisabled = isApplying || clientMissing || grantInvalid;

  async function handleCopy() {
    if (!issuedApiKeyPlaintext) return;
    try {
      await navigator.clipboard.writeText(issuedApiKeyPlaintext);
      setCopied(true);
    } catch {
      // Ignore clipboard failures in restricted browsers.
    }
  }

  if (isComplete) {
    return (
      <div className="space-y-4">
        <Card>
          <CardTitle>{STRINGS.wizard.completeTitle}</CardTitle>
          <p className="mb-3 text-sm text-zinc-600">{STRINGS.wizard.completeSubtitle}</p>

          {issuedApiKeyPlaintext && (
            <div className="mb-4 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm">
              <div className="mb-1 font-semibold">{STRINGS.apiKey.plaintextOnce}</div>
              <code className="break-all">{issuedApiKeyPlaintext}</code>
              <div className="mt-2">
                <Button type="button" size="sm" variant="secondary" onClick={() => void handleCopy()}>
                  {copied ? STRINGS.cta.copied : STRINGS.cta.copy}
                </Button>
              </div>
            </div>
          )}

          <ul className="divide-y divide-zinc-200 text-sm">
            {execItems.map((item) => (
              <li key={item.key} className="flex items-center justify-between py-1.5">
                <span>{item.label}</span>
                <Badge label="Done" tone="emerald" />
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-2">
            {basePath && (
              <>
                <NavLink
                  to={`${basePath}/plans`}
                  className="inline-flex h-9 items-center rounded-md border border-zinc-300 px-3 text-sm font-medium text-zinc-800 no-underline hover:bg-zinc-50"
                >
                  Open Plans
                </NavLink>
                {execution.createdIds.orgId && (
                  <NavLink
                    to={`${basePath}/orgs/${execution.createdIds.orgId}`}
                    className="inline-flex h-9 items-center rounded-md border border-zinc-300 px-3 text-sm font-medium text-zinc-800 no-underline hover:bg-zinc-50"
                  >
                    Open Organization
                  </NavLink>
                )}
              </>
            )}
            <Button type="button" onClick={onReset}>
              {STRINGS.wizard.startAnother}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>Review Summary</CardTitle>
        <div className="space-y-3 text-sm">
          {draft.pegMode === 'set' && draft.pendingPegUsd.trim() && (
            <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
              <span>Credit value: <strong>${draft.pendingPegUsd} / credit</strong></span>
              <Badge label={STRINGS.wizard.badgeWillCreate} tone="blue" />
            </div>
          )}

          {(draft.newProviders ?? []).map((np) => (
            <div key={np.slug} className="flex items-center justify-between border-b border-zinc-100 pb-2">
              <span>Provider: <strong>{np.displayName}</strong> ({np.slug})</span>
              <Badge label={STRINGS.wizard.badgeWillCreate} tone="blue" />
            </div>
          ))}

          {draft.selectedModels.map((m) => (
            <div key={m.modelId} className="space-y-1 border-b border-zinc-100 pb-2">
              <div className="flex items-center justify-between">
                <span>
                  Model: <strong>{m.displayName}</strong> ({m.llmSlug}/{m.modelSlug})
                  {m.providerCostDraft && (
                    <span className="ml-1 text-xs text-zinc-500">· updating vendor cost</span>
                  )}
                </span>
                <Badge
                  label={
                    m.mode === 'reuse'
                      ? m.providerCostDraft
                        ? 'Will update cost'
                        : (m.extraRateCards?.length ?? 0) > 0
                          ? 'Will add profile'
                          : STRINGS.wizard.badgeReusing
                      : m.mode === 'reprice'
                        ? STRINGS.wizard.badgeWillReprice
                        : STRINGS.wizard.badgeWillPublish
                  }
                  tone={
                    m.mode === 'reuse'
                      ? m.providerCostDraft || (m.extraRateCards?.length ?? 0) > 0
                        ? 'blue'
                        : 'gray'
                      : m.mode === 'reprice'
                        ? 'amber'
                        : 'blue'
                  }
                />
              </div>
              {(m.extraRateCards ?? []).map((extra) => (
                <div key={extra.tempId} className="flex items-center justify-between pl-4 text-xs text-zinc-700">
                  <span>
                    Pricing profile: <span className="font-mono font-medium">{extra.slug}</span> ({m.llmSlug}/{m.modelSlug})
                  </span>
                  <Badge label={STRINGS.wizard.badgeWillPublish} tone="blue" />
                </div>
              ))}
            </div>
          ))}

          {draft.newModels.map((m) => (
            <div key={m.tempId} className="flex items-center justify-between border-b border-zinc-100 pb-2">
              <span>Model: <strong>{m.modelDisplayName}</strong> ({m.llmSlug}/{m.modelSlug})</span>
              <Badge label={STRINGS.wizard.badgeWillPublish} tone="blue" />
            </div>
          ))}

          {draft.selectedMeterSlugs.map((slug) => (
            <div key={slug} className="flex items-center justify-between border-b border-zinc-100 pb-2">
              <span>Meter: <span className="font-mono">{slug}</span></span>
              <Badge label={STRINGS.wizard.badgeReusing} tone="gray" />
            </div>
          ))}

          {draft.newMeters.map((m) => (
            <div key={m.tempId} className="flex items-center justify-between border-b border-zinc-100 pb-2">
              <span>Meter: <strong>{m.displayName}</strong> ({m.slug} · {m.pricingModel})</span>
              <Badge label={STRINGS.wizard.badgeWillPublish} tone="blue" />
            </div>
          ))}

          <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
            <span>
              {draft.plan.mode === 'skip' ? (
                <>Plan: <strong>None</strong> (catalog &amp; pricing only)</>
              ) : (
                <>
                  Plan: <strong>{draft.plan.name || draft.plan.slug}</strong>
                  {draft.plan.mode !== 'reuse' && draft.plan.includeCreditDefaults
                    ? ` · $${draft.plan.allotmentUsd} ${draft.plan.billingMode.toLowerCase()}`
                    : ''}
                </>
              )}
            </span>
            <Badge
              label={
                draft.plan.mode === 'skip'
                  ? STRINGS.wizard.badgeSkipped
                  : draft.plan.mode === 'reuse'
                    ? STRINGS.wizard.badgeReusing
                    : STRINGS.wizard.badgeWillCreate
              }
              tone={draft.plan.mode === 'reuse' || draft.plan.mode === 'skip' ? 'gray' : 'blue'}
            />
          </div>

          {draft.plan.mode !== 'reuse' && draft.plan.mode !== 'skip' && draft.caps.length > 0 && (
            <p className="text-xs text-zinc-600">{draft.caps.length} meter cap default(s) included on this plan.</p>
          )}
          {draft.plan.mode !== 'reuse' && draft.plan.mode !== 'skip' && draft.plan.fees.length > 0 && (
            <p className="text-xs text-zinc-600">
              Fees: {draft.plan.fees.map((f) => `${f.name || f.sku} ($${f.amountUsd || '0.00'} ${f.cadence.toLowerCase()})`).join(', ')}
            </p>
          )}
          {draft.plan.mode !== 'reuse' && draft.plan.mode !== 'skip' && draft.plan.entitlements.length > 0 && (
            <p className="text-xs text-zinc-600">
              Entitlements: {draft.plan.entitlements.map((e) => `${e.key}=${e.value}`).join(', ')}
            </p>
          )}
          {allowedModelsPreview && (
            <p className="font-mono text-xs text-zinc-600">
              allowedModels: {allowedModelsPreview}
            </p>
          )}
          {ca.enabled && (
            <p className="text-xs text-zinc-600">
              Assigning to: <strong>{ca.mode === 'new' ? (ca.newOrgName || 'New client') : (orgs.data?.pages.flatMap((p) => p.items).find((o) => o.id === ca.existingOrgId)?.name || 'Selected client')}</strong>
              {ca.grantAmountUsd.trim() ? ` · $${ca.grantAmountUsd} promo grant` : ''}
              {ca.issueApiKey ? ` · API key "${ca.apiKeyLabel}"` : ''}
            </p>
          )}

          {allowedMode === 'needs_choice' && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
              <span>{STRINGS.wizard.allowedModelsReuseNotice}</span>
              <Button type="button" size="sm" variant="secondary" onClick={() => onJumpToStep(3)}>
                Go to Step 3
              </Button>
            </div>
          )}
        </div>
      </Card>

      <Card>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={ca.enabled}
            onChange={(e) => patchClient({ enabled: e.target.checked })}
          />
          {draft.plan.mode === 'skip'
            ? 'Also onboard or update a client now (optional)'
            : 'Assign this plan to a client now (optional)'}
        </label>

        {ca.enabled && (
          <div className="mt-4 space-y-3">
            {draft.plan.mode === 'skip' && (
              <p className="rounded-md border border-zinc-200 bg-zinc-50 p-2 text-xs text-zinc-600">
                No plan will be assigned in catalog &amp; pricing only mode. You can still create a client, issue a promo credit grant, or create an API key below.
              </p>
            )}
            <div className="flex gap-4 text-sm">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="radio"
                  name={`${uid}-org-mode`}
                  checked={ca.mode === 'existing'}
                  onChange={() => patchClient({ mode: 'existing' })}
                />
                Existing client
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="radio"
                  name={`${uid}-org-mode`}
                  checked={ca.mode === 'new'}
                  onChange={() => patchClient({ mode: 'new' })}
                />
                New client
              </label>
            </div>

            {ca.mode === 'existing' ? (
              <label className="block max-w-md text-xs">
                Organization
                <select
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={ca.existingOrgId}
                  onChange={(e) => patchClient({ existingOrgId: e.target.value })}
                >
                  <option value="">Select organization…</option>
                  {(orgs.data?.pages.flatMap((p) => p.items) ?? []).map((o) => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>
              </label>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-xs">
                  Client name
                  <input
                    className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                    value={ca.newOrgName}
                    onChange={(e) => patchClient({ newOrgName: e.target.value })}
                  />
                </label>
                <label className="block text-xs">
                  {STRINGS.fields.billingDay}
                  <input
                    type="number"
                    min={1}
                    max={28}
                    className="mt-1 box-border block h-9 w-32 rounded-md border border-zinc-300 px-2 text-sm"
                    value={ca.billingExportDayOfMonth}
                    onChange={(e) => patchClient({ billingExportDayOfMonth: e.target.value })}
                  />
                </label>
              </div>
            )}

            {draft.plan.mode !== 'skip' && (
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={ca.applyDefaults}
                  onChange={(e) => patchClient({ applyDefaults: e.target.checked })}
                />
                {STRINGS.plans.applyDefaults}
              </label>
            )}

            {draft.saveAllowedModels && draft.plan.mode === 'reuse' && (
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={ca.applyAllowedModelsAsClientOverride}
                  onChange={(e) => patchClient({ applyAllowedModelsAsClientOverride: e.target.checked })}
                />
                {STRINGS.wizard.applyAllowedModelsAsOverride}
              </label>
            )}

            <div className="grid grid-cols-1 gap-3 border-t border-zinc-200 pt-3 sm:grid-cols-3">
              <div className="block text-xs">
                <label htmlFor={`${uid}-grant-usd`} className="block">One-time promo credit ($)</label>
                <UsdInput
                  id={`${uid}-grant-usd`}
                  disabled={!effectivePegExists}
                  className="mt-1"
                  placeholder="Optional"
                  value={ca.grantAmountUsd}
                  onChange={(v) => patchClient({ grantAmountUsd: v })}
                />
                {effectivePegMicroCents && ca.grantAmountUsd.trim() && usdToCreditsString(ca.grantAmountUsd, effectivePegMicroCents) !== null && (
                  <span className="mt-0.5 block text-zinc-500">
                    = {BigInt(usdToCreditsString(ca.grantAmountUsd, effectivePegMicroCents)!).toLocaleString('en-US')} credits
                  </span>
                )}
                {!effectivePegExists && (
                  <span className="mt-0.5 block text-amber-700">Set a credit-to-currency ratio in Step 1 first.</span>
                )}
              </div>
              <label className="block text-xs">
                Grant reason
                <input
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={ca.grantReason}
                  onChange={(e) => patchClient({ grantReason: e.target.value })}
                />
              </label>
              <label className="block text-xs">
                {STRINGS.credits.actorUserId}
                <input
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 font-mono text-xs"
                  value={actorUserId}
                  onChange={(e) => onActorUserIdChange?.(e.target.value)}
                />
              </label>
            </div>

            {draft.plan.mode !== 'skip' && (
            <div className="space-y-2 border-t border-zinc-200 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-700">Entitlement overrides (optional)</span>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    patchClient({
                      entitlementOverrides: [
                        ...ca.entitlementOverrides,
                        { key: '', kind: 'number', value: '0' },
                      ],
                    })
                  }
                >
                  + Add entitlement override
                </Button>
              </div>
              {ca.entitlementOverrides.map((ov, idx) => (
                <div key={idx} className="grid grid-cols-1 items-center gap-2 sm:grid-cols-4">
                  <input
                    aria-label={`Override key ${idx + 1}`}
                    placeholder="maxSeats"
                    className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs"
                    value={ov.key}
                    onChange={(e) =>
                      patchClient({
                        entitlementOverrides: ca.entitlementOverrides.map((r, i) =>
                          i === idx ? { ...r, key: e.target.value } : r,
                        ),
                      })
                    }
                  />
                  <select
                    aria-label={`Override type ${idx + 1}`}
                    className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs"
                    value={ov.kind}
                    onChange={(e) => {
                      const kind = e.target.value as 'boolean' | 'number' | 'string';
                      patchClient({
                        entitlementOverrides: ca.entitlementOverrides.map((r, i) =>
                          i === idx
                            ? { ...r, kind, value: kind === 'boolean' ? 'true' : kind === 'number' ? '0' : '' }
                            : r,
                        ),
                      });
                    }}
                  >
                    <option value="boolean">boolean</option>
                    <option value="number">number</option>
                    <option value="string">string</option>
                  </select>
                  {ov.kind === 'boolean' ? (
                    <select
                      aria-label={`Override value ${idx + 1}`}
                      className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs"
                      value={ov.value}
                      onChange={(e) =>
                        patchClient({
                          entitlementOverrides: ca.entitlementOverrides.map((r, i) =>
                            i === idx ? { ...r, value: e.target.value } : r,
                          ),
                        })
                      }
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </select>
                  ) : (
                    <input
                      aria-label={`Override value ${idx + 1}`}
                      type={ov.kind === 'number' ? 'number' : 'text'}
                      className="box-border h-9 rounded-md border border-zinc-300 px-2 text-xs"
                      value={ov.value}
                      onChange={(e) =>
                        patchClient({
                          entitlementOverrides: ca.entitlementOverrides.map((r, i) =>
                            i === idx ? { ...r, value: e.target.value } : r,
                          ),
                        })
                      }
                    />
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      patchClient({
                        entitlementOverrides: ca.entitlementOverrides.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    {STRINGS.targets.remove}
                  </Button>
                </div>
              ))}
            </div>
            )}

            <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200 pt-3">
              <label className="inline-flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={ca.issueApiKey}
                  onChange={(e) => patchClient({ issueApiKey: e.target.checked })}
                />
                Issue client API key
              </label>
              {ca.issueApiKey && (
                <input
                  aria-label={STRINGS.fields.keyLabel}
                  className="h-9 rounded-md border border-zinc-300 px-2 text-sm"
                  value={ca.apiKeyLabel}
                  onChange={(e) => patchClient({ apiKeyLabel: e.target.value })}
                />
              )}
            </div>
          </div>
        )}
      </Card>

      {execItems.length > 0 && (
        <Card>
          <CardTitle>Execution Progress</CardTitle>
          <ul className="divide-y divide-zinc-200 text-sm">
            {execItems.map((item) => (
              <li key={item.key} className="flex items-center justify-between py-1.5">
                <span>{item.label}</span>
                <Badge
                  label={item.status}
                  tone={item.status === 'done' ? 'emerald' : item.status === 'failed' ? 'amber' : 'blue'}
                />
              </li>
            ))}
          </ul>
          {failedItem && (
            <p role="alert" className="mt-3 rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-700">
              Failed at <strong>{failedItem.label}</strong>: {failedItem.error}
            </p>
          )}
        </Card>
      )}

      {noOpCompleted && execItems.length === 0 && (
        <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          Nothing to change — all selected items are already configured.
        </p>
      )}

      <div className="flex justify-between pr-16">
        <Button type="button" variant="secondary" disabled={isApplying} onClick={onBack}>
          {STRINGS.wizard.back}
        </Button>
        <Button type="button" disabled={applyDisabled} onClick={onApply}>
          {isApplying
            ? STRINGS.wizard.applying
            : failedItem
              ? STRINGS.wizard.retryRemaining
              : STRINGS.wizard.apply}
        </Button>
      </div>
    </div>
  );
}
