import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../../../provider/tokenSvcContext';
import { useCreditPeg } from '../../../../hooks/admin/useCreditPeg';
import { cacheKeys } from '../../../../hooks/cacheKeys';
import { usdToMicroCentsString } from '../../../../money/usdConfig';
import { Button } from '../../../shared/ui/Button';
import { STRINGS } from '../../../../strings';
import type {
  CreditRateCardDTO,
  LlmRowDTO,
  MeterDTO,
  MeterRateCardDTO,
  ModelPriceRowDTO,
  ModelRowDTO,
  OrgApiKeyIssuedDTO,
  OrgRowDTO,
  PlanDTO,
} from '../../../../types';
import { applyWizardPlan, type WizardApiClients } from './applyWizardPlan';
import {
  deleteSavedSetup,
  deriveSetupTitle,
  loadSavedSetups,
  saveSetupSnapshot,
  type SavedWizardSetup,
} from './savedSetups';
import { SavedSetupsPanel } from './SavedSetupsPanel';
import { clearWizardState, loadWizardState, saveWizardState } from './storage';
import { Step1SetupAndGoal } from './steps/Step1SetupAndGoal';
import { Step2AiModels } from './steps/Step2AiModels';
import { Step2Meters } from './steps/Step2Meters';
import { Step3PlanAndFees } from './steps/Step3PlanAndFees';
import { Step4Caps } from './steps/Step4Caps';
import { Step5ReviewAndAssign } from './steps/Step5ReviewAndAssign';
import {
  WizardPricingCalculatorDrawer,
  type AiModelSimInput,
} from './WizardPricingCalculator';
import {
  createEmptyDraft,
  createEmptyExecutionState,
  type WizardDraft,
  type WizardExecutionState,
  type WizardStep,
} from './types';

const DEFAULT_ACTOR_ID = '00000000-0000-4000-8000-000000000001';

export interface SetupWizardProps {
  basePath?: string;
  actorUserId?: string;
  className?: string;
}

