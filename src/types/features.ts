export type FeatureValueType =
  | 'boolean'
  | 'number'
  | 'string'
  | 'single_select'
  | 'multi_select';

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

export function formatEntitlementValue(value: unknown): string {
  if (Array.isArray(value)) {
    return value.length > 0 ? value.map(String).join(', ') : '—';
  }
  return String(value);
}

export function featureValueTypeLabel(valueType: FeatureValueType): string {
  switch (valueType) {
    case 'boolean':
      return 'Boolean';
    case 'number':
      return 'Number';
    case 'string':
      return 'Text';
    case 'single_select':
      return 'Single-select';
    case 'multi_select':
      return 'Multi-select';
    default:
      return valueType;
  }
}

export function isSelectFeatureType(valueType: FeatureValueType): boolean {
  return valueType === 'single_select' || valueType === 'multi_select';
}
