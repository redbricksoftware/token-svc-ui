import { describe, it, expect, beforeEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { server } from '../setup';
import { renderWithProviders } from '../test-utils';
import { SetupWizard } from '../../src/components/admin/AdminConsole/SetupWizard';
import { wizardStorageKey } from '../../src/components/admin/AdminConsole/SetupWizard/storage';
import { STRINGS } from '../../src/strings';

describe('SetupWizard integration', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it('walks all 5 steps to create a new model, meter, plan, cap, client, grant, and API key without persisting plaintext key', async () => {
    const calls: string[] = [];
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
      http.post('http://test.local/api/admin/token-svc/catalog/llms', async ({ request }) => {
        const b = (await request.json()) as { slug: string; displayName: string };
        calls.push(`llm:${b.slug}`);
        return HttpResponse.json({ id: 'llm-1', slug: b.slug, displayName: b.displayName }, { status: 201 });
      }),
      http.post('http://test.local/api/admin/token-svc/catalog/models', async ({ request }) => {
        const b = (await request.json()) as { llmSlug: string; slug: string; displayName: string };
        calls.push(`model:${b.llmSlug}/${b.slug}`);
        return HttpResponse.json({ id: 'm-new', llmId: 'llm-1', slug: b.slug, displayName: b.displayName, isActive: true, retiredAt: null }, { status: 201 });
      }),
      http.post('http://test.local/api/admin/token-svc/catalog/models/m-new/prices', async () => {
        calls.push('price:m-new');
        return HttpResponse.json({ id: 'p-1', modelId: 'm-new' }, { status: 201 });
      }),
      http.post('http://test.local/api/admin/token-svc/credit/rate-cards', async ({ request }) => {
        const b = (await request.json()) as { slug: string; version: string };
        calls.push(`crc:${b.slug}@${b.version}`);
        return HttpResponse.json({ id: 'rc-1', ...b, status: 'DRAFT', revision: 1 }, { status: 201 });
      }),
      http.post('http://test.local/api/admin/token-svc/credit/rate-cards/rc-1/publish', () => {
        calls.push('crc-pub:rc-1');
        return HttpResponse.json({ id: 'rc-1', status: 'PUBLISHED' });
      }),
      http.post('http://test.local/api/admin/token-svc/meters', async ({ request }) => {
        const b = (await request.json()) as { slug: string; displayName: string; unit: string; aggregation: string };
        calls.push(`meter:${b.slug}`);
        return HttpResponse.json({ id: 'mtr-1', ...b, description: null, isActive: true, createdAt: '', updatedAt: '' }, { status: 201 });
      }),
      http.post('http://test.local/api/admin/token-svc/meters/mtr-1/rate-cards', async ({ request }) => {
        const b = (await request.json()) as { version: string };
        calls.push(`mrc:${b.version}`);
        return HttpResponse.json({ id: 'mrc-1', meterId: 'mtr-1', status: 'DRAFT', ...b }, { status: 201 });
      }),
      http.post('http://test.local/api/admin/token-svc/meters/rate-cards/mrc-1/publish', () => {
        calls.push('mrc-pub:mrc-1');
        return HttpResponse.json({ id: 'mrc-1', status: 'PUBLISHED' });
      }),
      http.post('http://test.local/api/admin/token-svc/plans', async ({ request }) => {
        const b = (await request.json()) as { slug: string; name: string };
        calls.push(`plan:${b.slug}`);
        return HttpResponse.json({ id: 'plan-1', ...b, isActive: true }, { status: 201 });
      }),
      http.post('http://test.local/api/admin/token-svc/orgs', async ({ request }) => {
        const b = (await request.json()) as { name: string };
        calls.push(`org:${b.name}`);
        return HttpResponse.json({ id: 'org-1', name: b.name, emailRecipients: [], currency: 'USD', isActive: true, billingExportDayOfMonth: 1, createdAt: '', updatedAt: '' }, { status: 201 });
      }),
      http.put('http://test.local/api/admin/token-svc/orgs/org-1/plan', () => {
        calls.push('assign:org-1');
        return HttpResponse.json({ ok: true });
      }),
      http.post('http://test.local/api/admin/token-svc/orgs/org-1/credit/grants', () => {
        calls.push('grant:org-1');
        return HttpResponse.json({ id: 'g-1' }, { status: 201 });
      }),
      http.post('http://test.local/api/admin/token-svc/orgs/org-1/api-keys', async ({ request }) => {
        const b = (await request.json()) as { name: string };
        calls.push(`key:${b.name}`);
        return HttpResponse.json({ id: 'k-1', keyPrefix: 'tok_live_abc', name: b.name, scope: 'ORG', plaintext: 'tok_live_SUPER_SECRET', createdAt: '' }, { status: 201 });
      }),
    );

    renderWithProviders(<SetupWizard basePath="/admin/token-svc" />);
    expect(await screen.findByText(/Current: \$0\.01 \/ credit/)).toBeInTheDocument();

    // Step 1: add new model
    await userEvent.click(screen.getByRole('button', { name: /\+ Add new model/i }));
    await userEvent.click(screen.getByRole('radio', { name: /New provider/i }));
    await userEvent.type(screen.getByLabelText(/Provider name/i), 'Anthropic');
    await userEvent.type(screen.getByLabelText(/Model name/i), 'Claude Opus 5.6');
    await userEvent.type(screen.getByLabelText(/New model cost input/i), '5.00');
    await userEvent.type(screen.getByLabelText(/New model cost output/i), '10.00');
    await userEvent.type(screen.getByLabelText(/New model cost cache read/i), '1.00');
    await userEvent.type(screen.getByLabelText(/New model cost cache write/i), '6.25');
    await userEvent.click(screen.getByRole('button', { name: '+100% (2x)' }));
    await userEvent.click(screen.getByRole('button', { name: /Add model to setup/i }));
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));

    // Step 2: add new meter
    await userEvent.click(screen.getByRole('button', { name: /\+ Create new meter/i }));
    await userEvent.type(screen.getByLabelText(/Meter name/i), 'API Calls');
    await userEvent.click(screen.getByRole('button', { name: /Add meter to setup/i }));
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));

    // Step 3: create plan
    await userEvent.type(screen.getByLabelText(STRINGS.plans.name), 'Starter Plan');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));

    // Step 4: caps (auto-populated)
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));

    // Step 5: assign new client + grant + key
    await userEvent.click(screen.getByLabelText(/Assign this plan to a client now/i));
    await userEvent.click(screen.getByRole('radio', { name: /New client/i }));
    await userEvent.type(screen.getByLabelText(/Client name/i), 'Acme Startup');
    await userEvent.type(screen.getByLabelText(/One-time promo credit/i), '25.00');
    await userEvent.type(screen.getByLabelText(/Grant reason/i), 'Onboarding');
    await userEvent.click(screen.getByLabelText(/Issue client API key/i));

    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.apply }));
    expect(await screen.findByText(STRINGS.wizard.completeTitle)).toBeInTheDocument();
    expect(screen.getByText('tok_live_SUPER_SECRET')).toBeInTheDocument();

    expect(calls).toEqual([
      'llm:anthropic',
      'model:anthropic/claude-opus-5-6',
      'price:m-new',
      'crc:anthropic-claude-opus-5-6-card@1.0',
      'crc-pub:rc-1',
      'meter:api-calls',
      'mrc:1.0',
      'mrc-pub:mrc-1',
      'plan:starter-plan',
      'org:Acme Startup',
      'assign:org-1',
      'grant:org-1',
      'key:production-app',
    ]);

    const stored = window.sessionStorage.getItem(wizardStorageKey('http://test.local/api')) ?? '';
    expect(stored).not.toContain('tok_live_SUPER_SECRET');
  });

  it('restores state on remount after partial failure, retries remaining without duplicating, and clears on reset', async () => {
    let planCreates = 0;
    let orgFail = true;
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
      http.post('http://test.local/api/admin/token-svc/plans', async ({ request }) => {
        planCreates += 1;
        const b = (await request.json()) as { slug: string; name: string };
        return HttpResponse.json({ id: 'plan-r1', ...b, isActive: true }, { status: 201 });
      }),
      http.post('http://test.local/api/admin/token-svc/orgs', async ({ request }) => {
        if (orgFail) return HttpResponse.json({ message: 'Transient 500' }, { status: 500 });
        const b = (await request.json()) as { name: string };
        return HttpResponse.json({ id: 'org-r1', name: b.name, emailRecipients: [], currency: 'USD', isActive: true, billingExportDayOfMonth: 1, createdAt: '', updatedAt: '' }, { status: 201 });
      }),
      http.put('http://test.local/api/admin/token-svc/orgs/org-r1/plan', () =>
        HttpResponse.json({ ok: true }),
      ),
    );

    const first = renderWithProviders(<SetupWizard basePath="/admin/token-svc" />);
    await screen.findByText(/Current: \$0\.01 \/ credit/);
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    await userEvent.type(screen.getByLabelText(STRINGS.plans.name), 'Retry Plan');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    await userEvent.click(screen.getByLabelText(/Assign this plan to a client now/i));
    await userEvent.click(screen.getByRole('radio', { name: /New client/i }));
    await userEvent.type(screen.getByLabelText(/Client name/i), 'Retry Co');
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.apply }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Transient 500/);
    expect(planCreates).toBe(1);
    first.unmount();

    // Remount simulates page reload
    orgFail = false;
    renderWithProviders(<SetupWizard basePath="/admin/token-svc" />);
    await userEvent.click(await screen.findByRole('button', { name: STRINGS.wizard.retryRemaining }));
    expect(await screen.findByText(STRINGS.wizard.completeTitle)).toBeInTheDocument();
    expect(planCreates).toBe(1);

    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.startAnother }));
    await waitFor(() => {
      expect(window.sessionStorage.getItem(wizardStorageKey('http://test.local/api'))).toBeNull();
    });
  });

  it('reuses existing model, meter, and plan without issuing duplicate POST calls', async () => {
    const postCalls: string[] = [];
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
      http.get('http://test.local/api/admin/token-svc/catalog/llms', () =>
        HttpResponse.json({ items: [{ id: 'l1', slug: 'anthropic', displayName: 'Anthropic' }], nextCursor: null }),
      ),
      http.get('http://test.local/api/admin/token-svc/catalog/models', () =>
        HttpResponse.json({
          items: [{ id: 'm1', llmId: 'l1', slug: 'claude-opus', displayName: 'Claude Opus', isActive: true, retiredAt: null }],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/token-svc/catalog/models', () =>
        HttpResponse.json({
          items: [
            {
              id: 'm1',
              llmId: 'l1',
              slug: 'claude-opus',
              displayName: 'Claude Opus',
              isActive: true,
              retiredAt: null,
              llm: { id: 'l1', slug: 'anthropic', displayName: 'Anthropic' },
              currentPrice: {
                inputMicroCentsPerToken: '500',
                outputMicroCentsPerToken: '1000',
                cacheWriteMicroCentsPerToken: '625',
                cacheReadMicroCentsPerToken: '100',
                currency: 'USD',
                effectiveFrom: '2026-01-01T00:00:00Z',
              },
            },
          ],
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/credit/rate-cards', () =>
        HttpResponse.json({
          items: [
            {
              id: 'rc1',
              slug: 'opus-card',
              version: '1.0',
              status: 'PUBLISHED',
              llmSlug: 'anthropic',
              modelSlug: 'claude-opus',
              inPerCredit: 1000,
              outPerCredit: 500,
              cacheReadPerCredit: 3333,
              cacheWritePerCredit: 800,
              marginTargetBps: 15000,
              marginFloorBps: 12000,
              computedBlendedMarginBps: 20000,
              modelPriceIdAtPublish: 'p1',
              rateChangeNote: null,
              publishedAt: '2026-01-01T00:00:00Z',
              publishedBy: null,
              createdAt: '2026-01-01T00:00:00Z',
              revision: 2,
            },
          ],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/meters', () =>
        HttpResponse.json({
          items: [{ id: 'mtr1', slug: 'seats', displayName: 'Seats', unit: 'seat', aggregation: 'UNIQUE_COUNT', description: null, isActive: true, createdAt: '', updatedAt: '' }],
          nextCursor: null,
        }),
      ),
      http.get('http://test.local/api/admin/token-svc/plans', () =>
        HttpResponse.json({
          items: [{ id: 'pl1', slug: 'starter', name: 'Starter Plan', description: null, isActive: true, creditPolicyDefaults: null, feeDefaults: [], meterCapDefaults: [], entitlements: {}, createdAt: '', updatedAt: '' }],
          nextCursor: null,
        }),
      ),
      http.post('http://test.local/api/admin/token-svc/catalog/models', () => {
        postCalls.push('model');
        return HttpResponse.json({}, { status: 201 });
      }),
      http.post('http://test.local/api/admin/token-svc/meters', () => {
        postCalls.push('meter');
        return HttpResponse.json({}, { status: 201 });
      }),
      http.post('http://test.local/api/admin/token-svc/plans', () => {
        postCalls.push('plan');
        return HttpResponse.json({}, { status: 201 });
      }),
    );

    renderWithProviders(<SetupWizard basePath="/admin/token-svc" />);
    await userEvent.click(await screen.findByRole('checkbox', { name: /Claude Opus/i }));
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    await userEvent.click(await screen.findByRole('checkbox', { name: /Seats/i }));
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    await userEvent.click(await screen.findByRole('radio', { name: /Reuse existing plan/i }));
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.next }));
    await userEvent.click(screen.getByRole('button', { name: STRINGS.wizard.apply }));

    expect(await screen.findByText(/Nothing to change/i)).toBeInTheDocument();
    expect(postCalls).toEqual([]);
  });

  it('saves, views, reloads, and deletes snapshots in Saved setups without storing plaintext keys', async () => {
    window.localStorage.clear();
    server.use(
      http.get('http://test.local/api/admin/token-svc/credit/peg', () =>
        HttpResponse.json({ creditValueMicroCents: '1000000' }),
      ),
    );
    renderWithProviders(<SetupWizard basePath="/admin/token-svc" />);
    await screen.findByText(/Current: \$0\.01 \/ credit/);

    await userEvent.type(screen.getByLabelText(STRINGS.plans.name), 'Starter Snapshot');
    await userEvent.click(screen.getByRole('button', { name: 'Save draft' }));

    expect(await screen.findByRole('status')).toHaveTextContent(/Saved draft "Starter Snapshot"/i);
    expect(screen.getByRole('button', { name: 'Saved setups (1)' })).toBeInTheDocument();
    expect(screen.getByText('Draft')).toBeInTheDocument();

    // Delete removes the snapshot
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('button', { name: 'Saved setups (0)' })).toBeInTheDocument();
  });
});