export function SetupWizard({
  basePath,
  actorUserId: actorUserIdProp = DEFAULT_ACTOR_ID,
  className,
}: SetupWizardProps) {
  const { config, http, routes } = useTokenSvc();
  const queryClient = useQueryClient();
  const peg = useCreditPeg();

  const initialPersisted = useMemo(
    () => loadWizardState(config.baseUrl),
    [config.baseUrl],
  );

  const [step, setStep] = useState<WizardStep>(initialPersisted?.step ?? 1);
  const [draft, setDraft] = useState<WizardDraft>(
    () => initialPersisted?.draft ?? createEmptyDraft(),
  );
  const [execution, setExecution] = useState<WizardExecutionState>(
    () => initialPersisted?.execution ?? createEmptyExecutionState(),
  );
  const [isApplying, setIsApplying] = useState(false);
  const [noOpCompleted, setNoOpCompleted] = useState(false);
  const [savedSetups, setSavedSetups] = useState<SavedWizardSetup[]>(
    () => loadSavedSetups(config.baseUrl),
  );
  const [showSavedSetups, setShowSavedSetups] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [meterSimQuantities, setMeterSimQuantities] = useState<Record<string, string>>({});
  const [overageUsd, setOverageUsd] = useState('');
  const [aiTokenSims, setAiTokenSims] = useState<Record<string, AiModelSimInput>>({});
  const [showCalculator, setShowCalculator] = useState(false);

  const activePegMicroCents =
    draft.pegMode === 'set'
      ? usdToMicroCentsString(draft.pendingPegUsd)
      : (peg.data?.creditValueMicroCents ?? null);

  function persist(nextStep: WizardStep, nextDraft: WizardDraft, nextExec: WizardExecutionState) {
    saveWizardState(config.baseUrl, { step: nextStep, draft: nextDraft, execution: nextExec });
  }

  function updateDraft(patch: Partial<WizardDraft>) {
    const next = { ...draft, ...patch };
    let nextExec = execution;
    if (patch.plan && execution.items.plan?.status === 'failed') {
      const nextItems = { ...execution.items };
      delete nextItems.plan;
      nextExec = { ...execution, items: nextItems };
      setExecution(nextExec);
    }
    setDraft(next);
    persist(step, next, nextExec);
  }

  function goToStep(nextStep: WizardStep) {
    if (nextStep === 6) setShowCalculator(false);
    setStep(nextStep);
    persist(nextStep, draft, execution);
  }

  function resetSimulations() {
    setMeterSimQuantities({});
    setOverageUsd('');
    setAiTokenSims({});
  }

  function handleSimQtyChange(key: string, qty: string) {
    setMeterSimQuantities((prev) => ({ ...prev, [key]: qty }));
  }

  function handleAiTokenSimChange(key: string, next: AiModelSimInput) {
    setAiTokenSims((prev) => ({ ...prev, [key]: next }));
  }

  function handleReset() {
    clearWizardState(config.baseUrl);
    setDraft(createEmptyDraft());
    setExecution(createEmptyExecutionState());
    setNoOpCompleted(false);
    setSavedNotice(null);
    resetSimulations();
    setShowCalculator(false);
    setStep(1);
  }

  function handleSaveDraft() {
    const title = deriveSetupTitle(draft);
    const next = saveSetupSnapshot(config.baseUrl, {
      title,
      status: 'draft',
      draft,
      appliedLabels: [],
    });
    setSavedSetups(next);
    setShowSavedSetups(true);
    setSavedNotice(`Saved draft "${title}".`);
  }

  function handleLoadSavedSetup(setup: SavedWizardSetup) {
    const nextExec = createEmptyExecutionState();
    setDraft(setup.draft);
    setExecution(nextExec);
    setNoOpCompleted(false);
    setSavedNotice(null);
    setShowSavedSetups(false);
    resetSimulations();
    setShowCalculator(false);
    setStep(1);
    persist(1, setup.draft, nextExec);
  }

  function handleDeleteSavedSetup(id: string) {
    setSavedSetups(deleteSavedSetup(config.baseUrl, id));
  }

  async function handleApply() {
    setIsApplying(true);
    const normalizedDraft: WizardDraft = {
      ...draft,
      clientAssignment: { ...draft.clientAssignment, enabled: false },
    };
    const api: WizardApiClients = {
      setPeg: async (body) =>
        (await http.post<{ creditValueMicroCents: string }>(routes.adminCreditPeg(), body)).data,
      createLlm: async (body) =>
        (await http.post<LlmRowDTO>(routes.adminCatalogLlms(), body)).data,
      createModel: async (body) =>
        (await http.post<ModelRowDTO>(routes.adminCatalogModels(), body)).data,
      setModelPrice: async (modelId, body) =>
        (await http.post<ModelPriceRowDTO>(routes.adminModelPrices(modelId), body)).data,
      createCreditRateCard: async (body) =>
        (await http.post<CreditRateCardDTO>(routes.adminCreditRateCards(), body)).data,
      publishCreditRateCard: async (id, body) =>
        (await http.post(routes.adminCreditRateCardPublish(id), body)).data,
      createMeter: async (body) =>
        (await http.post<MeterDTO>(routes.adminMeters(), body)).data,
      createMeterRateCard: async (meterId, body) =>
        (await http.post<MeterRateCardDTO>(routes.adminMeterRateCards(meterId), body)).data,
      publishMeterRateCard: async (id) =>
        (await http.post(routes.adminMeterRateCardPublish(id))).data,
      createPlan: async (body) =>
        (await http.post<PlanDTO>(routes.adminPlans(), body)).data,
      createOrg: async (body) =>
        (await http.post<OrgRowDTO>(routes.adminOrgs(), body)).data,
      updateOrg: async (orgId, body) =>
        (await http.patch<OrgRowDTO>(routes.adminOrg(orgId), body)).data,
      assignOrgPlan: async (orgId, body) =>
        (await http.put(routes.adminOrgPlan(orgId), body)).data,
      createCreditGrant: async (orgId, body) =>
        (await http.post(routes.adminOrgCreditGrants(orgId), body)).data,
      createOrgApiKey: async (orgId, body) =>
        (await http.post<OrgApiKeyIssuedDTO>(routes.adminOrgApiKeys(orgId), body)).data,
    };

    try {
      const result = await applyWizardPlan({
        draft: normalizedDraft,
        execution,
        activePegMicroCents: peg.data?.creditValueMicroCents ?? null,
        actorUserId: actorUserIdProp,
        api,
        onProgress: (nextExec) => {
          setExecution(nextExec);
          persist(step, normalizedDraft, nextExec);
        },
      });
      setExecution(result.execution);
      persist(step, normalizedDraft, result.execution);
      const itemList = Object.values(result.execution.items);
      setNoOpCompleted(!result.failedItem && itemList.length === 0);
      if (!result.failedItem && itemList.length > 0) {
        const nextSaved = saveSetupSnapshot(config.baseUrl, {
          title: deriveSetupTitle(normalizedDraft),
          status: 'applied',
          draft: normalizedDraft,
          appliedLabels: itemList.map((i) => i.label),
        });
        setSavedSetups(nextSaved);
      }
      void queryClient.invalidateQueries({ queryKey: cacheKeys.admin.creditPeg });
      void queryClient.invalidateQueries({ queryKey: cacheKeys.admin.creditRateCardsPrefix });
      void queryClient.invalidateQueries({ queryKey: cacheKeys.admin.catalog.llms });
      void queryClient.invalidateQueries({ queryKey: cacheKeys.admin.catalog.modelsPrefix });
      void queryClient.invalidateQueries({ queryKey: cacheKeys.catalog.publicModelsPrefix });
      void queryClient.invalidateQueries({ queryKey: cacheKeys.admin.meters });
      void queryClient.invalidateQueries({ queryKey: cacheKeys.admin.plans });
      void queryClient.invalidateQueries({ queryKey: cacheKeys.admin.orgs });
    } finally {
      setIsApplying(false);
    }
  }

  const steps: Array<{ num: WizardStep; label: string }> = [
    { num: 1, label: STRINGS.wizard.stepSetupGoal },
    { num: 2, label: STRINGS.wizard.stepAi },
    { num: 3, label: STRINGS.wizard.stepMeters },
    { num: 4, label: STRINGS.wizard.stepPlanFees },
    { num: 5, label: STRINGS.wizard.stepCaps },
    { num: 6, label: STRINGS.wizard.stepReviewAssign },
  ];

  return (
    <div className={className ? `space-y-4 pb-20 ${className}` : 'space-y-4 pb-20'}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{STRINGS.wizard.title}</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{STRINGS.wizard.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {step !== 6 && (
            <Button
              type="button"
              size="sm"
              variant={showCalculator ? 'primary' : 'secondary'}
              onClick={() => setShowCalculator((v) => !v)}
            >
              Pricing calculator
            </Button>
          )}
          <Button type="button" size="sm" variant="secondary" disabled={isApplying} onClick={handleSaveDraft}>
            Save draft
          </Button>
          <Button
            type="button"
            size="sm"
            variant={showSavedSetups ? 'primary' : 'secondary'}
            onClick={() => {
              setShowSavedSetups((v) => !v);
              setSavedNotice(null);
            }}
          >
            Saved setups ({savedSetups.length})
          </Button>
          <Button type="button" size="sm" variant="ghost" disabled={isApplying} onClick={handleReset}>
            {STRINGS.wizard.reset}
          </Button>
        </div>
      </div>

      {savedNotice && (
        <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          {savedNotice}
        </p>
      )}

      {showSavedSetups && (
        <SavedSetupsPanel
          setups={savedSetups}
          onLoad={handleLoadSavedSetup}
          onDelete={handleDeleteSavedSetup}
          onClose={() => setShowSavedSetups(false)}
        />
      )}

      <nav aria-label={STRINGS.wizard.stepsNavLabel} className="flex flex-wrap gap-2">
        {steps.map((s) => {
          const isActive = step === s.num;
          const isDone = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              aria-current={isActive ? 'step' : undefined}
              disabled={isApplying || (!isDone && !isActive)}
              onClick={() => goToStep(s.num)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-default ${
                isActive
                  ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-200'
                  : isDone
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'border-zinc-200 bg-white text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400'
              }`}
            >
              <span className="font-semibold">{s.num}</span>
              <span>{s.label}</span>
            </button>
          );
        })}
      </nav>

      {step === 1 && (
        <Step1SetupAndGoal
          draft={draft}
          onChange={updateDraft}
          onNext={() => goToStep(2)}
        />
      )}
      {step === 2 && (
        <Step2AiModels
          draft={draft}
          onChange={updateDraft}
          onBack={() => goToStep(1)}
          onJumpToStep={goToStep}
          onNext={() => goToStep(3)}
        />
      )}
      {step === 3 && (
        <Step2Meters
          draft={draft}
          onChange={updateDraft}
          onBack={() => goToStep(2)}
          onNext={() => goToStep(4)}
          simQuantities={meterSimQuantities}
          onSimQtyChange={handleSimQtyChange}
        />
      )}
      {step === 4 && (
        <Step3PlanAndFees
          draft={draft}
          activePegMicroCents={activePegMicroCents}
          onChange={updateDraft}
          onBack={() => goToStep(3)}
          onJumpToStep={goToStep}
          onNext={() => goToStep(5)}
        />
      )}
      {step === 5 && (
        <Step4Caps
          draft={draft}
          onChange={updateDraft}
          onBack={() => goToStep(4)}
          onNext={() => goToStep(6)}
        />
      )}
      {step === 6 && (
        <Step5ReviewAndAssign
          draft={draft}
          execution={execution}
          isApplying={isApplying}
          noOpCompleted={noOpCompleted}
          onBack={() => goToStep(5)}
          onJumpToStep={goToStep}
          onApply={() => void handleApply()}
          onReset={handleReset}
          basePath={basePath}
          activePegMicroCents={activePegMicroCents}
          simQuantities={meterSimQuantities}
          onSimQtyChange={handleSimQtyChange}
          overageUsd={overageUsd}
          onOverageUsdChange={setOverageUsd}
          aiTokenSims={aiTokenSims}
          onAiTokenSimChange={handleAiTokenSimChange}
          onResetSimulations={resetSimulations}
        />
      )}

      <WizardPricingCalculatorDrawer
        open={showCalculator && step !== 6}
        onClose={() => setShowCalculator(false)}
        draft={draft}
        activePegMicroCents={activePegMicroCents}
        simQuantities={meterSimQuantities}
        onSimQtyChange={handleSimQtyChange}
        overageUsd={overageUsd}
        onOverageUsdChange={setOverageUsd}
        aiTokenSims={aiTokenSims}
        onAiTokenSimChange={handleAiTokenSimChange}
        onResetSimulations={resetSimulations}
      />
    </div>
  );
}
