import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  applyWizardPlan,
  buildAllowedModelsValue,
  effectivePlanAllowedModelsMode,
  type WizardApiClients,
} from '../../src/components/admin/AdminConsole/SetupWizard/applyWizardPlan';
import {
  clearWizardState,
  loadWizardState,
  saveWizardState,
  wizardStorageKey,
} from '../../src/components/admin/AdminConsole/SetupWizard/storage';
import {
  createEmptyDraft,
  createEmptyExecutionState,
  isAiEnabled,
  type WizardDraft,
} from '../../src/components/admin/AdminConsole/SetupWizard/types';
import {
  BillingModeENUM,
  ChargeCadenceENUM,
  ChargeKindENUM,
  CreditBillingPeriodENUM,
  CreditRateCardStatusENUM,
  MeterAggregationENUM,
  MeterCapWindowENUM,
  MeterRateCardStatusENUM,
  PricingModelENUM,
  TokenApiKeyScopeENUM,
} from '../../src/types';

function makeMockApi(): { api: WizardApiClients; calls: string[] } {
  const calls: string[] = [];
  const api: WizardApiClients = {
    setPeg: vi.fn(async (body) => {
      calls.push(`setPeg:${body.creditValueMicroCents}`);
      return { creditValueMicroCents: body.creditValueMicroCents };
    }),
    createLlm: vi.fn(async (body) => {
      calls.push(`createLlm:${body.slug}`);
      return { id: `llm-${body.slug}`, slug: body.slug, displayName: body.displayName };
    }),
    createModel: vi.fn(async (body) => {
      calls.push(`createModel:${body.llmSlug}/${body.slug}`);
      return {
        id: `model-${body.slug}`,
        llmId: `llm-${body.llmSlug}`,
        slug: body.slug,
        displayName: body.displayName,
        isActive: true,
        retiredAt: null,
      };
    }),
    setModelPrice: vi.fn(async (modelId, body) => {
      calls.push(`setModelPrice:${modelId}:${body.inputMicroCentsPerToken}`);
      return {
        id: `price-${modelId}`,
        modelId,
        ...body,
        currency: 'USD',
        effectiveFrom: '2026-12-25T00:00:00Z',
        effectiveTo: null,
      };
    }),
    createCreditRateCard: vi.fn(async (body) => {
      calls.push(`createCreditRateCard:${body.slug}@${body.version}`);
      return {
        id: `crc-${body.slug}-${body.version}`,
        slug: body.slug,
        version: body.version,
        status: CreditRateCardStatusENUM.DRAFT,
        llmSlug: body.llmSlug,
        modelSlug: body.modelSlug,
        inPerCredit: body.inPerCredit,
        outPerCredit: body.outPerCredit,
        cacheReadPerCredit: body.cacheReadPerCredit,
        cacheWritePerCredit: body.cacheWritePerCredit,
        marginTargetBps: body.marginTargetBps ?? 15000,
        marginFloorBps: body.marginFloorBps ?? 12000,
        computedBlendedMarginBps: null,
        modelPriceIdAtPublish: null,
        rateChangeNote: null,
        publishedAt: null,
        publishedBy: null,
        createdAt: '2026-12-25T00:00:00Z',
        revision: 1,
      };
    }),
    publishCreditRateCard: vi.fn(async (id, body) => {
      calls.push(`publishCreditRateCard:${id}:rev${body.expectedRevision}`);
      return { id, status: 'PUBLISHED' };
    }),
    createMeter: vi.fn(async (body) => {
      calls.push(`createMeter:${body.slug}`);
      return {
        id: `meter-${body.slug}`,
        slug: body.slug,
        displayName: body.displayName,
        unit: body.unit,
        aggregation: body.aggregation,
        description: null,
        isActive: true,
        createdAt: '2026-12-25T00:00:00Z',
        updatedAt: '2026-12-25T00:00:00Z',
      };
    }),
    createMeterRateCard: vi.fn(async (meterId, body) => {
      calls.push(`createMeterRateCard:${meterId}@${body.version}`);
      return {
        id: `mrc-${meterId}-${body.version}`,
        meterId,
        orgId: null,
        version: body.version,
        status: MeterRateCardStatusENUM.DRAFT,
        pricingModel: body.pricingModel,
        currency: 'USD',
        unitPriceMicroCents: body.unitPriceMicroCents ?? '0',
        packageSizeMicro: body.packageSizeMicro ?? null,
        includedQuantityMicro: '0',
        includedQuantityDecimal: '0',
        minimumChargeCents: body.minimumChargeCents ?? null,
        maximumChargeCents: body.maximumChargeCents ?? null,
        tiers: body.tiers ?? null,
        effectiveFrom: '2026-12-25T00:00:00Z',
        publishedAt: null,
        createdAt: '2026-12-25T00:00:00Z',
      };
    }),
    publishMeterRateCard: vi.fn(async (id) => {
      calls.push(`publishMeterRateCard:${id}`);
      return { id, status: 'PUBLISHED' };
    }),
    createPlan: vi.fn(async (body) => {
      calls.push(`createPlan:${body.slug}`);
      return {
        id: `plan-${body.slug}`,
        slug: body.slug,
        name: body.name,
        description: body.description ?? null,
        isActive: true,
        creditPolicyDefaults: body.creditPolicyDefaults ?? null,
        feeDefaults: body.feeDefaults ?? [],
        meterCapDefaults: body.meterCapDefaults ?? [],
        entitlements: body.entitlements ?? {},
        createdAt: '2026-12-25T00:00:00Z',
        updatedAt: '2026-12-25T00:00:00Z',
      };
    }),
    createOrg: vi.fn(async (body) => {
      calls.push(`createOrg:${body.name}`);
      return {
        id: 'org-acme',
        name: body.name,
        emailRecipients: [],
        currency: 'USD',
        isActive: true,
        billingExportDayOfMonth: 1,
        createdAt: '2026-12-25T00:00:00Z',
        updatedAt: '2026-12-25T00:00:00Z',
      };
    }),
    updateOrg: vi.fn(async (orgId, body) => {
      calls.push(`updateOrg:${orgId}:day${body.billingExportDayOfMonth ?? ''}`);
      return {
        id: orgId,
        name: body.name ?? 'Acme Startup',
        emailRecipients: [],
        currency: 'USD',
        isActive: true,
        billingExportDayOfMonth: body.billingExportDayOfMonth ?? 1,
        createdAt: '2026-12-25T00:00:00Z',
        updatedAt: '2026-12-25T00:00:00Z',
      };
    }),
    assignOrgPlan: vi.fn(async (orgId, body) => {
      calls.push(`assignOrgPlan:${orgId}:${body.planId ?? body.planSlug}`);
      return { ok: true };
    }),
    createCreditGrant: vi.fn(async (orgId, body) => {
      calls.push(`createCreditGrant:${orgId}:${body.amountCredits}:${body.idempotencyKey}`);
      return { id: 'grant-1' };
    }),
    createOrgApiKey: vi.fn(async (orgId, body) => {
      calls.push(`createOrgApiKey:${orgId}:${body.name}`);
      return {
        id: 'key-1',
        keyPrefix: 'tok_live_abc',
        name: body.name,
        scope: TokenApiKeyScopeENUM.ORG,
        plaintext: 'tok_live_secret_123',
        createdAt: '2026-12-25T00:00:00Z',
      };
    }),
  };
  return { api, calls };
}

