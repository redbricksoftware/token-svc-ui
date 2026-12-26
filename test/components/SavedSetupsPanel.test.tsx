import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SavedSetupsPanel } from '../../src/components/admin/AdminConsole/SetupWizard/SavedSetupsPanel';
import { createEmptyDraft } from '../../src/components/admin/AdminConsole/SetupWizard/types';
import {
  ChargeCadenceENUM,
  ChargeKindENUM,
  MeterAggregationENUM,
  MeterCapWindowENUM,
  PricingModelENUM,
} from '../../src/types';
import type { SavedWizardSetup } from '../../src/components/admin/AdminConsole/SetupWizard/savedSetups';

describe('SavedSetupsPanel', () => {
  it('renders empty state and closes', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <SavedSetupsPanel setups={[]} onLoad={vi.fn()} onDelete={vi.fn()} onClose={onClose} />,
    );
    expect(screen.getByText(/No saved setups yet/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('expands full setup details and triggers load/delete callbacks', async () => {
    const user = userEvent.setup();
    const onLoad = vi.fn();
    const onDelete = vi.fn();
    const fullDraft = createEmptyDraft();
    fullDraft.pegMode = 'set';
    fullDraft.pendingPegUsd = '0.01';
    fullDraft.plan = {
      ...fullDraft.plan,
      mode: 'create',
      slug: 'pro-plan',
      name: 'Pro Plan',
      description: 'Monthly SaaS plan',
      overageCapUsd: '100',
      rolloverPercent: '20',
      dailyWarningUsd: '15',
      dailyCutoffUsd: '25',
      fees: [
        {
          kind: ChargeKindENUM.BASE_FEE,
          cadence: ChargeCadenceENUM.MONTHLY,
          sku: 'seat-fee',
          name: 'Platform Fee',
          amountUsd: '49.00',
        },
      ],
      entitlements: [
        { key: 'sso', kind: 'boolean', value: 'true' },
        { key: 'regions', kind: 'multi_select', value: '', selectedValues: ['us', 'eu'] },
      ],
    };
    fullDraft.newProviders = [{ slug: 'acme-llm', displayName: 'Acme LLM' }];
    fullDraft.selectedModels = [
      {
        modelId: 'm1',
        llmSlug: 'openai',
        modelSlug: 'gpt-4o',
        displayName: 'GPT-4o',
        mode: 'reprice',
        providerCostDraft: { inUsd: '2.50', outUsd: '10.00', cacheReadUsd: '', cacheWriteUsd: '' },
        clientRateDraft: {
          inUsd: '5.00',
          outUsd: '20.00',
          cacheReadUsd: '',
          cacheWriteUsd: '',
          targetMarkupPct: '100',
          floorMarkupPct: '20',
        },
        extraRateCards: [
          {
            tempId: 'ex1',
            slug: 'batch',
            rate: {
              inUsd: '1.25',
              outUsd: '5.00',
              cacheReadUsd: '',
              cacheWriteUsd: '',
              targetMarkupPct: '50',
              floorMarkupPct: '10',
            },
          },
        ],
      },
    ];
    fullDraft.newModels = [
      {
        tempId: 'nm1',
        llmMode: 'new',
        llmSlug: 'acme-llm',
        llmDisplayName: 'Acme LLM',
        modelSlug: 'acme-1',
        modelDisplayName: 'Acme One',
        providerCost: { inUsd: '1', outUsd: '2', cacheReadUsd: '', cacheWriteUsd: '' },
        clientRate: {
          inUsd: '2',
          outUsd: '4',
          cacheReadUsd: '',
          cacheWriteUsd: '',
          targetMarkupPct: '100',
          floorMarkupPct: '20',
        },
      },
    ];
    fullDraft.selectedMeterSlugs = ['api-calls'];
    fullDraft.newMeters = [
      {
        tempId: 'mtr1',
        slug: 'storage',
        displayName: 'Storage GB',
        unit: 'gb',
        aggregation: MeterAggregationENUM.SUM,
        pricingModel: PricingModelENUM.PER_UNIT,
        unitPriceUsd: '0.10',
        packageSize: '',
        includedQuantity: '',
        minChargeUsd: '',
        maxChargeUsd: '',
        tiers: [],
      },
    ];
    fullDraft.caps = [
      {
        meterSlug: 'api-calls',
        window: MeterCapWindowENUM.MONTH,
        softCap: '1000',
        hardCap: '2000',
        dimensionKey: '',
        dimensionValue: '',
        thresholdPercentsRaw: '80,95',
        enforceHardCap: true,
      },
    ];
    fullDraft.clientAssignment = {
      ...fullDraft.clientAssignment,
      enabled: true,
      mode: 'new',
      newOrgName: 'Beta Corp',
      grantAmountUsd: '25',
      issueApiKey: true,
      apiKeyLabel: 'prod-key',
    };

    const skipDraft = createEmptyDraft();
    skipDraft.plan.mode = 'skip';

    const setups: SavedWizardSetup[] = [
      {
        id: 's1',
        title: 'Pro Launch',
        savedAt: '2026-12-25T10:00:00Z',
        status: 'applied',
        draft: fullDraft,
        appliedLabels: ['Created plan pro-plan'],
      },
      {
        id: 's2',
        title: 'Catalog Draft',
        savedAt: '2026-12-24T10:00:00Z',
        status: 'draft',
        draft: skipDraft,
        appliedLabels: [],
      },
    ];

    render(
      <SavedSetupsPanel setups={setups} onLoad={onLoad} onDelete={onDelete} onClose={vi.fn()} />,
    );

    // First setup auto-expanded
    expect(screen.getByText('Applied')).toBeInTheDocument();
    expect(screen.getByText(/Monthly SaaS plan/)).toBeInTheDocument();
    expect(screen.getByText(/overage cap \$100/)).toBeInTheDocument();
    expect(screen.getByText(/Platform Fee/)).toBeInTheDocument();
    expect(screen.getByText(/Acme LLM \(acme-llm\)/)).toBeInTheDocument();
    expect(screen.getByText(/batch/)).toBeInTheDocument();
    expect(screen.getByText(/Storage GB/)).toBeInTheDocument();
    expect(screen.getByText(/Beta Corp/)).toBeInTheDocument();
    expect(screen.getByText('Created plan pro-plan')).toBeInTheDocument();

    // Collapse first, expand second (skip mode)
    await user.click(screen.getByRole('button', { name: 'Hide' }));
    expect(screen.queryByText(/Created plan pro-plan/)).not.toBeInTheDocument();

    const viewButtons = screen.getAllByRole('button', { name: 'View details' });
    await user.click(viewButtons[1]!);
    expect(screen.getByText(/Catalog & pricing only \(no plan\)/)).toBeInTheDocument();
    expect(screen.getByText('Kept current ratio')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Load into wizard' })[0]!);
    expect(onLoad).toHaveBeenCalledWith(setups[0]);

    await user.click(screen.getAllByRole('button', { name: 'Delete' })[1]!);
    expect(onDelete).toHaveBeenCalledWith('s2');
  });

  it('hides AI counts and details when aiEnabled is false', async () => {
    const user = userEvent.setup();
    const aiOffDraft = createEmptyDraft();
    aiOffDraft.aiEnabled = false;
    aiOffDraft.plan.mode = 'skip';
    aiOffDraft.newProviders = [{ slug: 'hidden-prov', displayName: 'Hidden Provider' }];
    aiOffDraft.selectedModels = [
      {
        modelId: 'm-hid',
        llmSlug: 'openai',
        modelSlug: 'gpt-hidden',
        displayName: 'GPT Hidden',
        mode: 'reuse',
      },
    ];
    aiOffDraft.selectedMeterSlugs = ['api-calls'];

    const setup: SavedWizardSetup = {
      id: 's-off',
      title: 'Meters Only',
      savedAt: '2026-12-26T10:00:00Z',
      status: 'draft',
      draft: aiOffDraft,
      appliedLabels: [],
    };

    render(
      <SavedSetupsPanel setups={[setup]} onLoad={vi.fn()} onDelete={vi.fn()} onClose={vi.fn()} />,
    );

    expect(screen.getByText(/AI off/)).toBeInTheDocument();
    expect(screen.queryByText(/model\(s\)/)).not.toBeInTheDocument();
    expect(screen.queryByText('Hidden Provider')).not.toBeInTheDocument();
    expect(screen.queryByText('GPT Hidden')).not.toBeInTheDocument();
    expect(screen.getByText(/api-calls/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Hide' }));
  });
});
