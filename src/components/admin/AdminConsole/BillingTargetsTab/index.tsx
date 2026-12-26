import { useMemo, useState, type FormEvent } from 'react';
import {
  useBillingSubmissionsInfinite,
  useBillingTargets,
  useCreateBillingTarget,
  useDeleteBillingTarget,
  useDownloadSubmissionCsv,
  usePreviewBillingTarget,
  useReplayBillingSubmission,
  useSubmitBillingTarget,
  useUpdateBillingTarget,
} from '../../../../hooks/admin/useBillingTargets';
import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';
import { centsToUsdDisplay } from '../../../../money/usdConfig';
import { periodBoundsUtc } from '../../../../period/periodBoundsUtc';
import {
  BillingTargetCadenceENUM,
  BillingTargetTypeENUM,
  type BillingTargetConfigDTO,
  type BillingTargetDTO,
} from '../../../../types';
import { LoadMore } from '../../../shared/LoadMore';
import { Card, CardTitle } from '../../../shared/ui/Card';
import { Button } from '../../../shared/ui/Button';
import { STRINGS } from '../../../../strings';
import { TargetConfigBuilder, defaultConfigForType } from './TargetConfigBuilder';

function sanitizeConfigForEdit(config: BillingTargetConfigDTO): BillingTargetConfigDTO {
  if (config.type === 'HTTP_MAPPED') {
    const next = { ...config };
    const isRedacted = next.authSecret === '[REDACTED]';
    if (isRedacted || (next.authType ?? 'NONE') === 'NONE') {
      delete next.authSecret;
    }
    if ((next.authType ?? 'NONE') === 'NONE') {
      next.authSecretConfigured = false;
    } else if (isRedacted) {
      next.authSecretConfigured = true;
    }
    return next;
  }
  if (config.type === 'STRIPE') {
    const next = { ...config };
    if (next.apiKey === '[REDACTED]') {
      delete next.apiKey;
      next.apiKeyConfigured = true;
    }
    return next;
  }
  return config;
}

function stripBlankSecrets(config: BillingTargetConfigDTO): BillingTargetConfigDTO {
  if (config.type === 'HTTP_MAPPED') {
    const next = { ...config };
    if ((next.authType ?? 'NONE') === 'NONE' || !next.authSecret?.trim() || next.authSecret === '[REDACTED]') {
      delete next.authSecret;
    }
    return next;
  }
  if (config.type === 'STRIPE') {
    const next = { ...config };
    if (!next.apiKey?.trim() || next.apiKey === '[REDACTED]') delete next.apiKey;
    return next;
  }
  return config;
}

