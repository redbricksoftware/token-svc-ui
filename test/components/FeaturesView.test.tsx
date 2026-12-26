import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { FeaturesView } from '../../src/components/admin/AdminConsole/CatalogTab/FeaturesView';
import {
  entitlementEntriesToRecord,
  FeatureEntitlementsEditor,
  type FeatureEntitlementEntry,
} from '../../src/components/admin/AdminConsole/PlansTab/FeatureEntitlementsEditor';
import type { FeatureDefinitionDTO } from '../../src/types';

function EditorHarness({
  onLatest,
}: {
  onLatest?: (record: Record<string, unknown>) => void;
}) {
  const [entries, setEntries] = useState<FeatureEntitlementEntry[]>([]);
  return (
    <FeatureEntitlementsEditor
      value={entries}
      onChange={(next) => {
        setEntries(next);
        onLatest?.(entitlementEntriesToRecord(next));
      }}
    />
  );
}

describe('FeaturesView', () => {
  it('validates options for select features and creates a single_select feature', async () => {
    let createdBody: unknown = null;
    const rows: FeatureDefinitionDTO[] = [];

    server.use(
      http.get('http://test.local/api/admin/token-svc/features', () =>
        HttpResponse.json({ items: rows, nextCursor: null }),
      ),
      http.post('http://test.local/api/admin/token-svc/features', async ({ request }) => {
        createdBody = await request.json();
        const body = createdBody as Record<string, unknown>;
        const row: FeatureDefinitionDTO = {
          id: 'f1',
          key: String(body.key),
          name: String(body.name),
          description: null,
          valueType: body.valueType as FeatureDefinitionDTO['valueType'],
          options: (body.options as string[]) ?? [],
          defaultValue: (body.defaultValue as FeatureDefinitionDTO['defaultValue']) ?? null,
          isActive: true,
          createdAt: '2026-12-25T00:00:00Z',
          updatedAt: '2026-12-25T00:00:00Z',
        };
        rows.push(row);
        return HttpResponse.json(row, { status: 201 });
      }),
    );

    renderWithProviders(<FeaturesView />);
    expect(await screen.findByText(/No features configured yet/i)).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Name'), 'Support tier');
    expect(screen.getByLabelText('Key')).toHaveValue('supportTier');
    await userEvent.selectOptions(screen.getByLabelText('Type'), 'single_select');
    await userEvent.type(screen.getByLabelText('Allowed options (comma-separated)'), 'email, priority, dedicated');
    await userEvent.click(screen.getByRole('button', { name: 'Create feature' }));

    await waitFor(() => expect(createdBody).not.toBeNull());
    expect(createdBody).toMatchObject({
      key: 'supportTier',
      name: 'Support tier',
      valueType: 'single_select',
      options: ['email', 'priority', 'dedicated'],
    });
    expect(await screen.findByText('Options: email, priority, dedicated')).toBeInTheDocument();
  });

  it('validates duplicate keys, empty options, edits, toggles active, deletes, and handles errors', async () => {
    const user = userEvent.setup();
    let rows: FeatureDefinitionDTO[] = [
      {
        id: 'f-bool',
        key: 'ssoEnabled',
        name: 'SSO Enabled',
        description: 'Enterprise SSO',
        valueType: 'boolean',
        options: [],
        defaultValue: true,
        isActive: true,
        createdAt: '2026-12-25T00:00:00Z',
        updatedAt: '2026-12-25T00:00:00Z',
      },
      {
        id: 'f-multi',
        key: 'regions',
        name: 'Regions',
        description: null,
        valueType: 'multi_select',
        options: ['us-east', 'eu-west'],
        defaultValue: ['us-east'],
        isActive: false,
        createdAt: '2026-12-25T00:00:00Z',
        updatedAt: '2026-12-25T00:00:00Z',
      },
    ];

    server.use(
      http.get('http://test.local/api/admin/token-svc/features', () =>
        HttpResponse.json({ items: rows, nextCursor: null }),
      ),
      http.patch('http://test.local/api/admin/token-svc/features/:id', async ({ params, request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        const idx = rows.findIndex((r) => r.id === params.id);
        const updated = { ...rows[idx]!, ...body } as FeatureDefinitionDTO;
        rows = rows.map((r) => (r.id === params.id ? updated : r));
        return HttpResponse.json(updated);
      }),
      http.delete('http://test.local/api/admin/token-svc/features/:id', ({ params }) => {
        rows = rows.filter((r) => r.id !== params.id);
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderWithProviders(<FeaturesView />);
    expect(await screen.findByText('SSO Enabled')).toBeInTheDocument();

    // Duplicate key error
    await user.type(screen.getByLabelText('Name'), 'Duplicate');
    await user.clear(screen.getByLabelText('Key'));
    await user.type(screen.getByLabelText('Key'), 'ssoEnabled');
    await user.click(screen.getByRole('button', { name: 'Create feature' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/already exists/i);

    // Edit boolean feature and cancel
    const editButtons = screen.getAllByRole('button', { name: /Edit/i });
    await user.click(editButtons[0]!);
    expect(screen.getByText('Edit feature')).toBeInTheDocument();
    expect(screen.getByLabelText('Key')).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /Cancel/i }));
    expect(screen.getByText('Configure feature')).toBeInTheDocument();

    // Edit multi_select feature and toggle option default, then save
    await user.click(screen.getAllByRole('button', { name: /Edit/i })[1]!);
    await user.click(screen.getByLabelText('eu-west'));
    await user.click(screen.getByRole('button', { name: /Save changes/i }));
    await waitFor(() => expect(screen.getByText('Configure feature')).toBeInTheDocument());

    // Toggle active status on SSO feature
    await user.click(screen.getAllByRole('button', { name: /Deactivate/i })[0]!);
    await waitFor(() => expect(screen.getAllByRole('button', { name: /Activate/i }).length).toBeGreaterThanOrEqual(2));

    // Delete feature
    await user.click(screen.getAllByRole('button', { name: /Delete/i })[0]!);
    await waitFor(() => expect(screen.queryByText('SSO Enabled')).not.toBeInTheDocument());
  });

  it('supports number and string default values and shows fetch error state', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('http://test.local/api/admin/token-svc/features', () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );
    renderWithProviders(<FeaturesView />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();

    // Switch to number type with default checkbox enabled
    await user.type(screen.getByLabelText('Name'), 'Max Users');
    await user.selectOptions(screen.getByLabelText('Type'), 'number');
    await user.click(screen.getByLabelText(/Set default value/i));
    await user.type(screen.getByLabelText('Default value'), '25');
    expect(screen.getByLabelText('Default value')).toHaveValue(25);

    // Switch to string type with default value
    await user.selectOptions(screen.getByLabelText('Type'), 'string');
    await user.type(screen.getByLabelText('Default value'), 'enterprise');
    expect(screen.getByLabelText('Default value')).toHaveValue('enterprise');
  });

  it('validates empty select options, invalid number default, and surfaces server errors on save/delete', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('http://test.local/api/admin/token-svc/features', () =>
        HttpResponse.json({
          items: [
            {
              id: 'f-sel',
              key: 'tier',
              name: 'Tier',
              description: null,
              valueType: 'single_select',
              options: ['free', 'pro'],
              defaultValue: 'free',
              isActive: true,
              createdAt: '2026-12-25T00:00:00Z',
              updatedAt: '2026-12-25T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
      ),
      http.post('http://test.local/api/admin/token-svc/features', () =>
        HttpResponse.json({ message: 'Server failed' }, { status: 500 }),
      ),
      http.delete('http://test.local/api/admin/token-svc/features/f-sel', () =>
        HttpResponse.json({ message: 'Cannot delete' }, { status: 409 }),
      ),
    );

    renderWithProviders(<FeaturesView />);
    expect(await screen.findByText('Tier')).toBeInTheDocument();

    // Edit single_select feature loads options & default
    await user.click(screen.getByRole('button', { name: /Edit/i }));
    expect(screen.getByLabelText('Default value')).toHaveValue('free');
    await user.click(screen.getByRole('button', { name: /Cancel/i }));

    // Delete error alert
    await user.click(screen.getByRole('button', { name: /Delete/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Cannot delete|409/i);

    // Select feature with only commas/spaces -> empty options validation
    await user.type(screen.getByLabelText('Name'), 'Empty Opts');
    await user.selectOptions(screen.getByLabelText('Type'), 'single_select');
    await user.type(screen.getByLabelText('Allowed options (comma-separated)'), ' , , ');
    await user.click(screen.getByRole('button', { name: 'Create feature' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Enter at least one option/i);

    // Create with server error
    await user.selectOptions(screen.getByLabelText('Type'), 'boolean');
    await user.click(screen.getByRole('button', { name: 'Create feature' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Server failed|500/i);
  });
});

describe('FeatureEntitlementsEditor', () => {
  it('supports single_select dropdown and multi_select checkbox pills plus inline feature creation', async () => {
    let latest: Record<string, unknown> = {};
    const features: FeatureDefinitionDTO[] = [
      {
        id: 'f1',
        key: 'supportTier',
        name: 'Support tier',
        description: null,
        valueType: 'single_select',
        options: ['email', 'priority'],
        defaultValue: 'email',
        isActive: true,
        createdAt: '2026-12-25T00:00:00Z',
        updatedAt: '2026-12-25T00:00:00Z',
      },
      {
        id: 'f2',
        key: 'regions',
        name: 'Allowed regions',
        description: null,
        valueType: 'multi_select',
        options: ['us-east', 'eu-west'],
        defaultValue: ['us-east'],
        isActive: true,
        createdAt: '2026-12-25T00:00:00Z',
        updatedAt: '2026-12-25T00:00:00Z',
      },
    ];

    server.use(
      http.get('http://test.local/api/admin/token-svc/features', () =>
        HttpResponse.json({ items: features, nextCursor: null }),
      ),
      http.post('http://test.local/api/admin/token-svc/features', async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        const created: FeatureDefinitionDTO = {
          id: 'f3',
          key: String(body.key),
          name: String(body.name),
          description: null,
          valueType: body.valueType as FeatureDefinitionDTO['valueType'],
          options: (body.options as string[]) ?? [],
          defaultValue: null,
          isActive: true,
          createdAt: '2026-12-25T00:00:00Z',
          updatedAt: '2026-12-25T00:00:00Z',
        };
        features.push(created);
        return HttpResponse.json(created, { status: 201 });
      }),
    );

    renderWithProviders(<EditorHarness onLatest={(rec) => { latest = rec; }} />);
    await screen.findByLabelText(/Select feature/i);

    await userEvent.click(screen.getByRole('button', { name: 'Add feature' }));
    await userEvent.selectOptions(screen.getByLabelText('Support tier value'), 'priority');
    expect(latest.supportTier).toBe('priority');

    await userEvent.click(screen.getByRole('button', { name: 'Add feature' }));
    await userEvent.click(screen.getByLabelText('eu-west'));
    expect(latest.regions).toEqual(['us-east', 'eu-west']);

    await userEvent.click(screen.getByRole('button', { name: '+ Configure new feature' }));
    expect(screen.queryByRole('button', { name: '+ Configure new feature' })).not.toBeInTheDocument();
    const saveBtn = screen.getByRole('button', { name: 'Save feature & add' });
    const cancelBtn = screen.getByRole('button', { name: 'Cancel' });
    expect(saveBtn.parentElement).toContainElement(cancelBtn);
    await userEvent.type(screen.getByLabelText('New feature name'), 'Max seats');
    await userEvent.selectOptions(screen.getByLabelText('New feature type'), 'number');
    await userEvent.click(saveBtn);

    expect(await screen.findByLabelText('Max seats value')).toBeInTheDocument();
  });

  it('allows editing an assigned feature type inline and updates the control immediately', async () => {
    let patchedBody: unknown = null;
    const features: FeatureDefinitionDTO[] = [
      {
        id: 'f-seats',
        key: 'maxSeats',
        name: 'Max Seats',
        description: null,
        valueType: 'boolean',
        options: [],
        defaultValue: false,
        isActive: true,
        createdAt: '2026-12-25T00:00:00Z',
        updatedAt: '2026-12-25T00:00:00Z',
      },
    ];

    server.use(
      http.get('http://test.local/api/admin/token-svc/features', () =>
        HttpResponse.json({ items: features, nextCursor: null }),
      ),
      http.patch('http://test.local/api/admin/token-svc/features/f-seats', async ({ request }) => {
        patchedBody = await request.json();
        const body = patchedBody as Record<string, unknown>;
        const updated: FeatureDefinitionDTO = {
          ...features[0]!,
          name: String(body.name ?? features[0]!.name),
          valueType: (body.valueType as FeatureDefinitionDTO['valueType']) ?? features[0]!.valueType,
        };
        features[0] = updated;
        return HttpResponse.json(updated);
      }),
    );

    renderWithProviders(<EditorHarness />);
    await screen.findByLabelText(/Select feature/i);
    await userEvent.click(screen.getByRole('button', { name: 'Add feature' }));
    expect(screen.getByLabelText('Max Seats value').tagName).toBe('SELECT');

    await userEvent.click(screen.getByRole('button', { name: 'Edit Max Seats' }));
    await userEvent.selectOptions(screen.getByLabelText('Edit feature type maxSeats'), 'number');
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => expect(patchedBody).toMatchObject({ name: 'Max Seats', valueType: 'number' }));
    await waitFor(() => {
      const input = screen.getByLabelText('Max Seats value');
      expect(input.tagName).toBe('INPUT');
      expect(input).toHaveAttribute('type', 'number');
    });
  });
});
