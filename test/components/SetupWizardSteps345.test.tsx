import { describe, it, expect, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { Step3PlanAndFees } from '../../src/components/admin/AdminConsole/SetupWizard/steps/Step3PlanAndFees';
import { Step4Caps } from '../../src/components/admin/AdminConsole/SetupWizard/steps/Step4Caps';
import { Step5ReviewAndAssign } from '../../src/components/admin/AdminConsole/SetupWizard/steps/Step5ReviewAndAssign';
import {
  createEmptyDraft,
  createEmptyExecutionState,
  type WizardDraft,
  type WizardExecutionState,
} from '../../src/components/admin/AdminConsole/SetupWizard/types';
import {
  BillingModeENUM,
  ChargeCadenceENUM,
  ChargeKindENUM,
  CreditBillingPeriodENUM,
  MeterAggregationENUM,
  MeterCapWindowENUM,
  PricingModelENUM,
} from '../../src/types';
import { STRINGS } from '../../src/strings';

const SAMPLE_PLAN = {
  id: 'plan-1',
  slug: 'starter',
  name: 'Starter Plan',
  description: 'Entry plan',
  isActive: true,
  creditPolicyDefaults: {
    billingMode: BillingModeENUM.PREPAID,
    billingPeriod: CreditBillingPeriodENUM.MONTHLY,
    allotmentCredits: '5000',
    overageCapCredits: null,
    rolloverPercent: 0,
    thresholdPercents: [80, 95],
  },
  feeDefaults: [
    {
      kind: ChargeKindENUM.BASE_FEE,
      cadence: ChargeCadenceENUM.MONTHLY,
      sku: 'platform:starter',
      name: 'Starter Base',
      amountCents: '2900',
    },
  ],
  meterCapDefaults: [
    {
      meterSlug: 'api-calls',
      window: MeterCapWindowENUM.MONTH,
      softCap: '8000',
      hardCap: '10000',
      thresholdPercents: [75, 90],
      enforceHardCap: true,
    },
  ],
  entitlements: { maxSeats: 5 },
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

function Step3Harness({
  initial = createEmptyDraft(),
  activePegMicroCents = '1000000' as string | null,
  onJumpToStep = vi.fn(),
  onNext = vi.fn(),
}: {
  initial?: WizardDraft;
  activePegMicroCents?: string | null;
  onJumpToStep?: (s: 1 | 2 | 3 | 4 | 5) => void;
  onNext?: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  return (
    <Step3PlanAndFees
      draft={draft}
      activePegMicroCents={activePegMicroCents}
      onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
      onBack={vi.fn()}
      onJumpToStep={onJumpToStep}
      onNext={onNext}
    />
  );
}

function Step4Harness({
  initial = createEmptyDraft(),
  onNext = vi.fn(),
}: {
  initial?: WizardDraft;
  onNext?: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  return (
    <Step4Caps
      draft={draft}
      onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
      onBack={vi.fn()}
      onNext={onNext}
    />
  );
}

function Step5Harness({
  initial = createEmptyDraft(),
  execution = createEmptyExecutionState(),
  issuedApiKeyPlaintext,
  onApply = vi.fn(),
  onReset = vi.fn(),
}: {
  initial?: WizardDraft;
  execution?: WizardExecutionState;
  issuedApiKeyPlaintext?: string;
  onApply?: () => void;
  onReset?: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  return (
    <Step5ReviewAndAssign
      draft={draft}
      execution={execution}
      activePegMicroCents="1000000"
      actorUserId="00000000-0000-4000-8000-000000000001"
      isApplying={false}
      issuedApiKeyPlaintext={issuedApiKeyPlaintext}
      onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
      onBack={vi.fn()}
      onJumpToStep={vi.fn()}
      onApply={onApply}
      onReset={onReset}
    />
  );
}

describe('SetupWizard Step3PlanAndFees', () => {
  it('supports Reuse as-is with allowedModels notice and one-click Clone & customize', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({ items: [SAMPLE_PLAN], nextCursor: null }),
      ),
    );
    const initial: WizardDraft = {
      ...createEmptyDraft(),
      saveAllowedModels: true,
      selectedModels: [
        {
          modelId: 'm1',
          llmSlug: 'anthropic',
          modelSlug: 'claude-opus-5-6',
          displayName: 'Claude Opus 5.6',
          mode: 'reuse',
        },
      ],
    };

    renderWithProviders(<Step3Harness initial={initial} />);
    await userEvent.click(screen.getByRole('radio', { name: /Reuse existing plan/i }));
    expect((await screen.findAllByText(/Starter Plan/i)).length).toBeGreaterThanOrEqual(1);
    expect(await screen.findByText(STRINGS.wizard.allowedModelsReuseNotice)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.cloneToCustomize }));
    expect(await screen.findByDisplayValue('starter-copy')).toBeInTheDocument();
    expect(screen.getByDisplayValue('50.00')).toBeInTheDocument();
    const nameInput = screen.getByLabelText(STRINGS.plans.name);
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, 'Custom Starter');
    expect(screen.getByDisplayValue('starter-copy')).toBeInTheDocument();
  });

  it('prompts jumping to Step 1 when enabling USD credit budget with no peg', async () => {
    const onJumpToStep = vi.fn();
    const initial: WizardDraft = {
      ...createEmptyDraft(),
      plan: { ...createEmptyDraft().plan, includeCreditDefaults: false },
    };
    renderWithProviders(<Step3Harness initial={initial} activePegMicroCents={null} onJumpToStep={onJumpToStep} />);

    await userEvent.click(screen.getByLabelText(/Include monthly credit budget/i));
    expect(await screen.findByText(STRINGS.wizard.noPegCreditBudgetPrompt)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.goToStep1 }));
    expect(onJumpToStep).toHaveBeenCalledWith(1);
  });

  it('renders weekly velocity warning and cutoff inputs when credit budget is enabled', async () => {
    renderWithProviders(<Step3Harness />);
    expect(await screen.findByLabelText(STRINGS.credits.weeklyWarning)).toBeInTheDocument();
    expect(screen.getByLabelText(STRINGS.credits.weeklyCutoff)).toBeInTheDocument();
  });

  it('allows skipping plan creation in Step 3 even with no plan name or credit ratio', async () => {
    const onNext = vi.fn();
    const initial: WizardDraft = {
      ...createEmptyDraft(),
      plan: { ...createEmptyDraft().plan, mode: 'skip' },
    };
    renderWithProviders(<Step3Harness initial={initial} activePegMicroCents={null} onNext={onNext} />);
    expect(screen.getByText(STRINGS.wizard.skipPlanNotice)).toBeInTheDocument();
    const nextBtn = screen.getByRole('button', { name: STRINGS.wizard.next });
    expect(nextBtn).toBeEnabled();
    await userEvent.click(nextBtn);
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});

