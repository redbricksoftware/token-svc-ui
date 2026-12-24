import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm, FormProvider } from 'react-hook-form';
import React from 'react';
import { MoneyInput } from '../../src/components/shared/MoneyInput';

function Harness({ onValue }: { onValue: (v: { cents?: bigint; currency?: string } | undefined) => void }) {
  const methods = useForm<{ amount: { cents: bigint; currency: string } | undefined }>();
  React.useEffect(() => {
    // Test harness only (not a production render path): react-hook-form's watch()
    // subscription is the standard way to assert form values change; the compiler's
    // stale-memo concern doesn't apply since we explicitly unsubscribe on cleanup.
    // eslint-disable-next-line react-hooks/incompatible-library
    const sub = methods.watch((vals) => onValue(vals.amount));
    return () => sub.unsubscribe();
  }, [methods, onValue]);
  return (
    <FormProvider {...methods}>
      <MoneyInput control={methods.control} name="amount" currency="USD" />
    </FormProvider>
  );
}

describe('MoneyInput', () => {
  it('parses input on blur and exposes { cents, currency }', async () => {
    let captured: { cents?: bigint; currency?: string } | undefined = undefined;
    render(<Harness onValue={(v) => { captured = v; }} />);
    const input = screen.getByRole('textbox');
    await userEvent.type(input, '12.34');
    await userEvent.tab();
    expect(captured).toEqual({ cents: 1234n, currency: 'USD' });
  });

  it('shows an inline error for too-many-decimals', async () => {
    render(<Harness onValue={() => {}} />);
    const input = screen.getByRole('textbox');
    await userEvent.type(input, '1.234');
    await userEvent.tab();
    expect(screen.getByRole('alert')).toHaveTextContent(/decimal/i);
  });

  it('sets aria-invalid + aria-describedby when an error is present', async () => {
    render(<Harness onValue={() => {}} />);
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-invalid', 'false');
    await userEvent.type(input, '1.234');
    await userEvent.tab();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    const describedBy = input.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy!)).toHaveTextContent(/decimal/i);
  });

  it('resyncs the displayed text when field.value changes externally (form.reset)', async () => {
    function ResetHarness() {
      const methods = useForm<{ amount: { cents: bigint; currency: string } | undefined }>({
        defaultValues: { amount: { cents: 1000n, currency: 'USD' } },
      });
      return (
        <FormProvider {...methods}>
          <MoneyInput control={methods.control} name="amount" currency="USD" />
          <button type="button" onClick={() => methods.reset({ amount: { cents: 2500n, currency: 'USD' } })}>
            reset
          </button>
        </FormProvider>
      );
    }
    render(<ResetHarness />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toContain('10.00');
    await userEvent.click(screen.getByText('reset'));
    expect(input.value).toContain('25.00');
  });
});
