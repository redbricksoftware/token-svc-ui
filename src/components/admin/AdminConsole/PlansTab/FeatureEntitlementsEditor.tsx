import { useMemo, useState } from 'react';
import {
  useCreateFeature,
  useFeatures,
  useUpdateFeature,
} from '../../../../hooks/admin/useFeatures';
import { parseTokenSvcError } from '../../../../errors/parseTokenSvcError';
import { slugify } from '../../../../money/usdConfig';
import {
  featureValueTypeLabel,
  formatEntitlementValue,
  isSelectFeatureType,
  type EntitlementValue,
  type FeatureDefinitionDTO,
  type FeatureValueType,
} from '../../../../types';
import { Button } from '../../../shared/ui/Button';
import { STRINGS } from '../../../../strings';

export interface FeatureEntitlementEntry {
  key: string;
  kind: FeatureValueType;
  value: string;
  selectedValues?: string[];
}

export function entitlementEntryToValue(entry: FeatureEntitlementEntry): EntitlementValue | null {
  if (entry.kind === 'boolean') return entry.value === 'true';
  if (entry.kind === 'number') {
    if (entry.value.trim() === '') return null;
    const n = Number(entry.value);
    return Number.isFinite(n) ? n : null;
  }
  if (entry.kind === 'multi_select') {
    return Array.from(new Set(entry.selectedValues ?? []));
  }
  return entry.value;
}

export function entitlementEntriesToRecord(
  entries: FeatureEntitlementEntry[],
): Record<string, EntitlementValue> {
  const out: Record<string, EntitlementValue> = {};
  for (const entry of entries) {
    const key = entry.key.trim();
    if (!key) continue;
    const val = entitlementEntryToValue(entry);
    if (val !== null) out[key] = val;
  }
  return out;
}

export function recordToEntitlementEntries(
  map: Record<string, EntitlementValue> | undefined,
): FeatureEntitlementEntry[] {
  if (!map) return [];
  return Object.entries(map).map(([key, val]) => {
    if (Array.isArray(val)) {
      return { key, kind: 'multi_select', value: val.join(', '), selectedValues: val.map(String) };
    }
    if (typeof val === 'boolean') {
      return { key, kind: 'boolean', value: String(val) };
    }
    if (typeof val === 'number') {
      return { key, kind: 'number', value: String(val) };
    }
    return { key, kind: 'string', value: String(val) };
  });
}

function defaultEntryForFeature(def: FeatureDefinitionDTO): FeatureEntitlementEntry {
  if (def.valueType === 'boolean') {
    return {
      key: def.key,
      kind: 'boolean',
      value: def.defaultValue === true ? 'true' : 'false',
    };
  }
  if (def.valueType === 'number') {
    return {
      key: def.key,
      kind: 'number',
      value: typeof def.defaultValue === 'number' ? String(def.defaultValue) : '0',
    };
  }
  if (def.valueType === 'single_select') {
    const fallback = def.options[0] ?? '';
    const chosen =
      typeof def.defaultValue === 'string' && def.options.includes(def.defaultValue)
        ? def.defaultValue
        : fallback;
    return { key: def.key, kind: 'single_select', value: chosen };
  }
  if (def.valueType === 'multi_select') {
    const chosen = Array.isArray(def.defaultValue)
      ? def.defaultValue.filter((v) => def.options.includes(v))
      : [];
    return { key: def.key, kind: 'multi_select', value: chosen.join(', '), selectedValues: chosen };
  }
  return {
    key: def.key,
    kind: 'string',
    value: typeof def.defaultValue === 'string' ? def.defaultValue : '',
  };
}

function toCamelKey(name: string): string {
  const parts = slugify(name).split('-').filter(Boolean);
  if (parts.length === 0) return '';
  return parts
    .map((p, i) => (i === 0 ? p : `${p[0]!.toUpperCase()}${p.slice(1)}`))
    .join('');
}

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

export interface FeatureEntitlementsEditorProps {
  value: FeatureEntitlementEntry[];
  onChange: (next: FeatureEntitlementEntry[]) => void;
  title?: string;
  emptyMessage?: string;
  idPrefix?: string;
  allowedModelsPreview?: string;
  allowInlineCreate?: boolean;
  /** Optional plan defaults map shown for reference when editing overrides. */
  baseValues?: Record<string, EntitlementValue>;
}

