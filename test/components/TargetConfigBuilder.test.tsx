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

  it('edits CSV delimiter, header checkbox, column fields, and reorders columns', () => {
    const onChange = vi.fn();
    const csv = defaultConfigForType(BillingTargetTypeENUM.CSV_TEMPLATE);
    render(<TargetConfigBuilder config={csv} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText(/Delimiter/i), { target: { value: ';' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ delimiter: ';' }));

    fireEvent.click(screen.getByLabelText(/Include header row/i));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ includeHeader: false }));

    const headerInputs = screen.getAllByLabelText(/^Header$/i);
    fireEvent.change(headerInputs[0]!, { target: { value: 'Item SKU' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        columns: expect.arrayContaining([expect.objectContaining({ header: 'Item SKU' })]),
      }),
    );

    const sourceSelects = screen.getAllByLabelText(/Source field/i);
    fireEvent.change(sourceSelects[0]!, { target: { value: 'orgName' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        columns: expect.arrayContaining([expect.objectContaining({ source: 'orgName' })]),
      }),
    );

    const transformSelects = screen.getAllByLabelText(/Transform/i);
    fireEvent.change(transformSelects[0]!, { target: { value: 'CENTS_TO_DECIMAL' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        columns: expect.arrayContaining([expect.objectContaining({ transform: 'CENTS_TO_DECIMAL' })]),
      }),
    );

    // Move first column up is a no-op; move down swaps [0] and [1]
    const callsBefore = onChange.mock.calls.length;
    fireEvent.click(screen.getAllByRole('button', { name: 'Move up' })[0]!);
    expect(onChange.mock.calls.length).toBe(callsBefore);

    fireEvent.click(screen.getAllByRole('button', { name: 'Move down' })[0]!);
    const swapped = onChange.mock.calls[onChange.mock.calls.length - 1]?.[0];
    expect(swapped.columns[0].header).toBe('Name');
    expect(swapped.columns[1].header).toBe('SKU');
  });

  it('edits HTTP_MAPPED fields, auth types, secrets, and header/line mappings', () => {
    const onChange = vi.fn();
    const base = {
      type: 'HTTP_MAPPED' as const,
      url: 'https://billing.example.com/ingest',
      method: 'POST' as const,
      authType: 'API_KEY_HEADER' as const,
      authSecretConfigured: true,
      lineItemsKey: 'items',
      headerMappings: [{ source: 'orgId', target: 'customerId' }],
      lineItemMappings: [{ source: 'sku', target: 'sku' }],
    };
    render(<TargetConfigBuilder config={base} onChange={onChange} />);

    expect(screen.getAllByText(/Secret configured/i).length).toBeGreaterThan(0);

    fireEvent.change(screen.getByLabelText(/Endpoint URL/i), { target: { value: 'https://api.example.com/v2' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ url: 'https://api.example.com/v2' }));

    fireEvent.change(screen.getByLabelText(/^Method$/i), { target: { value: 'PUT' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ method: 'PUT' }));

    fireEvent.change(screen.getByLabelText(/Auth header name/i), { target: { value: 'X-Custom-Key' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ authHeaderName: 'X-Custom-Key' }));

    fireEvent.change(screen.getByLabelText(/Auth secret/i), { target: { value: 'secret-val' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ authSecret: 'secret-val' }));

    fireEvent.change(screen.getByLabelText(/Line items JSON key/i), { target: { value: 'rows' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ lineItemsKey: 'rows' }));

    fireEvent.change(screen.getByLabelText(/Auth type/i), { target: { value: 'NONE' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ authType: 'NONE', authSecret: undefined, authSecretConfigured: false }),
    );

    // Add / edit / remove mappings
    const addButtons = screen.getAllByRole('button', { name: /\+ Add mapping/i });
    fireEvent.click(addButtons[0]!);
    expect(onChange.mock.calls.at(-1)?.[0].headerMappings).toHaveLength(2);

    fireEvent.change(screen.getByPlaceholderText('target.path'), { target: { value: 'account.id' } });
    expect(onChange.mock.calls.at(-1)?.[0].headerMappings[0].target).toBe('account.id');

    fireEvent.click(addButtons[1]!);
    expect(onChange.mock.calls.at(-1)?.[0].lineItemMappings).toHaveLength(2);

    fireEvent.change(screen.getByPlaceholderText('target.field'), { target: { value: 'itemCode' } });
    expect(onChange.mock.calls.at(-1)?.[0].lineItemMappings[0].target).toBe('itemCode');

    const removeButtons = screen.getAllByRole('button', { name: /Remove/i });
    fireEvent.click(removeButtons[0]!);
    expect(onChange.mock.calls.at(-1)?.[0].headerMappings).toHaveLength(0);
    fireEvent.click(removeButtons[1]!);
    expect(onChange.mock.calls.at(-1)?.[0].lineItemMappings).toHaveLength(0);
  });

  it('edits STRIPE mode, customer id, api key, and meterEventMap entries', () => {
    const onChange = vi.fn();
    render(
      <TargetConfigBuilder
        config={{
          type: 'STRIPE',
          mode: 'BOTH',
          stripeCustomerId: 'cus_123',
          apiKeyConfigured: true,
          meterEventMap: { api_calls: 'stripe_api_calls' },
        }}
        onChange={onChange}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Stripe submission mode/i), { target: { value: 'METER_EVENTS' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ mode: 'METER_EVENTS' }));

    fireEvent.change(screen.getByLabelText(/Stripe customer ID/i), { target: { value: 'cus_999' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ stripeCustomerId: 'cus_999' }));

    fireEvent.change(screen.getByLabelText(/Stripe API key/i), { target: { value: 'sk_test_123' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ apiKey: 'sk_test_123' }));

    fireEvent.click(screen.getByRole('button', { name: /\+ Add mapping/i }));
    expect(onChange.mock.calls.at(-1)?.[0].meterEventMap).toMatchObject({
      api_calls: 'stripe_api_calls',
      '': '',
    });

    fireEvent.change(screen.getByPlaceholderText('meter slug'), { target: { value: 'tokens' } });
    expect(onChange.mock.calls.at(-1)?.[0].meterEventMap).toEqual({ tokens: 'stripe_api_calls' });

    fireEvent.change(screen.getByPlaceholderText('stripe_event_name'), { target: { value: 'tok_evt' } });
    expect(onChange.mock.calls.at(-1)?.[0].meterEventMap).toEqual({ api_calls: 'tok_evt' });

    fireEvent.click(screen.getByRole('button', { name: /Remove/i }));
    expect(onChange.mock.calls.at(-1)?.[0].meterEventMap).toEqual({});
  });
});
