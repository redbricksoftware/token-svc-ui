import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  CapacityApprovalQueue,
  OrgPoolAllocator,
  TeamMemberUsageTable,
  TeamUsageRollupCard,
  TopConsumersLeaderboard,
  UserCapManagerPanel,
} from '../../src';
import { MeterCapWindowENUM } from '../../src/types';

describe('Manager & Team widgets (6)', () => {
  it('renders TeamUsageRollupCard with KPIs and sparkline', () => {
    render(
      <TeamUsageRollupCard
        orgId="o1"
        teamName="Platform Eng"
        showProjection
        showBurnRate
        summary={{
          activeUsers: 14,
          allocatedCredits: 50000,
          consumedCredits: 31000,
          runOutEstimate: 'Dec 29',
          meters: [{ slug: 'credits', label: 'Credits', used: 31000, limit: 50000, unit: 'cr', projectedPercent: 118 }],
          dailyBurn: [10, 20, 15, 25],
        }}
      />,
    );
    expect(screen.getByText('Platform Eng')).toBeInTheDocument();
    expect(screen.getByLabelText('Daily burn sparkline')).toBeInTheDocument();
  });

  it('filters members in TeamMemberUsageTable', () => {
    render(
      <TeamMemberUsageTable
        orgId="o1"
        showProjection
        members={[
          { subjectId: 'u1', name: 'Maya Chen', utilizationPercent: 86, projectedPercent: 128, creditsUsed: 8600, status: 'warning' },
          { subjectId: 'u2', name: 'Devon Brooks', utilizationPercent: 42, creditsUsed: 4200, status: 'healthy' },
        ]}
      />,
    );
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'maya' } });
    expect(screen.getByText('Maya Chen')).toBeInTheDocument();
    expect(screen.queryByText('Devon Brooks')).not.toBeInTheDocument();
  });

  it('saves subject-scoped caps in UserCapManagerPanel', async () => {
    const onSaved = vi.fn();
    render(
      <UserCapManagerPanel
        orgId="o1"
        subjectId="usr_maya"
        initialCaps={[
          { meterSlug: 'outcomes', window: MeterCapWindowENUM.MONTH, softCap: '160', hardCap: '200', thresholds: '75, 90', enforceHardCap: true },
        ]}
        onSaved={onSaved}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save User Caps' }));
    expect(onSaved).toHaveBeenCalled();
    expect(await screen.findByText(/Saved 1 subject-scoped caps/)).toBeInTheDocument();
  });

  it('switches dimensions in TopConsumersLeaderboard', () => {
    render(
      <TopConsumersLeaderboard
        orgId="o1"
        switchableDimensions={[
          { key: 'users', label: 'Users' },
          { key: 'models', label: 'Models' },
        ]}
        dataByDimension={{
          users: [{ label: 'Priya Patel', valueLabel: '12,900 cr', percent: 100 }],
          models: [{ label: 'claude-sonnet-4-6', valueLabel: '46,200 cr', percent: 100 }],
        }}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Models' }));
    expect(screen.getByText('claude-sonnet-4-6')).toBeInTheDocument();
  });

  it('approves partial amount in CapacityApprovalQueue', () => {
    const onApprove = vi.fn();
    const onDeny = vi.fn();
    render(
      <CapacityApprovalQueue
        orgId="o1"
        requests={[
          { id: 'r1', requesterName: 'Maya Chen', currentPercent: 86, projectedPercent: 128, requestedAmount: '5000', resourceLabel: 'cr', justification: 'Batch run' },
        ]}
        onApprove={onApprove}
        onDeny={onDeny}
      />,
    );
    fireEvent.change(screen.getByLabelText('Approve amount for Maya Chen'), { target: { value: '3000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalledWith(expect.objectContaining({ id: 'r1' }), '3000');
    expect(screen.getByText('Approved (+3000)')).toBeInTheDocument();
  });

  it('guards against over-allocation in OrgPoolAllocator', () => {
    const onSaveAllocations = vi.fn();
    render(
      <OrgPoolAllocator
        orgId="o1"
        totalPool={10000}
        step={1000}
        targets={[
          { id: 'eng', label: 'Eng', allocated: 6000 },
          { id: 'cs', label: 'CS', allocated: 3000 },
        ]}
        onSaveAllocations={onSaveAllocations}
      />,
    );
    fireEvent.change(screen.getByLabelText('CS allocation'), { target: { value: '6000' } });
    expect(screen.getByText(/Over-allocated by 2,000/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save Allocations' })).toBeDisabled();
  });
});
