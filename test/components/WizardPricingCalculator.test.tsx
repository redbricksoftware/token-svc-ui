import { describe, it, expect, beforeEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { SetupWizard } from '../../src/components/admin/AdminConsole/SetupWizard';
import {
  WizardPricingCalculator,
  WizardPricingCalculatorDrawer,
  type AiModelSimInput,
} from '../../src/components/admin/AdminConsole/SetupWizard/WizardPricingCalculator';
import {
  addPeriodTotals,
  computeFeesSummary,
  estimateAiTokenChargeCents,
  formatFeeCadenceLabel,
  formatFeeDisplayLabel,
  projectCreditPeriod,
  projectFeeCadence,
  resolvePlanFeesAndCredits,
  scaleMonthlyToPeriod,
} from '../../src/components/admin/AdminConsole/SetupWizard/pricingCalculator';
import {
  createEmptyDraft,
  createEmptyExecutionState,
  type WizardDraft,
} from '../../src/components/admin/AdminConsole/SetupWizard/types';
import { Step5ReviewAndAssign } from '../../src/components/admin/AdminConsole/SetupWizard/steps/Step5ReviewAndAssign';
import {
  BillingModeENUM,
  ChargeCadenceENUM,
  ChargeKindENUM,
  CreditBillingPeriodENUM,
  CreditRateCardStatusENUM,
  MeterAggregationENUM,
  MeterRateCardStatusENUM,
  PricingModelENUM,
  type PlanDTO,
} from '../../src/types';
import { STRINGS } from '../../src/strings';

const SAMPLE_REUSED_PLAN: PlanDTO = {
  id: 'plan-ent',
  slug: 'enterprise',
  name: 'Enterprise Plan',
  description: 'Annual enterprise tier',
  isActive: true,
  creditPolicyDefaults: {
    billingMode: BillingModeENUM.POSTPAID,
    billingPeriod: CreditBillingPeriodENUM.QUARTERLY,
    allotmentCredits: '30000', // $300.00 at $0.01/credit
    overageCapCredits: '10000', // $100.00 at $0.01/credit
    rolloverPercent: 0,
    thresholdPercents: [80, 95],
  },
  feeDefaults: [
    {
      kind: ChargeKindENUM.BASE_FEE,
      cadence: ChargeCadenceENUM.ANNUALLY,
      sku: 'platform:ent',
      name: 'Platform Annual',
      amountCents: '250000', // $2,500.00/yr
    },
    {
      kind: ChargeKindENUM.FLAT_FEE,
      cadence: ChargeCadenceENUM.ONE_TIME,
      sku: 'setup:ent',
      name: 'Onboarding Setup',
      amountCents: '50000', // $500.00 one-time
    },
  ],
  meterCapDefaults: [],
  entitlements: {},
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

function CalculatorHarness({
  draft,
  activePegMicroCents = '1000000',
  initialSimQuantities = {},
  initialOverageUsd = '',
  initialAiTokenSims = {},
}: {
  draft: WizardDraft;
  activePegMicroCents?: string | null;
  initialSimQuantities?: Record<string, string>;
  initialOverageUsd?: string;
  initialAiTokenSims?: Record<string, AiModelSimInput>;
}) {
  const [simQuantities, setSimQuantities] = useState(initialSimQuantities);
  const [overageUsd, setOverageUsd] = useState(initialOverageUsd);
  const [aiTokenSims, setAiTokenSims] = useState(initialAiTokenSims);
  return (
    <WizardPricingCalculator
      draft={draft}
      activePegMicroCents={activePegMicroCents}
      simQuantities={simQuantities}
      onSimQtyChange={(k, q) => setSimQuantities((prev) => ({ ...prev, [k]: q }))}
      overageUsd={overageUsd}
      onOverageUsdChange={setOverageUsd}
      aiTokenSims={aiTokenSims}
      onAiTokenSimChange={(k, next) => setAiTokenSims((prev) => ({ ...prev, [k]: next }))}
      onResetSimulations={() => {
        setSimQuantities({});
        setOverageUsd('');
        setAiTokenSims({});
      }}
    />
  );
}

describe('pricingCalculator pure helpers', () => {
  it('projects fee cadences accurately with bigint rounding', () => {
    expect(projectFeeCadence(10000n, ChargeCadenceENUM.MONTHLY)).toEqual({
      recurring: { monthlyCents: 10000n, quarterlyCents: 30000n, annualCents: 120000n },
      oneTimeCents: 0n,
    });
    expect(projectFeeCadence(30000n, ChargeCadenceENUM.QUARTERLY)).toEqual({
      recurring: { monthlyCents: 10000n, quarterlyCents: 30000n, annualCents: 120000n },
      oneTimeCents: 0n,
    });
    expect(projectFeeCadence(250000n, ChargeCadenceENUM.ANNUALLY)).toEqual({
      recurring: { monthlyCents: 20833n, quarterlyCents: 62500n, annualCents: 250000n },
      oneTimeCents: 0n,
    });
    expect(projectFeeCadence(50000n, ChargeCadenceENUM.ONE_TIME)).toEqual({
      recurring: { monthlyCents: 0n, quarterlyCents: 0n, annualCents: 0n },
      oneTimeCents: 50000n,
    });
  });

  it('projects credit periods, scales monthly totals, and adds period totals', () => {
    expect(projectCreditPeriod(5000n, CreditBillingPeriodENUM.MONTHLY)).toEqual({
      monthlyCents: 5000n,
      quarterlyCents: 15000n,
      annualCents: 60000n,
    });
    expect(projectCreditPeriod(30000n, CreditBillingPeriodENUM.QUARTERLY)).toEqual({
      monthlyCents: 10000n,
      quarterlyCents: 30000n,
      annualCents: 120000n,
    });
    expect(projectCreditPeriod(120000n, CreditBillingPeriodENUM.ANNUALLY)).toEqual({
      monthlyCents: 10000n,
      quarterlyCents: 30000n,
      annualCents: 120000n,
    });
    const added = addPeriodTotals(scaleMonthlyToPeriod(100n), scaleMonthlyToPeriod(250n));
    expect(added).toEqual({ monthlyCents: 350n, quarterlyCents: 1050n, annualCents: 4200n });
  });

  it('formats fee cadence and display labels with Base fee / Flat fee fallbacks', () => {
    expect(formatFeeCadenceLabel(ChargeCadenceENUM.ONE_TIME)).toBe('one-time');
    expect(formatFeeCadenceLabel(ChargeCadenceENUM.MONTHLY)).toBe('monthly');
    expect(formatFeeCadenceLabel(ChargeCadenceENUM.QUARTERLY)).toBe('quarterly');
    expect(formatFeeCadenceLabel(ChargeCadenceENUM.ANNUALLY)).toBe('annually');

    expect(formatFeeDisplayLabel({ kind: ChargeKindENUM.BASE_FEE, name: 'Pro Base', sku: 'fee:pro' })).toBe('Pro Base');
    expect(formatFeeDisplayLabel({ kind: ChargeKindENUM.BASE_FEE, name: '  ', sku: 'fee:base' })).toBe('fee:base');
    expect(formatFeeDisplayLabel({ kind: ChargeKindENUM.BASE_FEE, name: '', sku: '' })).toBe('Base fee');
    expect(formatFeeDisplayLabel({ kind: ChargeKindENUM.FLAT_FEE, name: '', sku: '' })).toBe('Flat fee');
  });

  it('estimates AI token charges safely', () => {
    expect(estimateAiTokenChargeCents('', '10.00')).toBe(0n);
    expect(estimateAiTokenChargeCents('2', '10.00')).toBe(2000n);
    expect(estimateAiTokenChargeCents('0.5', '15.00')).toBe(750n);
    expect(estimateAiTokenChargeCents('abc', '10.00')).toBeNull();
    expect(estimateAiTokenChargeCents('1', 'bad')).toBeNull();
  });

  it('computes combined recurring + one-time fee summary', () => {
    const summary = computeFeesSummary([
      { kind: ChargeKindENUM.BASE_FEE, cadence: ChargeCadenceENUM.ANNUALLY, name: '', sku: '', amountCents: 250000n },
      { kind: ChargeKindENUM.FLAT_FEE, cadence: ChargeCadenceENUM.ONE_TIME, name: 'Setup', sku: 'fee:setup', amountCents: 50000n },
    ]);
    expect(summary.rows[0]?.label).toBe('Base fee');
    expect(summary.recurringTotal).toEqual({
      monthlyCents: 20833n,
      quarterlyCents: 62500n,
      annualCents: 250000n,
    });
    expect(summary.oneTimeTotalCents).toBe(50000n);
  });

  it('resolves plan fees and credits for skip, reuse, and create modes', () => {
    const skipDraft: WizardDraft = {
      ...createEmptyDraft(),
      plan: { ...createEmptyDraft().plan, mode: 'skip' },
    };
    expect(resolvePlanFeesAndCredits(skipDraft, SAMPLE_REUSED_PLAN, '1000000')).toEqual({
      fees: [],
      creditBudget: null,
      billingMode: null,
      planName: null,
    });

    const reuseDraft: WizardDraft = {
      ...createEmptyDraft(),
      plan: { ...createEmptyDraft().plan, mode: 'reuse', sourcePlanId: 'plan-ent' },
    };
    const reusedResolved = resolvePlanFeesAndCredits(reuseDraft, SAMPLE_REUSED_PLAN, '1000000');
    expect(reusedResolved.fees).toHaveLength(2);
    expect(reusedResolved.creditBudget?.billingMode).toBe(BillingModeENUM.POSTPAID);
    expect(reusedResolved.creditBudget?.totals).toEqual({
      monthlyCents: 10000n,
      quarterlyCents: 30000n,
      annualCents: 120000n,
    });
    expect(reusedResolved.creditBudget?.overageCapCents).toBe(10000n);

    const reusedMissingPeg = resolvePlanFeesAndCredits(reuseDraft, SAMPLE_REUSED_PLAN, null);
    expect(reusedMissingPeg.creditBudget?.missingPeg).toBe(true);
    expect(reusedMissingPeg.creditBudget?.totals).toBeNull();

    const reusedNullPlan = resolvePlanFeesAndCredits(reuseDraft, null, '1000000');
    expect(reusedNullPlan.fees).toEqual([]);
    expect(reusedNullPlan.creditBudget).toBeNull();

    const createDraft: WizardDraft = {
      ...createEmptyDraft(),
      plan: {
        ...createEmptyDraft().plan,
        mode: 'create',
        name: 'BD Test Plan',
        includeCreditDefaults: true,
        billingMode: BillingModeENUM.PREPAID,
        billingPeriod: CreditBillingPeriodENUM.MONTHLY,
        allotmentUsd: '0.00',
        fees: [
          { kind: ChargeKindENUM.BASE_FEE, cadence: ChargeCadenceENUM.ANNUALLY, sku: '', name: '', amountUsd: '2500.00' },
          { kind: ChargeKindENUM.FLAT_FEE, cadence: ChargeCadenceENUM.MONTHLY, sku: 'bad', name: 'Bad', amountUsd: 'not-a-num' },
        ],
      },
    };
    const createResolved = resolvePlanFeesAndCredits(createDraft, null, '1000000');
    expect(createResolved.fees).toHaveLength(1);
    expect(createResolved.fees[0]?.amountCents).toBe(250000n);
  });
});

describe('WizardPricingCalculator component', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it('shows empty state when nothing is configured', () => {
    const emptyDraft: WizardDraft = {
      ...createEmptyDraft(),
      plan: { ...createEmptyDraft().plan, mode: 'skip' },
    };
    renderWithProviders(<CalculatorHarness draft={emptyDraft} />);
    expect(screen.getByText(/Add fees, a credit budget, meters, or AI models to project pricing/i)).toBeInTheDocument();
  });

  it('combines annual fee, credit budget, one-time fee, new & existing meters, and updates live', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({
          items: [
            {
              id: 'm-api',
              slug: 'api-calls',
              displayName: 'API Calls',
              unit: 'call',
              aggregation: MeterAggregationENUM.SUM,
              description: null,
              isActive: true,
              createdAt: '',
              updatedAt: '',
            },
            {
              id: 'm-unpriced',
              slug: 'no-card',
              displayName: 'No Card',
              unit: 'unit',
              aggregation: MeterAggregationENUM.SUM,
              description: null,
              isActive: true,
              createdAt: '',
              updatedAt: '',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/meters/m-api/rate-cards', () =>
        HttpResponse.json({
          items: [
            {
              id: 'mrc-api',
              meterId: 'm-api',
              version: '1.0',
              status: MeterRateCardStatusENUM.PUBLISHED,
              pricingModel: PricingModelENUM.PER_UNIT,
              unitPriceMicroCents: '100000000', // $1.00/call
              packageSizeMicro: null,
              includedQuantityMicro: '0',
              minimumChargeCents: null,
              maximumChargeCents: null,
              tiers: [],
              createdAt: '',
              updatedAt: '',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/meters/m-unpriced/rate-cards', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
    );

    const draft: WizardDraft = {
      ...createEmptyDraft(),
      selectedMeterSlugs: ['api-calls', 'no-card'],
      newMeters: [
        {
          tempId: 'nm-seats',
          slug: 'seats',
          displayName: 'Seats',
          unit: 'seat',
          aggregation: MeterAggregationENUM.MAX,
          pricingModel: PricingModelENUM.PER_UNIT,
          pricePerUnits: 1,
          unitPriceUsd: '10.00',
          packageSize: '',
          includedQuantity: '',
          minChargeUsd: '',
          maxChargeUsd: '',
          tiers: [],
        },
      ],
      plan: {
        ...createEmptyDraft().plan,
        name: 'BD Test Plan',
        includeCreditDefaults: true,
        billingMode: BillingModeENUM.PREPAID,
        billingPeriod: CreditBillingPeriodENUM.MONTHLY,
        allotmentUsd: '100.00',
        fees: [
          { kind: ChargeKindENUM.BASE_FEE, cadence: ChargeCadenceENUM.ANNUALLY, sku: '', name: '', amountUsd: '2500.00' },
          { kind: ChargeKindENUM.FLAT_FEE, cadence: ChargeCadenceENUM.ONE_TIME, sku: 'setup', name: 'Setup', amountUsd: '500.00' },
        ],
      },
    };

    renderWithProviders(
      <CalculatorHarness
        draft={draft}
        initialSimQuantities={{ 'new:nm-seats': '5', 'existing:api-calls': '20' }}
      />,
    );

    // Wait for existing meter rate card to load:
    // Annual fee: $208.33/mo, $625.00/qtr, $2,500.00/yr
    // Credit budget: $100.00/mo, $300.00/qtr, $1,200.00/yr
    // Seats: 5 * $10 = $50.00/mo, $150.00/qtr, $600.00/yr
    // API Calls: 20 * $1 = $20.00/mo, $60.00/qtr, $240.00/yr
    // Total recurring: $378.33/mo, $1,135.00/qtr, $4,540.00/yr
    // Year 1 total (+ $500 setup): $5,040.00
    await waitFor(() => {
      expect(screen.getByTestId('calc-total-monthly')).toHaveTextContent('$378.33');
    });
    expect(screen.getByTestId('calc-total-quarterly')).toHaveTextContent('$1,135.00');
    expect(screen.getByTestId('calc-total-annual')).toHaveTextContent('$4,540.00');
    expect(screen.getByTestId('calc-year1-total')).toHaveTextContent('$5,040.00');
    expect(screen.getByText(/Excludes 1 unpriced meter/i)).toBeInTheDocument();

    // Update Seats quantity from 5 -> 10 (+ $50/mo)
    const seatsInput = screen.getByLabelText('Calculator quantity seats');
    await user.clear(seatsInput);
    await user.type(seatsInput, '10');
    expect(screen.getByTestId('calc-total-monthly')).toHaveTextContent('$428.33');
    expect(screen.getByTestId('calc-total-annual')).toHaveTextContent('$5,140.00');
    expect(screen.getByTestId('calc-year1-total')).toHaveTextContent('$5,640.00');

    // Reset simulations reverts quantities back to default 10
    await user.click(screen.getByRole('button', { name: /Reset simulations/i }));
    expect(screen.getByLabelText('Calculator quantity seats')).toHaveValue('10');
    expect(screen.getByLabelText('Calculator quantity api-calls')).toHaveValue('10');
  });

  it('loads reused plan fees/credits and shows postpaid overage cap warning', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({ items: [SAMPLE_REUSED_PLAN], nextCursor: null }),
      ),
    );

    const draft: WizardDraft = {
      ...createEmptyDraft(),
      plan: {
        ...createEmptyDraft().plan,
        mode: 'reuse',
        sourcePlanId: 'plan-ent',
      },
    };

    renderWithProviders(<CalculatorHarness draft={draft} activePegMicroCents="1000000" />);

    // Wait for reused plan:
    // Annual fee $2,500 -> $208.33/mo, $625.00/qtr, $2,500.00/yr
    // Quarterly credit budget $300 -> $100.00/mo, $300.00/qtr, $1,200.00/yr
    // Recurring total: $308.33/mo, $925.00/qtr, $3,700.00/yr
    // One-time $500 -> Year 1 total $4,200.00
    await waitFor(() => {
      expect(screen.getByTestId('calc-total-monthly')).toHaveTextContent('$308.33');
    });
    expect(screen.getByTestId('calc-total-quarterly')).toHaveTextContent('$925.00');
    expect(screen.getByTestId('calc-total-annual')).toHaveTextContent('$3,700.00');
    expect(screen.getByTestId('calc-year1-total')).toHaveTextContent('$4,200.00');

    const overageInput = screen.getByLabelText('Simulated monthly overage ($)');
    await user.type(overageInput, '150');
    expect(screen.getByText(/exceeds the configured overage cap/i)).toBeInTheDocument();
    expect(screen.getByTestId('calc-total-monthly')).toHaveTextContent('$458.33');
  });

  it('computes AI model charge, vendor cost, and margin when enabled, and hides AI when disabled', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/rate-cards', () =>
        HttpResponse.json({
          items: [
            {
              id: 'crc-1',
              slug: 'opus-card',
              version: '1.0',
              status: CreditRateCardStatusENUM.PUBLISHED,
              llmSlug: 'anthropic',
              modelSlug: 'claude-opus',
              inPerCredit: 1000, // $10.00/1M at $0.01/credit (1000000 microCents)
              outPerCredit: 500, // $20.00/1M
              cacheReadPerCredit: 2000,
              cacheWritePerCredit: 1000,
              marginTargetBps: 15000,
              marginFloorBps: 12000,
              computedBlendedMarginBps: null,
              modelPriceIdAtPublish: null,
              rateChangeNote: null,
              publishedAt: '',
              publishedBy: null,
              createdAt: '',
              revision: 1,
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/token-svc/catalog/models', () =>
        HttpResponse.json({
          items: [
            {
              id: 'm-opus',
              llmId: 'llm-1',
              slug: 'claude-opus',
              displayName: 'Claude Opus',
              isActive: true,
              retiredAt: null,
              llm: { id: 'llm-1', slug: 'anthropic', displayName: 'Anthropic' },
              currentPrice: {
                id: 'p-1',
                modelId: 'm-opus',
                inputMicroCentsPerToken: '500', // $5.00/1M
                outputMicroCentsPerToken: '1000', // $10.00/1M
                cacheReadMicroCentsPerToken: '0',
                cacheWriteMicroCentsPerToken: '0',
                effectiveFrom: '',
                effectiveTo: null,
              },
            },
          ],
        }),
      ),
    );

    const draft: WizardDraft = {
      ...createEmptyDraft(),
      aiEnabled: true,
      selectedModels: [
        {
          modelId: 'm-opus',
          llmSlug: 'anthropic',
          modelSlug: 'claude-opus',
          displayName: 'Claude Opus',
          mode: 'reuse',
        },
      ],
      newModels: [
        {
          tempId: 'nm-fast',
          llmMode: 'new',
          llmSlug: 'acme',
          llmDisplayName: 'Acme',
          modelSlug: 'fast-1',
          modelDisplayName: 'Fast One',
          providerCost: { inUsd: '1.00', outUsd: '2.00', cacheReadUsd: '0', cacheWriteUsd: '0' },
          clientRate: {
            inUsd: '2.00',
            outUsd: '4.00',
            cacheReadUsd: '0',
            cacheWriteUsd: '0',
            targetMarkupPct: '50',
            floorMarkupPct: '20',
          },
        },
      ],
      plan: { ...createEmptyDraft().plan, includeCreditDefaults: false },
    };

    function AiToggleHarness() {
      const [aiOn, setAiOn] = useState(true);
      return (
        <>
          <button type="button" onClick={() => setAiOn((v) => !v)}>Toggle AI</button>
          <CalculatorHarness draft={{ ...draft, aiEnabled: aiOn }} activePegMicroCents="1000000" />
        </>
      );
    }

    renderWithProviders(<AiToggleHarness />);

    const opusIn = await screen.findByLabelText('AI input M tokens anthropic/claude-opus');
    const opusOut = screen.getByLabelText('AI output M tokens anthropic/claude-opus');
    await user.clear(opusIn);
    await user.type(opusIn, '2'); // $20 rev, $10 cost
    await user.clear(opusOut);
    await user.type(opusOut, '1'); // $20 rev, $10 cost

    await waitFor(() => {
      expect(screen.getByTestId('calc-total-monthly')).toHaveTextContent('$40.00');
    });
    expect(screen.getByText(/Vendor cost: \$20\.00\/mo/i)).toBeInTheDocument();
    expect(screen.getByText(/Margin: \$20\.00\/mo \(50\.0%\)/i)).toBeInTheDocument();

    // Disable AI and ensure models disappear completely
    await user.click(screen.getByRole('button', { name: 'Toggle AI' }));
    expect(screen.queryByText('Claude Opus')).not.toBeInTheDocument();
    expect(screen.queryByText('Fast One')).not.toBeInTheDocument();
  });

  it('closes drawer on Escape key and Close button', async () => {
    const user = userEvent.setup();
    let open = true;
    const { rerender } = renderWithProviders(
      <WizardPricingCalculatorDrawer
        open={open}
        onClose={() => {
          open = false;
        }}
        draft={createEmptyDraft()}
        activePegMicroCents="1000000"
        simQuantities={{}}
        onSimQtyChange={() => {}}
        overageUsd=""
        onOverageUsdChange={() => {}}
        aiTokenSims={{}}
        onAiTokenSimChange={() => {}}
        onResetSimulations={() => {}}
      />,
    );

    expect(screen.getByRole('dialog', { name: /Pricing calculator/i })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(open).toBe(false);

    rerender(
      <WizardPricingCalculatorDrawer
        open={false}
        onClose={() => {}}
        draft={createEmptyDraft()}
        activePegMicroCents="1000000"
        simQuantities={{}}
        onSimQtyChange={() => {}}
        overageUsd=""
        onOverageUsdChange={() => {}}
        aiTokenSims={{}}
        onAiTokenSimChange={() => {}}
        onResetSimulations={() => {}}
      />,
    );
    expect(screen.queryByRole('dialog', { name: /Pricing calculator/i })).not.toBeInTheDocument();
  });

  it('polishes blank-name annual fee summary on Step 6 Review & Apply', () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      plan: {
        ...createEmptyDraft().plan,
        name: 'BD Test Plan',
        allotmentUsd: '0.00',
        fees: [
          {
            kind: ChargeKindENUM.BASE_FEE,
            cadence: ChargeCadenceENUM.ANNUALLY,
            sku: '',
            name: '',
            amountUsd: '2500.00',
          },
        ],
      },
    };
    renderWithProviders(
      <Step5ReviewAndAssign
        draft={draft}
        execution={createEmptyExecutionState()}
        isApplying={false}
        onBack={() => {}}
        onJumpToStep={() => {}}
        onApply={() => {}}
        onReset={() => {}}
      />,
    );
    expect(screen.getByText(/Fees: Base fee \(\$2,500\.00 annually\)/i)).toBeInTheDocument();
    expect(screen.getByTestId('calc-total-annual')).toHaveTextContent('$2,500.00');
    expect(screen.getByTestId('calc-total-monthly')).toHaveTextContent('$208.33');
  });

  it('shares Step 3 meter simulation quantity with header drawer and embedded Step 6 calculator', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
    );

    renderWithProviders(<SetupWizard basePath="/admin/token-svc" />);
    expect(await screen.findByText(/Current: \$0\.01 \/ credit/)).toBeInTheDocument();

    // Go to Step 2 (AI), then Step 3 (Meters)
    await user.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    await user.click(screen.getByRole('button', { name: STRINGS.wizard.next }));

    // Add a new meter at $10/seat with preview qty 5
    await user.click(screen.getByRole('button', { name: /\+ Create new meter/i }));
    await user.type(screen.getByLabelText(/Meter name/i), 'Seats');
    const unitPriceInput = screen.getByLabelText(/Unit price/i);
    await user.clear(unitPriceInput);
    await user.type(unitPriceInput, '10.00');
    const previewQtyInput = screen.getByLabelText(/Preview quantity/i);
    await user.clear(previewQtyInput);
    await user.type(previewQtyInput, '5');
    await user.click(screen.getByRole('button', { name: /Add meter to setup/i }));

    // Change simulated quantity on Step 3 from 5 to 8 ($80/mo)
    const step3Sim = screen.getByLabelText('Simulate quantity seats');
    await user.clear(step3Sim);
    await user.type(step3Sim, '8');

    // Open Pricing calculator slide-out drawer from header
    await user.click(screen.getByRole('button', { name: /Pricing calculator/i }));
    const dialog = screen.getByRole('dialog', { name: /Pricing calculator/i });
    expect(within(dialog).getByLabelText('Calculator quantity seats')).toHaveValue('8');
    // Default plan allotment $50/mo + 8*$10 = $130/mo
    expect(within(dialog).getByTestId('calc-total-monthly')).toHaveTextContent('$130.00');
    await user.click(within(dialog).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog', { name: /Pricing calculator/i })).not.toBeInTheDocument();

    // Navigate to Step 4 (Plan & Fees) -> add annual base fee $2,500
    await user.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    await user.type(screen.getByLabelText(STRINGS.plans.name), 'BD Test Plan');
    await user.click(screen.getByRole('button', { name: STRINGS.plans.addFeeDefault }));
    await user.selectOptions(screen.getByLabelText('Wizard fee cadence 1'), ChargeCadenceENUM.ANNUALLY);
    await user.type(screen.getByLabelText('Wizard fee amount 1'), '2500');

    // Step 5 (Caps) -> Step 6 (Review & Apply)
    await user.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    await user.click(screen.getByRole('button', { name: STRINGS.wizard.next }));

    // Header drawer button is hidden on Step 6 because calculator is embedded
    expect(screen.queryByRole('button', { name: /Pricing calculator/i })).not.toBeInTheDocument();
    expect(screen.getByText(/Fees: Base fee \(\$2,500\.00 annually\)/i)).toBeInTheDocument();
    // Monthly: $208.33 fee + $50.00 credit + $80.00 seats = $338.33
    expect(screen.getByTestId('calc-total-monthly')).toHaveTextContent('$338.33');
    // Annual: $2,500.00 + $600.00 + $960.00 = $4,060.00
    expect(screen.getByTestId('calc-total-annual')).toHaveTextContent('$4,060.00');
    expect(screen.getByLabelText('Calculator quantity seats')).toHaveValue('8');
  });
});
