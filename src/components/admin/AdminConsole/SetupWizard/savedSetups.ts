import { isAiEnabled, type WizardDraft } from './types';

export interface SavedWizardSetup {
  id: string;
  title: string;
  savedAt: string;
  status: 'applied' | 'draft';
  draft: WizardDraft;
  appliedLabels: string[];
}

const MAX_SAVED_SETUPS = 25;

export function savedSetupsStorageKey(baseUrl: string): string {
  return `token-svc-ui:saved-setups:${baseUrl}`;
}

export function deriveSetupTitle(draft: WizardDraft): string {
  if (draft.plan.mode !== 'skip') {
    const planTitle = draft.plan.name.trim() || draft.plan.slug.trim();
    if (planTitle) return planTitle;
  }
  if (isAiEnabled(draft)) {
    const modelNames = [
      ...draft.selectedModels.map((m) => m.displayName || m.modelSlug),
      ...draft.newModels.map((m) => m.modelDisplayName || m.modelSlug),
    ].filter(Boolean);
    if (modelNames.length > 0) {
      const preview = modelNames.slice(0, 2).join(', ');
      return modelNames.length > 2
        ? `Catalog setup — ${preview} +${modelNames.length - 2}`
        : `Catalog setup — ${preview}`;
    }
    const providers = (draft.newProviders ?? []).map((p) => p.displayName || p.slug).filter(Boolean);
    if (providers.length > 0) {
      return `Provider setup — ${providers.slice(0, 2).join(', ')}`;
    }
  }
  const meters = [
    ...draft.selectedMeterSlugs,
    ...draft.newMeters.map((m) => m.displayName || m.slug),
  ].filter(Boolean);
  if (meters.length > 0) {
    return `Meter setup — ${meters.slice(0, 2).join(', ')}`;
  }
  return `Setup ${new Date().toISOString().slice(0, 10)}`;
}

export function loadSavedSetups(baseUrl: string): SavedWizardSetup[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(savedSetupsStorageKey(baseUrl));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedWizardSetup =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as SavedWizardSetup).id === 'string' &&
        typeof (item as SavedWizardSetup).title === 'string' &&
        typeof (item as SavedWizardSetup).draft === 'object',
    );
  } catch {
    return [];
  }
}

export function saveSetupSnapshot(
  baseUrl: string,
  entry: Omit<SavedWizardSetup, 'id' | 'savedAt'>,
): SavedWizardSetup[] {
  const existing = loadSavedSetups(baseUrl);
  const record: SavedWizardSetup = {
    id: `setup-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    savedAt: new Date().toISOString(),
    title: entry.title,
    status: entry.status,
    draft: entry.draft,
    appliedLabels: entry.appliedLabels,
  };
  const next = [record, ...existing].slice(0, MAX_SAVED_SETUPS);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(savedSetupsStorageKey(baseUrl), JSON.stringify(next));
    }
  } catch {
    // Ignore quota/private-mode errors.
  }
  return next;
}

export function deleteSavedSetup(baseUrl: string, id: string): SavedWizardSetup[] {
  const next = loadSavedSetups(baseUrl).filter((item) => item.id !== id);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(savedSetupsStorageKey(baseUrl), JSON.stringify(next));
    }
  } catch {
    // Ignore storage errors.
  }
  return next;
}
