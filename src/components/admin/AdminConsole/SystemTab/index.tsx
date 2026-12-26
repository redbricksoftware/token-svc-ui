import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTokenSvc } from '../../../../provider/tokenSvcContext';
import { useCrossOrgRatingSummary } from '../../../../hooks/admin/useMeterAnalytics';
import { centsToUsdDisplay } from '../../../../money/usdConfig';
import { periodBoundsUtc } from '../../../../period/periodBoundsUtc';
import { Card, CardTitle } from '../../../shared/ui/Card';
import { AiSettingsPanel } from '../../../ai/AiSettingsPanel';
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
  const defaultRange = useMemo(() => {
    const { start, end } = periodBoundsUtc('month', new Date());
    return { from: start.toISOString(), to: end.toISOString() };
  }, []);
  const [from, setFrom] = useState(defaultRange.from);
  const [to, setTo] = useState(defaultRange.to);
  const crossOrg = useCrossOrgRatingSummary({ from, to, onlyActive: true });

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
      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <CardTitle>{STRINGS.system.crossOrgRatingTitle}</CardTitle>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label>
              {STRINGS.fields.from}
              <input
                aria-label="Cross-org from"
                className="ml-1 box-border h-8 w-56 rounded-md border border-zinc-300 px-2"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </label>
            <label>
              {STRINGS.fields.to}
              <input
                aria-label="Cross-org to"
                className="ml-1 box-border h-8 w-56 rounded-md border border-zinc-300 px-2"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </label>
          </div>
        </div>
        {crossOrg.isPending && <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>}
        {crossOrg.isError && <p role="alert" className="text-sm text-red-700">{STRINGS.state.networkError}</p>}
        {!crossOrg.isPending && !crossOrg.isError && crossOrg.data && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-4 text-xs text-zinc-600">
              <span>
                {STRINGS.fields.total}: <strong className="text-zinc-900">{centsToUsdDisplay(crossOrg.data.totalCents)}</strong>
              </span>
              <span>Orgs: {crossOrg.data.orgCount}</span>
              <span>LLM: {centsToUsdDisplay(crossOrg.data.llmTotalCents)}</span>
              <span>Meters: {centsToUsdDisplay(crossOrg.data.meterTotalCents)}</span>
              <span>Fees: {centsToUsdDisplay(crossOrg.data.feeTotalCents)}</span>
            </div>
            {crossOrg.data.orgs.length === 0 ? (
              <p className="text-sm text-zinc-500">No organizations in this period.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase text-zinc-500">
                  <tr>
                    <th scope="col">{STRINGS.fields.org}</th>
                    <th scope="col" className="text-right">LLM</th>
                    <th scope="col" className="text-right">Meters</th>
                    <th scope="col" className="text-right">Fees</th>
                    <th scope="col" className="text-right">{STRINGS.fields.total}</th>
                  </tr>
                </thead>
                <tbody>
                  {crossOrg.data.orgs.map((row) => (
                    <tr key={row.orgId} className="border-t border-zinc-200">
                      <td className="py-1 font-medium">{row.orgName}</td>
                      <td className="text-right">{centsToUsdDisplay(row.llmTotalCents)}</td>
                      <td className="text-right">{centsToUsdDisplay(row.meterTotalCents)}</td>
                      <td className="text-right">{centsToUsdDisplay(row.feeTotalCents)}</td>
                      <td className="text-right font-medium">{centsToUsdDisplay(row.totalCents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </Card>
      <Card>
        <AiSettingsPanel className="space-y-4" />
      </Card>
    </div>
  );
}
