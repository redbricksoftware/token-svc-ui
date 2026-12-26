import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  defaultConfigForType,
  TargetConfigBuilder,
} from '../../src/components/admin/AdminConsole/BillingTargetsTab/TargetConfigBuilder';
import { BillingTargetTypeENUM } from '../../src/types';

describe('TargetConfigBuilder', () => {
  it('builds valid defaults for CSV_TEMPLATE, HTTP_MAPPED, and STRIPE', () => {
    expect(defaultConfigForType(BillingTargetTypeENUM.CSV_TEMPLATE).type).toBe('CSV_TEMPLATE');
    expect(defaultConfigForType(BillingTargetTypeENUM.HTTP_MAPPED)).toMatchObject({
      type: 'HTTP_MAPPED',
      url: 'https://billing.example.com/ingest',
      method: 'POST',
    });
    expect(defaultConfigForType(BillingTargetTypeENUM.STRIPE)).toMatchObject({
      type: 'STRIPE',
      mode: 'BOTH',
      stripeCustomerId: '',
    });
  });

  it('enforces url pattern and autoComplete="new-password" on HTTP_MAPPED', () => {
    const onChange = vi.fn();
    render(
      <TargetConfigBuilder
        config={defaultConfigForType(BillingTargetTypeENUM.HTTP_MAPPED)}
        onChange={onChange}
      />,
    );

    const urlInput = screen.getByLabelText(/Endpoint URL/i) as HTMLInputElement;
    expect(urlInput.type).toBe('url');
    expect(urlInput.pattern).toBe('https?://.+');

    const secretInput = screen.getByLabelText(/Auth secret/i) as HTMLInputElement;
    expect(secretInput.type).toBe('password');
    expect(secretInput.getAttribute('autocomplete')).toBe('new-password');
  });

  it('sanitizes STRIPE valueScale (rejects invalid, zero, negative) and uses autoComplete="new-password"', () => {
    const onChange = vi.fn();
    render(
      <TargetConfigBuilder
        config={{
          type: 'STRIPE',
          mode: 'BOTH',
          stripeCustomerId: 'cus_123',
          meterEventMap: {},
        }}
        onChange={onChange}
      />,
    );

    const apiKeyInput = screen.getByLabelText(/Stripe API key/i) as HTMLInputElement;
    expect(apiKeyInput.type).toBe('password');
    expect(apiKeyInput.getAttribute('autocomplete')).toBe('new-password');

    const scaleInput = screen.getByLabelText(/Value scale multiplier/i);
    fireEvent.change(scaleInput, { target: { value: 'abc' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ valueScale: undefined }));

    fireEvent.change(scaleInput, { target: { value: '0' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ valueScale: undefined }));

    fireEvent.change(scaleInput, { target: { value: '-5' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ valueScale: undefined }));

    fireEvent.change(scaleInput, { target: { value: '1000' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ valueScale: 1000 }));
  });

  it('adds and removes CSV_TEMPLATE columns', () => {
    const onChange = vi.fn();
    const csv = defaultConfigForType(BillingTargetTypeENUM.CSV_TEMPLATE);
    render(<TargetConfigBuilder config={csv} onChange={onChange} />);

    fireEvent.click(screen.getByRole('button', { name: /\+ Add column/i }));
    const added = onChange.mock.calls[0]?.[0];
    expect(added.columns).toHaveLength(5);

    fireEvent.click(screen.getAllByRole('button', { name: /Remove/i })[0]!);
    const removed = onChange.mock.calls[1]?.[0];
    expect(removed.columns).toHaveLength(3);
  });
});
