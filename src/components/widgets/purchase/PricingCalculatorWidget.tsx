import { useState } from 'react';
import { useMeters } from '../../../hooks/admin/useMeters';
import { usePlans } from '../../../hooks/admin/usePlans';
import { useOptionalTokenSvc, useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { formatCompactNumber, parseNumeric } from '../shared/formatDisplayValue';

export interface CalculatorSliderConfig {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unitLabel: string;
  overagePricePerUnitUsd: number;
}

export interface CalculatorPlanTier {
  slug: string;
  name: string;
  basePriceUsd: number;
  included: Record<string, number>;
  savingsNote?: string;
}

export interface PricingCalculatorWidgetProps extends StylableWidgetProps<WidgetSlotName> {
  sliders?: CalculatorSliderConfig[];
  plans?: CalculatorPlanTier[];
  onSelectPlan?: (selection: {
    planSlug: string;
    estimatedMonthlyUsd: number;
    inputs: Record<string, number>;
  }) => void;
}

const DEFAULT_SLIDERS: CalculatorSliderConfig[] = [
  { key: 'seats', label: 'Seats', min: 5, max: 100, step: 5, defaultValue: 25, unitLabel: 'seats', overagePricePerUnitUsd: 15 },
  { key: 'outcomes', label: 'Monthly Outcomes', min: 0, max: 5000, step: 250, defaultValue: 1000, unitLabel: 'outcomes', overagePricePerUnitUsd: 0.4 },
  { key: 'credits', label: 'LLM Credits', min: 10000, max: 1000000, step: 15000, defaultValue: 125000, unitLabel: 'cr', overagePricePerUnitUsd: 0.0017 },
];

const DEFAULT_PLANS: CalculatorPlanTier[] = [
  { slug: 'starter', name: 'Starter', basePriceUsd: 49, included: { seats: 5, outcomes: 250, credits: 25000 }, savingsNote: 'Saves ~10% vs PAYG' },
  { slug: 'growth', name: 'Growth', basePriceUsd: 199, included: { seats: 25, outcomes: 1000, credits: 125000 }, savingsNote: 'Saves ~18% vs Starter + overage' },
  { slug: 'scale', name: 'Scale', basePriceUsd: 599, included: { seats: 999, outcomes: 5000, credits: 500000 }, savingsNote: 'Saves ~28% vs Growth + overage' },
];

function PricingCalculatorWidgetView(
  props: PricingCalculatorWidgetProps & {
    resolvedSliders: CalculatorSliderConfig[];
    resolvedPlans: CalculatorPlanTier[];
  },
) {
  const { resolvedSliders, resolvedPlans, onSelectPlan } = props;
  const { rootProps, slotProps } = useWidgetStyling('pricing-calculator-widget', props);

  const [values, setValues] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const s of resolvedSliders) init[s.key] = s.defaultValue;
    return init;
  });

  const pricedPlans = resolvedPlans.map((plan) => {
    let total = plan.basePriceUsd;
    for (const slider of resolvedSliders) {
      const val = values[slider.key] ?? slider.defaultValue;
      const included = plan.included[slider.key] ?? 0;
      total += Math.max(0, val - included) * slider.overagePricePerUnitUsd;
    }
    return { plan, totalUsd: Math.round(total) };
  });

  const fallbackPlan = pricedPlans[0] ?? { plan: DEFAULT_PLANS[0]!, totalUsd: 0 };
  const recommended = pricedPlans.reduce(
    (best, cur) => (cur.totalUsd < best.totalUsd ? cur : best),
    fallbackPlan,
  );

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'mb-3')}>
        <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
          Estimate Monthly Cost
        </h3>
      </div>

      <div {...slotProps('body', 'space-y-3')}>
        {resolvedSliders.map((s) => {
          const val = values[s.key] ?? s.defaultValue;
          return (
            <label key={s.key} className="block space-y-1 text-xs">
              <span className="flex items-center justify-between">
                <span>{s.label}</span>
                <strong className="font-mono">
                  {formatCompactNumber(val)} {s.unitLabel}
                </strong>
              </span>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={val}
                aria-label={s.label}
                onChange={(e) => setValues((prev) => ({ ...prev, [s.key]: Number(e.target.value) }))}
                {...slotProps('input', 'w-full cursor-pointer accent-blue-600')}
              />
            </label>
          );
        })}

        <div
          {...slotProps(
            'banner',
            'flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-emerald-950',
          )}
        >
          <div>
            <div className="text-[11px] opacity-80">Estimated Monthly Total</div>
            <strong className="font-mono text-lg">${recommended.totalUsd.toLocaleString()} / mo</strong>
          </div>
          <div className="text-right">
            <div className="text-xs">
              Recommended: <strong>{recommended.plan.name}</strong>
            </div>
            {recommended.plan.savingsNote && (
              <span {...slotProps('badge', 'rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-800')}>
                {recommended.plan.savingsNote}
              </span>
            )}
          </div>
        </div>
      </div>

      {onSelectPlan && (
        <div {...slotProps('footer', 'mt-3')}>
          <button
            type="button"
            onClick={() =>
              onSelectPlan({
                planSlug: recommended.plan.slug,
                estimatedMonthlyUsd: recommended.totalUsd,
                inputs: values,
              })
            }
            {...slotProps(
              'cta',
              'w-full cursor-pointer rounded-md border-0 bg-[var(--tsui-accent,#2563eb)] px-4 py-2 text-sm font-semibold text-white',
            )}
          >
            Choose {recommended.plan.name} Plan
          </button>
        </div>
      )}
    </div>
  );
}

