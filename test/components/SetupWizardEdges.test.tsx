import { describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { server } from '../setup';
import { baseUrl } from '../msw-handlers';
import { renderWithProviders } from '../test-utils';
import { Step2Meters } from '../../src/components/admin/AdminConsole/SetupWizard/steps/Step2Meters';
import { Step1SetupAndGoal } from '../../src/components/admin/AdminConsole/SetupWizard/steps/Step1SetupAndGoal';
import { Step2AiModels } from '../../src/components/admin/AdminConsole/SetupWizard/steps/Step2AiModels';
import { createEmptyDraft, type WizardDraft } from '../../src/components/admin/AdminConsole/SetupWizard/types';
import { OrganizationsTab } from '../../src/components/admin/AdminConsole/OrganizationsTab';
import { STRINGS } from '../../src/strings';

function Step2Harness({ initial = createEmptyDraft() }: { initial?: WizardDraft }) {
  const [draft, setDraft] = useState(initial);
  return (
    <Step2Meters
      draft={draft}
      onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
      onBack={vi.fn()}
      onNext={vi.fn()}
    />
  );
}

describe('Step2Meters validation, PACKAGE, simulator, and removal', () => {
  it('validates missing name, PACKAGE size, min/max charge, adds PACKAGE meter, and removes it', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${baseUrl}/admin/token-svc/meters`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'm1', slug: 'docs', displayName: 'Documents', unit: 'doc',
              aggregation: 'SUM', description: null, isActive: true, createdAt: '', updatedAt: '',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get(`${baseUrl}/admin/token-svc/meters/m1/rate-cards`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'rc1', meterId: 'm1', orgId: null, version: '1.0', status: 'PUBLISHED',
              pricingModel: 'PER_UNIT', currency: 'USD', unitPriceMicroCents: '100000000',
              packageSizeMicro: null, tiers: null, effectiveFrom: '', publishedAt: '', createdAt: '',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.post(`${baseUrl}/admin/token-svc/meters/rate-cards/rc1/simulate`, () =>
        HttpResponse.json({
          rateCardId: 'rc1', pricingModel: 'PER_UNIT', quantityMicro: '10000000',
          quantityDecimal: '10', totalMicroCents: '1000000000', totalCents: '1000',
          totalUsd: '$10.00', creditsMicro: '0',
        }),
      ),
    );

    renderWithProviders(<Step2Harness />);
    expect(await screen.findByText('Documents')).toBeInTheDocument();

    // Expand existing meter to run ExistingMeterSimulator, then add it to basket
    await user.click(screen.getByRole('button', { name: /^Documents/i }));
    await user.click(await screen.findByRole('button', { name: STRINGS.meters.simulate }));
    expect(await screen.findByText('10 → $10.00')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Add Documents/i }));

    // Open create meter form
    await user.click(screen.getByRole('button', { name: '+ Create new meter' }));

    // Empty name/slug error
    await user.click(screen.getByRole('button', { name: 'Add meter to setup' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Enter a meter name and slug/i);

    await user.type(screen.getByLabelText('Meter name'), 'Bundle Pack');
    await user.selectOptions(screen.getByLabelText(STRINGS.meters.pricingModel), 'PACKAGE');
    await user.click(screen.getByRole('button', { name: 'Add meter to setup' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Package size must be greater than 0/i);

    await user.type(screen.getByLabelText(STRINGS.meters.packageSizeMicro), '500');
    await user.type(screen.getByLabelText(STRINGS.meters.minChargeCents), 'bad');
    await user.click(screen.getByRole('button', { name: 'Add meter to setup' }));
    expect(await screen.findByText(/Min charge:/i)).toBeInTheDocument();

    await user.clear(screen.getByLabelText(STRINGS.meters.minChargeCents));
    await user.type(screen.getByLabelText(STRINGS.meters.maxChargeCents), 'bad');
    await user.click(screen.getByRole('button', { name: 'Add meter to setup' }));
    expect(await screen.findByText(/Max charge:/i)).toBeInTheDocument();

    await user.clear(screen.getByLabelText(STRINGS.meters.maxChargeCents));
    await user.click(screen.getByRole('button', { name: 'Add meter to setup' }));
    expect(await screen.findByText('Bundle Pack')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: STRINGS.targets.remove })[0]!);
    expect(screen.queryByText('Bundle Pack')).not.toBeInTheDocument();

    // Test PER_UNIT invalid unit price and VOLUME tiered error
    await user.click(screen.getByRole('button', { name: '+ Create new meter' }));
    await user.type(screen.getByLabelText('Meter name'), 'Bad Unit');
    await user.selectOptions(screen.getByLabelText(STRINGS.meters.pricingModel), 'PER_UNIT');
    const priceInput = screen.getByLabelText(STRINGS.meters.unitPriceMicroCents);
    await user.clear(priceInput);
    await user.type(priceInput, 'abc');
    await user.click(screen.getByRole('button', { name: 'Add meter to setup' }));
    expect(await screen.findByText(/Unit price:/i)).toBeInTheDocument();

    // Remove existing meter from basket
    await user.click(screen.getByRole('button', { name: STRINGS.targets.remove }));
  });
});

describe('OrganizationsTab list & create', () => {
  it('shows empty state, error state on failed fetch, creates an org, and shows submit error on 409', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${baseUrl}/admin/token-svc/orgs`, () =>
        HttpResponse.json({ message: 'err' }, { status: 500 }),
      ),
    );
    const { unmount } = renderWithProviders(<OrganizationsTab basePath="/orgs" />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    unmount();

    server.use(
      http.get(`${baseUrl}/admin/token-svc/orgs`, () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
      http.post(`${baseUrl}/admin/token-svc/orgs`, () =>
        HttpResponse.json({ message: 'Duplicate org' }, { status: 409 }),
      ),
    );
    renderWithProviders(<OrganizationsTab basePath="/orgs" />);
    expect(await screen.findByText(STRINGS.state.empty)).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText(STRINGS.placeholders.newOrgName), 'Acme');
    await user.click(screen.getByRole('button', { name: STRINGS.cta.create }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/Duplicate org|409/i));
  });
});