export function BillingTargetsTab() {
  const targets = useBillingTargets();
  const submissions = useBillingSubmissionsInfinite();
  const createTarget = useCreateBillingTarget();
  const updateTarget = useUpdateBillingTarget();
  const deleteTarget = useDeleteBillingTarget();
  const downloadCsv = useDownloadSubmissionCsv();
  const preview = usePreviewBillingTarget();
  const submit = useSubmitBillingTarget();
  const replay = useReplayBillingSubmission();

  const defaultBounds = useMemo(() => periodBoundsUtc('month', new Date()), []);
  const [editingTargetId, setEditingTargetId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState<BillingTargetTypeENUM>(BillingTargetTypeENUM.CSV_TEMPLATE);
  const [cadence, setCadence] = useState<BillingTargetCadenceENUM>(BillingTargetCadenceENUM.MONTHLY);
  const [orgId, setOrgId] = useState('');
  const [config, setConfig] = useState<BillingTargetConfigDTO>(() =>
    defaultConfigForType(BillingTargetTypeENUM.CSV_TEMPLATE),
  );
  const [rawMode, setRawMode] = useState(false);
  const [configJson, setConfigJson] = useState(() =>
    JSON.stringify(defaultConfigForType(BillingTargetTypeENUM.CSV_TEMPLATE), null, 2),
  );
  const [inspectedSubmissionId, setInspectedSubmissionId] = useState<string | null>(null);
  const [runOrgId, setRunOrgId] = useState('');
  const [runFrom, setRunFrom] = useState(defaultBounds.start.toISOString());
  const [runTo, setRunTo] = useState(defaultBounds.end.toISOString());
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setEditingTargetId(null);
    setName('');
    setType(BillingTargetTypeENUM.CSV_TEMPLATE);
    setCadence(BillingTargetCadenceENUM.MONTHLY);
    setOrgId('');
    const initial = defaultConfigForType(BillingTargetTypeENUM.CSV_TEMPLATE);
    setConfig(initial);
    setConfigJson(JSON.stringify(initial, null, 2));
    setRawMode(false);
    setError(null);
  }

  function startEdit(target: BillingTargetDTO) {
    const sanitized = sanitizeConfigForEdit(target.config);
    setEditingTargetId(target.id);
    setName(target.name);
    setType(target.type);
    setCadence(target.cadence);
    setOrgId(target.orgId ?? '');
    setConfig(sanitized);
    setConfigJson(JSON.stringify(sanitized, null, 2));
    setRawMode(false);
    setError(null);
  }

  function handleConfigChange(next: BillingTargetConfigDTO) {
    setConfig(next);
    setConfigJson(JSON.stringify(next, null, 2));
  }

  function handleToggleRawMode() {
    setError(null);
    if (!rawMode) {
      setConfigJson(JSON.stringify(config, null, 2));
      setRawMode(true);
      return;
    }
    try {
      const parsed = JSON.parse(configJson) as BillingTargetConfigDTO;
      setConfig(parsed);
      setRawMode(false);
    } catch {
      setError('Invalid config JSON');
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    let parsed: BillingTargetConfigDTO = config;
    if (rawMode) {
      try {
        parsed = JSON.parse(configJson) as BillingTargetConfigDTO;
      } catch {
        setError('Invalid config JSON');
        return;
      }
    }
    try {
      if (editingTargetId) {
        await updateTarget.mutateAsync({
          id: editingTargetId,
          body: {
            name: name.trim(),
            cadence,
            config: stripBlankSecrets(parsed),
          },
        });
        resetForm();
      } else {
        await createTarget.mutateAsync({
          name: name.trim(),
          type,
          cadence,
          orgId: orgId.trim() || null,
          config: parsed,
        });
        setName('');
      }
    } catch (err) {
      setError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  const targetRows = targets.data?.items ?? [];
  const submissionRows = submissions.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{STRINGS.targets.title}</CardTitle>
        <form className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2" onSubmit={(e) => void handleSubmit(e)}>
          <label className="block text-xs">
            {STRINGS.fields.name}
            <input required className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="block text-xs">
            {STRINGS.targets.orgId}
            <input
              disabled={editingTargetId !== null}
              className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm disabled:bg-zinc-100"
              value={orgId}
              onChange={(e) => setOrgId(e.target.value)}
            />
          </label>
          <label className="block text-xs">
            {STRINGS.targets.type}
            <select
              disabled={editingTargetId !== null}
              className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm disabled:bg-zinc-100"
              value={type}
              onChange={(e) => {
                const next = e.target.value as BillingTargetTypeENUM;
                setType(next);
                handleConfigChange(defaultConfigForType(next));
              }}
            >
              {Object.values(BillingTargetTypeENUM).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="block text-xs">
            {STRINGS.targets.cadence}
            <select className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm" value={cadence} onChange={(e) => setCadence(e.target.value as BillingTargetCadenceENUM)}>
              {Object.values(BillingTargetCadenceENUM).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <div className="space-y-2 sm:col-span-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-700">{STRINGS.targets.configJson}</span>
              <Button type="button" size="sm" variant="ghost" onClick={handleToggleRawMode}>
                {rawMode ? STRINGS.targets.visualBuilder : STRINGS.targets.rawJson}
              </Button>
            </div>
            {rawMode ? (
              <textarea
                aria-label={STRINGS.targets.configJson}
                className="mt-1 block h-32 w-full rounded-md border border-zinc-300 p-2 font-mono text-xs"
                value={configJson}
                onChange={(e) => setConfigJson(e.target.value)}
              />
            ) : (
              <TargetConfigBuilder config={config} onChange={handleConfigChange} />
            )}
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <Button type="submit" disabled={createTarget.isPending || updateTarget.isPending}>
              {editingTargetId ? STRINGS.targets.saveChanges : STRINGS.targets.createTarget}
            </Button>
            {editingTargetId && (
              <Button type="button" variant="secondary" onClick={resetForm}>
                {STRINGS.targets.cancelEdit}
              </Button>
            )}
          </div>
        </form>
        {error && <p role="alert" className="mb-2 text-sm text-red-700">{error}</p>}

        <div className="mb-3 flex flex-wrap items-end gap-2 text-xs">
          <label className="block">
            <span className="mb-1 block text-zinc-500">{STRINGS.targets.orgId} (preview / submit)</span>
            <input
              aria-label={STRINGS.targets.orgId}
              placeholder="Org UUID for preview/submit"
              className="box-border h-8 w-72 rounded-md border border-zinc-300 px-2 font-mono"
              value={runOrgId}
              onChange={(e) => setRunOrgId(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-zinc-500">{STRINGS.fields.from}</span>
            <input
              aria-label={STRINGS.fields.from}
              className="box-border h-8 w-56 rounded-md border border-zinc-300 px-2 font-mono"
              value={runFrom}
              onChange={(e) => setRunFrom(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-zinc-500">{STRINGS.fields.to}</span>
            <input
              aria-label={STRINGS.fields.to}
              className="box-border h-8 w-56 rounded-md border border-zinc-300 px-2 font-mono"
              value={runTo}
              onChange={(e) => setRunTo(e.target.value)}
            />
          </label>
        </div>

        {targets.isError ? (
          <p role="alert" className="text-sm text-red-700">
            {parseTokenSvcError(targets.error).message || STRINGS.state.networkError}
          </p>
        ) : targetRows.length === 0 ? (
          <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th scope="col">{STRINGS.fields.name}</th>
                <th scope="col">{STRINGS.targets.type}</th>
                <th scope="col">{STRINGS.targets.cadence}</th>
                <th scope="col">{STRINGS.fields.status}</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {targetRows.map((t) => (
                <tr key={t.id} className="border-t border-zinc-200">
                  <td className="py-1 font-medium">{t.name}</td>
                  <td>{t.type}</td>
                  <td>{t.cadence}</td>
                  <td>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        t.isActive ? 'bg-green-100 text-green-800' : 'bg-zinc-200 text-zinc-700'
                      }`}
                    >
                      {t.isActive ? STRINGS.fields.active : STRINGS.fields.inactive}
                    </span>
                  </td>
                  <td className="py-1 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1">
                      <Button size="sm" variant="ghost" type="button" onClick={() => startEdit(t)}>
                        {STRINGS.targets.editTarget}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        type="button"
                        onClick={() =>
                          void updateTarget.mutateAsync({ id: t.id, body: { isActive: !t.isActive } })
                        }
                      >
                        {t.isActive ? STRINGS.targets.deactivate : STRINGS.targets.activate}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        type="button"
                        disabled={!runOrgId.trim() && !t.orgId}
                        title={!runOrgId.trim() && !t.orgId ? 'Enter an Org UUID above to preview or submit' : undefined}
                        onClick={() =>
                          void preview.mutateAsync({
                            id: t.id,
                            body: { orgId: runOrgId.trim() || t.orgId || '', from: runFrom, to: runTo },
                          })
                        }
                      >
                        {STRINGS.targets.preview}
                      </Button>
                      <Button
                        size="sm"
                        type="button"
                        disabled={!runOrgId.trim() && !t.orgId}
                        title={!runOrgId.trim() && !t.orgId ? 'Enter an Org UUID above to preview or submit' : undefined}
                        onClick={() =>
                          void submit.mutateAsync({
                            id: t.id,
                            body: { orgId: runOrgId.trim() || t.orgId || '', from: runFrom, to: runTo },
                          })
                        }
                      >
                        {STRINGS.targets.submit}
                      </Button>
                      <Button size="sm" variant="danger" type="button" onClick={() => void deleteTarget.mutateAsync(t.id)}>
                        {STRINGS.cta.delete}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}

        {preview.data && (
          <pre className="mt-3 max-h-60 overflow-auto rounded bg-zinc-900 p-3 text-xs text-zinc-100">
            {preview.data.output}
          </pre>
        )}
      </Card>

      <Card>
        <CardTitle>{STRINGS.targets.submissionsTitle}</CardTitle>
        {submissionRows.length === 0 ? (
          <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th scope="col">{STRINGS.fields.status}</th>
                <th scope="col">{STRINGS.targets.externalRef}</th>
                <th scope="col" className="text-right">{STRINGS.targets.lines}</th>
                <th scope="col" className="text-right">{STRINGS.fields.total}</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {submissionRows.map((s) => {
                const isInspected = inspectedSubmissionId === s.id;
                const hasOutput = Boolean(s.outputPreview || s.lastError);
                return (
                  <tr key={s.id} className="border-t border-zinc-200 align-top">
                    <td className="py-1">{s.status}</td>
                    <td>{s.externalRef ?? '—'}</td>
                    <td className="text-right">{s.lineCount}</td>
                    <td className="text-right">{centsToUsdDisplay(s.totalCents)}</td>
                    <td className="py-1 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1">
                        {hasOutput && (
                          <Button
                            size="sm"
                            variant="ghost"
                            type="button"
                            onClick={() => setInspectedSubmissionId(isInspected ? null : s.id)}
                          >
                            {isInspected ? STRINGS.targets.hideOutput : STRINGS.targets.inspect}
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          type="button"
                          onClick={() => void downloadCsv.mutateAsync({ submissionId: s.id })}
                        >
                          {STRINGS.targets.downloadCsv}
                        </Button>
                        <Button size="sm" variant="ghost" type="button" onClick={() => void replay.mutateAsync(s.id)}>
                          {STRINGS.targets.replay}
                        </Button>
                      </div>
                      {isInspected && (
                        <div className="mt-2 text-left">
                          {s.lastError && (
                            <p role="alert" className="mb-1 rounded bg-red-50 px-2 py-1 text-xs text-red-700">
                              {s.lastError}
                            </p>
                          )}
                          {s.outputPreview && (
                            <pre className="max-h-48 overflow-auto rounded bg-zinc-900 p-2 text-xs text-zinc-100">
                              {s.outputPreview}
                            </pre>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        )}
        <LoadMore query={submissions} />
      </Card>
    </div>
  );
}