function PricingCalculatorWidgetConnected(props: PricingCalculatorWidgetProps) {
  const plansQuery = usePlans();
  const metersQuery = useMeters();

  const resolvedPlans: CalculatorPlanTier[] =
    props.plans ??
    (plansQuery.data && plansQuery.data.items.length > 0
      ? plansQuery.data.items.map((p) => {
          const basePriceUsd = Math.round(
            p.feeDefaults.reduce((sum, f) => sum + parseNumeric(f.amountCents), 0) / 100,
          );
          const included: Record<string, number> = {};
          if (p.creditPolicyDefaults?.allotmentCredits) {
            included.credits = parseNumeric(p.creditPolicyDefaults.allotmentCredits);
          }
          for (const cap of p.meterCapDefaults ?? []) {
            const val = cap.hardCap ?? cap.softCap;
            if (val) included[cap.meterSlug] = parseNumeric(val);
          }
          return {
            slug: p.slug,
            name: p.name,
            basePriceUsd,
            included,
          };
        })
      : DEFAULT_PLANS);

  const resolvedSliders: CalculatorSliderConfig[] =
    props.sliders ??
    (metersQuery.data && metersQuery.data.items.length > 0
      ? metersQuery.data.items.map((m) => ({
          key: m.slug,
          label: m.displayName,
          min: 0,
          max: 1000,
          step: 10,
          defaultValue: 100,
          unitLabel: m.unit,
          overagePricePerUnitUsd: 1,
        }))
      : DEFAULT_SLIDERS);

  return (
    <PricingCalculatorWidgetView
      {...props}
      resolvedSliders={resolvedSliders}
      resolvedPlans={resolvedPlans}
    />
  );
}

export function PricingCalculatorWidget(props: PricingCalculatorWidgetProps) {
  const ctx = useOptionalTokenSvc();
  if (ctx && (!props.plans || !props.sliders)) {
    return <PricingCalculatorWidgetConnected {...props} />;
  }
  return (
    <PricingCalculatorWidgetView
      {...props}
      resolvedSliders={props.sliders ?? DEFAULT_SLIDERS}
      resolvedPlans={props.plans ?? DEFAULT_PLANS}
    />
  );
}
