import { ReactNode } from 'react';
import { StylableWidgetProps, WidgetSlotName } from '../../../styling/types';
import { OrgEntitlementsSnapshotDTO } from '../../../types';
export interface EntitlementGuardProps extends StylableWidgetProps<WidgetSlotName> {
    orgId: string;
    feature?: string;
    meterSlug?: string;
    requireCredits?: boolean;
    blockedMode?: 'overlay' | 'disable' | 'hide';
    fallback?: ReactNode;
    blockedTitle?: string;
    blockedDescription?: string;
    upgradeLabel?: string;
    onUpgrade?: () => void;
    onRequestMore?: () => void;
    /** Controlled override — skips network fetch when provided. */
    entitlements?: OrgEntitlementsSnapshotDTO;
    children: ReactNode;
}
export declare function EntitlementGuard(props: EntitlementGuardProps): import('react').JSX.Element;
//# sourceMappingURL=EntitlementGuard.d.ts.map