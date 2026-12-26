import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PricingProfileEditor } from '../../src/components/admin/AdminConsole/SetupWizard/steps/PricingProfileEditor';

describe('PricingProfileEditor', () => {
  const cost = { inUsd: '2.00', outUsd: '8.00', cacheReadUsd: '0.20', cacheWriteUsd: '0.00' };

  it('validates empty/duplicate slug, floor margin, and adds a flat-markup profile', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    const onCancel = vi.fn();

    render(
      <PricingProfileEditor
        modelDisplayName="GPT-4o"
        cost={cost}
        pegMicroCents="1000000"
        existingSlugs={['existing-profile']}
        onAdd={onAdd}
        onCancel={onCancel}
      />,
    );

    // Empty name/slug error
    await user.click(screen.getByRole('button', { name: 'Add profile' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Enter a profile name or slug/i);

    // Duplicate slug error
    await user.type(screen.getByLabelText(/Profile name/i), 'Existing Profile');
    await user.click(screen.getByRole('button', { name: 'Add profile' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/already exists/i);

    // Valid slug + preset markup button
    const nameInput = screen.getByLabelText(/Profile name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Doc Agent');
    await user.click(screen.getByRole('button', { name: /\+200% \(3x\)/i }));
    await user.click(screen.getByRole('button', { name: 'Add profile' }));

    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        slug: 'doc-agent',
        label: 'Doc Agent',
        rate: expect.objectContaining({
          pricingMode: 'flat_markup',
          flatMarkupPct: '200',
          inUsd: '6.00',
          outUsd: '24.00',
        }),
      }),
    );

    await user.click(screen.getByRole('button', { name: /Cancel/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('supports custom per-token pricing mode and enforces minimum margin floor and peg presence', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();

    const { unmount } = render(
      <PricingProfileEditor
        modelDisplayName="Claude"
        cost={cost}
        pegMicroCents="1000000"
        existingSlugs={[]}
        onAdd={onAdd}
        onCancel={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText(/Profile name/i), 'Custom Tier');
    await user.click(screen.getByRole('radio', { name: /Custom/i }));

    // Set input price below 20% margin floor ($2.00 cost -> floor $2.40)
    const inInput = screen.getByLabelText(/Profile Input/i);
    await user.clear(inInput);
    await user.type(inInput, '2.00');
    await user.click(screen.getByRole('button', { name: 'Add profile' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/minimum margin floor/i);

    // Fix price and add
    await user.clear(inInput);
    await user.type(inInput, '3.00');
    await user.click(screen.getByRole('button', { name: 'Add profile' }));
    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        slug: 'custom-tier',
        rate: expect.objectContaining({ pricingMode: 'custom', inUsd: '3.00' }),
      }),
    );
    unmount();

    // Missing peg error
    render(
      <PricingProfileEditor
        modelDisplayName="Claude"
        cost={cost}
        pegMicroCents={null}
        existingSlugs={[]}
        onAdd={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    await user.type(screen.getByLabelText(/Profile name/i), 'No Peg');
    await user.click(screen.getByRole('button', { name: 'Add profile' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/credit-to-currency ratio/i);
  });

  it('validates invalid flat markup, target < floor, blank custom rate, and zero/exceeds-peg rates', async () => {
    const user = userEvent.setup();
    render(
      <PricingProfileEditor
        modelDisplayName="GPT"
        cost={cost}
        pegMicroCents="1000000"
        existingSlugs={[]}
        onAdd={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText(/Profile name/i), 'Edge Tier');

    // Negative/invalid flat markup
    const markupInput = screen.getByLabelText(/Profile markup over vendor cost/i);
    await user.clear(markupInput);
    await user.type(markupInput, '-5');
    await user.click(screen.getByRole('button', { name: 'Add profile' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/flat markup/i);

    // Fix markup, set target < floor
    await user.clear(markupInput);
    await user.type(markupInput, '100');
    const targetInput = screen.getByLabelText(/Target|Alert/i);
    const floorInput = screen.getByLabelText(/Minimum|Floor/i);
    await user.clear(targetInput);
    await user.type(targetInput, '10');
    await user.clear(floorInput);
    await user.type(floorInput, '30');
    await user.click(screen.getByRole('button', { name: 'Add profile' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/greater than or equal/i);

    // Fix guardrails, switch to custom mode, clear input -> required error
    await user.clear(targetInput);
    await user.type(targetInput, '50');
    await user.click(screen.getByRole('radio', { name: /Custom/i }));
    const inInput = screen.getByLabelText(/Profile Input/i);
    await user.clear(inInput);
    await user.click(screen.getByRole('button', { name: 'Add profile' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Input client rate is required/i);

    // Zero rate error
    await user.type(inInput, '0.00');
    await user.click(screen.getByRole('button', { name: 'Add profile' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/greater than \$0\.00/i);

    // Exceeds peg error
    await user.clear(inInput);
    await user.type(inInput, '50000');
    await user.click(screen.getByRole('button', { name: 'Add profile' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/exceeds|credit/i);
  });
});
