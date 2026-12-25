import { useState } from 'react';
import { useAssignOrgPlan, useOrgPlan, usePlans } from '../../../hooks/admin/usePlans';
import { useOptionalTokenSvc, useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';

export interface PlanSwitchOption {
  id?: string;
  slug: string;
  name: string;
  monthlyPriceUsd: number;
  annualDiscountPercent?: number;
  badge?: string;
  features: string[];
  ctaLabel?: string;
}

export interface PlanUpgradeSwitcherProps extends StylableWidgetProps<WidgetSlotName> {
  orgId: string;
  currentPlanSlug?: string;
  plans?: PlanSwitchOption[];
  defaultBillingInterval?: 'monthly' | 'annual';
  applyPlanDirectly?: boolean;
  onSelectPlan?: (selection: {
    planSlug: string;
    billingInterval: 'monthly' | 'annual';
  }) => void;
}

function PlanUpgradeSwitcherView(
  props: PlanUpgradeSwitcherProps & {
    items: PlanSwitchOption[];
    resolvedCurrentSlug?: string;
    onChoose?: (plan: PlanSwitchOption, interval: 'monthly' | 'annual') => void;
  },
) {
  const { defaultBillingInterval = 'monthly', items, resolvedCurrentSlug, onChoose } = props;
  const { rootProps, slotProps } = useWidgetStyling('plan-upgrade-switcher', props);
  const [interval, setInterval] = useState<'monthly' | 'annual'>(defaultBillingInterval);

  return (
    <div
      {...rootProps(
        'rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)] p-4 shadow-sm',
      )}
    >
      <div {...slotProps('header', 'flex flex-wrap items-center justify-between gap-2')}>
        <div>
          <h3 {...slotProps('title', 'm-0 text-base font-semibold text-[var(--tsui-text,#18181b)]')}>
            Choose Your Plan
          </h3>
          <p {...slotProps('subtitle', 'm-0 mt-0.5 text-xs text-[var(--tsui-text-soft,#71717a)]')}>
            Save with annual billing
          </p>
        </div>
        <div
          {...slotProps('tabs', 'inline-flex rounded-md border border-[var(--tsui-border,#e4e4e7)] bg-zinc-100 p-0.5')}
          role="tablist"
        >
          {(['monthly', 'annual'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={interval === mode}
              onClick={() => setInterval(mode)}
              {...slotProps(
                'tab',
                `cursor-pointer rounded px-2.5 py-1 text-xs font-semibold ${
                  interval === mode ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'
                }`,
              )}
            >
              {mode === 'monthly' ? 'Monthly' : 'Annual (−20%)'}
            </button>
          ))}
        </div>
      </div>

      <div {...slotProps('body', 'mt-3 grid grid-cols-1 gap-3 md:grid-cols-3')}>
        {items.length === 0 ? (
          <p {...slotProps('empty', 'text-sm text-[var(--tsui-text-soft,#71717a)]')}>
            No plans available.
          </p>
        ) : (
          items.map((plan) => {
            const isCurrent = plan.slug === resolvedCurrentSlug;
            const discount = plan.annualDiscountPercent ?? 20;
            const price =
              interval === 'annual'
                ? Math.round(plan.monthlyPriceUsd * (1 - discount / 100))
                : plan.monthlyPriceUsd;
            return (
              <div
                key={plan.slug}
                {...slotProps(
                  'kpiTile',
                  `flex flex-col gap-2 rounded-lg border p-3.5 ${
                    isCurrent
                      ? 'border-blue-600 bg-blue-50/40'
                      : 'border-[var(--tsui-border,#e4e4e7)] bg-[var(--tsui-surface,#ffffff)]'
                  }`,
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-sm">{plan.name}</strong>
                  {isCurrent ? (
                    <span {...slotProps('badge', 'rounded-full bg-blue-100 px-2 py-0.5 text-[10.5px] font-semibold text-blue-800')}>
                      Current
                    </span>
                  ) : plan.badge ? (
                    <span {...slotProps('badge', 'rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-800')}>
                      {plan.badge}
                    </span>
                  ) : null}
                </div>
                <div className="font-mono text-xl font-bold">
                  ${price}
                  <span className="text-xs font-normal text-[var(--tsui-text-soft,#71717a)]">/mo</span>
                </div>
                <ul className="m-0 flex-1 list-disc space-y-1 pl-4 text-xs text-[var(--tsui-text-muted,#52525b)]">
                  {plan.features.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => onChoose?.(plan, interval)}
                  {...slotProps(
                    isCurrent ? 'button' : 'cta',
                    `mt-2 cursor-pointer rounded-md border-0 px-3 py-1.5 text-xs font-semibold disabled:cursor-default disabled:opacity-60 ${
                      isCurrent
                        ? 'bg-zinc-200 text-zinc-700'
                        : 'bg-[var(--tsui-accent,#2563eb)] text-white'
                    }`,
                  )}
                >
                  {isCurrent ? 'Active Plan' : (plan.ctaLabel ?? `Select ${plan.name}`)}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function PlanUpgradeSwitcherConnected(props: PlanUpgradeSwitcherProps) {
  const query = usePlans();
  const orgPlan = useOrgPlan(props.orgId);
  const assignPlan = useAssignOrgPlan(props.orgId);
  const { rootProps, slotProps } = useWidgetStyling('plan-upgrade-switcher', props);

  if (query.isPending && !props.plans) {
    return (
      <div {...rootProps('rounded-lg border border-[var(--tsui-border,#e4e4e7)] bg-white p-4 text-sm text-zinc-500')}>
        <span {...slotProps('loading')}>Loading…</span>
      </div>
    );
  }

  const mapped: PlanSwitchOption[] =
    props.plans ??
    (query.data?.items ?? []).map((p) => {
      const baseFeeCents = p.feeDefaults.reduce((sum, f) => sum + Number(f.amountCents ?? 0), 0);
      const features: string[] = [];
      if (p.creditPolicyDefaults?.allotmentCredits) {
        features.push(`${Number(p.creditPolicyDefaults.allotmentCredits).toLocaleString()} credits / period`);
      }
      for (const [k, v] of Object.entries(p.entitlements ?? {})) {
        features.push(`${k}: ${String(v)}`);
      }
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        monthlyPriceUsd: Math.round(baseFeeCents / 100),
        features,
      };
    });

  const resolvedCurrentSlug = props.currentPlanSlug ?? orgPlan.data?.plan?.slug;
  const shouldAssign = props.applyPlanDirectly || !props.onSelectPlan;

  return (
    <PlanUpgradeSwitcherView
      {...props}
      items={mapped}
      resolvedCurrentSlug={resolvedCurrentSlug}
      onChoose={(plan, billingInterval) => {
        if (shouldAssign && plan.id) {
          void assignPlan.mutateAsync({ planId: plan.id, applyDefaults: true });
        }
        props.onSelectPlan?.({ planSlug: plan.slug, billingInterval });
      }}
    />
  );
}

export function PlanUpgradeSwitcher(props: PlanUpgradeSwitcherProps) {
  const ctx = useOptionalTokenSvc();
  if (ctx) return <PlanUpgradeSwitcherConnected {...props} />;
  return (
    <PlanUpgradeSwitcherView
      {...props}
      items={props.plans ?? []}
      resolvedCurrentSlug={props.currentPlanSlug}
      onChoose={(plan, billingInterval) =>
        props.onSelectPlan?.({ planSlug: plan.slug, billingInterval })
      }
    />
  );
}
