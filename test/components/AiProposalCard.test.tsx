import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AiProposalCard } from '../../src/components/ai/AiProposalCard';
import type { AiProposalDTO } from '../../src/types/ai';

const confirmMutateAsync = vi.fn();
const cancelMutateAsync = vi.fn();

vi.mock('../../src/hooks/ai/useAi', () => ({
  useConfirmAiProposal: () => ({ mutateAsync: confirmMutateAsync, isPending: false }),
  useCancelAiProposal: () => ({ mutateAsync: cancelMutateAsync, isPending: false }),
}));

describe('AiProposalCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const makeProposal = (overrides: Partial<AiProposalDTO> = {}): AiProposalDTO => ({
    id: 'prop-1',
    action: 'admin_propose_credit_grant',
    summary: 'Grant 100 credits to Acme',
    targetOrgId: 'org-1',
    dryRunDiff: { credits: '+100' },
    status: 'pending_confirmation',
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 60_000).toISOString(),
    confirmEndpoint: '/v1/admin/ai/proposals/prop-1/confirm',
    cancelEndpoint: '/v1/admin/ai/proposals/prop-1',
    ...overrides,
  });

  it('prevents double-click re-entrancy on Confirm & Execute and transitions to executed', async () => {
    let resolveConfirm!: (v: { result: unknown }) => void;
    confirmMutateAsync.mockImplementation(
      () => new Promise<{ result: unknown }>((r) => { resolveConfirm = r; }),
    );
    const onResolved = vi.fn();

    render(<AiProposalCard proposal={makeProposal()} onResolved={onResolved} />);
    const btn = screen.getByRole('button', { name: 'Confirm & Execute' });
    fireEvent.click(btn);
    fireEvent.click(btn);
    expect(confirmMutateAsync).toHaveBeenCalledTimes(1);

    resolveConfirm({ result: { granted: true } });
    await waitFor(() => expect(onResolved).toHaveBeenCalledWith('executed', { granted: true }));
    expect(screen.getByText('executed')).toBeTruthy();
  });

  it('disables Confirm & Execute on expired proposals while still allowing Cancel', async () => {
    cancelMutateAsync.mockResolvedValue({});
    render(
      <AiProposalCard
        proposal={makeProposal({ expiresAt: new Date(Date.now() - 10_000).toISOString() })}
      />,
    );

    const confirmBtn = screen.getByRole('button', { name: 'Confirm & Execute' }) as HTMLButtonElement;
    expect(confirmBtn.disabled).toBe(true);
    expect(screen.getByText('expired')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(cancelMutateAsync).toHaveBeenCalledWith('prop-1'));
    expect(screen.getByText('cancelled')).toBeTruthy();
  });
});
