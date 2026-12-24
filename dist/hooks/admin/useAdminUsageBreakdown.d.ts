import { UsageBreakdownResponseDTO } from '../../types';
export interface UseAdminUsageBreakdownArgs {
    orgId: string;
    from: string;
    to: string;
    by: 'VENDOR' | 'MODEL';
    enabled?: boolean;
}
export declare function useAdminUsageBreakdown({ orgId, from, to, by, enabled }: UseAdminUsageBreakdownArgs): import('@tanstack/react-query').UseQueryResult<UsageBreakdownResponseDTO, Error>;
//# sourceMappingURL=useAdminUsageBreakdown.d.ts.map