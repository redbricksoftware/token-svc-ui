import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../../../provider/tokenSvcContext';
import { Card, CardTitle } from '../../../shared/ui/Card';
import { cacheKeys } from '../../../../hooks/cacheKeys';
import { STRINGS } from '../../../../strings';

interface AdminKeyRow {
  id: string;
  keyPrefix: string;
  name: string;
  scope: 'ADMIN';
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

interface EnvInfo {
  baseUrl: string;
  timeoutMs: number;
}

export function SystemTab() {
  const { http, routes } = useTokenSvc();
  const envUrl = routes.adminSystemEnv();

  const adminKeys = useQuery<{ items: AdminKeyRow[] }>({
    queryKey: cacheKeys.admin.system.adminKeys,
    queryFn: async () => (await http.get(routes.adminSystemAdminKeys())).data,
  });
  const envInfo = useQuery<EnvInfo>({
    enabled: envUrl !== null,
    queryKey: cacheKeys.admin.system.env,
    queryFn: async () => (await http.get(envUrl!)).data,
  });

  return (
    <div className="space-y-4">
      {envUrl !== null && (
        <Card>
          <CardTitle>{STRINGS.system.envTitle}</CardTitle>
          {envInfo.isPending && (
            <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>
          )}
          {envInfo.isError && (
            <p className="text-sm text-red-700" role="alert">{STRINGS.state.networkError}</p>
          )}
          {!envInfo.isError && envInfo.data && (
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <dt className="text-zinc-500">{STRINGS.system.tokenSvcBaseUrl}</dt>
              <dd>{envInfo.data.baseUrl}</dd>
              <dt className="text-zinc-500">{STRINGS.system.timeout}</dt>
              <dd>{envInfo.data.timeoutMs}{STRINGS.system.msUnit}</dd>
            </dl>
          )}
        </Card>
      )}
      <Card>
        <CardTitle>{STRINGS.system.adminKeysTitle}</CardTitle>
        {adminKeys.isPending && (
          <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>
        )}
        {adminKeys.isError && (
          <p className="text-sm text-red-700" role="alert">{STRINGS.state.networkError}</p>
        )}
        {!adminKeys.isError && adminKeys.data && adminKeys.data.items.length === 0 && (
          <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
        )}
        {!adminKeys.isError && adminKeys.data && adminKeys.data.items.length > 0 && (
          <ul className="divide-y divide-zinc-200">
            {adminKeys.data.items.map((k) => (
              <li key={k.id} className="py-2 text-sm">
                <code className="text-xs">{k.keyPrefix}</code> · {k.name}
                {k.lastUsedAt && (
                  <span className="ml-2 text-xs text-zinc-500">
                    {STRINGS.system.lastUsed} {k.lastUsedAt}
                  </span>
                )}
                {k.revokedAt && (
                  <span className="ml-2 text-xs text-zinc-500">{STRINGS.system.revoked}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
