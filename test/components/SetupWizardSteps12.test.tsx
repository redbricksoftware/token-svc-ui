import { describe, it, expect, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { Step1SetupAndGoal } from '../../src/components/admin/AdminConsole/SetupWizard/steps/Step1SetupAndGoal';
import { Step2AiModels } from '../../src/components/admin/AdminConsole/SetupWizard/steps/Step2AiModels';
import { Step2Meters } from '../../src/components/admin/AdminConsole/SetupWizard/steps/Step2Meters';
import { createEmptyDraft, type WizardDraft, type WizardStep } from '../../src/components/admin/AdminConsole/SetupWizard/types';
import { STRINGS } from '../../src/strings';

function Step1Harness({
  initial = createEmptyDraft(),
  onNext = vi.fn(),
}: {
  initial?: WizardDraft;
  onNext?: () => void;
}) {
  const [draft, setDraft] = useState<WizardDraft>(initial);
  return (
    <Step1SetupAndGoal
      draft={draft}
      onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
      onNext={onNext}
    />
  );
}

function Step2AiHarness({
  initial = { ...createEmptyDraft(), aiEnabled: true },
  onBack = vi.fn(),
  onJumpToStep = vi.fn(),
  onNext = vi.fn(),
}: {
  initial?: WizardDraft;
  onBack?: () => void;
  onJumpToStep?: (step: WizardStep) => void;
  onNext?: () => void;
}) {
  const [draft, setDraft] = useState<WizardDraft>(initial);
  return (
    <Step2AiModels
      draft={draft}
      onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
      onBack={onBack}
      onJumpToStep={onJumpToStep}
      onNext={onNext}
    />
  );
}

function Step2Harness({
  initial = createEmptyDraft(),
  onBack = vi.fn(),
  onNext = vi.fn(),
}: {
  initial?: WizardDraft;
  onBack?: () => void;
  onNext?: () => void;
}) {
  const [draft, setDraft] = useState<WizardDraft>(initial);
  return (
    <Step2Meters
      draft={draft}
      onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
      onBack={onBack}
      onNext={onNext}
    />
  );
}

function seedCatalogAndCards() {
  server.use(
    http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
      HttpResponse.json({ creditValueMicroCents: '1000000' }),
    ),
    http.get('http://test.local/api/admin/token-svc/plans', () =>
      HttpResponse.json({
        items: [
          {
            id: 'plan-1',
            slug: 'starter',
            name: 'Starter Plan',
            description: 'Starter description',
            isActive: true,
            creditPolicyDefaults: null,
            feeDefaults: [],
            meterCapDefaults: [],
            entitlements: { maxSeats: 5 },
            createdAt: '2026-06-01T00:00:00Z',
            updatedAt: '2026-06-01T00:00:00Z',
          },
        ],
        nextCursor: null,
      }),
    ),
    http.get('http://test.local/api/admin/token-svc/catalog/llms', () =>
      HttpResponse.json({
        items: [{ id: 'l1', slug: 'anthropic', displayName: 'Anthropic' }],
        nextCursor: null,
      }),
    ),
    http.get('http://test.local/api/admin/token-svc/catalog/models', () =>
      HttpResponse.json({
        items: [
          { id: 'm-ready', llmId: 'l1', slug: 'claude-opus-5-6', displayName: 'Claude Opus 5.6', isActive: true, retiredAt: null },
          { id: 'm-noprice', llmId: 'l1', slug: 'claude-haiku', displayName: 'Claude Haiku', isActive: true, retiredAt: null },
          { id: 'm-nocard', llmId: 'l1', slug: 'claude-sonnet', displayName: 'Claude Sonnet', isActive: true, retiredAt: null },
        ],
        nextCursor: null,
      }),
    ),
    http.get('http://test.local/api/token-svc/catalog/models', () =>
      HttpResponse.json({
        items: [
          {
            id: 'm-ready',
            llmSlug: 'anthropic',
            slug: 'claude-opus-5-6',
            displayName: 'Claude Opus 5.6',
            isActive: true,
            currentPrice: {
              inputMicroCentsPerToken: '500',
              outputMicroCentsPerToken: '1000',
              cacheWriteMicroCentsPerToken: '625',
              cacheReadMicroCentsPerToken: '100',
              currency: 'USD',
              effectiveFrom: '2026-01-01T00:00:00Z',
            },
          },
          {
            id: 'm-nocard',
            llmSlug: 'anthropic',
            slug: 'claude-sonnet',
            displayName: 'Claude Sonnet',
            isActive: true,
            currentPrice: {
              inputMicroCentsPerToken: '300',
              outputMicroCentsPerToken: '1500',
              cacheWriteMicroCentsPerToken: '375',
              cacheReadMicroCentsPerToken: '30',
              currency: 'USD',
              effectiveFrom: '2026-01-01T00:00:00Z',
            },
          },
        ],
      }),
    ),
    http.get('http://test.local/api/admin/token-svc/credit/rate-cards', () =>
      HttpResponse.json({
        items: [
          {
            id: 'rc-1',
            slug: 'opus-card',
            version: '1.0',
            status: 'PUBLISHED',
            llmSlug: 'anthropic',
            modelSlug: 'claude-opus-5-6',
            inPerCredit: 1000,
            outPerCredit: 500,
            cacheReadPerCredit: 3333,
            cacheWritePerCredit: 800,
            marginTargetBps: 15000,
            marginFloorBps: 12000,
            computedBlendedMarginBps: 20000,
            modelPriceIdAtPublish: 'p1',
            rateChangeNote: null,
            publishedAt: '2026-06-01T00:00:00Z',
            publishedBy: null,
            createdAt: '2026-06-01T00:00:00Z',
            revision: 2,
          },
        ],
        nextCursor: null,
      }),
    ),
  );
}

