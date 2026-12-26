export type FeatureValueType = 'boolean' | 'number' | 'string' | 'single_select' | 'multi_select';
export type EntitlementValue = boolean | number | string | string[];
export interface FeatureDefinitionDTO {
    id: string;
    key: string;
    name: string;
    description: string | null;
    valueType: FeatureValueType;
    options: string[];
    defaultValue: EntitlementValue | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
export interface CreateFeatureDefinitionDTO {
    key: string;
    name: string;
    description?: string | null;
    valueType: FeatureValueType;
    options?: string[];
    defaultValue?: EntitlementValue | null;
    isActive?: boolean;
}
export interface UpdateFeatureDefinitionDTO {
    name?: string;
    description?: string | null;
    valueType?: FeatureValueType;
    options?: string[];
    defaultValue?: EntitlementValue | null;
    isActive?: boolean;
}
export declare function formatEntitlementValue(value: unknown): string;
export declare function featureValueTypeLabel(valueType: FeatureValueType): string;
export declare function isSelectFeatureType(valueType: FeatureValueType): boolean;
//# sourceMappingURL=features.d.ts.map