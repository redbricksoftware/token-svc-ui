import { useState } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router';
import { useTokenSvcOrgs } from '../../../../hooks/admin/useTokenSvcOrgs';
import { useCreateOrg } from '../../../../hooks/admin/useCreateOrg';
import { Button } from '../../../shared/ui/Button';
import { LoadMore } from '../../../shared/LoadMore';
import { Card, CardTitle } from '../../../shared/ui/Card';
import { OrgDetail } from './OrgDetail';
import { STRINGS } from '../../../../strings';
import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';

function OrgList({ basePath }: { basePath: string }) {
  const orgs = useTokenSvcOrgs();
  const create = useCreateOrg();
  const [name, setName] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const nav = useNavigate();

  return (
    <Card>
      <CardTitle>{STRINGS.nav.organizations}</CardTitle>
      <form
        className="mb-4 flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!name.trim()) return;
          setSubmitError(null);
          try {
            const o = await create.mutateAsync({ name: name.trim() });
            setName('');
            nav(`${basePath}/${o.id}`);
          } catch (err) {
            setSubmitError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
          }
        }}
      >
        <label htmlFor="new-org-name" className="sr-only">
          {STRINGS.placeholders.newOrgName}
        </label>
        <input
          id="new-org-name"
          className="h-9 flex-1 rounded-md border border-zinc-300 px-3 text-sm"
          placeholder={STRINGS.placeholders.newOrgName}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Button type="submit" disabled={create.isPending || !name.trim()}>
          {create.isPending ? STRINGS.state.loading : STRINGS.cta.create}
        </Button>
      </form>
      {submitError && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {submitError}
        </p>
      )}
      {orgs.isPending ? (
        <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>
      ) : !orgs.data ? (
        <p className="text-sm text-red-700" role="alert">
          {STRINGS.state.networkError}
        </p>
      ) : (orgs.data?.pages.flatMap((p) => p.items) ?? []).length === 0 ? (
        <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
      ) : (
        <ul className="divide-y divide-zinc-200">
          {(orgs.data?.pages.flatMap((p) => p.items) ?? []).map((o) => (
            <li key={o.id}>
              <NavLink
                to={`${basePath}/${o.id}`}
                className="flex items-center justify-between py-2 hover:underline"
              >
                <span>{o.name}</span>
                <span className="text-xs text-zinc-500">
                  {o.currency} · {o.isActive ? STRINGS.fields.active : STRINGS.fields.inactive}
                </span>
              </NavLink>
            </li>
          ))}
        </ul>
      )}
      <LoadMore query={orgs} />
    </Card>
  );
}

export function OrganizationsTab({ basePath }: { basePath: string }) {
  return (
    <Routes>
      <Route index element={<OrgList basePath={basePath} />} />
      <Route path=":id/*" element={<OrgDetail basePath={basePath} />} />
    </Routes>
  );
}
