import { useMemo, useState, type FormEvent } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import { useAiStatus } from '../../hooks/ai/useAi';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import type { AiProposalDTO } from '../../types/ai';
import { AiProposalCard } from './AiProposalCard';

export interface TokenAssistantDrawerProps {
  mode: 'admin' | 'org';
  open: boolean;
  onClose: () => void;
  title?: string;
}

function isProposalOutput(value: unknown): value is AiProposalDTO {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.action === 'string' &&
    v.status === 'pending_confirmation' &&
    typeof v.confirmEndpoint === 'string'
  );
}

function renderMessageParts(message: UIMessage) {
  return message.parts.map((part, idx) => {
    if (part.type === 'text') {
      return (
        <p key={idx} className="whitespace-pre-wrap text-sm">
          {part.text}
        </p>
      );
    }
    if (part.type === 'dynamic-tool' || part.type.startsWith('tool-')) {
      const toolPart = part as {
        type: string;
        toolName?: string;
        state?: string;
        output?: unknown;
      };
      const label = toolPart.toolName ?? part.type.replace(/^tool-/, '');
      if (isProposalOutput(toolPart.output)) {
        return <AiProposalCard key={idx} proposal={toolPart.output} className="mt-2 rounded border border-amber-300 bg-amber-50 p-2 text-xs" />;
      }
      return (
        <div key={idx} className="mt-1 inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
          <span>{label}</span>
          {toolPart.state && <span className="text-slate-500">({toolPart.state})</span>}
        </div>
      );
    }
    return null;
  });
}

export function TokenAssistantDrawer({ mode, open, onClose, title }: TokenAssistantDrawerProps) {
  const { config, routes } = useTokenSvc();
  const statusQuery = useAiStatus();
  const [draft, setDraft] = useState('');

  const api = useMemo(() => {
    const base = config.baseUrl.replace(/\/+$/, '');
    const path = mode === 'admin' ? routes.adminAiChat() : routes.orgAiChat();
    return `${base}${path}`;
  }, [config.baseUrl, mode, routes]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api,
        headers: config.auth.mode === 'header' ? config.auth.getHeaders : undefined,
        credentials: config.auth.mode === 'cookie' ? 'include' : undefined,
      }),
    [api, config.auth],
  );

  const { messages, sendMessage, stop, status, error } = useChat({ transport });

  if (!open) return null;

  const enabled = Boolean(statusQuery.data?.enabled);
  const busy = status === 'submitted' || status === 'streaming';

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || busy || !enabled) return;
    setDraft('');
    await sendMessage({ text });
  }

  return (
    <aside
      role="dialog"
      aria-label={title ?? (mode === 'admin' ? 'Admin AI Copilot' : 'Usage Assistant')}
      className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl"
    >
      <header className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            {title ?? (mode === 'admin' ? 'Admin AI Copilot' : 'Usage Assistant')}
          </h2>
          {statusQuery.data?.model && (
            <p className="text-xs text-slate-500">
              {statusQuery.data.provider}/{statusQuery.data.model}
            </p>
          )}
        </div>
        <button type="button" onClick={onClose} className="rounded px-2 py-1 text-xs text-slate-600 hover:bg-slate-100">
          Close
        </button>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {!statusQuery.isLoading && !enabled && (
          <div className="rounded border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
            AI Copilot is currently disabled or not configured. Configure a provider and API key in AI Settings to enable it.
          </div>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={
              m.role === 'user'
                ? 'ml-auto max-w-[85%] rounded-lg bg-slate-900 px-3 py-2 text-white'
                : 'mr-auto max-w-[90%] rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900'
            }
          >
            {renderMessageParts(m)}
          </div>
        ))}
        {error && <p className="text-xs text-red-700">{error.message}</p>}
      </div>

      <form onSubmit={(e) => void handleSend(e)} className="flex gap-2 border-t border-slate-200 p-3">
        <input
          type="text"
          value={draft}
          disabled={!enabled || busy}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={enabled ? 'Ask about usage, balance, or rate cards…' : 'AI assistant disabled'}
          className="flex-1 rounded border border-slate-300 px-3 py-1.5 text-sm disabled:bg-slate-100"
        />
        {busy ? (
          <button type="button" onClick={() => void stop()} className="rounded border border-slate-300 px-3 py-1.5 text-sm">
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!enabled || draft.trim() === ''}
            className="rounded bg-slate-900 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
          >
            Send
          </button>
        )}
      </form>
    </aside>
  );
}
