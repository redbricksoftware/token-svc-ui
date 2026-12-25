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
    await userEvent.type(screen.getByLabelText('New feature name'), 'Max seats');
    await userEvent.selectOptions(screen.getByLabelText('New feature type'), 'number');
    await userEvent.click(screen.getByRole('button', { name: 'Save feature & add' }));

    expect(await screen.findByLabelText('Max seats value')).toBeInTheDocument();
  });
});
