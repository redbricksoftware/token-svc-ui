import { useContext, type CSSProperties } from 'react';
import { TokenSvcContext, type TokenSvcContextValue } from '../provider/tokenSvcContext';
import { cn } from '../components/shared/ui/cn';
import type {
  DisplayUnitMode,
  StylableWidgetProps,
  WidgetSlotName,
  WidgetTheme,
} from './types';

/**
 * Safely reads `TokenSvcContext` without throwing when rendered outside a
 * `<TokenSvcProvider>`. Useful for widgets supporting controlled/BYOS usage.
 */
export function useOptionalTokenSvc(): TokenSvcContextValue | null {
  return useContext(TokenSvcContext);
}

export interface WidgetStylingOptions {
  displayMode?: DisplayUnitMode;
  stateAttr?: string;
}

export interface WidgetStylingResult<Slots extends string = WidgetSlotName> {
  unstyled: boolean;
  theme: WidgetTheme | undefined;
  displayMode: DisplayUnitMode;
  rootProps: (
    defaultClass?: string,
    extraData?: Record<string, string | undefined>,
  ) => {
    className: string | undefined;
    style: CSSProperties | undefined;
    'data-tsui-widget': string;
    'data-tsui-slot': 'root';
    'data-tsui-theme'?: WidgetTheme;
    'data-tsui-unstyled'?: 'true';
    'data-tsui-state'?: string;
    [key: `data-${string}`]: string | undefined;
  };
  slotProps: (
    slot: Slots,
    defaultClass?: string,
    extraData?: Record<string, string | undefined>,
  ) => {
    className: string | undefined;
    style: CSSProperties | undefined;
    'data-tsui-slot': Slots;
    [key: `data-${string}`]: string | undefined;
  };
}

/**
 * Shared BYOS styling helper for every embeddable widget.
 * When `unstyled` is true (via prop or `config.appearance.unstyled`), default
 * visual classes are omitted completely while semantic `data-tsui-*` attributes,
 * global/local `classNames`, and `styles` remain applied.
 */
export function useWidgetStyling<Slots extends string = WidgetSlotName>(
  widgetName: string,
  props: StylableWidgetProps<Slots>,
  overrides?: WidgetStylingOptions,
): WidgetStylingResult<Slots> {
  const ctx = useOptionalTokenSvc();
  const appearance = ctx?.config.appearance;

  const unstyled = props.unstyled ?? appearance?.unstyled ?? false;
  const theme = appearance?.theme;
  const displayMode: DisplayUnitMode = overrides?.displayMode ?? appearance?.displayMode ?? 'credits';

  const globalClassNames = appearance?.classNames as Partial<Record<string, string>> | undefined;
  const propClassNames = props.classNames as Partial<Record<string, string>> | undefined;
  const propStyles = props.styles as Partial<Record<string, CSSProperties>> | undefined;

  const rootProps: WidgetStylingResult<Slots>['rootProps'] = (defaultClass = '', extraData) => {
    const mergedClass = unstyled
      ? cn(globalClassNames?.root, propClassNames?.root, props.className)
      : cn(defaultClass, globalClassNames?.root, propClassNames?.root, props.className);

    const hasVars = appearance?.variables && Object.keys(appearance.variables).length > 0;
    const mergedStyle: CSSProperties | undefined =
      hasVars || propStyles?.root || props.style
        ? {
            ...(appearance?.variables as CSSProperties | undefined),
            ...propStyles?.root,
            ...props.style,
          }
        : undefined;

    return {
      className: mergedClass || undefined,
      style: mergedStyle,
      'data-tsui-widget': widgetName,
      'data-tsui-slot': 'root',
      ...(theme ? { 'data-tsui-theme': theme } : {}),
      ...(unstyled ? { 'data-tsui-unstyled': 'true' } : {}),
      ...(overrides?.stateAttr ? { 'data-tsui-state': overrides.stateAttr } : {}),
      ...extraData,
    };
  };

  const slotProps: WidgetStylingResult<Slots>['slotProps'] = (slot, defaultClass = '', extraData) => {
    const mergedClass = unstyled
      ? cn(globalClassNames?.[slot], propClassNames?.[slot])
      : cn(defaultClass, globalClassNames?.[slot], propClassNames?.[slot]);

    return {
      className: mergedClass || undefined,
      style: propStyles?.[slot],
      'data-tsui-slot': slot,
      ...extraData,
    };
  };

  return {
    unstyled,
    theme,
    displayMode,
    rootProps,
    slotProps,
  };
}
