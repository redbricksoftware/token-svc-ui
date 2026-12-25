import { computeBarGeometry } from '../../../projection/computeProjection';
import { useWidgetStyling } from '../../../styling/useWidgetStyling';
import type { CapBehaviorMode, StylableWidgetProps, WidgetSlotName } from '../../../styling/types';

export interface UtilizationBarProps extends StylableWidgetProps<WidgetSlotName> {
  actualPercent: number;
  reservedPercent?: number;
  projectedPercent?: number | null;
  showProjection?: boolean;
  capMode?: CapBehaviorMode;
  unlimited?: boolean;
  unlimitedLabel?: string;
  insufficientProjectionData?: boolean;
  insufficientProjectionLabel?: string;
  softCapPercent?: number;
  size?: 'pill' | 'sm' | 'md' | 'lg';
  compact?: boolean;
  hideCaption?: boolean;
  limitLabel?: string;
  shortfallLabel?: string;
  overageLabel?: string;
  hitDateLabel?: string;
  ctaLabel?: string;
  onCtaClick?: () => void;
  label?: string;
}

const HEIGHT_CLASS: Record<NonNullable<UtilizationBarProps['size']>, string> = {
  pill: 'h-1.5 w-16 shrink-0',
  sm: 'h-1.5 w-full',
  md: 'h-2.5 w-full',
  lg: 'h-3 w-full',
};

/**
 * BYOS-native multi-slice progress bar supporting:
 * - Solid actual usage
 * - Optional pulsing reserved / in-flight hold slice
 * - Optional hatched projected usage (rescaled >100% overage vs 100% hard-stop clamp)
 * - Unlimited (`∞`) and insufficient Day-1 projection edge states
 * - Full `role="progressbar"` + descriptive `aria-valuetext`
 */
