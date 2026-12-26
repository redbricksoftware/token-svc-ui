import { describe, expect, it, beforeEach } from 'vitest';
import {
  deleteSavedSetup,
  deriveSetupTitle,
  loadSavedSetups,
  saveSetupSnapshot,
  savedSetupsStorageKey,
} from '../../src/components/admin/AdminConsole/SetupWizard/savedSetups';
import { createEmptyDraft } from '../../src/components/admin/AdminConsole/SetupWizard/types';

describe('savedSetups', () => {
  const baseUrl = 'http://localhost:3001';

  beforeEach(() => {
    window.localStorage.clear();
  });

  it('derives descriptive titles from plan, models, providers, meters, or fallback date', () => {
    const empty = createEmptyDraft();
    expect(deriveSetupTitle(empty)).toMatch(/^Setup \d{4}-\d{2}-\d{2}$/);

    const withPlan = { ...empty, plan: { ...empty.plan, mode: 'create' as const, name: 'Growth Plan' } };
    expect(deriveSetupTitle(withPlan)).toBe('Growth Plan');

    const withModels = {
      ...empty,
      plan: { ...empty.plan, mode: 'skip' as const },
      selectedModels: [
        { modelId: '1', llmSlug: 'openai', modelSlug: 'gpt-5', displayName: 'GPT-5', inMicroCentsPerToken: '10', outMicroCentsPerToken: '20', cacheReadMicroCentsPerToken: '0', cacheWriteMicroCentsPerToken: '0', rateCardMode: 'reuse' as const, pricingMode: 'markup' as const, markupPct: '50', floorMarkupPct: '20', customInUsd: '', customOutUsd: '', customCacheReadUsd: '', customCacheWriteUsd: '', rateCardSlug: 'default' },
      ],
    };
    expect(deriveSetupTitle(withModels as never)).toBe('Catalog setup — GPT-5');

    const withManyModels = {
      ...empty,
      plan: { ...empty.plan, mode: 'skip' as const },
      selectedModels: [
        { modelId: '1', llmSlug: 'a', modelSlug: 'm1', displayName: 'M1', mode: 'reuse' as const },
        { modelId: '2', llmSlug: 'a', modelSlug: 'm2', displayName: 'M2', mode: 'reuse' as const },
        { modelId: '3', llmSlug: 'a', modelSlug: 'm3', displayName: 'M3', mode: 'reuse' as const },
      ],
    };
    expect(deriveSetupTitle(withManyModels)).toBe('Catalog setup — M1, M2 +1');

    const withProvider = {
      ...empty,
      plan: { ...empty.plan, mode: 'skip' as const },
      newProviders: [{ slug: 'bedrock', displayName: 'AWS Bedrock' }],
    };
    expect(deriveSetupTitle(withProvider)).toBe('Provider setup — AWS Bedrock');

    const withMeter = {
      ...empty,
      plan: { ...empty.plan, mode: 'skip' as const },
      selectedMeterSlugs: ['api-calls'],
    };
    expect(deriveSetupTitle(withMeter)).toBe('Meter setup — api-calls');

    const withAiDisabled = {
      ...withModels,
      aiEnabled: false,
      newProviders: [{ slug: 'bedrock', displayName: 'AWS Bedrock' }],
      selectedMeterSlugs: ['storage'],
    };
    expect(deriveSetupTitle(withAiDisabled as never)).toBe('Meter setup — storage');
  });

  it('persists, caps at 25, deletes, and survives malformed localStorage JSON', () => {
    const draft = createEmptyDraft();
    let list = saveSetupSnapshot(baseUrl, {
      title: 'Setup 1',
      status: 'draft',
      draft,
      appliedLabels: [],
    });
    expect(list).toHaveLength(1);
    expect(loadSavedSetups(baseUrl)[0]?.title).toBe('Setup 1');

    list = deleteSavedSetup(baseUrl, list[0]!.id);
    expect(list).toHaveLength(0);

    for (let i = 0; i < 30; i++) {
      saveSetupSnapshot(baseUrl, {
        title: `S-${i}`,
        status: 'applied',
        draft,
        appliedLabels: ['done'],
      });
    }
    expect(loadSavedSetups(baseUrl)).toHaveLength(25);
    expect(loadSavedSetups(baseUrl)[0]?.title).toBe('S-29');

    window.localStorage.setItem(savedSetupsStorageKey(baseUrl), '{bad-json');
    expect(loadSavedSetups(baseUrl)).toEqual([]);
  });
});
