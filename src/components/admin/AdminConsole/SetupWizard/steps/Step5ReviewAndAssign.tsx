import { useState } from 'react';
import { NavLink } from 'react-router';
import { formatEntitlementValue } from '../../../../../types';
import { centsToUsdDisplay, parseUsdToCents, pricingModelLabel } from '../../../../../money/usdConfig';
import { Button } from '../../../../shared/ui/Button';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { STRINGS } from '../../../../../strings';
import { buildAllowedModelsValue, effectivePlanAllowedModelsMode } from '../applyWizardPlan';
import {
  formatFeeCadenceLabel,
  formatFeeDisplayLabel,
} from '../pricingCalculator';
import {
  WizardPricingCalculator,
  type AiModelSimInput,
} from '../WizardPricingCalculator';
import {
  isAiEnabled,
  type WizardDraft,
  type WizardExecutionState,
  type WizardStep,
} from '../types';

export interface Step5ReviewAndAssignProps {
  draft: WizardDraft;
  execution: WizardExecutionState;
  isApplying: boolean;
  noOpCompleted?: boolean;
  onBack: () => void;
  onJumpToStep: (step: WizardStep) => void;
  onApply: () => void;
  onReset: () => void;
  basePath?: string;
  activePegMicroCents?: string | null;
  simQuantities?: Record<string, string>;
  onSimQtyChange?: (key: string, qty: string) => void;
  overageUsd?: string;
  onOverageUsdChange?: (val: string) => void;
  aiTokenSims?: Record<string, AiModelSimInput>;
  onAiTokenSimChange?: (key: string, next: AiModelSimInput) => void;
  onResetSimulations?: () => void;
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
  isApplying,
  noOpCompleted,
  onBack,
  onJumpToStep,
  onApply,
  onReset,
  basePath,
  activePegMicroCents = null,
  simQuantities: controlledSimQuantities,
  onSimQtyChange: controlledOnSimQtyChange,
  overageUsd: controlledOverageUsd,
  onOverageUsdChange: controlledOnOverageUsdChange,
  aiTokenSims: controlledAiTokenSims,
  onAiTokenSimChange: controlledOnAiTokenSimChange,
  onResetSimulations: controlledOnResetSimulations,
}: Step5ReviewAndAssignProps) {
  const [localSimQuantities, setLocalSimQuantities] = useState<Record<string, string>>({});
  const [localOverageUsd, setLocalOverageUsd] = useState('');
  const [localAiTokenSims, setLocalAiTokenSims] = useState<Record<string, AiModelSimInput>>({});

  const simQuantities = controlledSimQuantities ?? localSimQuantities;
  const overageUsd = controlledOverageUsd ?? localOverageUsd;
  const aiTokenSims = controlledAiTokenSims ?? localAiTokenSims;

  function handleSimQtyChange(key: string, qty: string) {
    if (controlledOnSimQtyChange) controlledOnSimQtyChange(key, qty);
    else setLocalSimQuantities((prev) => ({ ...prev, [key]: qty }));
  }

  function handleOverageUsdChange(val: string) {
    if (controlledOnOverageUsdChange) controlledOnOverageUsdChange(val);
    else setLocalOverageUsd(val);
  }

  function handleAiTokenSimChange(key: string, next: AiModelSimInput) {
    if (controlledOnAiTokenSimChange) controlledOnAiTokenSimChange(key, next);
    else setLocalAiTokenSims((prev) => ({ ...prev, [key]: next }));
  }

  function handleResetSimulations() {
    if (controlledOnResetSimulations) {
      controlledOnResetSimulations();
    } else {
      setLocalSimQuantities({});
      setLocalOverageUsd('');
      setLocalAiTokenSims({});
    }
  }

  const execItems = Object.values(execution.items);
  const failedItem = execItems.find((i) => i.status === 'failed');
  const hasDone = execItems.some((i) => i.status === 'done');
  const isComplete = hasDone && !failedItem && !isApplying && execItems.every((i) => i.status === 'done');

  const aiEnabled = isAiEnabled(draft);
  const allowedMode = effectivePlanAllowedModelsMode(draft);
  const allowedModelsPreview = aiEnabled && draft.saveAllowedModels ? buildAllowedModelsValue(draft) : '';

  if (isComplete) {
    return (
      <div className="space-y-4">
        <Card>
          <CardTitle>{STRINGS.wizard.completeTitle}</CardTitle>
          <p className="mb-3 text-sm text-zinc-600">{STRINGS.wizard.completeSubtitle}</p>

          <ul className="divide-y divide-zinc-200 text-sm">
            {execItems.map((item) => (
              <li key={item.key} className="flex items-center justify-between py-1.5">
                <span>{item.label}</span>
                <Badge label="Done" tone="emerald" />
              </li>
            ))}
          </ul>

          <p className="mt-4 text-xs text-zinc-600">
            Assign this plan to clients and configure per-client budgets under Organizations.
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {basePath && (
              <>
                <NavLink
                  to={`${basePath}/plans`}
                  className="inline-flex h-9 items-center rounded-md border border-zinc-300 px-3 text-sm font-medium text-zinc-800 no-underline hover:bg-zinc-50"
                >
                  Open Plans
                </NavLink>
                <NavLink
                  to={`${basePath}/orgs`}
                  className="inline-flex h-9 items-center rounded-md border border-zinc-300 px-3 text-sm font-medium text-zinc-800 no-underline hover:bg-zinc-50"
                >
                  Open Organizations
                </NavLink>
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

          {!aiEnabled ? (
            <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
              <span>AI metering: <strong>Off</strong></span>
              <Badge label={STRINGS.wizard.badgeSkipped} tone="gray" />
            </div>
          ) : (
            <>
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
            </>
          )}

          {draft.selectedMeterSlugs.map((slug) => (
            <div key={slug} className="flex items-center justify-between border-b border-zinc-100 pb-2">
              <span>Meter: <span className="font-mono">{slug}</span></span>
              <Badge label={STRINGS.wizard.badgeReusing} tone="gray" />
            </div>
          ))}

          {draft.newMeters.map((m) => (
            <div key={m.tempId} className="flex items-center justify-between border-b border-zinc-100 pb-2">
              <span>Meter: <strong>{m.displayName}</strong> ({m.slug} · {pricingModelLabel(m.pricingModel)})</span>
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
          {draft.plan.mode !== 'reuse' && draft.plan.mode !== 'skip' && draft.caps.length === 0 && (
            <p className="text-xs text-zinc-500">No meter caps attached.</p>
          )}
          {draft.plan.mode !== 'reuse' && draft.plan.mode !== 'skip' && draft.plan.fees.length > 0 && (
            <p className="text-xs text-zinc-600">
              Fees:{' '}
              {draft.plan.fees
                .map((f) => {
                  const label = formatFeeDisplayLabel(f);
                  const parsed = parseUsdToCents(f.amountUsd.trim() === '' ? '0' : f.amountUsd);
                  const amountDisplay = 'error' in parsed ? `$${f.amountUsd || '0.00'}` : centsToUsdDisplay(parsed.cents);
                  return `${label} (${amountDisplay} ${formatFeeCadenceLabel(f.cadence)})`;
                })
                .join(', ')}
            </p>
          )}
          {draft.plan.mode !== 'reuse' && draft.plan.mode !== 'skip' && draft.plan.entitlements.length > 0 && (
            <p className="text-xs text-zinc-600">
              Entitlements:{' '}
              {draft.plan.entitlements
                .map((e) =>
                  `${e.key}=${e.kind === 'multi_select' ? formatEntitlementValue(e.selectedValues ?? []) : e.value}`,
                )
                .join(', ')}
            </p>
          )}
          {allowedModelsPreview && (
            <p className="font-mono text-xs text-zinc-600">
              allowedModels: {allowedModelsPreview}
            </p>
          )}

          {allowedMode === 'needs_choice' && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
              <span>{STRINGS.wizard.allowedModelsReuseNotice}</span>
              <Button type="button" size="sm" variant="secondary" onClick={() => onJumpToStep(4)}>
                Go to Step 4
              </Button>
            </div>
          )}

          <p className="text-xs text-zinc-500">
            Client onboarding, plan assignment, per-client budgets, promo grants, and API keys are managed in Organizations.
          </p>
        </div>
      </Card>

      <WizardPricingCalculator
        draft={draft}
        activePegMicroCents={activePegMicroCents}
        simQuantities={simQuantities}
        onSimQtyChange={handleSimQtyChange}
        overageUsd={overageUsd}
        onOverageUsdChange={handleOverageUsdChange}
        aiTokenSims={aiTokenSims}
        onAiTokenSimChange={handleAiTokenSimChange}
        onResetSimulations={handleResetSimulations}
      />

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

      <div className="flex justify-between pr-24 pb-2">
        <Button type="button" variant="secondary" disabled={isApplying} onClick={onBack}>
          {STRINGS.wizard.back}
        </Button>
        <Button type="button" disabled={isApplying} onClick={onApply}>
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
