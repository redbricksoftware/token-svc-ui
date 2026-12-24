import { NavLink, Navigate, Route, Routes } from 'react-router';
import { TokenSvcErrorBoundary } from '../../shared/TokenSvcErrorBoundary';
import { useTokenSvc } from '../../../provider/tokenSvcContext';
import { OrganizationsTab } from './OrganizationsTab';
import { CatalogTab } from './CatalogTab';
import { BillingExportsTab } from './BillingExportsTab';
import { SystemTab } from './SystemTab';
import { STRINGS } from '../../../strings';

export interface AdminConsoleProps {
  basePath: string;
  className?: string;
}

const TOP_TABS = [
  { id: 'orgs', label: STRINGS.nav.organizations },
  { id: 'catalog', label: STRINGS.nav.catalog },
  { id: 'billing-exports', label: STRINGS.nav.billingExports },
  { id: 'system', label: STRINGS.nav.system },
] as const;

export function AdminConsole({ basePath, className }: AdminConsoleProps) {
  const { config } = useTokenSvc();
  return (
    <TokenSvcErrorBoundary onError={config.onError}>
      <div className={className}>
        <nav aria-label={STRINGS.nav.adminNavLabel} className="mb-4 flex border-b border-zinc-200">
          {TOP_TABS.map((t) => (
            <NavLink
              key={t.id}
              to={`${basePath}/${t.id}`}
              className={({ isActive }) =>
                `px-4 py-2 text-sm font-medium ${isActive ? 'border-b-2 border-blue-600 text-blue-700' : 'text-zinc-700'}`
              }
            >
              {t.label}
            </NavLink>
          ))}
        </nav>

        <Routes>
          <Route index element={<Navigate to="orgs" replace />} />
          <Route path="orgs/*" element={<OrganizationsTab basePath={`${basePath}/orgs`} />} />
          <Route path="catalog/*" element={<CatalogTab basePath={`${basePath}/catalog`} />} />
          <Route path="billing-exports" element={<BillingExportsTab />} />
          <Route path="system" element={<SystemTab />} />
        </Routes>
      </div>
    </TokenSvcErrorBoundary>
  );
}