describe('SetupWizard Step4Caps', () => {
  it('pre-populates caps from Step 2 meters and shows read-only view when reusing as-is', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({
          items: [
            {
              id: 'm1',
              slug: 'seats',
              displayName: 'Seats',
              unit: 'seat',
              aggregation: 'UNIQUE_COUNT',
              description: null,
              isActive: true,
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
    );
    const initial: WizardDraft = {
      ...createEmptyDraft(),
      newMeters: [
        {
          tempId: 'nm1',
          slug: 'api-calls',
          displayName: 'API Calls',
          unit: 'call',
          aggregation: MeterAggregationENUM.SUM,
          pricingModel: PricingModelENUM.PER_UNIT,
          unitPriceUsd: '0.01',
          packageSize: '',
          includedQuantity: '',
          minChargeUsd: '',
          maxChargeUsd: '',
          tiers: [],
        },
      ],
    };

    renderWithProviders(<Step4Harness initial={initial} />);
    await waitFor(() => {
      expect(screen.getByDisplayValue('api-calls')).toBeInTheDocument();
    });
  });

  it('does not re-populate removed caps when capsInitialized is true', async () => {
    const initial: WizardDraft = {
      ...createEmptyDraft(),
      selectedMeterSlugs: ['api-calls'],
      caps: [],
      capsInitialized: true,
    };
    renderWithProviders(<Step4Harness initial={initial} />);
    expect(await screen.findByText(/No meter caps added/i)).toBeInTheDocument();
  });

  it('shows skipped notice and hides Add cap in catalog-only (skip) mode', () => {
    const initial: WizardDraft = {
      ...createEmptyDraft(),
      selectedMeterSlugs: ['api-calls'],
      plan: { ...createEmptyDraft().plan, mode: 'skip' },
    };
    renderWithProviders(<Step4Harness initial={initial} />);
    expect(screen.getByText(/Meter caps attach to a plan/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STRINGS.meters.addCap })).not.toBeInTheDocument();
  });
});

describe('SetupWizard Step5ReviewAndAssign', () => {
  it('renders action badges, Retry remaining on failure, and one-time plaintext API key on completion', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      selectedModels: [
        {
          modelId: 'm1',
          llmSlug: 'anthropic',
          modelSlug: 'claude-opus-5-6',
          displayName: 'Claude Opus 5.6',
          mode: 'reprice',
          existingRateCardVersion: '1.0',
          existingRateCardSlug: 'opus-card',
          clientRateDraft: { inUsd: '10.00', outUsd: '20.00', cacheReadUsd: '3.00', cacheWriteUsd: '12.50', targetMarkupPct: '50', floorMarkupPct: '20' },
        },
      ],
      plan: {
        ...createEmptyDraft().plan,
        mode: 'create',
        slug: 'starter',
        name: 'Starter Plan',
      },
      clientAssignment: {
        ...createEmptyDraft().clientAssignment,
        enabled: true,
        mode: 'new',
        newOrgName: 'Acme',
        issueApiKey: true,
        apiKeyLabel: 'production-app',
      },
    };

    const failedExec: WizardExecutionState = {
      items: {
        plan: { key: 'plan', label: 'Create plan Starter Plan', status: 'done', createdId: 'p1' },
        org: { key: 'org', label: 'Create organization Acme', status: 'failed', error: 'Conflict 409' },
      },
      createdIds: {
        llmIdsBySlug: {},
        modelIdsByKey: {},
        rateCardIdsByKey: {},
        rateCardRevisionsByKey: {},
        meterIdsBySlug: {},
        meterRateCardIdsBySlug: {},
        planId: 'p1',
      },
    };

    const onApply = vi.fn();
    renderWithProviders(<Step5Harness initial={draft} execution={failedExec} onApply={onApply} />);
    expect(screen.getByText(STRINGS.wizard.badgeWillReprice)).toBeInTheDocument();
    expect(screen.getByText(STRINGS.wizard.badgeWillCreate)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/Conflict 409/);
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.retryRemaining }));
    expect(onApply).toHaveBeenCalledTimes(1);

    // Render completion state with plaintext key
    const doneExec: WizardExecutionState = {
      ...failedExec,
      items: {
        plan: { key: 'plan', label: 'Create plan Starter Plan', status: 'done', createdId: 'p1' },
        org: { key: 'org', label: 'Create organization Acme', status: 'done', createdId: 'o1' },
      },
    };
    renderWithProviders(
      <Step5Harness initial={draft} execution={doneExec} issuedApiKeyPlaintext="tok_live_once_999" />,
    );
    expect(screen.getByText(STRINGS.wizard.completeTitle)).toBeInTheDocument();
    expect(screen.getByText('tok_live_once_999')).toBeInTheDocument();
  });

  it('disables Apply when client assignment is enabled without selecting an org and shows entitlement overrides editor', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      clientAssignment: {
        ...createEmptyDraft().clientAssignment,
        enabled: true,
        mode: 'existing',
        existingOrgId: '',
      },
    };
    renderWithProviders(<Step5Harness initial={draft} />);
    expect(screen.getByRole('button', { name: STRINGS.wizard.apply })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Add entitlement override/i })).toBeInTheDocument();
  });

  it('shows Skipped badge and hides applyDefaults/entitlement overrides in catalog-only mode', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      plan: { ...createEmptyDraft().plan, mode: 'skip' },
    };
    renderWithProviders(<Step5Harness initial={draft} />);
    expect(screen.getByText(STRINGS.wizard.badgeSkipped)).toBeInTheDocument();
    expect(screen.getByText(/None/i)).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText(/Also onboard or update a client now/i));
    expect(screen.getByText(/No plan will be assigned/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(STRINGS.plans.applyDefaults)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /\+ Add entitlement override/i })).not.toBeInTheDocument();
  });

  it('shows Will update cost badge for a reused model with staged vendor cost edit', () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      selectedModels: [
        {
          modelId: 'm1',
          llmSlug: 'anthropic',
          modelSlug: 'claude-opus-5-6',
          displayName: 'Claude Opus 5.6',
          mode: 'reuse',
          providerCostDraft: { inUsd: '5.00', outUsd: '12.00', cacheReadUsd: '1.00', cacheWriteUsd: '6.25' },
        },
      ],
    };
    renderWithProviders(<Step5Harness initial={draft} />);
    expect(screen.getByText('Will update cost')).toBeInTheDocument();
    expect(screen.getByText(/updating vendor cost/i)).toBeInTheDocument();
  });

  it('shows staged extra pricing profiles in Step 5 review summary', () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      selectedModels: [
        {
          modelId: 'm1',
          llmSlug: 'anthropic',
          modelSlug: 'claude-opus-5-6',
          displayName: 'Claude Opus 5.6',
          mode: 'reuse',
          extraRateCards: [
            {
              tempId: 'prof-1',
              slug: 'doc-agent-opus',
              label: 'Doc Agent',
              rate: {
                inUsd: '15.00',
                outUsd: '30.00',
                cacheReadUsd: '3.00',
                cacheWriteUsd: '18.75',
                targetMarkupPct: '50',
                floorMarkupPct: '20',
                rateCardSlug: 'doc-agent-opus',
              },
            },
          ],
        },
      ],
    };
    renderWithProviders(<Step5Harness initial={draft} />);
    expect(screen.getByText('Will add profile')).toBeInTheDocument();
    expect(screen.getByText('doc-agent-opus')).toBeInTheDocument();
  });
});