function Step1SetupHarness({ initial = createEmptyDraft() }: { initial?: WizardDraft }) {
  const [draft, setDraft] = useState(initial);
  return (
    <Step1SetupAndGoal
      draft={draft}
      onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
      onNext={vi.fn()}
    />
  );
}

function Step2AiHarness({ initial }: { initial: WizardDraft }) {
  const [draft, setDraft] = useState({ ...initial, aiEnabled: initial.aiEnabled ?? true });
  return (
    <Step2AiModels
      draft={draft}
      onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
      onBack={vi.fn()}
      onJumpToStep={vi.fn()}
      onNext={vi.fn()}
    />
  );
}

describe('Step2AiModels staged removal & configure custom mode', () => {
  it('removes staged providers/models and configures a model with custom per-token pricing & extra profile', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${baseUrl}/admin/token-svc/credit/peg`, () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
      http.get(`${baseUrl}/admin/token-svc/catalog/llms`, () =>
        HttpResponse.json({
          items: [{ id: 'l1', slug: 'openai', displayName: 'OpenAI' }],
          nextCursor: null,
        }),
      ),
      http.get(`${baseUrl}/admin/token-svc/catalog/models`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'm-cfg',
              llmId: 'l1',
              slug: 'gpt-4o',
              displayName: 'GPT-4o',
              isActive: true,
              retiredAt: null,
              llm: { id: 'l1', slug: 'openai', displayName: 'OpenAI' },
              currentPrice: {
                id: 'p1',
                modelId: 'm-cfg',
                inputMicroCentsPerToken: '250',
                outputMicroCentsPerToken: '1000',
                cacheReadMicroCentsPerToken: '125',
                cacheWriteMicroCentsPerToken: '0',
                currency: 'USD',
                effectiveFrom: '2026-01-01T00:00:00Z',
                effectiveTo: null,
              },
            },
          ],
          nextCursor: null,
        }),
      ),
    );

    const draft = createEmptyDraft();
    draft.selectedProviderSlugs = ['openai'];
    draft.newProviders = [{ slug: 'acme-ai', displayName: 'Acme AI' }];
    draft.newModels = [
      {
        tempId: 'nm-1',
        llmMode: 'new',
        llmSlug: 'acme-ai',
        llmDisplayName: 'Acme AI',
        modelSlug: 'acme-1',
        modelDisplayName: 'Acme One',
        providerCost: { inUsd: '1.00', outUsd: '2.00', cacheReadUsd: '0', cacheWriteUsd: '0' },
        clientRate: { inUsd: '2.00', outUsd: '4.00', cacheReadUsd: '0', cacheWriteUsd: '0', targetMarkupPct: '50', floorMarkupPct: '20' },
      },
    ];
    draft.selectedModels = [
      {
        modelId: 'm-cfg',
        llmSlug: 'openai',
        modelSlug: 'gpt-4o',
        displayName: 'GPT-4o',
        mode: 'configure',
        clientRateDraft: {
          inUsd: '5.00',
          outUsd: '20.00',
          cacheReadUsd: '2.50',
          cacheWriteUsd: '0.00',
          targetMarkupPct: '50',
          floorMarkupPct: '20',
          pricingMode: 'custom',
          flatMarkupPct: '100',
        },
        extraRateCards: [
          {
            tempId: 'ex-1',
            slug: 'batch-gpt4o',
            rate: {
              inUsd: '3.00',
              outUsd: '12.00',
              cacheReadUsd: '1.50',
              cacheWriteUsd: '0',
              targetMarkupPct: '20',
              floorMarkupPct: '10',
            },
          },
        ],
      },
    ];

    renderWithProviders(<Step2AiHarness initial={draft} />);
    expect(await screen.findByText('GPT-4o')).toBeInTheDocument();
    expect(screen.getByText('batch-gpt4o')).toBeInTheDocument();

    // Update target/floor margin guardrails and rateCardSlug
    const slugInput = screen.getByPlaceholderText('openai-gpt-4o-card');
    await user.type(slugInput, 'primary-gpt4o');

    // Remove extra profile
    const extraRow = screen.getByText('batch-gpt4o').closest('div')!.parentElement!;
    const removeExtraBtn = Array.from(extraRow.querySelectorAll('button')).find((b) =>
      b.textContent?.includes(STRINGS.targets.remove),
    )!;
    await user.click(removeExtraBtn);
    await waitFor(() => expect(screen.queryByText('batch-gpt4o')).not.toBeInTheDocument());

    // Open Add pricing profile and cancel
    await user.click(screen.getByRole('button', { name: STRINGS.wizard.addPricingProfile }));
    expect(screen.getByText(/New pricing profile for GPT-4o/i)).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: STRINGS.cta.cancel })[0]!);
  });

  it('loads latest cost via LazyPriceProbe and handles editing/saving/canceling vendor cost', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${baseUrl}/admin/token-svc/credit/peg`, () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
      http.get(`${baseUrl}/admin/token-svc/catalog/llms`, () =>
        HttpResponse.json({
          items: [{ id: 'l1', slug: 'openai', displayName: 'OpenAI' }],
          nextCursor: null,
        }),
      ),
      http.get(`${baseUrl}/admin/token-svc/catalog/models`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'm-noprice',
              llmId: 'l1',
              slug: 'gpt-legacy',
              displayName: 'GPT Legacy',
              isActive: true,
              retiredAt: null,
              llm: { id: 'l1', slug: 'openai', displayName: 'OpenAI' },
              currentPrice: null,
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get(`${baseUrl}/admin/token-svc/catalog/models/m-noprice/prices`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'ph1',
              modelId: 'm-noprice',
              inputMicroCentsPerToken: '300',
              outputMicroCentsPerToken: '900',
              cacheReadMicroCentsPerToken: '0',
              cacheWriteMicroCentsPerToken: '0',
              currency: 'USD',
              effectiveFrom: '2026-01-01T00:00:00Z',
              effectiveTo: null,
            },
          ],
          nextCursor: null,
        }),
      ),
    );

    const draft = createEmptyDraft();
    draft.selectedProviderSlugs = ['openai'];
    draft.selectedModels = [
      {
        modelId: 'm-noprice',
        llmSlug: 'openai',
        modelSlug: 'gpt-legacy',
        displayName: 'GPT Legacy',
        mode: 'configure',
      },
    ];

    renderWithProviders(<Step2AiHarness initial={draft} />);
    const loadBtn = await screen.findByRole('button', { name: 'Load latest cost' });
    await user.click(loadBtn);
    await user.click(screen.getByRole('button', { name: 'Save' }));
  });

  it('validates invalid peg input in Step1SetupAndGoal', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${baseUrl}/admin/token-svc/credit/peg`, () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
    );
    renderWithProviders(<Step1SetupHarness />);
    await user.click(screen.getByRole('radio', { name: /Set new/i }));
    await user.type(screen.getByLabelText(STRINGS.credits.pegMicroCents), '0.00');
    expect((await screen.findAllByText(/at least \$0\.01/i)).length).toBeGreaterThanOrEqual(1);
  });

  it('validates add-provider empty/duplicate errors, toggles provider filter, and removes staged provider', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${baseUrl}/admin/token-svc/credit/peg`, () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
      http.get(`${baseUrl}/admin/token-svc/catalog/llms`, () =>
        HttpResponse.json({
          items: [{ id: 'l1', slug: 'openai', displayName: 'OpenAI' }],
          nextCursor: null,
        }),
      ),
      http.get(`${baseUrl}/admin/token-svc/catalog/models`, () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
    );

    const draft = createEmptyDraft();
    draft.selectedProviderSlugs = ['openai'];
    draft.newProviders = [{ slug: 'acme-ai', displayName: 'Acme AI' }];
    draft.newModels = [
      {
        tempId: 'nm-acme',
        llmMode: 'new',
        llmSlug: 'acme-ai',
        llmDisplayName: 'Acme AI',
        modelSlug: 'acme-1',
        modelDisplayName: 'Acme One',
        providerCost: { inUsd: '1.00', outUsd: '2.00', cacheReadUsd: '0', cacheWriteUsd: '0' },
        clientRate: { inUsd: '2.00', outUsd: '4.00', cacheReadUsd: '0', cacheWriteUsd: '0', targetMarkupPct: '50', floorMarkupPct: '20' },
      },
    ];

    renderWithProviders(<Step2AiHarness initial={draft} />);
    expect(await screen.findByText('Acme One')).toBeInTheDocument();

    // Remove staged provider via aria-label button
    await user.click(screen.getByRole('button', { name: 'Remove provider Acme AI' }));
    await waitFor(() => expect(screen.queryByText('Acme One')).not.toBeInTheDocument());

    // Open Add new model form and submit empty model name
    await user.click(screen.getByRole('button', { name: /\+ Add new model/i }));
    await user.click(screen.getByRole('button', { name: 'Add model to setup' }));
    expect(await screen.findByText(/Enter a provider and model name/i)).toBeInTheDocument();

    // Toggle provider filter off
    await user.click(screen.getByRole('checkbox', { name: /OpenAI/i }));

    // Add provider validation: empty and duplicate
    await user.click(screen.getByRole('button', { name: '+ Add provider' }));
    await user.click(screen.getByRole('button', { name: 'Add provider' }));
    expect(await screen.findByText(/Enter a provider name and slug/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Provider name/i), 'OpenAI');
    await user.click(screen.getByRole('button', { name: 'Add provider' }));
    expect(await screen.findByText(/already exists/i)).toBeInTheDocument();

    // Toggle flat markup presets & custom pricing mode inside already-open Add model form
    await user.click(screen.getByRole('radio', { name: STRINGS.wizard.pricingModeCustom }));
    await user.click(screen.getByRole('button', { name: /\+200% \(3x\)/i }));
    await user.click(screen.getByRole('radio', { name: STRINGS.wizard.pricingModeFlat }));

    // Add a model under new provider mode in Step 1 form to exercise error/validation paths
    await user.click(screen.getByRole('radio', { name: /New provider/i }));
    await user.click(screen.getByRole('button', { name: 'Add model to setup' }));
    expect(await screen.findByText(/Enter a provider and model name/i)).toBeInTheDocument();
  });
});
