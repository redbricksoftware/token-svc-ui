import { NavLink, Navigate, Route, Routes, useParams } from 'react-router';
import { useTokenSvcOrg } from '../../../../../hooks/admin/useTokenSvcOrg';
import { OverviewSubTab } from './OverviewSubTab';
import { KeysSubTab } from './KeysSubTab';
import { WebhooksSubTab } from './WebhooksSubTab';
import { CreditsSubTab } from './CreditsSubTab';
import { UsageSubTab } from './UsageSubTab';
import { BillingExportsSubTab } from './BillingExportsSubTab';
import { Card } from '../../../../shared/ui/Card';
import { STRINGS } from '../../../../../strings';

function OrgDetailContent({ id, basePath }: { id: string; basePath: string }) {
  const org = useTokenSvcOrg(id);
  const subTabs = [
    { id: 'overview', label: STRINGS.nav.overview },
    { id: 'keys', label: STRINGS.nav.keys },
    { id: 'webhooks', label: STRINGS.nav.webhooks },
    { id: 'credits', label: STRINGS.nav.credits },
    { id: 'usage', label: STRINGS.nav.usage },
    { id: 'billing', label: STRINGS.nav.billing },
  ] as const;

  return (
    <div>
      <h2 className="mb-2 text-xl font-semibold">{org.data?.name ?? '…'}</h2>
      <nav
        className="mb-4 flex gap-1 border-b border-zinc-200"
        aria-label={STRINGS.nav.orgSectionsLabel}
      >
        {subTabs.map((t) => (
          <NavLink
            key={t.id}
            to={`${basePath}/${id}/${t.id}`}
            className={({ isActive }) =>
              `px-3 py-2 text-sm ${isActive ? 'border-b-2 border-blue-600 text-blue-700' : 'text-zinc-700'}`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>
      <Routes>
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<OverviewSubTab orgId={id} />} />
        <Route path="keys" element={<KeysSubTab orgId={id} />} />
        <Route path="webhooks" element={<WebhooksSubTab orgId={id} />} />
        <Route path="credits" element={<CreditsSubTab orgId={id} />} />
        <Route path="usage" element={<UsageSubTab orgId={id} />} />
        <Route path="billing" element={<BillingExportsSubTab orgId={id} />} />
      </Routes>
    </div>
  );
}

export function OrgDetail({ basePath }: { basePath: string }) {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return (
      <Card>
        <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
      </Card>
    );
  }

  return <OrgDetailContent id={id} basePath={basePath} />;
}
