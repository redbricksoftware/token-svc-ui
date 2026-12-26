import { NavLink, Navigate, Route, Routes } from 'react-router';
import { LlmsView } from './LlmsView';
import { ModelsView } from './ModelsView';
import { ModelDetailView } from './ModelDetailView';
import { FeaturesView } from './FeaturesView';
import { DiscountsView } from './DiscountsView';
import { STRINGS } from '../../../../strings';

export function CatalogTab({ basePath }: { basePath: string }) {
  return (
    <div>
      <nav className="mb-4 flex gap-2 border-b border-zinc-200" aria-label={STRINGS.nav.catalogSectionsLabel}>
        <NavLink
          to={`${basePath}/llms`}
          className={({ isActive }) => `px-3 py-2 text-sm ${isActive ? 'border-b-2 border-blue-600' : ''}`}
        >{STRINGS.catalog.llmsTitle}</NavLink>
        <NavLink
          to={`${basePath}/models`}
          className={({ isActive }) => `px-3 py-2 text-sm ${isActive ? 'border-b-2 border-blue-600' : ''}`}
        >{STRINGS.catalog.modelsTitle}</NavLink>
        <NavLink
          to={`${basePath}/features`}
          className={({ isActive }) => `px-3 py-2 text-sm ${isActive ? 'border-b-2 border-blue-600' : ''}`}
        >Features</NavLink>
        <NavLink
          to={`${basePath}/discounts`}
          className={({ isActive }) => `px-3 py-2 text-sm ${isActive ? 'border-b-2 border-blue-600' : ''}`}
        >Discounts</NavLink>
      </nav>
      <Routes>
        <Route index element={<Navigate to="models" replace />} />
        <Route path="llms" element={<LlmsView />} />
        <Route path="models" element={<ModelsView basePath={basePath} />} />
        <Route path="models/:modelId" element={<ModelDetailView />} />
        <Route path="features" element={<FeaturesView />} />
        <Route path="discounts" element={<DiscountsView />} />
      </Routes>
    </div>
  );
}