export function FeatureEntitlementsEditor({
  value,
  onChange,
  title = STRINGS.plans.entitlementsTitle,
  emptyMessage,
  idPrefix = 'entitlement',
  allowedModelsPreview,
  allowInlineCreate = true,
  baseValues,
}: FeatureEntitlementsEditorProps) {
  const featuresQuery = useFeatures();
  const createFeature = useCreateFeature();
  const updateFeature = useUpdateFeature();

  const [selectedKey, setSelectedKey] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newKey, setNewKey] = useState('');
  const [newKeyEdited, setNewKeyEdited] = useState(false);
  const [newType, setNewType] = useState<FeatureValueType>('boolean');
  const [newOptionsRaw, setNewOptionsRaw] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editType, setEditType] = useState<FeatureValueType>('boolean');
  const [editOptionsRaw, setEditOptionsRaw] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  const catalog = useMemo(() => featuresQuery.data?.items ?? [], [featuresQuery.data?.items]);
  const defsByKey = useMemo(() => new Map(catalog.map((f) => [f.key, f])), [catalog]);
  const assignedKeys = useMemo(() => new Set(value.map((e) => e.key)), [value]);
  const availableFeatures = useMemo(
    () => catalog.filter((f) => f.isActive && !assignedKeys.has(f.key)),
    [catalog, assignedKeys],
  );

  const chosenFeature =
    availableFeatures.find((f) => f.key === selectedKey) ?? availableFeatures[0] ?? null;

  function handleAddSelected() {
    if (!chosenFeature) return;
    onChange([...value, defaultEntryForFeature(chosenFeature)]);
    setSelectedKey('');
  }

  function closeCreate() {
    setShowCreate(false);
    setCreateError(null);
  }

  async function handleCreateAndAdd() {
    setCreateError(null);
    const trimmedName = newName.trim();
    const trimmedKey = newKey.trim() || toCamelKey(trimmedName);
    if (!trimmedName || !trimmedKey) {
      setCreateError('Feature name and key are required.');
      return;
    }
    const opts = parseOptionsInput(newOptionsRaw);
    if (isSelectFeatureType(newType) && opts.length === 0) {
      setCreateError('Enter at least one option (comma-separated) for select features.');
      return;
    }
    try {
      const created = await createFeature.mutateAsync({
        key: trimmedKey,
        name: trimmedName,
        valueType: newType,
        ...(isSelectFeatureType(newType) ? { options: opts } : {}),
      });
      if (!assignedKeys.has(created.key)) {
        onChange([...value, defaultEntryForFeature(created)]);
      }
      setNewName('');
      setNewKey('');
      setNewKeyEdited(false);
      setNewType('boolean');
      setNewOptionsRaw('');
      setShowCreate(false);
    } catch (err) {
      setCreateError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  function startEditFeature(def: FeatureDefinitionDTO) {
    setEditingId(def.id);
    setEditName(def.name);
    setEditType(def.valueType);
    setEditOptionsRaw((def.options ?? []).join(', '));
    setEditError(null);
  }

  function closeEditFeature() {
    setEditingId(null);
    setEditError(null);
  }

  async function handleSaveFeatureEdit(def: FeatureDefinitionDTO, idx: number) {
    setEditError(null);
    const trimmedName = editName.trim();
    if (!trimmedName) {
      setEditError('Feature name is required.');
      return;
    }
    const opts = parseOptionsInput(editOptionsRaw);
    if (isSelectFeatureType(editType) && opts.length === 0) {
      setEditError('Enter at least one option (comma-separated) for select features.');
      return;
    }
    try {
      const updated = await updateFeature.mutateAsync({
        id: def.id,
        body: {
          name: trimmedName,
          valueType: editType,
          ...(isSelectFeatureType(editType) ? { options: opts } : {}),
        },
      });
      const prevRow = value[idx];
      const nextEntry =
        prevRow && prevRow.kind === updated.valueType && !isSelectFeatureType(updated.valueType)
          ? prevRow
          : defaultEntryForFeature(updated);
      onChange(value.map((row, i) => (i === idx ? nextEntry : row)));
      closeEditFeature();
    } catch (err) {
      setEditError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  }

  function updateEntry(idx: number, patch: Partial<FeatureEntitlementEntry>) {
    onChange(value.map((row, i) => (i === idx ? { ...row, ...patch } : row)));
  }

  return (
    <div className="space-y-2.5 rounded-md border border-zinc-200 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium">{title}</span>
        {allowInlineCreate && !showCreate && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => {
              setShowCreate(true);
              setCreateError(null);
            }}
          >
            + Configure new feature
          </Button>
        )}
      </div>

      {allowedModelsPreview && (
        <p className="rounded bg-zinc-50 px-2 py-1 font-mono text-xs text-zinc-700">
          allowedModels = {allowedModelsPreview}
        </p>
      )}

      {showCreate && (
        <div className="space-y-2 rounded-md border border-blue-200 bg-blue-50/40 p-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <label className="block text-xs">
              Feature name
              <input
                aria-label="New feature name"
                placeholder="e.g. Support tier"
                className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs"
                value={newName}
                onChange={(e) => {
                  const next = e.target.value;
                  setNewName(next);
                  if (!newKeyEdited) setNewKey(toCamelKey(next));
                }}
              />
            </label>
            <label className="block text-xs">
              Feature key
              <input
                aria-label="New feature key"
                placeholder="e.g. supportTier"
                className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 font-mono text-xs"
                value={newKey}
                onChange={(e) => {
                  setNewKeyEdited(true);
                  setNewKey(e.target.value);
                }}
              />
            </label>
            <label className="block text-xs">
              Feature type
              <select
                aria-label="New feature type"
                className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs"
                value={newType}
                onChange={(e) => setNewType(e.target.value as FeatureValueType)}
              >
                <option value="boolean">Boolean (on/off)</option>
                <option value="number">Number</option>
                <option value="string">Text (string)</option>
                <option value="single_select">Single-select (enum)</option>
                <option value="multi_select">Multi-select (enum)</option>
              </select>
            </label>
          </div>
          {isSelectFeatureType(newType) && (
            <label className="block text-xs">
              Allowed options (comma-separated)
              <input
                aria-label="New feature options"
                placeholder="e.g. email, priority, dedicated"
                className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs"
                value={newOptionsRaw}
                onChange={(e) => setNewOptionsRaw(e.target.value)}
              />
            </label>
          )}
          {createError && (
            <p role="alert" className="text-xs text-red-700">{createError}</p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              disabled={createFeature.isPending}
              onClick={() => void handleCreateAndAdd()}
            >
              {createFeature.isPending ? STRINGS.state.saving : 'Save feature & add'}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={createFeature.isPending}
              onClick={closeCreate}
            >
              {STRINGS.cta.cancel}
            </Button>
          </div>
        </div>
      )}

      {!featuresQuery.isPending && catalog.length === 0 && !showCreate && (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          No features configured yet. Configure a feature first (boolean, number, text, single-select, or multi-select) before assigning it to plans.
        </p>
      )}

      {availableFeatures.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={`Select feature for ${idPrefix}`}
            className="box-border h-8 min-w-[220px] flex-1 rounded-md border border-zinc-300 px-2 text-xs"
            value={chosenFeature?.key ?? ''}
            onChange={(e) => setSelectedKey(e.target.value)}
          >
            {availableFeatures.map((f) => (
              <option key={f.id} value={f.key}>
                {f.name} ({f.key} · {featureValueTypeLabel(f.valueType)})
              </option>
            ))}
          </select>
          <Button type="button" size="sm" variant="secondary" onClick={handleAddSelected}>
            Add feature
          </Button>
        </div>
      )}

      {value.length === 0 && emptyMessage && (
        <p className="text-xs text-zinc-500">{emptyMessage}</p>
      )}

      {value.map((ent, idx) => {
        const def = defsByKey.get(ent.key);
        const rowType = def?.valueType ?? ent.kind;
        const baseVal = baseValues?.[ent.key];
        const isEditingThis = Boolean(def && editingId === def.id);

        return (
          <div
            key={`${ent.key}-${idx}`}
            className="space-y-2 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-[160px]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium text-zinc-900">{def ? def.name : ent.key}</span>
                  <span className="font-mono text-[11px] text-zinc-500">{ent.key}</span>
                  {def ? (
                    <span className="rounded bg-zinc-200 px-1.5 py-0.5 text-[10px] font-medium text-zinc-700">
                      {featureValueTypeLabel(def.valueType)}
                    </span>
                  ) : (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                      Unregistered
                    </span>
                  )}
                </div>
                {baseVal !== undefined && (
                  <p className="text-[11px] text-zinc-500">
                    Plan default: {formatEntitlementValue(baseVal)}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!def ? (
                  <span className="rounded bg-white px-2 py-1 font-mono text-xs text-zinc-700 ring-1 ring-zinc-200">
                    {ent.kind === 'multi_select'
                      ? formatEntitlementValue(ent.selectedValues ?? [])
                      : ent.value || '—'}
                  </span>
                ) : rowType === 'boolean' ? (
                  <select
                    aria-label={`${def.name} value`}
                    className="box-border h-8 rounded-md border border-zinc-300 bg-white px-2 text-xs"
                    value={ent.value === 'true' ? 'true' : 'false'}
                    onChange={(e) => updateEntry(idx, { kind: 'boolean', value: e.target.value })}
                  >
                    <option value="true">true</option>
                    <option value="false">false</option>
                  </select>
                ) : rowType === 'number' ? (
                  <input
                    aria-label={`${def.name} value`}
                    type="number"
                    className="box-border h-8 w-28 rounded-md border border-zinc-300 bg-white px-2 text-xs"
                    value={ent.value}
                    onChange={(e) => updateEntry(idx, { kind: 'number', value: e.target.value })}
                  />
                ) : rowType === 'single_select' ? (
                  <select
                    aria-label={`${def.name} value`}
                    className="box-border h-8 rounded-md border border-zinc-300 bg-white px-2 text-xs"
                    value={def.options.includes(ent.value) ? ent.value : (def.options[0] ?? '')}
                    onChange={(e) => updateEntry(idx, { kind: 'single_select', value: e.target.value })}
                  >
                    {def.options.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : rowType === 'multi_select' ? (
                  <div className="flex flex-wrap gap-1.5">
                    {def.options.map((opt) => {
                      const selected = ent.selectedValues ?? [];
                      const checked = selected.includes(opt);
                      return (
                        <label
                          key={opt}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs ${
                            checked
                              ? 'border-blue-500 bg-blue-50 text-blue-900'
                              : 'border-zinc-300 bg-white text-zinc-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const next = checked
                                ? selected.filter((x) => x !== opt)
                                : [...selected, opt];
                              updateEntry(idx, {
                                kind: 'multi_select',
                                value: next.join(', '),
                                selectedValues: next,
                              });
                            }}
                          />
                          {opt}
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <input
                    aria-label={`${def.name} value`}
                    type="text"
                    className="box-border h-8 w-48 rounded-md border border-zinc-300 bg-white px-2 text-xs"
                    value={ent.value}
                    onChange={(e) => updateEntry(idx, { kind: 'string', value: e.target.value })}
                  />
                )}

                {def && !isEditingThis && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label={`Edit ${def.name}`}
                    onClick={() => startEditFeature(def)}
                  >
                    {STRINGS.targets.editTarget}
                  </Button>
                )}

                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => onChange(value.filter((_, i) => i !== idx))}
                >
                  {STRINGS.targets.remove}
                </Button>
              </div>
            </div>

            {isEditingThis && def && (
              <div className="space-y-2 rounded-md border border-blue-200 bg-blue-50/40 p-2.5">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="block text-xs">
                    Feature name
                    <input
                      aria-label={`Edit feature name ${def.key}`}
                      className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                  </label>
                  <label className="block text-xs">
                    Feature type
                    <select
                      aria-label={`Edit feature type ${def.key}`}
                      className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs"
                      value={editType}
                      onChange={(e) => setEditType(e.target.value as FeatureValueType)}
                    >
                      <option value="boolean">Boolean (on/off)</option>
                      <option value="number">Number</option>
                      <option value="string">Text (string)</option>
                      <option value="single_select">Single-select (enum)</option>
                      <option value="multi_select">Multi-select (enum)</option>
                    </select>
                  </label>
                </div>
                {isSelectFeatureType(editType) && (
                  <label className="block text-xs">
                    Allowed options (comma-separated)
                    <input
                      aria-label={`Edit feature options ${def.key}`}
                      placeholder="e.g. email, priority, dedicated"
                      className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 bg-white px-2 text-xs"
                      value={editOptionsRaw}
                      onChange={(e) => setEditOptionsRaw(e.target.value)}
                    />
                  </label>
                )}
                {editError && (
                  <p role="alert" className="text-xs text-red-700">{editError}</p>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={updateFeature.isPending}
                    onClick={() => void handleSaveFeatureEdit(def, idx)}
                  >
                    {updateFeature.isPending ? STRINGS.state.saving : STRINGS.targets.saveChanges}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={updateFeature.isPending}
                    onClick={closeEditFeature}
                  >
                    {STRINGS.cta.cancel}
                  </Button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