describe('SetupWizard Step1SetupAndGoal', () => {
  it('shows Setup goal & plan and Credit-to-Currency Ratio only (no AI Providers or Models)', async () => {
    seedCatalogAndCards();
    const onNext = vi.fn();
    renderWithProviders(<Step1Harness onNext={onNext} />);

    expect(await screen.findByText(STRINGS.wizard.planHeaderTitle)).toBeInTheDocument();
    expect(screen.getByText(STRINGS.credits.pegTitle)).toBeInTheDocument();
    expect(screen.queryByText(STRINGS.wizard.providersTitle)).not.toBeInTheDocument();
    expect(screen.queryByText('AI Models')).not.toBeInTheDocument();

    // Switch peg to Set new -> blast-radius warning appears and invalid peg blocks Next
    await userEvent.click(screen.getByRole('radio', { name: /Set new/i }));
    expect(await screen.findByText(STRINGS.wizard.pegBlastRadiusWarning)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STRINGS.wizard.next })).toBeDisabled();
    await userEvent.type(screen.getByLabelText(STRINGS.credits.pegMicroCents), '0.00');
    expect((await screen.findAllByRole('alert')).some((el) => /at least \$0\.01/i.test(el.textContent ?? ''))).toBe(true);
    expect(screen.getByRole('button', { name: STRINGS.wizard.next })).toBeDisabled();

    await userEvent.clear(screen.getByLabelText(STRINGS.credits.pegMicroCents));
    await userEvent.type(screen.getByLabelText(STRINGS.credits.pegMicroCents), '0.02');
    expect(screen.getByRole('button', { name: STRINGS.wizard.next })).toBeEnabled();
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('supports Plan header modes: Create (auto-slug), Reuse, Clone, Skip, and slug collision resolution', async () => {
    seedCatalogAndCards();
    renderWithProviders(<Step1Harness />);

    expect(await screen.findByText(STRINGS.wizard.planHeaderTitle)).toBeInTheDocument();

    // Create mode: collision alert + one-click fix
    await userEvent.type(screen.getByLabelText(STRINGS.plans.name), 'Starter');
    expect(screen.getByLabelText(STRINGS.plans.slug)).toHaveValue('starter');
    expect((await screen.findAllByRole('alert')).some((el) => /already exists/i.test(el.textContent ?? ''))).toBe(true);
    expect(screen.getByRole('button', { name: STRINGS.wizard.next })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: /Use “starter-2”/i }));
    expect(screen.getByLabelText(STRINGS.plans.slug)).toHaveValue('starter-2');
    expect(screen.getByRole('button', { name: STRINGS.wizard.next })).toBeEnabled();

    await userEvent.type(screen.getByLabelText(STRINGS.plans.description), 'Best for teams');
    expect(screen.getByLabelText(STRINGS.plans.description)).toHaveValue('Best for teams');

    // Reuse mode shows existing plan summary
    await userEvent.click(screen.getByRole('radio', { name: STRINGS.wizard.modeReusePlan }));
    expect(await screen.findByText(/1 entitlement\(s\)/)).toBeInTheDocument();

    // Clone mode populates name/slug/description
    await userEvent.click(screen.getByRole('radio', { name: STRINGS.wizard.modeClonePlan }));
    expect(screen.getByLabelText(STRINGS.plans.slug)).toHaveValue('starter-copy');
    expect(screen.getByLabelText(STRINGS.plans.description)).toHaveValue('Starter description');

    // Skip mode shows notice
    await userEvent.click(screen.getByRole('radio', { name: STRINGS.wizard.modeSkipPlan }));
    expect(screen.getByText(STRINGS.wizard.skipPlanNotice)).toBeInTheDocument();
  });
});

