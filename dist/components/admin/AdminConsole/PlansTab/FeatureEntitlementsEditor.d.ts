import { EntitlementValue, FeatureValueType } from '../../../../types';
export interface FeatureEntitlementEntry {
    key: string;
    kind: FeatureValueType;
    value: string;
    selectedValues?: string[];
}
export declare function entitlementEntryToValue(entry: FeatureEntitlementEntry): EntitlementValue | null;
export declare function entitlementEntriesToRecord(entries: FeatureEntitlementEntry[]): Record<string, EntitlementValue>;
export declare function recordToEntitlementEntries(map: Record<string, EntitlementValue> | undefined): FeatureEntitlementEntry[];
export interface FeatureEntitlementsEditorProps {
    value: FeatureEntitlementEntry[];
    onChange: (next: FeatureEntitlementEntry[]) => void;
    title?: string;
    emptyMessage?: string;
    idPrefix?: string;
    allowedModelsPreview?: string;
    allowInlineCreate?: boolean;
    /** Optional plan defaults map shown for reference when editing overrides. */
    baseValues?: Record<string, EntitlementValue>;
}
export declare function FeatureEntitlementsEditor({ value, onChange, title, emptyMessage, idPrefix, allowedModelsPreview, allowInlineCreate, baseValues, }: FeatureEntitlementsEditorProps): import('react').JSX.Element;
//# sourceMappingURL=FeatureEntitlementsEditor.d.ts.map