import type { WizardDraft, WizardExecutionState, WizardStep } from './types';

export interface PersistedWizardState {
  draft: WizardDraft;
  execution: WizardExecutionState;
  step: WizardStep;
}

export function wizardStorageKey(baseUrl: string): string {
  return `token-svc-ui:setup-wizard:${baseUrl}`;
}

export function loadWizardState(baseUrl: string): PersistedWizardState | null {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(wizardStorageKey(baseUrl));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedWizardState;
    if (!parsed || typeof parsed !== 'object' || !parsed.draft || !parsed.execution) return null;
    const step = parsed.step;
    if (step !== 1 && step !== 2 && step !== 3 && step !== 4 && step !== 5 && step !== 6) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveWizardState(baseUrl: string, state: PersistedWizardState): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    // Strip nothing secret (plaintext API keys are never placed in PersistedWizardState).
    window.sessionStorage.setItem(wizardStorageKey(baseUrl), JSON.stringify(state));
  } catch {
    // Ignore quota/private-mode errors.
  }
}

export function clearWizardState(baseUrl: string): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.removeItem(wizardStorageKey(baseUrl));
  } catch {
    // Ignore storage errors.
  }
}
