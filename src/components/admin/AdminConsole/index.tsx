import { useState } from 'react';
import { NavLink, Navigate, Route, Routes } from 'react-router';
import { TokenSvcErrorBoundary } from '../../shared/TokenSvcErrorBoundary';
import { useTokenSvc } from '../../../provider/tokenSvcContext';
import { TokenAssistantDrawer } from '../../ai/TokenAssistantDrawer';
import { OrganizationsTab } from './OrganizationsTab';
import { SetupWizard } from './SetupWizard';
import { CatalogTab } from './CatalogTab';
import { MetersTab } from './MetersTab';
import { PlansTab } from './PlansTab';
import { CreditPricingTab } from './CreditPricingTab';
import { BillingTargetsTab } from './BillingTargetsTab';
import { BillingExportsTab } from './BillingExportsTab';
import { SystemTab } from './SystemTab';
import { STRINGS } from '../../../strings';

export interface AdminConsoleProps {
  basePath: string;
  className?: string;
}

export function AdminConsole({ basePath, className }: AdminConsoleProps) {
  const { config } = useTokenSvc();
  const [copilotOpen, setCopilotOpen] = useState(false);
  const topTabs = [
    { id: 'wizard', label: STRINGS.nav.wizard },
    { id: 'orgs', label: STRINGS.nav.organizations },
    { id: 'catalog', label: STRINGS.nav.catalog },
    { id: 'meters', label: STRINGS.nav.meters },
    { id: 'plans', label: STRINGS.nav.plans },
    { id: 'credit-pricing', label: STRINGS.nav.creditPricing },
    { id: 'billing-targets', label: STRINGS.nav.billingTargets },
    { id: 'billing-exports', label: STRINGS.nav.billingExports },
    { id: 'system', label: STRINGS.nav.system },
  ] as const;

  return (
    <TokenSvcErrorBoundary onError={config.onError}>
      <div className={className ? `tsui-console pb-20 text-zinc-900 dark:text-zinc-100 ${className}` : 'tsui-console pb-20 text-zinc-900 dark:text-zinc-100'}>
        <nav aria-label={STRINGS.nav.adminNavLabel} className="mb-4 flex flex-wrap border-b border-zinc-200 dark:border-zinc-700">
          {topTabs.map((t) => (
            <NavLink
              key={t.id}
              to={`${basePath}/${t.id}`}
              className={({ isActive }) =>
                `px-4 py-2 text-sm font-medium no-underline ${isActive ? 'border-b-2 border-blue-600 text-blue-700 dark:border-blue-400 dark:text-blue-400' : 'text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100'}`
              }
            >
              {t.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => setCopilotOpen(true)}
            className="ml-auto self-center rounded-md px-3 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-zinc-800"
          >
            AI Copilot
          </button>
        </nav>

        <Routes>
          <Route index element={<Navigate to="orgs" replace />} />
          <Route path="wizard" element={<SetupWizard basePath={basePath} />} />
          <Route path="orgs/*" element={<OrganizationsTab basePath={`${basePath}/orgs`} />} />
          <Route path="catalog/*" element={<CatalogTab basePath={`${basePath}/catalog`} />} />
          <Route path="meters" element={<MetersTab />} />
          <Route path="plans" element={<PlansTab />} />
          <Route path="credit-pricing" element={<CreditPricingTab />} />
          <Route path="billing-targets" element={<BillingTargetsTab />} />
          <Route path="billing-exports" element={<BillingExportsTab />} />
          <Route path="system" element={<SystemTab />} />
          <Route path="*" element={<Navigate to="orgs" replace />} />
        </Routes>
      </div>
      <TokenAssistantDrawer mode="admin" open={copilotOpen} onClose={() => setCopilotOpen(false)} />
    </TokenSvcErrorBoundary>
  );
}
