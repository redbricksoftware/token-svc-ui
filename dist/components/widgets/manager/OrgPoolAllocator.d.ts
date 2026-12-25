import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
export interface PoolTargetAllocation {
    id: string;
    label: string;
    allocated: number;
    capId?: string;
}
export interface OrgPoolAllocatorProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    meterSlug?: string;
    unitLabel?: string;
    totalPool?: number;
    step?: number;
    targetDimension?: string;
    targets?: PoolTargetAllocation[];
    defaultSharedCeiling?: boolean;
    onSaveAllocations?: (payload: {
        allocations: Record<string, number>;
        sharedCeiling: boolean;
        unallocated: number;
    }) => void;
}
export declare function OrgPoolAllocator(props: OrgPoolAllocatorProps): import('react').JSX.Element;
//# sourceMappingURL=OrgPoolAllocator.d.ts.map