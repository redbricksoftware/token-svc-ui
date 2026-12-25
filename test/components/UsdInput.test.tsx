import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { UsdInput } from '../../src/components/shared/UsdInput';
import { STRINGS } from '../../src/strings';

function Harness() {
  const [val, setVal] = useState('');
  return (
    <div>
      <label htmlFor="amt">Amount</label>
      <UsdInput id="amt" value={val} onChange={setVal} />
      <button type="button" onClick={() => setVal('10.00')}>
        Set 10
      </button>
    </div>
  );
}

describe('UsdInput', () => {
  it('clears stale validation error when value changes externally', async () => {
    render(<Harness />);
    const input = screen.getByLabelText('Amount');
    await userEvent.type(input, '0.005');
    expect(screen.getByRole('alert')).toHaveTextContent(STRINGS.money.tooManyDecimals);

    await userEvent.click(screen.getByRole('button', { name: 'Set 10' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
