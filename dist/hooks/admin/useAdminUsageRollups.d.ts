import { DailyUsageRollupResponseDTO } from '../../types';
export interface UseAdminUsageRollupsArgs {
    orgId: string;
    from: string;
    to: string;
    enabled?: boolean;
}
export declare function useAdminUsageRollups({ orgId, from, to, enabled }: UseAdminUsageRollupsArgs): import('@tanstack/react-query').UseQueryResult<DailyUsageRollupResponseDTO, Error>;
//# sourceMappingURL=useAdminUsageRollups.d.ts.map