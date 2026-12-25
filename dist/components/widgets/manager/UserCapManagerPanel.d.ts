import { MeterCapWindowENUM } from '../../../types';
import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface EditableUserCapRow {
    capId?: string;
    meterSlug: string;
    window: MeterCapWindowENUM;
    softCap: string;
    hardCap: string;
    thresholds: string;
    enforceHardCap: boolean;
}
export interface UserCapManagerPanelProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    subjectId: string;
    userName?: string;
    poolAvailableSummary?: string;
    meters?: string[];
    initialCaps?: EditableUserCapRow[];
    onSaved?: (caps: EditableUserCapRow[]) => void;
}
export declare function UserCapManagerPanel(props: UserCapManagerPanelProps): import('react').JSX.Element;
//# sourceMappingURL=UserCapManagerPanel.d.ts.map