import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { cacheKeys } from './cacheKeys';

/**
 * Convenience invalidation hook for host apps that want to refresh token-svc
 * widgets immediately after an AI call settles, a top-up succeeds, or a plan
 * changes (complementing `refetchInterval`).
 */
export function useInvalidateTokenSvc() {
  const qc = useQueryClient();

  const invalidateAll = useCallback(
    () => qc.invalidateQueries({ queryKey: cacheKeys.all }),
    [qc],
  );

  const invalidateOrg = useCallback(
    (orgId: string) =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ['tokenSvc', 'org', orgId] }),
        qc.invalidateQueries({ queryKey: ['tokenSvc', 'admin', 'orgs', orgId] }),
      ]),
    [qc],
  );

  const invalidateAdmin = useCallback(
    () => qc.invalidateQueries({ queryKey: cacheKeys.admin.all }),
    [qc],
  );

  const invalidateCatalog = useCallback(
    () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: cacheKeys.catalog.publicLlms }),
        qc.invalidateQueries({ queryKey: cacheKeys.catalog.publicModelsPrefix }),
      ]),
    [qc],
  );

  return {
    invalidateAll,
    invalidateOrg,
    invalidateAdmin,
    invalidateCatalog,
  };
}
