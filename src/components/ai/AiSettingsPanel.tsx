import { useState, type FormEvent } from 'react';
import { useAdminAiSettings, useUpdateAdminAiSettings } from '../../hooks/ai/useAi';
import type { AiProviderENUM } from '../../types/ai';

const PROVIDERS: readonly AiProviderENUM[] = ['anthropic', 'openai', 'google', 'openai-compatible'];

export interface AiSettingsPanelProps {
  className?: string;
}

interface AiSettingsDraft {
  enabled?: boolean;
  provider?: AiProviderENUM;
  model?: string;
  baseUrl?: string;
}

export function AiSettingsPanel({ className }: AiSettingsPanelProps) {
  const { data, isLoading, error } = useAdminAiSettings();
  const update = useUpdateAdminAiSettings();

  const [draft, setDraft] = useState<AiSettingsDraft>({});
  const [apiKey, setApiKey] = useState('');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const enabled = draft.enabled ?? data?.enabled ?? false;
  const provider = draft.provider ?? data?.provider ?? 'anthropic';
  const model = draft.model ?? data?.model ?? '';
  const baseUrl = draft.baseUrl ?? data?.baseUrl ?? '';

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSavedMsg(null);
    try {
      await update.mutateAsync({
        enabled,
        provider,
        model: model.trim() || null,
        baseUrl: baseUrl.trim() || null,
        ...(apiKey.trim() !== '' ? { apiKey: apiKey.trim() } : {}),
      });
      setDraft({});
      setApiKey('');
      setSavedMsg('AI settings saved.');
    } catch {
      /* surfaced via update.error */
    }
  }

  async function handleClearKey() {
    setSavedMsg(null);
    try {
      await update.mutateAsync({ apiKey: null });
      setApiKey('');
      setSavedMsg('Stored API key cleared.');
    } catch {
      /* surfaced via update.error */
    }
  }

  if (isLoading) return <div className="p-4 text-sm text-slate-500">Loading AI settings…</div>;
  if (error) return <div className="p-4 text-sm text-red-700">Failed to load AI settings.</div>;

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className={className ?? 'space-y-4 rounded-md border border-slate-200 bg-white p-4'}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">AI Copilot (BYOK)</h3>
          <p className="text-xs text-slate-600">
            Source: <span className="font-medium">{data?.source ?? 'none'}</span> · API key:{' '}
            <span className="font-medium">{data?.hasApiKey ? 'Configured' : 'Not set'}</span>
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={enabled} onChange={(e) => setDraft((prev) => ({ ...prev, enabled: e.target.checked }))} />
          Enabled
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Provider</span>
          <select
            value={provider}
            onChange={(e) => setDraft((prev) => ({ ...prev, provider: e.target.value as AiProviderENUM }))}
            className="rounded border border-slate-300 px-2 py-1.5"
          >
            {PROVIDERS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Model</span>
          <input
            type="text"
            value={model}
            placeholder="e.g. claude-sonnet-4"
            onChange={(e) => setDraft((prev) => ({ ...prev, model: e.target.value }))}
            className="rounded border border-slate-300 px-2 py-1.5"
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-slate-700">API Key (encrypted at rest via AES-256-GCM)</span>
        <div className="flex gap-2">
          <input
            type="password"
            value={apiKey}
            autoComplete="new-password"
            placeholder={data?.hasApiKey ? '•••••••• (leave blank to keep existing key)' : 'Enter provider API key'}
            onChange={(e) => setApiKey(e.target.value)}
            className="flex-1 rounded border border-slate-300 px-2 py-1.5"
          />
          {data?.hasApiKey && (
            <button
              type="button"
              onClick={() => void handleClearKey()}
              disabled={update.isPending}
              className="rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-700"
            >
              Clear key
            </button>
          )}
        </div>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-slate-700">Base URL (optional; required for openai-compatible)</span>
        <input
          type="url"
          value={baseUrl}
          placeholder="https://api.example.com/v1"
          onChange={(e) => setDraft((prev) => ({ ...prev, baseUrl: e.target.value }))}
          className="rounded border border-slate-300 px-2 py-1.5"
        />
      </label>

      {!data?.encryptionKeyConfigured && (
        <p className="text-xs text-amber-700">
          Warning: AI_ENCRYPTION_KEY is not configured on token-svc. Saving a new API key to the database requires a 64-char hex AI_ENCRYPTION_KEY.
        </p>
      )}
      {update.error && <p className="text-xs text-red-700">{update.error.message}</p>}
      {savedMsg && <p className="text-xs text-emerald-700">{savedMsg}</p>}

      <button
        type="submit"
        disabled={update.isPending}
        className="rounded bg-slate-900 px-4 py-1.5 text-sm font-medium text-white disabled:opacity-50"
      >
        {update.isPending ? 'Saving…' : 'Save AI Settings'}
      </button>
    </form>
  );
}
