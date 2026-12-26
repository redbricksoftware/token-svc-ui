import { describe, it, expect } from 'vitest';
import { cacheKeys } from '../../src/hooks/cacheKeys';

describe('cacheKeys', () => {
  it('every key starts with "tokenSvc"', () => {
    const samples = [
      cacheKeys.admin.orgs,
      cacheKeys.admin.org('x'),
      cacheKeys.admin.orgTree('x'),
      cacheKeys.admin.orgDescendants('x'),
      cacheKeys.admin.orgEncryptionKey('x'),
      cacheKeys.admin.apiKeys('x'),
      cacheKeys.admin.webhooks('x'),
      cacheKeys.admin.usage('x', { from: 'a', to: 'b' }),
      cacheKeys.admin.catalog.llms,
      cacheKeys.admin.catalog.models(),
      cacheKeys.admin.billingExports,
      cacheKeys.org.creditBalance('x'),
      cacheKeys.org.creditEstimate('x', { llm: 'a', model: 'b', estimateHash: 'h' }),
      cacheKeys.org.usage('x', { from: 'a', to: 'b' }),
      cacheKeys.catalog.publicLlms,
      cacheKeys.catalog.publicModels(),
    ];
    for (const k of samples) {
      expect(k[0]).toBe('tokenSvc');
    }
  });

  it('admin and catalog keys do not collide for catalog/llms', () => {
    expect(cacheKeys.admin.catalog.llms).not.toEqual(cacheKeys.catalog.publicLlms);
  });
});
