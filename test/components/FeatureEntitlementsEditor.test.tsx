import { http, HttpResponse } from 'msw';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  entitlementEntriesToRecord,
  entitlementEntryToValue,
  FeatureEntitlementsEditor,
  recordToEntitlementEntries,
} from '../../src/components/admin/AdminConsole/PlansTab/FeatureEntitlementsEditor';
import { server } from '../setup';
import { makeWrapper, renderWithProviders } from '../test-utils';

const BASE = 'http://test.local/api';

describe('FeatureEntitlementsEditor helpers', () => {
  it('converts blank numeric strings to null instead of 0', () => {
    expect(entitlementEntryToValue({ key: 'maxSeats', kind: 'number', value: '' })).toBeNull();
    expect(entitlementEntryToValue({ key: 'maxSeats', kind: 'number', value: '   ' })).toBeNull();
    expect(entitlementEntryToValue({ key: 'maxSeats', kind: 'number', value: '42' })).toBe(42);
    expect(entitlementEntryToValue({ key: 'maxSeats', kind: 'number', value: 'NaN' })).toBeNull();
  });

  it('converts boolean, string, and multi_select entries and round-trips records', () => {
    expect(entitlementEntryToValue({ key: 'sso', kind: 'boolean', value: 'true' })).toBe(true);
    expect(entitlementEntryToValue({ key: 'sso', kind: 'boolean', value: 'false' })).toBe(false);
    expect(entitlementEntryToValue({ key: 'tier', kind: 'string', value: 'gold' })).toBe('gold');
    expect(
      entitlementEntryToValue({
        key: 'regions',
        kind: 'multi_select',
        value: '',
        selectedValues: ['us', 'eu', 'us'],
      }),
    ).toEqual(['us', 'eu']);

    const rec = entitlementEntriesToRecord([
      { key: '  ', kind: 'string', value: 'ignored' },
      { key: 'seats', kind: 'number', value: ' ' },
      { key: 'sso', kind: 'boolean', value: 'true' },
      { key: 'limit', kind: 'number', value: '10' },
      { key: 'tier', kind: 'string', value: 'pro' },
      { key: 'regions', kind: 'multi_select', value: '', selectedValues: ['us', 'eu'] },
    ]);
    expect(rec).toEqual({ sso: true, limit: 10, tier: 'pro', regions: ['us', 'eu'] });

    const roundTrip = recordToEntitlementEntries(rec);
    expect(roundTrip).toEqual([
      { key: 'sso', kind: 'boolean', value: 'true' },
      { key: 'limit', kind: 'number', value: '10' },
      { key: 'tier', kind: 'string', value: 'pro' },
      { key: 'regions', kind: 'multi_select', value: 'us, eu', selectedValues: ['us', 'eu'] },
    ]);
    expect(recordToEntitlementEntries(undefined)).toEqual([]);
  });
});

describe('FeatureEntitlementsEditor component', () => {
  it('adds an available feature from the catalog and removes it', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    server.use(
      http.get(`${BASE}/admin/token-svc/features`, () =>
        HttpResponse.json({
          items: [
            {
              id: 'f-1',
              key: 'sso',
              name: 'SSO',
              description: null,
              valueType: 'boolean',
              options: [],
              defaultValue: true,
              isActive: true,
              createdAt: '2026-12-01T00:00:00.000Z',
              updatedAt: '2026-12-01T00:00:00.000Z',
            },
          ],
          nextCursor: null,
        }),
      ),
    );

    const Wrapper = makeWrapper({ router: true });
    const { rerender } = renderWithProviders(
      <FeatureEntitlementsEditor value={[]} onChange={onChange} />,
    );
    await waitFor(() => expect(screen.getByRole('button', { name: /^Add feature$/i })).toBeEnabled());
    await user.click(screen.getByRole('button', { name: /^Add feature$/i }));
    expect(onChange).toHaveBeenCalledWith([{ key: 'sso', kind: 'boolean', value: 'true' }]);

    rerender(
      <Wrapper>
        <FeatureEntitlementsEditor
          value={[{ key: 'sso', kind: 'boolean', value: 'true' }]}
          onChange={onChange}
        />
      </Wrapper>,
    );
    await user.click(screen.getByRole('button', { name: /Remove/i }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });
});