describe('SetupWizard Step2AiModels', () => {
  it('defaults to AI toggled OFF and reveals/hides AI controls cleanly', async () => {
    seedCatalogAndCards();
    const onNext = vi.fn();
    renderWithProviders(<Step2AiHarness initial={createEmptyDraft()} onNext={onNext} />);

    const toggle = screen.getByRole('checkbox', { name: /Enable AI metering & model pricing/i });
    expect(toggle).not.toBeChecked();
    expect(screen.getByText('Off')).toBeInTheDocument();
    expect(screen.queryByText(STRINGS.wizard.providersTitle)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: STRINGS.wizard.next })).toBeEnabled();

    // Toggle ON reveals Providers and Models
    await userEvent.click(toggle);
    expect(screen.getByText('Enabled')).toBeInTheDocument();
    expect(await screen.findByText('Claude Sonnet')).toBeInTheDocument();

    // Select a model and introduce a validation error (markup below floor)
    await userEvent.click(screen.getByRole('checkbox', { name: /Claude Sonnet/i }));
    const flatInput = await screen.findByLabelText(/Claude Sonnet flat markup %/i);
    await userEvent.clear(flatInput);
    await userEvent.type(flatInput, '10');
    expect(screen.getByRole('button', { name: STRINGS.wizard.next })).toBeDisabled();

    // Toggle OFF hides models, skips validation, and re-enables Next
    await userEvent.click(toggle);
    expect(screen.queryByText('Claude Sonnet')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    const nextBtn = screen.getByRole('button', { name: STRINGS.wizard.next });
    expect(nextBtn).toBeEnabled();
    await userEvent.click(nextBtn);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('shows Go to Step 1 button when validation fails because no credit-to-currency ratio is set', async () => {
    seedCatalogAndCards();
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ message: 'Not found' }, { status: 404 }),
      ),
    );
    const onJumpToStep = vi.fn();
    renderWithProviders(<Step2AiHarness onJumpToStep={onJumpToStep} />);

    await screen.findByText('Claude Sonnet');
    await userEvent.click(screen.getByRole('checkbox', { name: /Claude Sonnet/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/credit-to-currency ratio/i);
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.goToStep1 }));
    expect(onJumpToStep).toHaveBeenCalledWith(1);
  });

  it('groups models with status badges and supports Reprice + 2x multiplier', async () => {
    seedCatalogAndCards();
    const onNext = vi.fn();
    renderWithProviders(<Step2AiHarness onNext={onNext} />);

    expect(await screen.findByText('Claude Opus 5.6')).toBeInTheDocument();
    expect(screen.getByText(/Vendor: in \$5\.00 · out \$10\.00/)).toBeInTheDocument();
    expect(screen.getByText(/Client: in \$10\.00 · out \$20\.00 \/ 1M/)).toBeInTheDocument();
    expect(screen.getByText(STRINGS.wizard.badgeReady)).toBeInTheDocument();
    expect(screen.getByText(STRINGS.wizard.badgeNeedsPricing)).toBeInTheDocument();
    expect(screen.getByText(STRINGS.wizard.badgeNeedsCost)).toBeInTheDocument();

    // Select Ready model and verify both Vendor cost & Client pricing cards are visible, then edit client pricing
    await userEvent.click(screen.getByRole('checkbox', { name: /Claude Opus 5\.6/i }));
    expect(screen.getByText(/1\. Vendor cost/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Edit vendor cost/i })).toBeInTheDocument();
    expect(screen.getByText(/2\. Client pricing/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Edit client pricing/i })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /Edit client pricing/i }));
    expect(await screen.findByText(/Will publish as v1\.1/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(await screen.findByRole('button', { name: /Edit client pricing/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Edit client pricing/i }));
    await userEvent.click(screen.getByRole('button', { name: '+100% (2x)' }));

    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('hard-blocks Next when client pricing is below the minimum margin floor', async () => {
    seedCatalogAndCards();
    const onNext = vi.fn();
    renderWithProviders(<Step2AiHarness onNext={onNext} />);

    await screen.findByText('Claude Sonnet');
    await userEvent.click(screen.getByRole('checkbox', { name: /Claude Sonnet/i }));

    // Flat % markup mode: enter 10% (below 20% minimum margin floor)
    const flatInput = await screen.findByLabelText(/Claude Sonnet flat markup %/i);
    await userEvent.clear(flatInput);
    await userEvent.type(flatInput, '10');
    expect(await screen.findByRole('alert')).toHaveTextContent(/minimum margin floor/i);
    expect(screen.getByRole('button', { name: STRINGS.wizard.next })).toBeDisabled();

    // Switch to Custom per-token rates (Advanced) and set client input below floor
    await userEvent.click(screen.getByRole('radio', { name: STRINGS.wizard.pricingModeCustom }));
    const inInput = await screen.findByLabelText(/Claude Sonnet Input/i);
    await userEvent.clear(inInput);
    await userEvent.type(inInput, '2.00');

    expect(await screen.findByRole('alert')).toHaveTextContent(/minimum margin floor/i);
    expect(screen.getByRole('button', { name: STRINGS.wizard.next })).toBeDisabled();
    expect(onNext).not.toHaveBeenCalled();
  });

  it('allows adding a new provider and model inline with USD pricing', async () => {
    seedCatalogAndCards();
    const onNext = vi.fn();
    renderWithProviders(<Step2AiHarness onNext={onNext} />);

    await screen.findByText('Claude Opus 5.6');
    await userEvent.click(screen.getByRole('button', { name: /\+ Add new model/i }));
    await userEvent.click(screen.getByRole('radio', { name: /New provider/i }));
    await userEvent.type(screen.getByLabelText(/Provider name/i), 'Google');
    await userEvent.type(screen.getByLabelText(/Model name/i), 'Gemini 2.5 Pro');
    await userEvent.type(screen.getByLabelText(/New model cost input/i), '1.25');
    await userEvent.type(screen.getByLabelText(/New model cost output/i), '5.00');
    await userEvent.type(screen.getByLabelText(/New model cost cache read/i), '0.30');
    await userEvent.type(screen.getByLabelText(/New model cost cache write/i), '1.50');
    await userEvent.click(screen.getByRole('button', { name: '+100% (2x)' }));

    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('supports adding a provider in AI Providers card, filtering, and staging a model under it', async () => {
    seedCatalogAndCards();
    renderWithProviders(<Step2AiHarness />);

    expect(await screen.findByText(STRINGS.wizard.providersTitle)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /\+ Add provider/i }));
    await userEvent.type(screen.getByLabelText(/New provider name/i), 'AWS Bedrock');
    expect(screen.getByLabelText(/New provider slug/i)).toHaveValue('aws-bedrock');
    await userEvent.click(screen.getByRole('button', { name: 'Add provider' }));

    expect(await screen.findByText('No catalog models under AWS Bedrock yet.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('checkbox', { name: /AWS Bedrock/i }));
    expect(screen.queryByText('Claude Opus 5.6')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /\+ Add model for AWS Bedrock/i }));
    await userEvent.type(screen.getByLabelText(/Model name/i), 'Claude Opus 5.6');
    await userEvent.type(screen.getByLabelText(/New model cost input/i), '6.00');
    await userEvent.type(screen.getByLabelText(/New model cost output/i), '12.00');
    await userEvent.type(screen.getByLabelText(/New model cost cache read/i), '1.00');
    await userEvent.type(screen.getByLabelText(/New model cost cache write/i), '7.00');
    await userEvent.click(screen.getByRole('button', { name: /Add model to setup/i }));

    expect(await screen.findByText(/aws-bedrock\/claude-opus-5-6/)).toBeInTheDocument();
  });

  it('rejects blank provider cost when adding a new model', async () => {
    seedCatalogAndCards();
    renderWithProviders(<Step2AiHarness />);

    await screen.findByText('Claude Opus 5.6');
    await userEvent.click(screen.getByRole('button', { name: /\+ Add new model/i }));
    await userEvent.click(screen.getByRole('radio', { name: /New provider/i }));
    await userEvent.type(screen.getByLabelText(/Provider name/i), 'Google');
    await userEvent.type(screen.getByLabelText(/Model name/i), 'Gemini');
    await userEvent.click(screen.getByRole('radio', { name: STRINGS.wizard.pricingModeCustom }));
    await userEvent.type(screen.getByLabelText(/New model client input/i), '1.00');
    await userEvent.type(screen.getByLabelText(/New model client output/i), '2.00');
    await userEvent.type(screen.getByLabelText(/New model client cache read/i), '0.50');
    await userEvent.type(screen.getByLabelText(/New model client cache write/i), '1.00');
    await userEvent.click(screen.getByRole('button', { name: /Add model to setup/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/vendor cost/i);
  });

  it('hides stale backend markup when credit peg is changed on a Ready model', async () => {
    seedCatalogAndCards();
    renderWithProviders(<Step2AiHarness initial={{ ...createEmptyDraft(), aiEnabled: true, pegMode: 'set', pendingPegUsd: '0.02' }} />);

    await screen.findByText('Claude Opus 5.6');
    await userEvent.click(screen.getByRole('checkbox', { name: /Claude Opus 5\.6/i }));
    expect(screen.queryByText(/\+100\.0% markup/)).not.toBeInTheDocument();
    expect(screen.getByText(/markup shifts after ratio update/i)).toBeInTheDocument();
  });

  it('hides allowedModels checkbox when plan mode is skip', async () => {
    seedCatalogAndCards();
    renderWithProviders(
      <Step2AiHarness
        initial={{
          ...createEmptyDraft(),
          aiEnabled: true,
          plan: { ...createEmptyDraft().plan, mode: 'skip' },
        }}
      />,
    );
    expect(await screen.findByText('Claude Opus 5.6')).toBeInTheDocument();
    expect(screen.queryByText(STRINGS.wizard.saveAllowedModels)).not.toBeInTheDocument();
  });

  it('saves edited vendor cost with explicit Save button, shows Will update badge, and supports Revert', async () => {
    seedCatalogAndCards();
    renderWithProviders(<Step2AiHarness />);

    await screen.findByText('Claude Opus 5.6');
    await userEvent.click(screen.getByRole('checkbox', { name: /Claude Opus 5\.6/i }));

    await userEvent.click(screen.getByRole('button', { name: /Edit vendor cost/i }));
    const outCostInput = await screen.findByLabelText(/Claude Opus 5\.6 Cost Output/i);
    await userEvent.clear(outCostInput);
    await userEvent.type(outCostInput, '12.00');

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Will update (on Step 6)')).toBeInTheDocument();
    expect(screen.getByText('$12.00')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Revert' }));
    expect(screen.queryByText('Will update (on Step 6)')).not.toBeInTheDocument();
    expect(screen.getAllByText('$10.00').length).toBeGreaterThanOrEqual(2);
  });

  it('shows multiple published pricing profiles per model and supports adding a new profile inline', async () => {
    seedCatalogAndCards();
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/rate-cards', () =>
        HttpResponse.json({
          items: [
            {
              id: 'rc-assist',
              slug: 'ai-assistant-opus',
              version: '1.0',
              status: 'PUBLISHED',
              llmSlug: 'anthropic',
              modelSlug: 'claude-opus-5-6',
              inPerCredit: 1000,
              outPerCredit: 500,
              cacheReadPerCredit: 3333,
              cacheWritePerCredit: 800,
              marginTargetBps: 15000,
              marginFloorBps: 12000,
              computedBlendedMarginBps: 20000,
              modelPriceIdAtPublish: 'p1',
              rateChangeNote: null,
              publishedAt: '2026-06-01T00:00:00Z',
              publishedBy: null,
              createdAt: '2026-06-01T00:00:00Z',
              revision: 2,
            },
            {
              id: 'rc-doc',
              slug: 'doc-agent-opus',
              version: '2.1',
              status: 'PUBLISHED',
              llmSlug: 'anthropic',
              modelSlug: 'claude-opus-5-6',
              inPerCredit: 500,
              outPerCredit: 250,
              cacheReadPerCredit: 2000,
              cacheWritePerCredit: 500,
              marginTargetBps: 15000,
              marginFloorBps: 12000,
              computedBlendedMarginBps: 30000,
              modelPriceIdAtPublish: 'p1',
              rateChangeNote: null,
              publishedAt: '2026-06-02T00:00:00Z',
              publishedBy: null,
              createdAt: '2026-06-02T00:00:00Z',
              revision: 3,
            },
          ],
          nextCursor: null,
        }),
      ),
    );

    renderWithProviders(<Step2AiHarness />);
    expect(await screen.findByText(/2 profiles live/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('checkbox', { name: /Claude Opus 5\.6/i }));
    expect(screen.getByText('ai-assistant-opus')).toBeInTheDocument();
    expect(screen.getByText('doc-agent-opus')).toBeInTheDocument();

    // Add a third profile inline
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.addPricingProfile }));
    await userEvent.type(screen.getByLabelText('Profile name'), 'Batch Summarizer');
    expect(screen.getByLabelText(STRINGS.credits.rateCardSlugLabel)).toHaveValue('batch-summarizer');
    await userEvent.click(screen.getByRole('button', { name: '+200% (3x)' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add profile' }));

    expect(await screen.findByText('batch-summarizer')).toBeInTheDocument();
    expect(screen.getByText('Will publish v1.0')).toBeInTheDocument();
  });

  it('hides $0.00 unsupported token types (e.g. cache write on Gemini) and allows Next and adding profiles', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/catalog/llms', () =>
        HttpResponse.json({
          items: [{ id: 'lg', slug: 'google', displayName: 'Google' }],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/catalog/models', () =>
        HttpResponse.json({
          items: [{ id: 'm-gem', llmId: 'lg', slug: 'gemini-2-5-pro', displayName: 'Gemini 2.5 Pro', isActive: true, retiredAt: null }],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/token-svc/catalog/models', () =>
        HttpResponse.json({
          items: [
            {
              id: 'm-gem',
              llmSlug: 'google',
              slug: 'gemini-2-5-pro',
              displayName: 'Gemini 2.5 Pro',
              isActive: true,
              currentPrice: {
                inputMicroCentsPerToken: '125',
                outputMicroCentsPerToken: '1000',
                cacheReadMicroCentsPerToken: '31',
                cacheWriteMicroCentsPerToken: '0',
                currency: 'USD',
                effectiveFrom: '2026-01-01T00:00:00Z',
              },
            },
          ],
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/credit/rate-cards', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
    );

    const onNext = vi.fn();
    renderWithProviders(<Step2AiHarness onNext={onNext} />);

    // Unchecked preview omits cw $0.00
    expect(await screen.findByText(/Vendor: in \$1\.25 · out \$10\.00 · cr \$0\.31 \/ 1M/)).toBeInTheDocument();
    expect(screen.queryByText(/cw \$0\.00/)).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('checkbox', { name: /Gemini 2\.5 Pro/i }));

    // Vendor summary and flat markup preview hide Cache write
    expect(screen.queryByText(/Cache write/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: STRINGS.wizard.next })).toBeEnabled();

    // Custom mode also hides Cache write input
    await userEvent.click(screen.getByRole('radio', { name: STRINGS.wizard.pricingModeCustom }));
    expect(screen.queryByLabelText(/Gemini 2\.5 Pro Cache write/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: STRINGS.wizard.next })).toBeEnabled();

    // Adding an extra pricing profile succeeds without Cache write
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.addPricingProfile }));
    await userEvent.type(screen.getByLabelText('Profile name'), 'Gemini Search');
    expect(screen.queryByText(/Cache write/i)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add profile' }));
    expect(await screen.findByText('gemini-search')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});

describe('SetupWizard Step2Meters', () => {
  it('lists existing meters, allows creating a new meter with live dry-run USD preview', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({
          items: [
            {
              id: 'm1',
              slug: 'seats',
              displayName: 'Active Seats',
              unit: 'seat',
              aggregation: 'UNIQUE_COUNT',
              description: null,
              isActive: true,
              createdAt: '2026-06-01T00:00:00Z',
              updatedAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
    );

    const onNext = vi.fn();
    renderWithProviders(<Step2Harness onNext={onNext} />);
    expect(await screen.findByText('Active Seats')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Add Active Seats/i }));

    expect(await screen.findByText(/Selected meters for this setup \(1\)/i)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /\+ Create new meter/i }));
    await userEvent.type(screen.getByLabelText(/Meter name/i), 'API Calls');
    await userEvent.selectOptions(screen.getByLabelText(/Pricing model/i), 'PACKAGE');
    await userEvent.clear(screen.getByLabelText(STRINGS.meters.packagePriceUsd));
    await userEvent.type(screen.getByLabelText(STRINGS.meters.packagePriceUsd), '5.00');
    await userEvent.type(screen.getByLabelText(STRINGS.meters.packageSizeMicro), '1000');
    const qtyInput = screen.getByLabelText(/Preview quantity/i);
    await userEvent.clear(qtyInput);
    await userEvent.type(qtyInput, '2500');

    await waitFor(() => {
      expect(screen.getByText(/Estimated: \$15\.00/i)).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('supports Tiered (GRADUATED) meter without included free units and with 4-decimal direct unit pricing', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
    );

    renderWithProviders(<Step2Harness />);
    await userEvent.click(await screen.findByRole('button', { name: /\+ Create new meter/i }));
    await userEvent.type(screen.getByLabelText(/Meter name/i), 'API Calls');
    const pricingSelect = screen.getByLabelText(/Pricing model/i);
    expect(screen.getByRole('option', { name: 'Tiered' })).toHaveValue('GRADUATED');
    await userEvent.selectOptions(pricingSelect, 'GRADUATED');
    expect(screen.queryByLabelText(STRINGS.meters.includedQuantity)).not.toBeInTheDocument();
    expect(screen.getByText(STRINGS.meters.tieredFreeTierHint)).toBeInTheDocument();

    // 3 tiers at Price per = 1: 0..1000 @ $0.00, 1000..10000 @ $0.01, >10000 @ $0.005
    await userEvent.type(screen.getByPlaceholderText('e.g. 10'), '1000');
    const firstPrice = screen.getByLabelText(STRINGS.meters.unitPriceMicroCents);
    await userEvent.clear(firstPrice);
    await userEvent.type(firstPrice, '0.00');

    await userEvent.click(screen.getByRole('button', { name: /\+ Add tier/i }));
    await userEvent.click(screen.getByRole('button', { name: /\+ Add tier/i }));
    const upToInputs = screen.getAllByPlaceholderText('e.g. 10');
    const priceInputs = screen.getAllByLabelText(STRINGS.meters.unitPriceMicroCents);

    await userEvent.type(upToInputs[1]!, '10000');
    await userEvent.clear(priceInputs[1]!);
    await userEvent.type(priceInputs[1]!, '0.01');

    await userEvent.clear(priceInputs[2]!);
    await userEvent.type(priceInputs[2]!, '0.005');

    const qtyInput = screen.getByLabelText(/Preview quantity/i);
    await userEvent.clear(qtyInput);
    await userEvent.type(qtyInput, '15000');

    await waitFor(() => {
      expect(screen.getByText(/Estimated: \$115\.00/i)).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole('button', { name: /Add meter to setup/i }));
    expect(await screen.findByText(/Tiered · 3 tier\(s\)/)).toBeInTheDocument();
  });

  it('supports Tiered (GRADUATED) meter with Price per 1,000 units and shows live per-unit readout and estimate', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
    );

    renderWithProviders(<Step2Harness />);
    await userEvent.click(await screen.findByRole('button', { name: /\+ Create new meter/i }));
    await userEvent.type(screen.getByLabelText(/Meter name/i), 'API Calls Scaled');
    await userEvent.selectOptions(screen.getByLabelText(/Pricing model/i), 'GRADUATED');
    await userEvent.selectOptions(screen.getByLabelText(STRINGS.meters.pricePerUnits), '1000');
    expect(screen.queryByLabelText(STRINGS.meters.includedQuantity)).not.toBeInTheDocument();

    await userEvent.type(screen.getByPlaceholderText('e.g. 10'), '1000');
    const firstPrice = screen.getByLabelText('Price per 1,000 ($)');
    await userEvent.clear(firstPrice);
    await userEvent.type(firstPrice, '0.00');

    await userEvent.click(screen.getByRole('button', { name: /\+ Add tier/i }));
    await userEvent.click(screen.getByRole('button', { name: /\+ Add tier/i }));
    const upToInputs = screen.getAllByPlaceholderText('e.g. 10');
    const priceInputs = screen.getAllByLabelText('Price per 1,000 ($)');
    await userEvent.type(upToInputs[1]!, '10000');
    await userEvent.clear(priceInputs[1]!);
    await userEvent.type(priceInputs[1]!, '10.00');
    await userEvent.clear(priceInputs[2]!);
    await userEvent.type(priceInputs[2]!, '5.00');
    expect(screen.getByText('= $0.005 / call')).toBeInTheDocument();

    const qtyInput = screen.getByLabelText(/Preview quantity/i);
    await userEvent.clear(qtyInput);
    await userEvent.type(qtyInput, '15000');

    await waitFor(() => {
      expect(screen.getByText(/Estimated: \$115\.00/i)).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole('button', { name: /Add meter to setup/i }));
    expect(await screen.findByText(/Tiered · 3 tier\(s\)/)).toBeInTheDocument();
  });

  it('renders the create meter form and newly staged meter above existing meters', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({
          items: [
            {
              id: 'mtr-existing-1',
              slug: 'active-seats',
              displayName: 'Active Seats',
              unit: 'seat',
              aggregation: 'MAX',
              isActive: true,
              createdAt: '2026-01-01T00:00:00Z',
              updatedAt: '2026-01-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
    );

    renderWithProviders(<Step2Harness />);
    const existingLabel = await screen.findByText('Active Seats');

    await userEvent.click(screen.getByRole('button', { name: /\+ Create new meter/i }));
    const meterNameInput = screen.getByLabelText(/Meter name/i);
    expect(
      meterNameInput.compareDocumentPosition(existingLabel) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    await userEvent.type(meterNameInput, 'Top Meter');
    const unitPriceInput = screen.getByLabelText(STRINGS.meters.unitPriceMicroCents);
    await userEvent.clear(unitPriceInput);
    await userEvent.type(unitPriceInput, '1.00');
    await userEvent.click(screen.getByRole('button', { name: /Add meter to setup/i }));

    const stagedHeading = await screen.findByText(/Selected meters for this setup \(1\)/i);
    expect(
      stagedHeading.compareDocumentPosition(existingLabel) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('moves existing meters between available catalog and top basket with Add/Remove and expands read-only details + live Simulate', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({
          items: [
            {
              id: 'm-seats',
              slug: 'active-seats',
              displayName: 'Active Seats',
              unit: 'seat',
              aggregation: 'MAX',
              description: null,
              isActive: true,
              createdAt: '2026-06-01T00:00:00Z',
              updatedAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/meters/m-seats/rate-cards', () =>
        HttpResponse.json({
          items: [
            {
              id: 'rc-seats-1',
              meterId: 'm-seats',
              orgId: null,
              version: '1.0',
              status: 'PUBLISHED',
              pricingModel: 'VOLUME',
              currency: 'USD',
              unitPriceMicroCents: '0',
              packageSizeMicro: null,
              includedQuantityMicro: '0',
              includedQuantityDecimal: '0',
              minimumChargeCents: '10000',
              maximumChargeCents: null,
              tiers: [
                { upToUnitsMicro: '25000000', unitPriceMicroCents: '0', flatFeeCents: '10000' },
                { upToUnitsMicro: '50000000', unitPriceMicroCents: '0', flatFeeCents: '25000' },
              ],
              effectiveFrom: '2026-06-01T00:00:00Z',
              publishedAt: '2026-06-01T00:00:00Z',
              createdAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.post('http://test.local/api/admin/token-svc/meters/rate-cards/rc-seats-1/simulate', async ({ request }) => {
        const body = (await request.json()) as { quantity: string };
        return HttpResponse.json({
          quantityDecimal: body.quantity,
          totalCents: body.quantity === '26' ? '25000' : '10000',
          totalUsd: body.quantity === '26' ? '$250.00' : '$100.00',
        });
      }),
    );

    renderWithProviders(<Step2Harness />);
    expect(await screen.findByText('Active Seats')).toBeInTheDocument();

    // Move into top basket via Add
    await userEvent.click(screen.getByRole('button', { name: /Add Active Seats/i }));
    expect(await screen.findByText(/Selected meters for this setup \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/All existing catalog meters are already added to this setup/i)).toBeInTheDocument();

    // Simulate is live immediately on add while collapsed (no Simulate button needed)
    const collapsedToggle = screen.getByRole('button', { name: /Active Seats/i });
    expect(collapsedToggle).toHaveAttribute('aria-expanded', 'false');
    const collapsedSimInput = await screen.findByLabelText('Simulate quantity m-seats');
    expect(collapsedSimInput).toBeEnabled();
    expect(await screen.findByText(/Estimated: \$100\.00/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STRINGS.meters.simulate })).not.toBeInTheDocument();
    expect(screen.getByText(/Monthly:/i)).toHaveTextContent('$100.00');
    expect(screen.getByText(/Annualized:/i)).toHaveTextContent('$1,200.00');

    // Expand existing meter in basket to inspect disabled settings without duplicating Simulate
    await userEvent.click(collapsedToggle);
    expect(await screen.findByText(/Published · v1\.0/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Meter name/i)).toBeDisabled();
    expect(screen.getByLabelText(/Pricing model/i)).toBeDisabled();
    expect(screen.getAllByPlaceholderText('e.g. 10')[0]).toBeDisabled();
    expect(screen.queryByRole('button', { name: /\+ Add tier/i })).not.toBeInTheDocument();
    expect(screen.getAllByLabelText('Simulate quantity m-seats')).toHaveLength(1);

    const simInput = screen.getByLabelText('Simulate quantity m-seats');
    expect(simInput).toBeEnabled();
    await userEvent.clear(simInput);
    await userEvent.type(simInput, '26');
    expect(await screen.findByText(/Estimated: \$250\.00/i)).toBeInTheDocument();
    expect(screen.getByText(/Monthly:/i)).toHaveTextContent('$250.00');
    expect(screen.getByText(/Annualized:/i)).toHaveTextContent('$3,000.00');

    // Remove from basket sends it back to Available catalog meters
    await userEvent.click(screen.getByRole('button', { name: STRINGS.targets.remove }));
    expect(screen.queryByText(/Selected meters for this setup/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add Active Seats/i })).toBeInTheDocument();
  });

  it('expands newly created staged meter with disabled config fields and live enabled preview simulator', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
    );

    renderWithProviders(<Step2Harness />);
    await userEvent.click(await screen.findByRole('button', { name: /\+ Create new meter/i }));
    await userEvent.type(screen.getByLabelText(/Meter name/i), 'Seats');
    await userEvent.selectOptions(screen.getByLabelText(/Pricing model/i), 'VOLUME');
    await userEvent.type(screen.getByPlaceholderText('e.g. 10'), '25');
    const firstUnitPrice = screen.getByLabelText(STRINGS.meters.unitPriceMicroCents);
    await userEvent.clear(firstUnitPrice);
    await userEvent.type(firstUnitPrice, '0.00');
    await userEvent.type(screen.getByLabelText('Flat fee ($)'), '100.00');
    await userEvent.click(screen.getByRole('button', { name: /\+ Add tier/i }));
    const upToInputs = screen.getAllByPlaceholderText('e.g. 10');
    const flatInputs = screen.getAllByLabelText('Flat fee ($)');
    await userEvent.type(upToInputs[1]!, '50');
    await userEvent.type(flatInputs[1]!, '250.00');

    await userEvent.click(screen.getByRole('button', { name: /Add meter to setup/i }));
    expect(await screen.findByText(/Selected meters for this setup \(1\)/i)).toBeInTheDocument();

    // Simulate is visible and functional even while collapsed
    const seatsToggle = screen.getByRole('button', { name: /Seats/i });
    expect(seatsToggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByLabelText('Simulate quantity seats')).toBeEnabled();

    // Click saved meter row to inspect disabled settings without duplicating Simulate
    await userEvent.click(seatsToggle);
    expect(screen.getByLabelText(/Meter name/i)).toBeDisabled();
    expect(screen.getByLabelText(/Meter slug/i)).toBeDisabled();
    expect(screen.getByLabelText(/Pricing model/i)).toBeDisabled();
    expect(screen.getByLabelText(/Pricing model/i)).toHaveValue('VOLUME');
    expect(screen.queryByRole('button', { name: /\+ Add tier/i })).not.toBeInTheDocument();
    expect(screen.getAllByLabelText('Simulate quantity seats')).toHaveLength(1);

    const simInput = screen.getByLabelText('Simulate quantity seats');
    expect(simInput).toBeEnabled();
    await userEvent.clear(simInput);
    await userEvent.type(simInput, '22');
    expect(await screen.findByText(/Estimated: \$100\.00/i)).toBeInTheDocument();

    await userEvent.clear(simInput);
    await userEvent.type(simInput, '26');
    expect(await screen.findByText(/Estimated: \$250\.00/i)).toBeInTheDocument();
    expect(screen.getByText(/Monthly:/i)).toHaveTextContent('$250.00');
    expect(screen.getByText(/Annualized:/i)).toHaveTextContent('$3,000.00');
  });

  it('rolls up Monthly and Annualized totals across both new and existing selected meters', async () => {
    server.use(
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({
          items: [
            {
              id: 'm-seats-2',
              slug: 'active-seats',
              displayName: 'Active Seats',
              unit: 'seat',
              aggregation: 'MAX',
              description: null,
              isActive: true,
              createdAt: '2026-06-01T00:00:00Z',
              updatedAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/meters/m-seats-2/rate-cards', () =>
        HttpResponse.json({
          items: [
            {
              id: 'rc-seats-2',
              meterId: 'm-seats-2',
              orgId: null,
              version: '1.0',
              status: 'PUBLISHED',
              pricingModel: 'PER_UNIT',
              currency: 'USD',
              unitPriceMicroCents: '1500000000', // $15.00/seat
              packageSizeMicro: null,
              includedQuantityMicro: '0',
              includedQuantityDecimal: '0',
              minimumChargeCents: null,
              maximumChargeCents: null,
              tiers: null,
              effectiveFrom: '2026-06-01T00:00:00Z',
              publishedAt: '2026-06-01T00:00:00Z',
              createdAt: '2026-06-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
    );

    renderWithProviders(<Step2Harness />);
    // Add existing Active Seats ($15 * default 10 = $150.00/mo)
    await userEvent.click(await screen.findByRole('button', { name: /Add Active Seats/i }));
    await waitFor(() => {
      expect(screen.getByText(/Monthly:/i)).toHaveTextContent('$150.00');
      expect(screen.getByText(/Annualized:/i)).toHaveTextContent('$1,800.00');
    });

    // Add new meter ($5 * preview qty 20 = $100.00/mo) -> carries preview qty into basket!
    await userEvent.click(screen.getByRole('button', { name: /\+ Create new meter/i }));
    await userEvent.type(screen.getByLabelText(/Meter name/i), 'Extra API');
    const unitPrice = screen.getByLabelText(STRINGS.meters.unitPriceMicroCents);
    await userEvent.clear(unitPrice);
    await userEvent.type(unitPrice, '5.00');
    const preview = screen.getByLabelText(/Preview quantity/i);
    await userEvent.clear(preview);
    await userEvent.type(preview, '20');
    await userEvent.click(screen.getByRole('button', { name: /Add meter to setup/i }));

    await waitFor(() => {
      expect(screen.getByText(/Monthly:/i)).toHaveTextContent('$250.00');
      expect(screen.getByText(/Annualized:/i)).toHaveTextContent('$3,000.00');
    });
  });
});