describe('applyWizardPlan', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it('executes full dependency order and returns plaintext API key in memory only', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      pegMode: 'set',
      pendingPegUsd: '0.01',
      saveAllowedModels: true,
      newModels: [
        {
          tempId: 'nm-1',
          llmMode: 'new',
          llmSlug: 'anthropic',
          llmDisplayName: 'Anthropic',
          modelSlug: 'claude-opus-5-6',
          modelDisplayName: 'Claude Opus 5.6',
          providerCost: { inUsd: '5.00', outUsd: '10.00', cacheReadUsd: '1.00', cacheWriteUsd: '6.25' },
          clientRate: { inUsd: '10.00', outUsd: '20.00', cacheReadUsd: '3.00', cacheWriteUsd: '12.50', targetMarkupPct: '50', floorMarkupPct: '20' },
        },
      ],
      newMeters: [
        {
          tempId: 'mtr-1',
          slug: 'api-calls',
          displayName: 'API Calls',
          unit: 'call',
          aggregation: MeterAggregationENUM.SUM,
          pricingModel: PricingModelENUM.PACKAGE,
          unitPriceUsd: '5.00',
          packageSize: '1000',
          includedQuantity: '1000',
          minChargeUsd: '',
          maxChargeUsd: '',
          tiers: [],
        },
      ],
      plan: {
        mode: 'create',
        slug: 'starter',
        name: 'Starter Plan',
        description: 'Starter tier',
        includeCreditDefaults: true,
        billingMode: BillingModeENUM.PREPAID,
        billingPeriod: CreditBillingPeriodENUM.MONTHLY,
        allotmentUsd: '50.00',
        overageCapUsd: '',
        rolloverPercent: '0',
        thresholdPercentsRaw: '80,95',
        dailyWarningUsd: '10.00',
        dailyCutoffUsd: '20.00',
        weeklyWarningUsd: '',
        weeklyCutoffUsd: '',
        fees: [
          {
            kind: ChargeKindENUM.BASE_FEE,
            cadence: ChargeCadenceENUM.MONTHLY,
            sku: 'platform:starter',
            name: 'Base fee',
            amountUsd: '29.00',
          },
        ],
        entitlements: [{ key: 'maxSeats', kind: 'number', value: '5' }],
      },
      caps: [
        {
          meterSlug: 'api-calls',
          window: MeterCapWindowENUM.MONTH,
          softCap: '8000',
          hardCap: '10000',
          dimensionKey: '',
          dimensionValue: '',
          thresholdPercentsRaw: '75,90',
          enforceHardCap: true,
        },
      ],
      clientAssignment: {
        enabled: true,
        mode: 'new',
        existingOrgId: '',
        newOrgName: 'Acme Startup',
        billingExportDayOfMonth: '1',
        applyDefaults: true,
        applyAllowedModelsAsClientOverride: false,
        entitlementOverrides: [],
        grantAmountUsd: '25.00',
        grantReason: 'Promo',
        issueApiKey: true,
        apiKeyLabel: 'production-app',
      },
    };

    const { api, calls } = makeMockApi();
    const res = await applyWizardPlan({
      draft,
      execution: createEmptyExecutionState(),
      activePegMicroCents: null,
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: () => {},
    });

    expect(res.failedItem).toBeUndefined();
    expect(res.issuedApiKeyPlaintext).toBe('tok_live_secret_123');
    expect(calls[0]).toBe('setPeg:1000000');
    expect(calls[1]).toBe('createLlm:anthropic');
    expect(calls[2]).toBe('createModel:anthropic/claude-opus-5-6');
    expect(calls[3]).toBe('setModelPrice:model-claude-opus-5-6:500');
    expect(calls[4]).toBe('createCreditRateCard:anthropic-claude-opus-5-6-card@1.0');
    expect(calls[5]).toBe('publishCreditRateCard:crc-anthropic-claude-opus-5-6-card-1.0:rev1');
    expect(calls[6]).toBe('createMeter:api-calls');
    expect(calls[7]).toBe('createMeterRateCard:meter-api-calls@1.0');
    expect(calls[8]).toBe('publishMeterRateCard:mrc-meter-api-calls-1.0');
    expect(calls[9]).toBe('createPlan:starter');
    expect(calls[10]).toBe('createOrg:Acme Startup');
    expect(calls[11]).toBe('assignOrgPlan:org-acme:plan-starter');
    expect(calls[12]).toMatch(/^createCreditGrant:org-acme:2500:/);
    expect(calls[13]).toBe('createOrgApiKey:org-acme:production-app');

    expect(api.createPlan).toHaveBeenCalledWith(
      expect.objectContaining({
        entitlements: {
          maxSeats: 5,
          allowedModels: 'anthropic/claude-opus-5-6',
        },
        feeDefaults: [expect.objectContaining({ amountCents: '2900' })],
        creditPolicyDefaults: expect.objectContaining({
          allotmentCredits: '5000',
          dailyWarningCredits: '1000',
          dailyCutoffCredits: '2000',
        }),
      }),
    );
  });

  it('reprices Ready model by creating and publishing a bumped rate card version', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      selectedModels: [
        {
          modelId: 'm-1',
          llmSlug: 'anthropic',
          modelSlug: 'claude-opus-5-6',
          displayName: 'Claude Opus 5.6',
          mode: 'reprice',
          existingRateCardVersion: '1.0',
          existingRateCardSlug: 'opus-rate',
          clientRateDraft: {
            inUsd: '10.00',
            outUsd: '20.00',
            cacheReadUsd: '3.00',
            cacheWriteUsd: '12.50',
            targetMarkupPct: '50',
            floorMarkupPct: '20',
          },
        },
      ],
    };

    const { api } = makeMockApi();
    await applyWizardPlan({
      draft,
      execution: createEmptyExecutionState(),
      activePegMicroCents: '1000000',
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: () => {},
    });

    expect(api.createCreditRateCard).toHaveBeenCalledWith(
      expect.objectContaining({
        slug: 'opus-rate',
        version: '1.1',
        inPerCredit: 1000,
      }),
    );
    expect(api.publishCreditRateCard).toHaveBeenCalled();
  });

  it('handles Reuse as-is + allowedModels via per-client override without creating/patching plan', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      saveAllowedModels: true,
      selectedModels: [
        {
          modelId: 'm-1',
          llmSlug: 'anthropic',
          modelSlug: 'claude-opus-5-6',
          displayName: 'Claude Opus 5.6',
          mode: 'reuse',
        },
      ],
      plan: {
        ...createEmptyDraft().plan,
        mode: 'reuse',
        sourcePlanId: 'plan-existing',
        slug: 'existing-plan',
        name: 'Existing Plan',
      },
      clientAssignment: {
        ...createEmptyDraft().clientAssignment,
        enabled: true,
        mode: 'existing',
        existingOrgId: 'org-1',
        applyAllowedModelsAsClientOverride: true,
        entitlementOverrides: [{ key: 'maxSeats', kind: 'number', value: '40' }],
      },
    };

    expect(buildAllowedModelsValue(draft)).toBe('anthropic/claude-opus-5-6');
    expect(effectivePlanAllowedModelsMode(draft)).toBe('client_override');

    const { api } = makeMockApi();
    await applyWizardPlan({
      draft,
      execution: createEmptyExecutionState(),
      activePegMicroCents: '1000000',
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: () => {},
    });

    expect(api.createPlan).not.toHaveBeenCalled();
    expect(api.assignOrgPlan).toHaveBeenCalledWith(
      'org-1',
      expect.objectContaining({
        planId: 'plan-existing',
        entitlementOverrides: {
          maxSeats: 40,
          allowedModels: 'anthropic/claude-opus-5-6',
        },
      }),
    );
  });

  it('supports reload-safe idempotent retry skipping completed steps and reusing grantIdempotencyKey', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      plan: {
        ...createEmptyDraft().plan,
        mode: 'create',
        slug: 'retry-plan',
        name: 'Retry Plan',
        includeCreditDefaults: false,
      },
      clientAssignment: {
        ...createEmptyDraft().clientAssignment,
        enabled: true,
        mode: 'new',
        newOrgName: 'Retry Org',
        grantAmountUsd: '10.00',
        grantReason: 'Welcome',
      },
    };

    const { api } = makeMockApi();
    let failOrg = true;
    vi.mocked(api.createOrg).mockImplementation(async (body) => {
      if (failOrg) throw new Error('Server exploded');
      return {
        id: 'org-retry',
        name: body.name,
        emailRecipients: [],
        currency: 'USD',
        isActive: true,
        billingExportDayOfMonth: 1,
        createdAt: '2026-12-25T00:00:00Z',
        updatedAt: '2026-12-25T00:00:00Z',
      };
    });

    let savedExec = createEmptyExecutionState();
    const first = await applyWizardPlan({
      draft,
      execution: savedExec,
      activePegMicroCents: '1000000',
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: (next) => {
        savedExec = next;
        saveWizardState('http://test.local/api', { draft, execution: next, step: 5 });
      },
    });

    expect(first.failedItem?.key).toBe('org');
    expect(api.createPlan).toHaveBeenCalledTimes(1);

    // Simulate reload
    const restored = loadWizardState('http://test.local/api');
    expect(restored?.execution.createdIds.planId).toBe('plan-retry-plan');

    // Retry with org succeeding
    failOrg = false;
    const second = await applyWizardPlan({
      draft: restored!.draft,
      execution: restored!.execution,
      activePegMicroCents: '1000000',
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: () => {},
    });

    expect(second.failedItem).toBeUndefined();
    expect(api.createPlan).toHaveBeenCalledTimes(1);
    expect(api.assignOrgPlan).toHaveBeenCalledWith('org-retry', expect.objectContaining({ planId: 'plan-retry-plan' }));
  });

  it('persists and clears sessionStorage safely and never fails when storage throws', () => {
    const key = wizardStorageKey('http://test.local/api');
    expect(key).toBe('token-svc-ui:setup-wizard:http://test.local/api');

    saveWizardState('http://test.local/api', {
      draft: createEmptyDraft(),
      execution: createEmptyExecutionState(),
      step: 6,
    });
    expect(loadWizardState('http://test.local/api')?.step).toBe(6);
    saveWizardState('http://test.local/api', {
      draft: createEmptyDraft(),
      execution: createEmptyExecutionState(),
      step: 7 as never,
    });
    expect(loadWizardState('http://test.local/api')).toBeNull();
    clearWizardState('http://test.local/api');
    expect(loadWizardState('http://test.local/api')).toBeNull();

    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceeded');
    });
    expect(() =>
      saveWizardState('http://test.local/api', {
        draft: createEmptyDraft(),
        execution: createEmptyExecutionState(),
        step: 1,
      }),
    ).not.toThrow();
    spy.mockRestore();
  });

  it('calls updateOrg when new organization specifies billingExportDayOfMonth in 2..28', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      plan: {
        ...createEmptyDraft().plan,
        mode: 'reuse',
        sourcePlanId: 'plan-1',
        slug: 'starter',
        name: 'Starter',
      },
      clientAssignment: {
        ...createEmptyDraft().clientAssignment,
        enabled: true,
        mode: 'new',
        newOrgName: 'Globex',
        billingExportDayOfMonth: '15',
      },
    };
    const { api, calls } = makeMockApi();
    await applyWizardPlan({
      draft,
      execution: createEmptyExecutionState(),
      activePegMicroCents: '1000000',
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: () => {},
    });
    expect(calls).toContain('createOrg:Globex');
    expect(calls).toContain('updateOrg:org-acme:day15');
  });

  it('persists and reuses grantIdempotencyKey when createCreditGrant fails and retries after reload', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      plan: {
        ...createEmptyDraft().plan,
        mode: 'reuse',
        sourcePlanId: 'plan-1',
        slug: 'starter',
        name: 'Starter',
      },
      clientAssignment: {
        ...createEmptyDraft().clientAssignment,
        enabled: true,
        mode: 'existing',
        existingOrgId: 'org-1',
        grantAmountUsd: '10.00',
        grantReason: 'Bonus',
      },
    };

    const { api } = makeMockApi();
    const seenKeys: string[] = [];
    let shouldFail = true;
    vi.mocked(api.createCreditGrant).mockImplementation(async (_orgId, body) => {
      seenKeys.push(body.idempotencyKey);
      if (shouldFail) throw new Error('Network drop');
      return { id: 'grant-ok' };
    });

    const first = await applyWizardPlan({
      draft,
      execution: createEmptyExecutionState(),
      activePegMicroCents: '1000000',
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: (next) => {
        saveWizardState('http://test.local/api', { draft, execution: next, step: 5 });
      },
    });
    expect(first.failedItem?.key).toBe('grant');

    const restored = loadWizardState('http://test.local/api')!;
    expect(restored.execution.grantIdempotencyKey).toBeTruthy();

    shouldFail = false;
    const second = await applyWizardPlan({
      draft: restored.draft,
      execution: restored.execution,
      activePegMicroCents: '1000000',
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: () => {},
    });
    expect(second.failedItem).toBeUndefined();
    expect(seenKeys.length).toBe(2);
    expect(seenKeys[0]).toBe(seenKeys[1]);
  });

  it('rejects invalid USD fee or overage cap instead of coercing to 0 or null', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      plan: {
        ...createEmptyDraft().plan,
        mode: 'create',
        slug: 'bad-usd',
        name: 'Bad USD',
        includeCreditDefaults: true,
        billingMode: BillingModeENUM.POSTPAID,
        allotmentUsd: '50.00',
        overageCapUsd: '100.005',
      },
    };
    const { api } = makeMockApi();
    const res = await applyWizardPlan({
      draft,
      execution: createEmptyExecutionState(),
      activePegMicroCents: '1000000',
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: () => {},
    });
    expect(res.failedItem?.key).toBe('plan');
    expect(api.createPlan).not.toHaveBeenCalled();
  });

  it('rejects out-of-range billingExportDayOfMonth instead of silently ignoring it', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      plan: {
        ...createEmptyDraft().plan,
        mode: 'reuse',
        sourcePlanId: 'plan-1',
        slug: 'starter',
        name: 'Starter',
      },
      clientAssignment: {
        ...createEmptyDraft().clientAssignment,
        enabled: true,
        mode: 'new',
        newOrgName: 'BadDay Co',
        billingExportDayOfMonth: '31',
      },
    };
    const { api } = makeMockApi();
    const res = await applyWizardPlan({
      draft,
      execution: createEmptyExecutionState(),
      activePegMicroCents: '1000000',
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: () => {},
    });
    expect(res.failedItem?.key).toBe('orgBillingDay');
    expect(res.failedItem?.error).toMatch(/between 1 and 28/i);
    expect(api.updateOrg).not.toHaveBeenCalled();
  });

  it('skips plan creation and assignment when plan.mode is skip while still applying ratio', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      pegMode: 'set',
      pendingPegUsd: '0.01',
      saveAllowedModels: true,
      plan: {
        ...createEmptyDraft().plan,
        mode: 'skip',
      },
      clientAssignment: {
        ...createEmptyDraft().clientAssignment,
        enabled: true,
        mode: 'new',
        newOrgName: 'CatalogOnly Co',
      },
    };
    const { api, calls } = makeMockApi();
    const res = await applyWizardPlan({
      draft,
      execution: createEmptyExecutionState(),
      activePegMicroCents: null,
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: () => {},
    });
    expect(res.failedItem).toBeUndefined();
    expect(calls).toContain('setPeg:1000000');
    expect(api.createPlan).not.toHaveBeenCalled();
    expect(api.assignOrgPlan).not.toHaveBeenCalled();
    expect(api.createOrg).toHaveBeenCalledWith({ name: 'CatalogOnly Co' });
  });

  it('persists edited vendor cost on a reused model and creates staged providers once', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      newProviders: [{ slug: 'aws-bedrock', displayName: 'AWS Bedrock' }],
      newModels: [
        {
          tempId: 'nm-br',
          llmMode: 'new',
          llmSlug: 'aws-bedrock',
          llmDisplayName: 'AWS Bedrock',
          modelSlug: 'claude-opus-5-6',
          modelDisplayName: 'Claude Opus 5.6',
          providerCost: { inUsd: '6.00', outUsd: '12.00', cacheReadUsd: '1.00', cacheWriteUsd: '7.00' },
          clientRate: { inUsd: '12.00', outUsd: '24.00', cacheReadUsd: '2.00', cacheWriteUsd: '14.00', targetMarkupPct: '50', floorMarkupPct: '20' },
        },
      ],
      selectedModels: [
        {
          modelId: 'm-existing',
          llmSlug: 'anthropic',
          modelSlug: 'claude-opus-5-6',
          displayName: 'Claude Opus 5.6',
          mode: 'reuse',
          providerCostDraft: { inUsd: '5.00', outUsd: '12.00', cacheReadUsd: '1.00', cacheWriteUsd: '6.25' },
        },
      ],
      plan: {
        ...createEmptyDraft().plan,
        mode: 'skip',
      },
    };
    const { api } = makeMockApi();
    const res = await applyWizardPlan({
      draft,
      execution: createEmptyExecutionState(),
      activePegMicroCents: '1000000',
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: () => {},
    });
    expect(res.failedItem).toBeUndefined();
    expect(api.createLlm).toHaveBeenCalledTimes(1);
    expect(api.createLlm).toHaveBeenCalledWith({ slug: 'aws-bedrock', displayName: 'AWS Bedrock' });
    expect(api.setModelPrice).toHaveBeenCalledWith('m-existing', {
      inputMicroCentsPerToken: '500',
      outputMicroCentsPerToken: '1200',
      cacheReadMicroCentsPerToken: '100',
      cacheWriteMicroCentsPerToken: '625',
    });
  });

  it('fails cleanly when peg is invalid (< $0.01) or missing for rate cards and promo grants', async () => {
    const { api } = makeMockApi();

    // Invalid peg (< $0.01)
    const badPegDraft: WizardDraft = {
      ...createEmptyDraft(),
      pegMode: 'set',
      pendingPegUsd: '0.00',
    };
    const r1 = await applyWizardPlan({
      draft: badPegDraft,
      execution: createEmptyExecutionState(),
      activePegMicroCents: null,
      actorUserId: 'u1',
      api,
      onProgress: () => {},
    });
    expect(r1.failedItem?.key).toBe('peg');
    expect(r1.failedItem?.error).toMatch(/at least \$0\.01/i);

    // Missing peg for newModel rate card
    const noPegNewModel: WizardDraft = {
      ...createEmptyDraft(),
      newModels: [
        {
          tempId: 'nm1',
          llmMode: 'existing',
          llmSlug: 'openai',
          llmDisplayName: 'OpenAI',
          modelSlug: 'gpt-4o',
          modelDisplayName: 'GPT-4o',
          providerCost: { inUsd: '2.00', outUsd: '8.00', cacheReadUsd: '0', cacheWriteUsd: '0' },
          clientRate: { inUsd: '4.00', outUsd: '16.00', cacheReadUsd: '0', cacheWriteUsd: '0', targetMarkupPct: '50', floorMarkupPct: '20' },
        },
      ],
    };
    const r2 = await applyWizardPlan({
      draft: noPegNewModel,
      execution: createEmptyExecutionState(),
      activePegMicroCents: null,
      actorUserId: 'u1',
      api,
      onProgress: () => {},
    });
    expect(r2.failedItem?.key).toBe('crc:openai/gpt-4o');

    // Missing peg for selectedModel reprice rate card
    const noPegSel: WizardDraft = {
      ...createEmptyDraft(),
      selectedModels: [
        {
          modelId: 'm1',
          llmSlug: 'openai',
          modelSlug: 'gpt-4o',
          displayName: 'GPT-4o',
          mode: 'configure',
          clientRateDraft: { inUsd: '4.00', outUsd: '16.00', cacheReadUsd: '0', cacheWriteUsd: '0', targetMarkupPct: '50', floorMarkupPct: '20' },
        },
      ],
    };
    const r3 = await applyWizardPlan({
      draft: noPegSel,
      execution: createEmptyExecutionState(),
      activePegMicroCents: null,
      actorUserId: 'u1',
      api,
      onProgress: () => {},
    });
    expect(r3.failedItem?.key).toBe('crc:openai/gpt-4o');

    // Missing peg for extra pricing profile
    const noPegExtra: WizardDraft = {
      ...createEmptyDraft(),
      selectedModels: [
        {
          modelId: 'm1',
          llmSlug: 'openai',
          modelSlug: 'gpt-4o',
          displayName: 'GPT-4o',
          mode: 'reuse',
          extraRateCards: [
            {
              tempId: 'ex1',
              slug: 'batch-tier',
              rate: { inUsd: '2.00', outUsd: '8.00', cacheReadUsd: '0', cacheWriteUsd: '0', targetMarkupPct: '50', floorMarkupPct: '20' },
            },
          ],
        },
      ],
    };
    const r4 = await applyWizardPlan({
      draft: noPegExtra,
      execution: createEmptyExecutionState(),
      activePegMicroCents: null,
      actorUserId: 'u1',
      api,
      onProgress: () => {},
    });
    expect(r4.failedItem?.key).toBe('crc:openai/gpt-4o:batch-tier');

    // Missing peg for promo credit grant
    const noPegGrant: WizardDraft = {
      ...createEmptyDraft(),
      plan: { ...createEmptyDraft().plan, mode: 'skip' },
      clientAssignment: {
        ...createEmptyDraft().clientAssignment,
        enabled: true,
        mode: 'existing',
        existingOrgId: 'org-1',
        grantAmountUsd: '10.00',
      },
    };
    const r5 = await applyWizardPlan({
      draft: noPegGrant,
      execution: createEmptyExecutionState(),
      activePegMicroCents: null,
      actorUserId: 'u1',
      api,
      onProgress: () => {},
    });
    expect(r5.failedItem?.key).toBe('grant');
  });

  it('creates and publishes extra pricing profiles on a reused model and honors custom rateCardSlug on new models', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      newModels: [
        {
          tempId: 'nm-chat',
          llmMode: 'existing',
          llmSlug: 'openai',
          llmDisplayName: 'OpenAI',
          modelSlug: 'gpt-5-mini',
          modelDisplayName: 'GPT-5 Mini',
          providerCost: { inUsd: '0.25', outUsd: '1.00', cacheReadUsd: '0.05', cacheWriteUsd: '0.30' },
          clientRate: {
            inUsd: '0.50',
            outUsd: '2.00',
            cacheReadUsd: '0.10',
            cacheWriteUsd: '0.60',
            targetMarkupPct: '50',
            floorMarkupPct: '20',
            rateCardSlug: 'chat-gpt5-mini',
          },
        },
      ],
      selectedModels: [
        {
          modelId: 'm-opus',
          llmSlug: 'anthropic',
          modelSlug: 'claude-opus-5-6',
          displayName: 'Claude Opus 5.6',
          mode: 'reuse',
          extraRateCards: [
            {
              tempId: 'prof-doc',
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
      plan: {
        ...createEmptyDraft().plan,
        mode: 'skip',
      },
    };
    const { api } = makeMockApi();
    const res = await applyWizardPlan({
      draft,
      execution: createEmptyExecutionState(),
      activePegMicroCents: '1000000',
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: () => {},
    });
    expect(res.failedItem).toBeUndefined();
    expect(api.createCreditRateCard).toHaveBeenCalledTimes(2);
    expect(api.createCreditRateCard).toHaveBeenCalledWith(
      expect.objectContaining({ slug: 'chat-gpt5-mini', version: '1.0', modelSlug: 'gpt-5-mini' }),
    );
    expect(api.createCreditRateCard).toHaveBeenCalledWith(
      expect.objectContaining({ slug: 'doc-agent-opus', version: '1.0', modelSlug: 'claude-opus-5-6' }),
    );
    expect(api.publishCreditRateCard).toHaveBeenCalledTimes(2);
  });

  it('encodes $0.00 unsupported cache write rate as UNBILLED_TOKENS_PER_CREDIT (2_000_000_000)', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      selectedModels: [
        {
          modelId: 'm-gem',
          llmSlug: 'google',
          modelSlug: 'gemini-2-5-pro',
          displayName: 'Gemini 2.5 Pro',
          mode: 'configure',
          clientRateDraft: {
            inUsd: '1.88',
            outUsd: '15.00',
            cacheReadUsd: '0.47',
            cacheWriteUsd: '0.00',
            targetMarkupPct: '50',
            floorMarkupPct: '20',
          },
        },
      ],
      plan: {
        ...createEmptyDraft().plan,
        mode: 'skip',
      },
    };
    const { api } = makeMockApi();
    const res = await applyWizardPlan({
      draft,
      execution: createEmptyExecutionState(),
      activePegMicroCents: '1000000',
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: () => {},
    });
    expect(res.failedItem).toBeUndefined();
    expect(api.createCreditRateCard).toHaveBeenCalledWith(
      expect.objectContaining({
        llmSlug: 'google',
        modelSlug: 'gemini-2-5-pro',
        cacheWritePerCredit: 2_000_000_000,
      }),
    );
  });

  it('scales PER_UNIT and GRADUATED meter prices (including 4 decimals) and omits includedQuantity for GRADUATED', async () => {
    const draft: WizardDraft = {
      ...createEmptyDraft(),
      newMeters: [
        {
          tempId: 'mtr-per',
          slug: 'webhooks',
          displayName: 'Webhooks',
          unit: 'event',
          aggregation: MeterAggregationENUM.SUM,
          pricingModel: PricingModelENUM.PER_UNIT,
          pricePerUnits: 1000,
          unitPriceUsd: '5.00',
          packageSize: '',
          includedQuantity: '',
          minChargeUsd: '',
          maxChargeUsd: '',
          tiers: [],
        },
        {
          tempId: 'mtr-per-sub',
          slug: 'requests',
          displayName: 'Requests',
          unit: 'req',
          aggregation: MeterAggregationENUM.SUM,
          pricingModel: PricingModelENUM.PER_UNIT,
          pricePerUnits: 1,
          unitPriceUsd: '0.005',
          packageSize: '',
          includedQuantity: '',
          minChargeUsd: '',
          maxChargeUsd: '',
          tiers: [],
        },
        {
          tempId: 'mtr-grad',
          slug: 'api-calls',
          displayName: 'API Calls',
          unit: 'call',
          aggregation: MeterAggregationENUM.SUM,
          pricingModel: PricingModelENUM.GRADUATED,
          pricePerUnits: 1,
          unitPriceUsd: '0.00',
          packageSize: '',
          includedQuantity: '1000',
          minChargeUsd: '',
          maxChargeUsd: '',
          tiers: [
            { upToUnits: '1000', unitPriceUsd: '0.00', flatFeeUsd: '' },
            { upToUnits: '10000', unitPriceUsd: '0.01', flatFeeUsd: '' },
            { upToUnits: '', unitPriceUsd: '0.005', flatFeeUsd: '' },
          ],
        },
      ],
      plan: {
        ...createEmptyDraft().plan,
        mode: 'skip',
      },
    };
    const { api } = makeMockApi();
    const res = await applyWizardPlan({
      draft,
      execution: createEmptyExecutionState(),
      activePegMicroCents: '1000000',
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: () => {},
    });
    expect(res.failedItem).toBeUndefined();
    expect(api.createMeterRateCard).toHaveBeenCalledWith(
      'meter-webhooks',
      expect.objectContaining({
        pricingModel: PricingModelENUM.PER_UNIT,
        unitPriceMicroCents: '500000',
      }),
    );
    expect(api.createMeterRateCard).toHaveBeenCalledWith(
      'meter-requests',
      expect.objectContaining({
        pricingModel: PricingModelENUM.PER_UNIT,
        unitPriceMicroCents: '500000',
      }),
    );
    const gradCall = vi
      .mocked(api.createMeterRateCard)
      .mock.calls.find(([id]) => id === 'meter-api-calls');
    expect(gradCall?.[1]).toMatchObject({
      pricingModel: PricingModelENUM.GRADUATED,
      unitPriceMicroCents: '0',
      tiers: [
        { upToUnitsMicro: '1000000000', unitPriceMicroCents: '0' },
        { upToUnitsMicro: '10000000000', unitPriceMicroCents: '1000000' },
        { upToUnitsMicro: null, unitPriceMicroCents: '500000' },
      ],
    });
    expect(gradCall?.[1]).not.toHaveProperty('includedQuantity');
  });

  it('rejects invalid pricePerUnits instead of silently falling back to 1 (1,000,000x risk)', async () => {
    for (const bad of [0, 1.5, 2_000_000]) {
      const draft = {
        ...createEmptyDraft(),
        newMeters: [
          {
            tempId: 'm-bad',
            slug: 'api-calls',
            displayName: 'API Calls',
            unit: 'call',
            aggregation: MeterAggregationENUM.SUM,
            pricingModel: PricingModelENUM.PER_UNIT,
            unitPriceUsd: '5.00',
            pricePerUnits: bad,
            packageSize: '',
            includedQuantity: '',
            minChargeUsd: '',
            maxChargeUsd: '',
            tiers: [],
          },
        ],
        plan: { ...createEmptyDraft().plan, mode: 'skip' as const },
      };
      const { api } = makeMockApi();
      const res = await applyWizardPlan({
        draft,
        execution: createEmptyExecutionState(),
        activePegMicroCents: '1000000',
        actorUserId: '00000000-0000-4000-8000-000000000001',
        api,
        onProgress: () => {},
      });
      expect(res.failedItem?.error).toMatch(/Invalid price-per-units/);
      expect(api.createMeterRateCard).not.toHaveBeenCalled();
    }
  });

  it('skips all AI API calls and allowedModels when aiEnabled is false even with populated AI draft fields', async () => {
    const empty = createEmptyDraft();
    expect(isAiEnabled(empty)).toBe(false);
    expect(isAiEnabled({ ...empty, aiEnabled: true })).toBe(true);
    expect(
      isAiEnabled({
        ...empty,
        newProviders: [{ slug: 'p', displayName: 'P' }],
      }),
    ).toBe(true);

    const draft: WizardDraft = {
      ...empty,
      aiEnabled: false,
      saveAllowedModels: true,
      newProviders: [{ slug: 'bedrock', displayName: 'AWS Bedrock' }],
      selectedModels: [
        {
          modelId: 'm-1',
          llmSlug: 'anthropic',
          modelSlug: 'claude-opus-5-6',
          displayName: 'Claude Opus 5.6',
          mode: 'reprice',
          providerCostDraft: { inUsd: '5.00', outUsd: '10.00', cacheReadUsd: '1.00', cacheWriteUsd: '6.25' },
          clientRateDraft: { inUsd: '10.00', outUsd: '20.00', cacheReadUsd: '2.00', cacheWriteUsd: '12.50', targetMarkupPct: '50', floorMarkupPct: '20' },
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
      plan: {
        ...empty.plan,
        mode: 'create',
        slug: 'non-ai-plan',
        name: 'Non-AI Plan',
        includeCreditDefaults: false,
      },
    };

    expect(isAiEnabled(draft)).toBe(false);
    expect(buildAllowedModelsValue(draft)).toBe('');
    expect(effectivePlanAllowedModelsMode(draft)).toBe('none');

    const { api } = makeMockApi();
    const res = await applyWizardPlan({
      draft,
      execution: createEmptyExecutionState(),
      activePegMicroCents: '1000000',
      actorUserId: '00000000-0000-4000-8000-000000000001',
      api,
      onProgress: () => {},
    });

    expect(res.failedItem).toBeUndefined();
    expect(api.createLlm).not.toHaveBeenCalled();
    expect(api.createModel).not.toHaveBeenCalled();
    expect(api.setModelPrice).not.toHaveBeenCalled();
    expect(api.createCreditRateCard).not.toHaveBeenCalled();
    expect(api.publishCreditRateCard).not.toHaveBeenCalled();
    expect(api.createPlan).toHaveBeenCalledWith(
      expect.objectContaining({
        slug: 'non-ai-plan',
        entitlements: {},
      }),
    );
  });
});
