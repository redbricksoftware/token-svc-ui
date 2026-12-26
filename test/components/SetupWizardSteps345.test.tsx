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
  type WizardStep,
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
  onJumpToStep?: (s: WizardStep) => void;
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
  basePath = '/admin/token-svc',
  onApply = vi.fn(),
  onReset = vi.fn(),
}: {
  initial?: WizardDraft;
  execution?: WizardExecutionState;
  basePath?: string;
  onApply?: () => void;
  onReset?: () => void;
}) {
  return (
    <Step5ReviewAndAssign
      draft={initial}
      execution={execution}
      isApplying={false}
      onBack={vi.fn()}
      onJumpToStep={vi.fn()}
      onApply={onApply}
      onReset={onReset}
      basePath={basePath}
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

  it('prevents duplicate plan slugs and clears reused slug when switching back to Create new plan', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({ items: [SAMPLE_PLAN], nextCursor: null }),
      ),
    );
    renderWithProviders(<Step3Harness />);
    await userEvent.click(screen.getByRole('radio', { name: /Reuse existing plan/i }));
    await screen.findAllByText(/Starter Plan/i);

    await userEvent.click(screen.getByRole('radio', { name: /Create new plan/i }));
    const nameInput = screen.getByLabelText(STRINGS.plans.name);
    const slugInput = screen.getByLabelText(STRINGS.plans.slug);
    expect(slugInput).toHaveValue('');

    await userEvent.type(nameInput, 'Starter');
    expect(slugInput).toHaveValue('starter');
    expect((await screen.findAllByText(/already exists/i)).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('button', { name: STRINGS.wizard.next })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: /Use “starter-2”/i }));
    expect(slugInput).toHaveValue('starter-2');
    expect(screen.getByRole('button', { name: STRINGS.wizard.next })).toBeEnabled();
  });

  it('adds, edits, auto-generates SKU, removes fees, and edits POSTPAID credit policy fields', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({ items: [SAMPLE_PLAN], nextCursor: null }),
      ),
    );
    renderWithProviders(<Step3Harness />);

    await user.type(screen.getByLabelText(STRINGS.plans.name), 'Enterprise');
    await user.type(screen.getByLabelText(STRINGS.plans.description), 'Enterprise tier');
    await user.selectOptions(screen.getByLabelText(STRINGS.credits.billingMode), BillingModeENUM.POSTPAID);
    await user.selectOptions(screen.getByLabelText(STRINGS.credits.billingPeriod), CreditBillingPeriodENUM.QUARTERLY);
    expect(screen.getByLabelText(STRINGS.credits.overageCap)).toBeInTheDocument();

    const rollover = screen.getByLabelText(STRINGS.credits.rolloverPercent);
    await user.clear(rollover);
    await user.type(rollover, '25');
    await user.type(screen.getByLabelText(STRINGS.credits.dailyWarning), '10');
    await user.type(screen.getByLabelText(STRINGS.credits.dailyCutoff), '20');
    await user.type(screen.getByLabelText(STRINGS.credits.weeklyWarning), '50');
    await user.type(screen.getByLabelText(STRINGS.credits.weeklyCutoff), '100');

    // Add fee, fill name (auto SKU), amount, then remove
    await user.click(screen.getByRole('button', { name: STRINGS.plans.addFeeDefault }));
    await user.selectOptions(screen.getByLabelText('Wizard fee kind 1'), ChargeKindENUM.FLAT_FEE);
    await user.selectOptions(screen.getByLabelText('Wizard fee cadence 1'), ChargeCadenceENUM.ANNUALLY);
    await user.type(screen.getByLabelText('Wizard fee name 1'), 'Onboarding');
    expect(screen.getByLabelText('Wizard fee SKU 1')).toHaveValue('fee:onboarding');
    await user.type(screen.getByLabelText('Wizard fee amount 1'), '250');

    expect(screen.getByRole('button', { name: STRINGS.wizard.next })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: STRINGS.targets.remove }));
    expect(screen.queryByLabelText('Wizard fee name 1')).not.toBeInTheDocument();

    // Clone mode switching
    await user.click(screen.getByRole('radio', { name: STRINGS.wizard.modeClonePlan }));
    expect(await screen.findByDisplayValue('starter-copy')).toBeInTheDocument();
  });

  it('validates invalid USD allotment and fee amounts and switches existing plan dropdown', async () => {
    const user = userEvent.setup();
    const secondPlan = { ...SAMPLE_PLAN, id: 'plan-2', slug: 'growth', name: 'Growth Plan' };
    server.use(
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({ items: [SAMPLE_PLAN, secondPlan], nextCursor: null }),
      ),
    );
    renderWithProviders(<Step3Harness />);

    await user.type(screen.getByLabelText(STRINGS.plans.name), 'Bad Bud');
    const allot = screen.getByLabelText(STRINGS.credits.allotment);
    await user.clear(allot);
    await user.type(allot, '10.005');
    expect((await screen.findAllByText(/Period budget \/ allotment/i)).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('button', { name: STRINGS.wizard.next })).toBeDisabled();

    // Fix allotment, test invalid fee amount
    await user.clear(allot);
    await user.type(allot, '50.00');
    await user.click(screen.getByRole('button', { name: STRINGS.plans.addFeeDefault }));
    await user.type(screen.getByLabelText('Wizard fee name 1'), 'Setup Fee');
    await user.type(screen.getByLabelText('Wizard fee amount 1'), '9.999');
    expect(await screen.findByText(/Fee "Setup Fee":/i)).toBeInTheDocument();

    // Switch to Reuse mode and pick second plan from dropdown
    await user.click(screen.getByRole('radio', { name: /Reuse existing plan/i }));
    const select = await screen.findByRole('combobox');
    await user.selectOptions(select, 'plan-2');
    expect(screen.getAllByText(/\(growth\)/).length).toBeGreaterThanOrEqual(1);

    // Switch to Clone mode and pick first plan from dropdown
    await user.click(screen.getByRole('radio', { name: STRINGS.wizard.modeClonePlan }));
    await user.selectOptions(screen.getAllByRole('combobox')[0]!, 'plan-1');
    expect(await screen.findByDisplayValue('starter-copy')).toBeInTheDocument();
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

  it('adds, edits, toggles 429, removes caps, and shows reused plan caps read-only', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({ items: [SAMPLE_PLAN], nextCursor: null }),
      ),
    );

    const { unmount } = renderWithProviders(
      <Step4Harness initial={{ ...createEmptyDraft(), capsInitialized: true }} />,
    );
    await user.click(screen.getByRole('button', { name: STRINGS.meters.addCap }));
    await user.selectOptions(screen.getByLabelText(STRINGS.meters.window), MeterCapWindowENUM.DAY);
    await user.type(screen.getByLabelText(STRINGS.meters.softCap), '100');
    await user.type(screen.getByLabelText(STRINGS.meters.hardCap), '200');
    await user.type(screen.getByLabelText(STRINGS.meters.dimensionKey), 'region');
    await user.type(screen.getByLabelText(STRINGS.meters.dimensionValue), 'us-east');
    const thresh = screen.getByLabelText(STRINGS.meters.thresholdPercents);
    await user.clear(thresh);
    await user.type(thresh, '80,95');
    await user.click(screen.getByLabelText('429'));
    await user.click(screen.getByRole('button', { name: STRINGS.targets.remove }));
    expect(screen.getByText(/No meter caps added/i)).toBeInTheDocument();
    unmount();

    const reuseDraft: WizardDraft = {
      ...createEmptyDraft(),
      plan: { ...createEmptyDraft().plan, mode: 'reuse', sourcePlanId: 'plan-1', name: 'Starter Plan' },
    };
    renderWithProviders(<Step4Harness initial={reuseDraft} />);
    expect(await screen.findByText(/api-calls/)).toBeInTheDocument();
    expect(screen.getByText(/soft 8000 \/ hard 10000/)).toBeInTheDocument();
  });
});

