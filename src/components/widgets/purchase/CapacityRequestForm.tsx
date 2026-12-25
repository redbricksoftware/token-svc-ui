import { useState } from 'react';
import { useMeters } from '../../../hooks/admin/useMeters';
import { useOptionalTokenSvc, useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';

export interface CapacityRequestPayload {
  orgId: string;
  subjectId?: string;
  meterSlug: string;
  amount: string;
  justification: string;
}

export interface CapacityRequestFormProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  subjectId?: string;
  defaultMeter?: string;
  meterOptions?: Array<{ slug: string; label: string }>;
  approverName?: string;
  onSubmitRequest: (req: CapacityRequestPayload) => void | Promise<void>;
}

const DEFAULT_METERS = [
  { slug: 'credits', label: 'LLM Credits' },
  { slug: 'outcomes', label: 'Document Outcomes' },
  { slug: 'storage_gb', label: 'Storage (GB)' },
];

function CapacityRequestFormView(
  props: CapacityRequestFormProps & { options: Array<{ slug: string; label: string }> },
) {
  const {
    orgId,
    subjectId,
    defaultMeter = 'credits',
    options,
    approverName = 'your manager',
    onSubmitRequest,
  } = props;

  const { rootProps, slotProps } = useWidgetStyling('capacity-request-form', props);
  const [meterSlug, setMeterSlug] = useState(defaultMeter);
  const [amount, setAmount] = useState('5000');
  const [justification, setJustification] = useState('');
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!amount.trim()) return;
    await onSubmitRequest({
      orgId,
      subjectId,
      meterSlug,
      amount: amount.trim(),
      justification: justification.trim(),
    });
    setSubmitted(true);
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
        { 'data-tsui-state': submitted ? 'submitted' : 'editing' },
      )}
    >
      <div {...slotProps('header', 'mb-3')}>
        <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
          Request More Capacity
        </h3>
      </div>

      <div {...slotProps('body', 'space-y-3 text-xs')}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block font-semibold text-[var(--tsui-text-muted,#52525b)]">Resource</span>
            <select
              value={meterSlug}
              onChange={(e) => setMeterSlug(e.target.value)}
              {...slotProps('input', 'w-full rounded-md border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2.5 py-1.5 text-xs')}
            >
              {options.map((opt) => (
                <option key={opt.slug} value={opt.slug}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block font-semibold text-[var(--tsui-text-muted,#52525b)]">
              Additional Amount
            </span>
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              {...slotProps('input', 'w-full rounded-md border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2.5 py-1.5 font-mono text-xs')}
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block font-semibold text-[var(--tsui-text-muted,#52525b)]">
            Justification
          </span>
          <textarea
            rows={2}
            value={justification}
            onChange={(e) => setJustification(e.target.value)}
            placeholder="Explain why additional capacity is needed…"
            {...slotProps('input', 'w-full rounded-md border border-[var(--tsui-border-strong,#d4d4d8)] bg-white px-2.5 py-1.5 text-xs')}
          />
        </label>

        {submitted && (
          <div
            {...slotProps(
              'banner',
              'flex items-center justify-between gap-2 rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-emerald-900',
            )}
            role="status"
          >
            <span>Request sent to {approverName}.</span>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              {...slotProps('button', 'cursor-pointer border-0 bg-transparent text-xs font-semibold text-emerald-800 underline')}
            >
              New request
            </button>
          </div>
        )}
      </div>

      <div {...slotProps('footer', 'mt-3')}>
        <button
          type="submit"
          disabled={submitted || !amount.trim()}
          {...slotProps(
            'cta',
            'w-full cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          {submitted ? 'Request Sent ✓' : 'Send Request to Manager'}
        </button>
      </div>
    </form>
  );
}

function CapacityRequestFormConnected(props: CapacityRequestFormProps) {
  const meters = useMeters();
  const options =
    meters.data && meters.data.items.length > 0
      ? [
          { slug: 'credits', label: 'LLM Credits' },
          ...meters.data.items.map((m) => ({ slug: m.slug, label: m.displayName })),
        ]
      : DEFAULT_METERS;
  return <CapacityRequestFormView {...props} options={options} />;
}

export function CapacityRequestForm(props: CapacityRequestFormProps) {
  const ctx = useOptionalTokenSvc();
  if (props.meterOptions) return <CapacityRequestFormView {...props} options={props.meterOptions} />;
  if (ctx) return <CapacityRequestFormConnected {...props} />;
  return <CapacityRequestFormView {...props} options={DEFAULT_METERS} />;
}
