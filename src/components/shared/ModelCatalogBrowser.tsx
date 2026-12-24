import { useState } from 'react';
import { usePublicCatalogLlms } from '../../hooks/catalog/usePublicCatalogLlms';
import { usePublicCatalogModels } from '../../hooks/catalog/usePublicCatalogModels';
import { formatMoney } from '../../money/formatMoney';
import { STRINGS } from '../../strings';
import { Card, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import type { PublicModelDTO } from '../../types';

export interface ModelCatalogBrowserProps {
  selectedSlug?: string;
  onSelect?: (model: PublicModelDTO) => void;
  className?: string;
}

export function ModelCatalogBrowser({ selectedSlug, onSelect, className }: ModelCatalogBrowserProps) {
  // null = user explicitly chose "All"; undefined = no explicit choice yet (auto-select applies)
  const [llm, setLlm] = useState<string | null | undefined>(undefined);
  const llms = usePublicCatalogLlms();

  // Auto-select the first LLM at render time so the model list is never the
  // empty "All" result the backend returns for no-llm queries.
  // Sentinel starts as undefined; null means "user explicitly picked All".
  const effectiveLlm: string | undefined =
    llm === undefined && llms.data?.items[0]
      ? llms.data.items[0].slug
      : (llm ?? undefined);

  const models = usePublicCatalogModels({ llm: effectiveLlm });

  return (
    <Card className={className}>
      <CardTitle>{STRINGS.catalog.modelCatalogTitle}</CardTitle>
      <div className="mb-3 flex flex-wrap gap-2">
        <Button variant={effectiveLlm === undefined ? 'primary' : 'ghost'} size="sm" onClick={() => setLlm(null)}>
          {STRINGS.cta.all}
        </Button>
        {llms.data?.items.map((l) => (
          <Button
            key={l.slug}
            variant={effectiveLlm === l.slug ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setLlm(l.slug)}
          >
            {l.displayName}
          </Button>
        ))}
      </div>
      <ul className="divide-y divide-zinc-200">
        {models.data?.items.map((m) => {
          const price = m.currentPrice;
          if (!price) {
            return (
              <li key={m.id} className="py-2">
                {m.displayName} <span className="text-xs text-zinc-500">{STRINGS.state.empty}</span>
              </li>
            );
          }
          // inputMicroCentsPerToken (µ¢/tok) numerically equals cents per 1M tokens (¢/Mtok),
          // so this value is displayed directly in the "/ 1M tok" label below.
          const inputMicroCentsPerToken = BigInt(price.inputMicroCentsPerToken);
          return (
            <li
              key={m.id}
              className={`flex items-center justify-between py-2 ${selectedSlug === m.slug ? 'bg-blue-50' : ''}`}
            >
              <div>
                <div className="text-sm font-medium">{m.displayName}</div>
                <div className="text-xs text-zinc-500">{m.llm?.displayName} · {m.slug}</div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-xs text-zinc-700">
                  {STRINGS.catalog.inputPricePerMTok(formatMoney({ cents: inputMicroCentsPerToken, currency: price.currency ?? 'USD' }))}
                </div>
                {onSelect && (
                  <Button size="sm" variant="secondary" onClick={() => onSelect(m)}>{STRINGS.cta.select}</Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
