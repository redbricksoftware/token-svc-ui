import {
  BillingTargetTypeENUM,
  MappingTransformENUM,
  type BillingTargetConfigDTO,
  type CsvColumnMappingDTO,
  type FieldMappingDTO,
} from '../../../../types';
import { Button } from '../../../shared/ui/Button';
import { STRINGS } from '../../../../strings';

const LINE_SOURCES = [
  'sku',
  'name',
  'kind',
  'unit',
  'quantityDecimal',
  'quantityMicro',
  'totalCents',
  'totalUsd',
  'creditsMicro',
  'orgId',
  'orgName',
  'currency',
  'from',
  'to',
] as const;

const HEADER_SOURCES = ['orgId', 'orgName', 'currency', 'from', 'to', 'totalCents', 'totalUsd', 'totalCreditsMicro'] as const;

export interface TargetConfigBuilderProps {
  config: BillingTargetConfigDTO;
  onChange: (next: BillingTargetConfigDTO) => void;
}

export function TargetConfigBuilder({ config, onChange }: TargetConfigBuilderProps) {
  if (config.type === 'CSV_TEMPLATE') {
    const updateCol = (idx: number, patch: Partial<CsvColumnMappingDTO>) => {
      onChange({
        ...config,
        columns: config.columns.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
      });
    };
    const moveCol = (idx: number, dir: -1 | 1) => {
      const next = [...config.columns];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return;
      [next[idx], next[target]] = [next[target]!, next[idx]!];
      onChange({ ...config, columns: next });
    };
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label>
            Delimiter
            <select
              className="ml-2 h-8 rounded-md border border-zinc-300 px-2"
              value={config.delimiter ?? ','}
              onChange={(e) => onChange({ ...config, delimiter: e.target.value })}
            >
              <option value=",">Comma (,)</option>
              <option value=";">Semicolon (;)</option>
              <option value={'\t'}>Tab</option>
            </select>
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={config.includeHeader !== false}
              onChange={(e) => onChange({ ...config, includeHeader: e.target.checked })}
            />
            Include header row
          </label>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              onChange({
                ...config,
                columns: [...config.columns, { header: 'Column', source: 'sku', transform: MappingTransformENUM.IDENTITY }],
              })
            }
          >
            + {STRINGS.targets.addColumn}
          </Button>
        </div>
        {config.columns.map((col, idx) => (
          <div key={idx} className="grid grid-cols-1 gap-2 rounded border border-zinc-200 p-2 sm:grid-cols-4">
            <label className="text-xs">
              Header
              <input
                className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2"
                value={col.header}
                onChange={(e) => updateCol(idx, { header: e.target.value })}
              />
            </label>
            <label className="text-xs">
              Source field
              <select
                className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2"
                value={col.source}
                onChange={(e) => updateCol(idx, { source: e.target.value })}
              >
                {LINE_SOURCES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="text-xs">
              Transform
              <select
                className="mt-1 box-border block h-8 w-full rounded-md border border-zinc-300 px-2"
                value={col.transform ?? MappingTransformENUM.IDENTITY}
                onChange={(e) => updateCol(idx, { transform: e.target.value as MappingTransformENUM })}
              >
                {Object.values(MappingTransformENUM).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
            <div className="flex items-end gap-1">
              <Button type="button" size="sm" variant="ghost" onClick={() => moveCol(idx, -1)} aria-label="Move up">↑</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => moveCol(idx, 1)} aria-label="Move down">↓</Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => onChange({ ...config, columns: config.columns.filter((_, i) => i !== idx) })}
              >
                {STRINGS.targets.remove}
              </Button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (config.type === 'HTTP_MAPPED') {
    const updateMapping = (listKey: 'headerMappings' | 'lineItemMappings', idx: number, patch: Partial<FieldMappingDTO>) => {
      onChange({
        ...config,
        [listKey]: config[listKey].map((m, i) => (i === idx ? { ...m, ...patch } : m)),
      });
    };
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <label className="text-xs sm:col-span-2">
            Endpoint URL
            <input
              required
              type="url"
              pattern="https?://.+"
              className="mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2"
              value={config.url}
              onChange={(e) => onChange({ ...config, url: e.target.value })}
            />
          </label>
          <label className="text-xs">
            Method
            <select
              className="mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2"
              value={config.method ?? 'POST'}
              onChange={(e) => onChange({ ...config, method: e.target.value as 'POST' | 'PUT' })}
            >
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
            </select>
          </label>
          <label className="text-xs">
            Auth type
            <select
              className="mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2"
              value={config.authType ?? 'NONE'}
              onChange={(e) => {
                const nextAuth = e.target.value as 'NONE' | 'BEARER' | 'API_KEY_HEADER' | 'HMAC' | 'BASIC';
                onChange({
                  ...config,
                  authType: nextAuth,
                  ...(nextAuth === 'NONE' ? { authSecret: undefined, authSecretConfigured: false } : {}),
                });
              }}
            >
              <option value="NONE">NONE</option>
              <option value="BEARER">BEARER</option>
              <option value="API_KEY_HEADER">API_KEY_HEADER</option>
              <option value="HMAC">HMAC</option>
              <option value="BASIC">BASIC</option>
            </select>
          </label>
          {config.authType === 'API_KEY_HEADER' && (
            <label className="text-xs">
              Auth header name
              <input
                className="mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2"
                placeholder="X-Api-Key"
                value={config.authHeaderName ?? ''}
                onChange={(e) => onChange({ ...config, authHeaderName: e.target.value })}
              />
            </label>
          )}
          {(config.authType ?? 'NONE') !== 'NONE' && (
            <label className="text-xs">
              Auth secret (write-only)
              <input
                type="password"
                autoComplete="new-password"
                placeholder={config.authSecretConfigured ? STRINGS.targets.secretConfiguredHint : undefined}
                className="mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2"
                value={config.authSecret ?? ''}
                onChange={(e) => onChange({ ...config, authSecret: e.target.value })}
              />
              {config.authSecretConfigured && (
                <span className="mt-0.5 block text-[11px] text-zinc-500">
                  {STRINGS.targets.secretConfiguredHint}
                </span>
              )}
            </label>
          )}
          <label className="text-xs">
            Line items JSON key
            <input
              className="mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2"
              value={config.lineItemsKey ?? 'lines'}
              onChange={(e) => onChange({ ...config, lineItemsKey: e.target.value })}
            />
          </label>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium">
            <span>Header mappings</span>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                onChange({
                  ...config,
                  headerMappings: [...config.headerMappings, { source: 'orgId', target: 'customerId' }],
                })
              }
            >
              + {STRINGS.targets.addMapping}
            </Button>
          </div>
          {config.headerMappings.map((m, idx) => (
            <div key={idx} className="grid grid-cols-4 gap-2 text-xs">
              <select className="h-8 rounded border border-zinc-300 px-2" value={m.source} onChange={(e) => updateMapping('headerMappings', idx, { source: e.target.value })}>
                {HEADER_SOURCES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input className="h-8 rounded border border-zinc-300 px-2" placeholder="target.path" value={m.target} onChange={(e) => updateMapping('headerMappings', idx, { target: e.target.value })} />
              <select className="h-8 rounded border border-zinc-300 px-2" value={m.transform ?? MappingTransformENUM.IDENTITY} onChange={(e) => updateMapping('headerMappings', idx, { transform: e.target.value as MappingTransformENUM })}>
                {Object.values(MappingTransformENUM).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <Button type="button" size="sm" variant="ghost" onClick={() => onChange({ ...config, headerMappings: config.headerMappings.filter((_, i) => i !== idx) })}>
                {STRINGS.targets.remove}
              </Button>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium">
            <span>Line item mappings</span>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                onChange({
                  ...config,
                  lineItemMappings: [...config.lineItemMappings, { source: 'sku', target: 'sku' }],
                })
              }
            >
              + {STRINGS.targets.addMapping}
            </Button>
          </div>
          {config.lineItemMappings.map((m, idx) => (
            <div key={idx} className="grid grid-cols-4 gap-2 text-xs">
              <select className="h-8 rounded border border-zinc-300 px-2" value={m.source} onChange={(e) => updateMapping('lineItemMappings', idx, { source: e.target.value })}>
                {LINE_SOURCES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input className="h-8 rounded border border-zinc-300 px-2" placeholder="target.field" value={m.target} onChange={(e) => updateMapping('lineItemMappings', idx, { target: e.target.value })} />
              <select className="h-8 rounded border border-zinc-300 px-2" value={m.transform ?? MappingTransformENUM.IDENTITY} onChange={(e) => updateMapping('lineItemMappings', idx, { transform: e.target.value as MappingTransformENUM })}>
                {Object.values(MappingTransformENUM).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <Button type="button" size="sm" variant="ghost" onClick={() => onChange({ ...config, lineItemMappings: config.lineItemMappings.filter((_, i) => i !== idx) })}>
                {STRINGS.targets.remove}
              </Button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // STRIPE
  const mapEntries = Object.entries(config.meterEventMap ?? {});
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className="text-xs">
          Stripe submission mode
          <select
            className="mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2"
            value={config.mode}
            onChange={(e) => onChange({ ...config, mode: e.target.value as 'METER_EVENTS' | 'INVOICE_ITEMS' | 'BOTH' })}
          >
            <option value="BOTH">BOTH</option>
            <option value="METER_EVENTS">METER_EVENTS</option>
            <option value="INVOICE_ITEMS">INVOICE_ITEMS</option>
          </select>
        </label>
        <label className="text-xs">
          Discount presentation
          <select
            aria-label="Stripe discount presentation"
            className="mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2"
            value={config.discountPresentation ?? 'NET_LINES'}
            onChange={(e) =>
              onChange({
                ...config,
                discountPresentation: e.target.value as 'NET_LINES' | 'SEPARATE_DISCOUNT_ITEMS',
              })
            }
          >
            <option value="NET_LINES">Net line items (default)</option>
            <option value="SEPARATE_DISCOUNT_ITEMS">Gross + negative discount items</option>
          </select>
        </label>
        <label className="text-xs">
          Stripe customer ID
          <input
            required
            className="mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2"
            value={config.stripeCustomerId}
            onChange={(e) => onChange({ ...config, stripeCustomerId: e.target.value })}
          />
        </label>
        <label className="text-xs">
          Stripe API key (write-only, optional)
          <input
            type="password"
            autoComplete="new-password"
            placeholder={config.apiKeyConfigured ? STRINGS.targets.secretConfiguredHint : undefined}
            className="mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2"
            value={config.apiKey ?? ''}
            onChange={(e) => onChange({ ...config, apiKey: e.target.value })}
          />
          {config.apiKeyConfigured && (
            <span className="mt-0.5 block text-[11px] text-zinc-500">
              {STRINGS.targets.secretConfiguredHint}
            </span>
          )}
        </label>
        <label className="text-xs">
          Value scale multiplier (optional)
          <input
            inputMode="numeric"
            placeholder="blank = exact decimal"
            className="mt-1 block h-8 w-full rounded-md border border-zinc-300 px-2"
            value={config.valueScale ?? ''}
            onChange={(e) => {
              const trimmed = e.target.value.trim();
              const parsed = Number(trimmed);
              onChange({
                ...config,
                valueScale: trimmed !== '' && Number.isFinite(parsed) && parsed > 0 ? parsed : undefined,
              });
            }}
          />
        </label>
      </div>
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between font-medium">
          <span>Meter slug → Stripe event name</span>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              onChange({
                ...config,
                meterEventMap: { ...(config.meterEventMap ?? {}), '': '' },
              })
            }
          >
            + {STRINGS.targets.addMapping}
          </Button>
        </div>
        {mapEntries.map(([k, v], idx) => (
          <div key={idx} className="grid grid-cols-3 gap-2">
            <input
              className="h-8 rounded border border-zinc-300 px-2"
              placeholder="meter slug"
              value={k}
              onChange={(e) => {
                const entries = [...mapEntries];
                entries[idx] = [e.target.value, v];
                onChange({ ...config, meterEventMap: Object.fromEntries(entries) });
              }}
            />
            <input
              className="h-8 rounded border border-zinc-300 px-2"
              placeholder="stripe_event_name"
              value={v}
              onChange={(e) => {
                const entries = [...mapEntries];
                entries[idx] = [k, e.target.value];
                onChange({ ...config, meterEventMap: Object.fromEntries(entries) });
              }}
            />
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                const entries = mapEntries.filter((_, i) => i !== idx);
                onChange({ ...config, meterEventMap: Object.fromEntries(entries) });
              }}
            >
              {STRINGS.targets.remove}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function defaultConfigForType(type: BillingTargetTypeENUM): BillingTargetConfigDTO {
  if (type === BillingTargetTypeENUM.CSV_TEMPLATE) {
    return {
      type: 'CSV_TEMPLATE',
      delimiter: ',',
      includeHeader: true,
      columns: [
        { header: 'SKU', source: 'sku' },
        { header: 'Name', source: 'name' },
        { header: 'Qty', source: 'quantityDecimal' },
        { header: 'Amount', source: 'totalCents', transform: MappingTransformENUM.CENTS_TO_DECIMAL },
      ],
    };
  }
  if (type === BillingTargetTypeENUM.HTTP_MAPPED) {
    return {
      type: 'HTTP_MAPPED',
      url: 'https://billing.example.com/ingest',
      method: 'POST',
      authType: 'BEARER',
      lineItemsKey: 'lines',
      headerMappings: [
        { source: 'orgId', target: 'customerId' },
        { source: 'totalCents', target: 'total', transform: MappingTransformENUM.CENTS_TO_DECIMAL },
      ],
      lineItemMappings: [
        { source: 'sku', target: 'sku' },
        { source: 'totalCents', target: 'amount', transform: MappingTransformENUM.CENTS_TO_DECIMAL },
      ],
    };
  }
  return {
    type: 'STRIPE',
    mode: 'BOTH',
    stripeCustomerId: '',
    meterEventMap: {},
  };
}
