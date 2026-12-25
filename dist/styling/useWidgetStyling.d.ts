import { CSSProperties } from 'react';
import { TokenSvcContextValue } from '../provider/tokenSvcContext';
import { DisplayUnitMode, StylableWidgetProps, WidgetSlotName, WidgetTheme } from './types';
/**
 * Safely reads `TokenSvcContext` without throwing when rendered outside a
 * `<TokenSvcProvider>`. Useful for widgets supporting controlled/BYOS usage.
 */
export declare function useOptionalTokenSvc(): TokenSvcContextValue | null;
export interface WidgetStylingOptions {
    displayMode?: DisplayUnitMode;
    stateAttr?: string;
}
export interface WidgetStylingResult<Slots extends string = WidgetSlotName> {
    unstyled: boolean;
    theme: WidgetTheme | undefined;
    displayMode: DisplayUnitMode;
    rootProps: (defaultClass?: string, extraData?: Record<string, string | undefined>) => {
        className: string | undefined;
        style: CSSProperties | undefined;
        'data-tsui-widget': string;
        'data-tsui-slot': 'root';
        'data-tsui-theme'?: WidgetTheme;
        'data-tsui-unstyled'?: 'true';
        'data-tsui-state'?: string;
        [key: `data-${string}`]: string | undefined;
    };
    slotProps: (slot: Slots, defaultClass?: string, extraData?: Record<string, string | undefined>) => {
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
export declare function useWidgetStyling<Slots extends string = WidgetSlotName>(widgetName: string, props: StylableWidgetProps<Slots>, overrides?: WidgetStylingOptions): WidgetStylingResult<Slots>;
//# sourceMappingURL=useWidgetStyling.d.ts.map