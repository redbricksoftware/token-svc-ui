import { useEffect, useRef, useState } from 'react';
import { useCancelAiProposal, useConfirmAiProposal } from '../../hooks/ai/useAi';
import type { AiProposalDTO } from '../../types/ai';

export interface AiProposalCardProps {
  proposal: AiProposalDTO;
  onResolved?: (status: 'executed' | 'cancelled', result?: unknown) => void;
  className?: string;
}

export function AiProposalCard({ proposal, onResolved, className }: AiProposalCardProps) {
  const [resolved, setResolved] = useState<{
    id: string;
    status: 'executed' | 'cancelled';
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const inFlightRef = useRef(false);
  const confirm = useConfirmAiProposal();
  const cancel = useCancelAiProposal();

  const status: 'pending_confirmation' | 'executed' | 'cancelled' =
    resolved && resolved.id === proposal.id ? resolved.status : proposal.status;

  const expiresAtMs = Date.parse(proposal.expiresAt);
  useEffect(() => {
    if (!Number.isFinite(expiresAtMs) || status !== 'pending_confirmation') return;
    const remaining = expiresAtMs - Date.now();
    if (remaining <= 0) {
      const immediate = setTimeout(() => setNowMs(Date.now()), 0);
      return () => clearTimeout(immediate);
    }
    const timer = setTimeout(() => setNowMs(Date.now()), Math.min(remaining + 50, 2_147_483_647));
    return () => clearTimeout(timer);
  }, [expiresAtMs, status]);

  const isExpired = Number.isFinite(expiresAtMs) && nowMs > expiresAtMs;
  const busy = confirm.isPending || cancel.isPending;

  async function handleConfirm() {
    if (inFlightRef.current || status !== 'pending_confirmation' || Date.now() > expiresAtMs) return;
    inFlightRef.current = true;
    setError(null);
    try {
      const res = await confirm.mutateAsync(proposal.id);
      setResolved({ id: proposal.id, status: 'executed' });
      onResolved?.('executed', res.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to execute proposal');
    } finally {
      inFlightRef.current = false;
    }
  }

  async function handleCancel() {
    if (inFlightRef.current || status !== 'pending_confirmation') return;
    inFlightRef.current = true;
    setError(null);
    try {
      await cancel.mutateAsync(proposal.id);
      setResolved({ id: proposal.id, status: 'cancelled' });
      onResolved?.('cancelled');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel proposal');
    } finally {
      inFlightRef.current = false;
    }
  }

  return (
    <div
      data-testid={`ai-proposal-card-${proposal.id}`}
      className={className ?? 'rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-slate-900'}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold">Proposed action: {proposal.action}</span>
        <span className="rounded bg-white px-2 py-0.5 text-xs font-medium uppercase tracking-wide">
          {isExpired && status === 'pending_confirmation' ? 'expired' : status.replace(/_/g, ' ')}
        </span>
      </div>
      <p className="mt-1">{proposal.summary}</p>
      <pre className="mt-2 max-h-40 overflow-auto rounded bg-white/80 p-2 text-xs">
        {JSON.stringify(proposal.dryRunDiff, null, 2)}
      </pre>
      <p className="mt-1 text-xs text-slate-600">
        {isExpired ? 'Expired: ' : 'Expires: '}
        {new Date(proposal.expiresAt).toLocaleString()}
      </p>
      {error && <p className="mt-2 text-xs text-red-700">{error}</p>}
      {status === 'pending_confirmation' && (
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            disabled={busy || isExpired}
            onClick={() => void handleConfirm()}
            className="rounded bg-emerald-700 px-3 py-1 text-xs font-medium text-white disabled:opacity-50"
          >
            {confirm.isPending ? 'Executing…' : 'Confirm & Execute'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleCancel()}
            className="rounded border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 disabled:opacity-50"
          >
            {cancel.isPending ? 'Cancelling…' : 'Cancel'}
          </button>
        </div>
      )}
    </div>
  );
}
