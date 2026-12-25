import type React from 'react';

export type DisplayUnitMode = 'credits' | 'usd' | 'both';
export type CapBehaviorMode = 'overage' | 'hard_stop';
export type WidgetTheme = 'light' | 'dark' | 'system';

/**
 * Semantic styling slots exposed across embeddable widgets.
 * Hosts can target any slot via `classNames`, `styles`, or `[data-tsui-slot="..."]`.
 */
export type WidgetSlotName =
  | 'root'
  | 'header'
  | 'title'
  | 'subtitle'
  | 'body'
  | 'footer'
  | 'track'
  | 'trackInner'
  | 'actual'
  | 'reserved'
  | 'projected'
  | 'overage'
  | 'limitLine'
  | 'limitTag'
  | 'softTick'
  | 'caption'
  | 'badge'
  | 'cta'
  | 'button'
  | 'table'
  | 'row'
  | 'input'
  | 'banner'
  | 'overlay'
  | 'tabs'
  | 'tab'
  | 'kpiGrid'
  | 'kpiTile'
  | 'chart'
  | 'empty'
  | 'error'
  | 'loading';

/**
 * Global appearance configuration passed via `TokenSvcConfig.appearance`.
 * Supports Bring Your Own Styles (BYOS) across four layers:
 * 1. CSS custom properties (`variables` / `--tsui-*`)
 * 2. Light / dark / system theme (`data-tsui-theme`)
 * 3. Per-slot className overrides (`classNames` + `data-tsui-slot`)
 * 4. Fully headless `unstyled: true` mode (drops all default visual classes)
 */
export interface TokenSvcAppearance {
  unstyled?: boolean;
  theme?: WidgetTheme;
  variables?: Record<string, string>;
  classNames?: Partial<Record<WidgetSlotName, string>>;
  displayMode?: DisplayUnitMode;
}

/**
 * Per-widget BYOS props accepted by every embeddable widget.
 */
export interface StylableWidgetProps<Slots extends string = WidgetSlotName> {
  className?: string;
  style?: React.CSSProperties;
  classNames?: Partial<Record<Slots, string>>;
  styles?: Partial<Record<Slots, React.CSSProperties>>;
  unstyled?: boolean;
}
