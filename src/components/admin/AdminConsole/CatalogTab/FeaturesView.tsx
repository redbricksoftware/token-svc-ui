import { useState, type FormEvent } from 'react';
import {
  useCreateFeature,
  useDeleteFeature,
  useFeatures,
  useUpdateFeature,
} from '../../../../hooks/admin/useFeatures';
import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';
import {
  featureValueTypeLabel,
  formatEntitlementValue,
  isSelectFeatureType,
  type EntitlementValue,
  type FeatureDefinitionDTO,
  type FeatureValueType,
} from '../../../../types';
import { slugify } from '../../../../money/usdConfig';
import { Button } from '../../../shared/ui/Button';
import { Card, CardTitle } from '../../../shared/ui/Card';
import { STRINGS } from '../../../../strings';

function parseOptionsInput(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(',')) {
    const trimmed = part.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

function toCamelKey(name: string): string {
  const parts = slugify(name).split('-').filter(Boolean);
  if (parts.length === 0) return '';
  return parts
    .map((p, i) => (i === 0 ? p : `${p[0]!.toUpperCase()}${p.slice(1)}`))
    .join('');
}

export function FeaturesView() {
  const features = useFeatures();
  const createFeature = useCreateFeature();
  const updateFeature = useUpdateFeature();
  const deleteFeature = useDeleteFeature();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [keyEdited, setKeyEdited] = useState(false);
  const [description, setDescription] = useState('');
  const [valueType, setValueType] = useState<FeatureValueType>('boolean');
  const [optionsRaw, setOptionsRaw] = useState('');
  const [hasDefault, setHasDefault] = useState(false);
  const [defaultBool, setDefaultBool] = useState<'true' | 'false'>('false');
  const [defaultStr, setDefaultStr] = useState('');
  const [defaultMulti, setDefaultMulti] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const parsedOptions = parseOptionsInput(optionsRaw);
  const rows = features.data?.items ?? [];

  function resetForm() {
    setEditingId(null);
    setName('');
    setKey('');
    setKeyEdited(false);
    setDescription('');
    setValueType('boolean');
    setOptionsRaw('');
    setHasDefault(false);
    setDefaultBool('false');
    setDefaultStr('');
    setDefaultMulti([]);
    setError(null);
  }

  function startEdit(f: FeatureDefinitionDTO) {
    setEditingId(f.id);
    setName(f.name);
    setKey(f.key);
    setKeyEdited(true);
    setDescription(f.description ?? '');
    setValueType(f.valueType);
    setOptionsRaw((f.options ?? []).join(', '));
    if (f.defaultValue === null || f.defaultValue === undefined) {
      setHasDefault(false);
      setDefaultBool('false');
      setDefaultStr('');
      setDefaultMulti([]);
    } else {
      setHasDefault(true);
      if (f.valueType === 'boolean') setDefaultBool(f.defaultValue === true ? 'true' : 'false');
      else if (f.valueType === 'multi_select') setDefaultMulti(Array.isArray(f.defaultValue) ? f.defaultValue.map(String) : []);
      else setDefaultStr(String(f.defaultValue));
    }
    setError(null);
  }

  function buildDefaultValue(): EntitlementValue | null {
    if (!hasDefault) return null;
    if (valueType === 'boolean') return defaultBool === 'true';
    if (valueType === 'number') {
      const n = Number(defaultStr);
      if (!Number.isFinite(n)) {
        throw new Error('Default value must be a valid number.');
      }
      return n;
    }
    if (valueType === 'single_select') {
      const chosen = defaultStr || parsedOptions[0] || '';
      if (!parsedOptions.includes(chosen)) {
        throw new Error('Default value must match one of the allowed options.');
      }
      return chosen;
    }
    if (valueType === 'multi_select') {
      return defaultMulti.filter((v) => parsedOptions.includes(v));
    }
    return defaultStr;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedKey = key.trim() || toCamelKey(trimmedName);
    if (!trimmedName || !trimmedKey) {
      setError('Feature name and key are required.');
      return;
    }
    if (!editingId && rows.some((r) => r.key === trimmedKey)) {
      setError(`Feature key "${trimmedKey}" already exists.`);
      return;
    }
    if (isSelectFeatureType(valueType) && parsedOptions.length === 0) {
      setError('Enter at least one option (comma-separated) for select features.');
      return;
    }

    let defaultValue: EntitlementValue | null;
    try {
      defaultValue = buildDefaultValue();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid default value.');
      return;
    }

    try {
      if (editingId) {
        await updateFeature.mutateAsync({
          id: editingId,
          body: {
            name: trimmedName,
            description: description.trim() || null,
            ...(isSelectFeatureType(valueType) ? { options: parsedOptions } : {}),
            defaultValue,
          },
        });
      } else {
        await createFeature.mutateAsync({
          key: trimmedKey,
          name: trimmedName,
          description: description.trim() || null,
          valueType,
          ...(isSelectFeatureType(valueType) ? { options: parsedOptions } : {}),
          defaultValue,
        });
      }
      resetForm();
    } catch (err) {
      setError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    try {
      await deleteFeature.mutateAsync(id);
    } catch (err) {
      setError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{editingId ? 'Edit feature' : 'Configure feature'}</CardTitle>
        <p className="mb-3 text-xs text-zinc-600">
          Define reusable plan features before assigning them to plans or overriding them per organization.
        </p>
        <form className="space-y-3" onSubmit={(e) => void handleSubmit(e)}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block text-xs">
              Name
              <input
                required
                placeholder="e.g. Support tier"
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={name}
                onChange={(e) => {
                  const next = e.target.value;
                  setName(next);
                  if (!keyEdited && !editingId) setKey(toCamelKey(next));
                }}
              />
            </label>
            <label className="block text-xs">
              Key
              <input
                required
                disabled={Boolean(editingId)}
                placeholder="e.g. supportTier"
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 font-mono text-sm disabled:bg-zinc-100"
                value={key}
                onChange={(e) => {
                  setKeyEdited(true);
                  setKey(e.target.value);
                }}
              />
            </label>
            <label className="block text-xs">
              Type
              <select
                disabled={Boolean(editingId)}
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm disabled:bg-zinc-100"
                value={valueType}
                onChange={(e) => {
                  const next = e.target.value as FeatureValueType;
                  setValueType(next);
                  setDefaultStr('');
                  setDefaultMulti([]);
                }}
              >
                <option value="boolean">Boolean (on/off)</option>
                <option value="number">Number</option>
                <option value="string">Text (string)</option>
                <option value="single_select">Single-select (enum)</option>
                <option value="multi_select">Multi-select (enum)</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs">
              Description (optional)
              <input
                placeholder="Short description shown to admins"
                className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
            {isSelectFeatureType(valueType) && (
              <label className="block text-xs">
                Allowed options (comma-separated)
                <input
                  required
                  placeholder="e.g. email, priority, dedicated"
                  className="mt-1 box-border block h-9 w-full rounded-md border border-zinc-300 px-2 text-sm"
                  value={optionsRaw}
                  onChange={(e) => setOptionsRaw(e.target.value)}
                />
              </label>
            )}
          </div>

          {isSelectFeatureType(valueType) && parsedOptions.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {parsedOptions.map((opt) => (
                <span key={opt} className="rounded-full bg-blue-50 px-2 py-0.5 font-mono text-xs text-blue-800">
                  {opt}
                </span>
              ))}
            </div>
          )}

          <div className="space-y-2 rounded-md border border-zinc-200 p-2.5">
            <label className="inline-flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={hasDefault}
                onChange={(e) => {
                  setHasDefault(e.target.checked);
                  if (e.target.checked && valueType === 'single_select' && !defaultStr && parsedOptions[0]) {
                    setDefaultStr(parsedOptions[0]);
                  }
                }}
              />
              Set default value (optional)
            </label>
            {hasDefault && (
              <div>
                {valueType === 'boolean' && (
                  <select
                    aria-label="Default value"
                    className="box-border h-8 rounded-md border border-zinc-300 px-2 text-xs"
                    value={defaultBool}
                    onChange={(e) => setDefaultBool(e.target.value as 'true' | 'false')}
                  >
                    <option value="true">true</option>
                    <option value="false">false</option>
                  </select>
                )}
                {valueType === 'number' && (
                  <input
                    aria-label="Default value"
                    type="number"
                    className="box-border h-8 w-40 rounded-md border border-zinc-300 px-2 text-xs"
                    value={defaultStr}
                    onChange={(e) => setDefaultStr(e.target.value)}
                  />
                )}
                {valueType === 'string' && (
                  <input
                    aria-label="Default value"
                    type="text"
                    className="box-border h-8 w-64 rounded-md border border-zinc-300 px-2 text-xs"
                    value={defaultStr}
                    onChange={(e) => setDefaultStr(e.target.value)}
                  />
                )}
                {valueType === 'single_select' && (
                  <select
                    aria-label="Default value"
                    className="box-border h-8 rounded-md border border-zinc-300 px-2 text-xs"
                    value={defaultStr || parsedOptions[0] || ''}
                    onChange={(e) => setDefaultStr(e.target.value)}
                  >
                    {parsedOptions.length === 0 && <option value="">Add options first</option>}
                    {parsedOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                )}
                {valueType === 'multi_select' && (
                  <div className="flex flex-wrap gap-2">
                    {parsedOptions.length === 0 ? (
                      <span className="text-xs text-zinc-500">Add options above first.</span>
                    ) : (
                      parsedOptions.map((opt) => {
                        const checked = defaultMulti.includes(opt);
                        return (
                          <label key={opt} className="inline-flex items-center gap-1.5 rounded border border-zinc-300 px-2 py-1 text-xs">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setDefaultMulti((prev) =>
                                  checked ? prev.filter((x) => x !== opt) : [...prev, opt],
                                )
                              }
                            />
                            {opt}
                          </label>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" disabled={createFeature.isPending || updateFeature.isPending}>
              {editingId ? STRINGS.targets.saveChanges : 'Create feature'}
            </Button>
            {editingId && (
              <Button type="button" variant="secondary" onClick={resetForm}>
                {STRINGS.targets.cancelEdit}
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card>
        <CardTitle>Configured features</CardTitle>
        {features.isPending && <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>}
        {features.isError && (
          <p role="alert" className="text-sm text-red-700">{STRINGS.state.networkError}</p>
        )}
        {!features.isPending && !features.isError && rows.length === 0 && (
          <p className="text-sm text-zinc-500">
            No features configured yet. Create features above before assigning them to plans.
          </p>
        )}
        {rows.length > 0 && (
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-zinc-500">
              <tr>
                <th scope="col">Key</th>
                <th scope="col">Name</th>
                <th scope="col">Type</th>
                <th scope="col">Options / Default</th>
                <th scope="col">{STRINGS.fields.status}</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((f) => (
                <tr key={f.id} className="border-t border-zinc-200">
                  <td className="py-1.5 font-mono text-xs">{f.key}</td>
                  <td>{f.name}</td>
                  <td>
                    <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700">
                      {featureValueTypeLabel(f.valueType)}
                    </span>
                  </td>
                  <td className="text-xs text-zinc-600">
                    {isSelectFeatureType(f.valueType) && f.options.length > 0 && (
                      <span>Options: {f.options.join(', ')}</span>
                    )}
                    {f.defaultValue !== null && f.defaultValue !== undefined && (
                      <span className={isSelectFeatureType(f.valueType) ? 'ml-2 text-zinc-500' : ''}>
                        Default: {formatEntitlementValue(f.defaultValue)}
                      </span>
                    )}
                    {!isSelectFeatureType(f.valueType) && f.defaultValue === null && '—'}
                  </td>
                  <td>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        f.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-200 text-zinc-700'
                      }`}
                    >
                      {f.isActive ? STRINGS.fields.active : STRINGS.fields.inactive}
                    </span>
                  </td>
                  <td className="py-1.5 text-right">
                    <div className="inline-flex gap-1">
                      <Button size="sm" variant="ghost" type="button" onClick={() => startEdit(f)}>
                        {STRINGS.targets.editTarget}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        type="button"
                        onClick={() => void updateFeature.mutateAsync({ id: f.id, body: { isActive: !f.isActive } })}
                      >
                        {f.isActive ? STRINGS.targets.deactivate : STRINGS.targets.activate}
                      </Button>
                      <Button size="sm" variant="ghost" type="button" onClick={() => void handleDelete(f.id)}>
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
      </Card>
    </div>
  );
}
