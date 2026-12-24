import { BillingTargetTypeENUM, BillingTargetConfigDTO } from '../../../../types';
export interface TargetConfigBuilderProps {
    config: BillingTargetConfigDTO;
    onChange: (next: BillingTargetConfigDTO) => void;
}
export declare function TargetConfigBuilder({ config, onChange }: TargetConfigBuilderProps): import('react').JSX.Element;
export declare function defaultConfigForType(type: BillingTargetTypeENUM): BillingTargetConfigDTO;
//# sourceMappingURL=TargetConfigBuilder.d.ts.map