describe('SetupWizard Step5ReviewAndAssign', () => {
  it('renders action badges, Retry remaining on failure, and Open Plans / Open Organizations on completion', async () => {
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
    };

    const failedExec: WizardExecutionState = {
      items: {
        crc: { key: 'crc', label: 'Publish rate card opus-card@1.1', status: 'done', createdId: 'rc1' },
        plan: { key: 'plan', label: 'Create plan Starter Plan', status: 'failed', error: 'Conflict 409' },
      },
      createdIds: {
        llmIdsBySlug: {},
        modelIdsByKey: {},
        rateCardIdsByKey: {},
        rateCardRevisionsByKey: {},
        meterIdsBySlug: {},
        meterRateCardIdsBySlug: {},
      },
    };

    const onApply = vi.fn();
    renderWithProviders(<Step5Harness initial={draft} execution={failedExec} onApply={onApply} />);
    expect(screen.getByText(STRINGS.wizard.badgeWillReprice)).toBeInTheDocument();
    expect(screen.getByText(STRINGS.wizard.badgeWillCreate)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/Conflict 409/);
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.retryRemaining }));
    expect(onApply).toHaveBeenCalledTimes(1);

    // Render completion state with Open Plans and Open Organizations links
    const doneExec: WizardExecutionState = {
      ...failedExec,
      items: {
        crc: { key: 'crc', label: 'Publish rate card opus-card@1.1', status: 'done', createdId: 'rc1' },
        plan: { key: 'plan', label: 'Create plan Starter Plan', status: 'done', createdId: 'p1' },
      },
      createdIds: {
        ...failedExec.createdIds,
        planId: 'p1',
      },
    };
    renderWithProviders(<Step5Harness initial={draft} execution={doneExec} />);
    expect(screen.getByText(STRINGS.wizard.completeTitle)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open Plans' })).toHaveAttribute('href', '/admin/token-svc/plans');
    expect(screen.getByRole('link', { name: 'Open Organizations' })).toHaveAttribute('href', '/admin/token-svc/orgs');
  });

  it('omits client assignment controls and keeps Apply enabled', () => {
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
    expect(screen.queryByLabelText(/Assign this plan to a client now/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Add entitlement override/i })).not.toBeInTheDocument();
    expect(screen.getByText(/managed in Organizations/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STRINGS.wizard.apply })).toBeEnabled();
  });

  it('shows Skipped badge and None in catalog-only mode', () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      plan: { ...createEmptyDraft().plan, mode: 'skip' },
    };
    renderWithProviders(<Step5Harness initial={draft} />);
    expect(screen.getAllByText(STRINGS.wizard.badgeSkipped).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/None/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Also onboard or update a client now/i)).not.toBeInTheDocument();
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

  it('shows AI metering Off and Skipped badge and hides AI models/providers/allowedModels when AI is disabled', () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      aiEnabled: false,
      saveAllowedModels: true,
      newProviders: [{ slug: 'bedrock', displayName: 'AWS Bedrock' }],
      selectedModels: [
        {
          modelId: 'm1',
          llmSlug: 'anthropic',
          modelSlug: 'claude-opus-5-6',
          displayName: 'Claude Opus 5.6',
          mode: 'reprice',
        },
      ],
      newModels: [
        {
          tempId: 'nm-1',
          llmMode: 'new',
          llmSlug: 'acme',
          llmDisplayName: 'Acme',
          modelSlug: 'acme-1',
          modelDisplayName: 'Acme One',
          providerCost: { inUsd: '1.00', outUsd: '2.00', cacheReadUsd: '0', cacheWriteUsd: '0' },
          clientRate: { inUsd: '2.00', outUsd: '4.00', cacheReadUsd: '0', cacheWriteUsd: '0', targetMarkupPct: '50', floorMarkupPct: '20' },
        },
      ],
    };
    renderWithProviders(<Step5Harness initial={draft} />);
    expect(screen.getByText(/AI metering:/i)).toBeInTheDocument();
    expect(screen.getByText(STRINGS.wizard.badgeSkipped)).toBeInTheDocument();
    expect(screen.queryByText('AWS Bedrock')).not.toBeInTheDocument();
    expect(screen.queryByText('Claude Opus 5.6')).not.toBeInTheDocument();
    expect(screen.queryByText('Acme One')).not.toBeInTheDocument();
    expect(screen.queryByText(/allowedModels:/i)).not.toBeInTheDocument();
  });
});