export function UtilizationBar(props: UtilizationBarProps) {
  const {
    actualPercent,
    reservedPercent = 0,
    projectedPercent = null,
    showProjection = false,
    capMode = 'overage',
    unlimited = false,
    unlimitedLabel = 'Unlimited (no cap)',
    insufficientProjectionData = false,
    insufficientProjectionLabel = 'Projection available after 24h of usage',
    softCapPercent,
    size = 'md',
    compact = false,
    hideCaption = false,
    limitLabel = '100%',
    shortfallLabel,
    overageLabel,
    hitDateLabel,
    ctaLabel,
    onCtaClick,
    label,
  } = props;

  const { unstyled, rootProps, slotProps } = useWidgetStyling('utilization-bar', props);

  if (unlimited) {
    return (
      <div {...rootProps('w-full relative', { 'data-tsui-state': 'unlimited' })}>
        <div
          {...slotProps('track', `relative ${HEIGHT_CLASS[size]}`)}
          role="progressbar"
          aria-label={label ?? unlimitedLabel}
          aria-valuetext={unlimitedLabel}
        >
          <div {...slotProps('trackInner', 'relative h-full w-full overflow-hidden rounded-full bg-zinc-200')}>
            <div
              {...slotProps('actual', 'tsui-unlimited-bar h-full w-full rounded-full')}
              style={{ width: '100%', ...props.styles?.actual }}
            />
          </div>
        </div>
        {!hideCaption && (
          <div {...slotProps('caption', 'mt-1 flex items-center justify-between text-[11px] text-[var(--tsui-text-soft,#71717a)]')}>
            <span>{unlimitedLabel}</span>
            <span>∞</span>
          </div>
        )}
      </div>
    );
  }

  const effectiveShowProjection = showProjection && !insufficientProjectionData;
  const geom = computeBarGeometry({
    actualPercent,
    reservedPercent,
    projectedPercent,
    showProjection: effectiveShowProjection,
    capMode,
    hitDateLabel,
  });

  const stateAttr = geom.isHardStopClamped
    ? 'hard-stop'
    : geom.isPastLimit
      ? 'overage'
      : geom.actualClamped >= 80
        ? 'warning'
        : 'healthy';

  const actualTone =
    geom.actualClamped >= 100
      ? 'bg-red-600'
      : geom.actualClamped >= 80
        ? 'bg-amber-500'
        : 'bg-emerald-600';

  const showLimitBadge =
    !hideCaption &&
    !compact &&
    ((effectiveShowProjection && geom.isPastLimit) || (!geom.isHardStop && geom.actualClamped > 100));

  const withinHatchClass =
    (projectedPercent ?? actualPercent) > 100
      ? geom.isHardStop
        ? 'tsui-hatched-overage'
        : 'tsui-hatched-warn'
      : (projectedPercent ?? actualPercent) >= 80
        ? 'tsui-hatched-warn'
        : 'tsui-hatched';

  const captionClass = geom.isHardStopClamped
    ? 'text-red-700 font-semibold'
    : geom.isPastLimit
      ? 'text-red-700 font-medium'
      : (projectedPercent ?? actualPercent) >= 80 && effectiveShowProjection
        ? 'text-amber-800 font-medium'
        : 'text-[var(--tsui-text-soft,#71717a)]';

  let captionText: string | null = null;
  if (showProjection && insufficientProjectionData && !hideCaption && !compact) {
    captionText = insufficientProjectionLabel;
  } else if (effectiveShowProjection && !hideCaption) {
    if ((projectedPercent ?? actualPercent) > 100) {
      if (geom.isHardStop) {
        captionText = compact
          ? `Proj. ${geom.effectiveProjectedPercent}% · hits cap${hitDateLabel ? ` ${hitDateLabel}` : ''}`
          : `Projected ${geom.effectiveProjectedPercent}% — hits 100% hard stop${hitDateLabel ? ` ~${hitDateLabel}` : ''}${shortfallLabel ? ` (shortfall: ${shortfallLabel})` : ''}`;
      } else {
        captionText = compact
          ? `Proj. ${geom.effectiveProjectedPercent}% (+${geom.overagePercent}% ovg)`
          : `Projected: ${geom.effectiveProjectedPercent}% (+${geom.overagePercent}% overage${overageLabel ? ` · ${overageLabel}` : ''})`;
      }
    } else {
      captionText = compact
        ? `Proj. ${geom.effectiveProjectedPercent}%`
        : `Projected: ~${geom.effectiveProjectedPercent}% by period end (within limit)`;
    }
  } else if (!showProjection && !hideCaption && !geom.isHardStop && geom.actualClamped > 100) {
    captionText = `Actual: ${Math.round(geom.actualClamped)}% (+${Math.round(geom.actualClamped - 100)}% overage)`;
  }

  return (
    <div
      {...rootProps(showLimitBadge ? 'w-full relative pt-3.5' : 'w-full relative', {
        'data-tsui-cap-mode': capMode,
        'data-tsui-state': stateAttr,
      })}
    >
      <div
        {...slotProps('track', `relative ${HEIGHT_CLASS[size]}`)}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={geom.ariaValueNow}
        aria-valuetext={geom.ariaValueText}
      >
        <div
          {...slotProps(
            'trackInner',
            'relative h-full w-full overflow-hidden rounded-full bg-zinc-200',
          )}
        >
          {/* Slice 1: solid actual usage (0..100%) */}
          <div
            {...slotProps('actual', `absolute top-0 bottom-0 transition-all ${actualTone}`)}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: '0%',
              width: `${geom.actualWidth.toFixed(2)}%`,
              ...props.styles?.actual,
            }}
          />

          {/* Slice 1b: solid actual overage (>100%, overage mode only) */}
          {geom.overageActualWidth > 0 && (
            <div
              {...slotProps('overage', 'absolute top-0 bottom-0 bg-red-600 transition-all')}
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: `${geom.overageActualLeft.toFixed(2)}%`,
                width: `${geom.overageActualWidth.toFixed(2)}%`,
                ...props.styles?.overage,
              }}
            />
          )}

          {/* Slice 2: reserved / in-flight hold */}
          {geom.reservedWidth > 0 && (
            <div
              {...slotProps(
                'reserved',
                unstyled ? '' : 'tsui-reserved-slice absolute top-0 bottom-0',
              )}
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: `${geom.reservedLeft.toFixed(2)}%`,
                width: `${geom.reservedWidth.toFixed(2)}%`,
                ...props.styles?.reserved,
              }}
              title={reservedPercent > 0 ? `Reserved in flight (+${Math.round(reservedPercent)}%)` : undefined}
            />
          )}

          {/* Slice 3a: hatched projected within limit */}
          {geom.projectedWithinWidth > 0 && (
            <div
              {...slotProps(
                'projected',
                unstyled ? '' : `${withinHatchClass} absolute top-0 bottom-0`,
              )}
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: `${geom.projectedWithinLeft.toFixed(2)}%`,
                width: `${geom.projectedWithinWidth.toFixed(2)}%`,
                ...props.styles?.projected,
              }}
            />
          )}

          {/* Slice 3b: hatched projected overage past 100% */}
          {geom.projectedOverageWidth > 0 && (
            <div
              {...slotProps(
                'overage',
                unstyled ? '' : 'tsui-hatched-overage absolute top-0 bottom-0',
              )}
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: `${geom.projectedOverageLeft.toFixed(2)}%`,
                width: `${geom.projectedOverageWidth.toFixed(2)}%`,
                ...props.styles?.overage,
              }}
            />
          )}

          {/* Soft-cap tick */}
          {softCapPercent !== undefined && !compact && (
            <span
              {...slotProps('softTick', 'pointer-events-none absolute -top-px -bottom-px w-0.5 bg-zinc-600/70')}
              style={{
                left: `${Math.max(0, Math.min(100, (softCapPercent / geom.scale) * 100)).toFixed(2)}%`,
                ...props.styles?.softTick,
              }}
              title={`Soft cap (${softCapPercent}%)`}
            />
          )}
        </div>

        {/* 100% Limit Marker or Hard-Stop Wall */}
        {effectiveShowProjection && geom.isPastLimit && (
          geom.isHardStop ? (
            <>
              <span
                {...slotProps('limitLine', 'pointer-events-none absolute -top-0.5 -bottom-0.5 right-0 w-[3px] rounded-xs bg-red-600')}
                style={{ right: 0, ...props.styles?.limitLine }}
                title="Hard stop at 100%"
              />
              {showLimitBadge && (
                <span
                  {...slotProps(
                    'limitTag',
                    'pointer-events-none absolute -top-4 right-0 rounded bg-red-600 px-1 py-0.5 font-mono text-[9.5px] font-bold leading-none text-white whitespace-nowrap',
                  )}
                >
                  Hard stop · 100%
                </span>
              )}
            </>
          ) : (
            <>
              <span
                {...slotProps('limitLine', 'pointer-events-none absolute -top-0.5 -bottom-0.5 w-0.5 rounded-xs bg-zinc-900')}
                style={{ left: `${geom.limitPos.toFixed(2)}%`, ...props.styles?.limitLine }}
                title="100% allocated limit"
              />
              {showLimitBadge && (
                <span
                  {...slotProps(
                    'limitTag',
                    'pointer-events-none absolute -top-4 -translate-x-1/2 rounded bg-zinc-900 px-1 py-0.5 font-mono text-[9.5px] font-bold leading-none text-white whitespace-nowrap',
                  )}
                  style={{ left: `${geom.limitPos.toFixed(2)}%`, ...props.styles?.limitTag }}
                >
                  {limitLabel}
                </span>
              )}
            </>
          )
        )}
      </div>

      {captionText && (
        <div
          {...slotProps(
            'caption',
            `mt-1 flex flex-wrap items-center justify-between gap-2 ${compact ? 'text-[10.5px]' : 'text-[11px]'} ${captionClass}`,
          )}
        >
          <span>{captionText}</span>
          {ctaLabel && onCtaClick && (
            <button
              type="button"
              onClick={onCtaClick}
              {...slotProps(
                'cta',
                `cursor-pointer border-0 bg-transparent p-0 text-[11px] font-bold underline underline-offset-2 ${
                  geom.isHardStopClamped ? 'text-red-600' : 'text-[var(--tsui-accent,#2563eb)]'
                }`,
              )}
            >
              {ctaLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
