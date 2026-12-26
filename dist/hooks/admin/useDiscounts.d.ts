import { CreateDiscountTemplateDTO, CreateOrgDiscountDTO, DiscountTemplateDTO, OrgDiscountApplicationDTO, OrgDiscountDTO, OrgDiscountStatusENUM, OrgPeriodRatingSummaryDTO, PreviewOrgDiscountsRequestDTO, RevokeOrgDiscountDTO, UpdateDiscountTemplateDTO, UpdateOrgDiscountDTO } from '../../types';
export declare function useDiscounts(params?: {
    isActive?: boolean;
}): import('@tanstack/react-query').UseQueryResult<{
    items: DiscountTemplateDTO[];
    nextCursor: string | null;
}, Error>;
export declare function useCreateDiscount(): import('@tanstack/react-query').UseMutationResult<DiscountTemplateDTO, unknown, CreateDiscountTemplateDTO, unknown>;
export declare function useUpdateDiscount(): import('@tanstack/react-query').UseMutationResult<DiscountTemplateDTO, unknown, {
    id: string;
    body: UpdateDiscountTemplateDTO;
}, unknown>;
export declare function useDeleteDiscount(): import('@tanstack/react-query').UseMutationResult<void, unknown, string, unknown>;
export declare function useOrgDiscounts(orgId: string, params?: {
    status?: OrgDiscountStatusENUM;
}): import('@tanstack/react-query').UseQueryResult<{
    items: OrgDiscountDTO[];
    nextCursor: string | null;
}, Error>;
export declare function useAssignOrgDiscount(orgId: string): import('@tanstack/react-query').UseMutationResult<OrgDiscountDTO, unknown, CreateOrgDiscountDTO, unknown>;
export declare function useUpdateOrgDiscount(orgId: string): import('@tanstack/react-query').UseMutationResult<OrgDiscountDTO, unknown, {
    discountId: string;
    body: UpdateOrgDiscountDTO;
}, unknown>;
export declare function useRevokeOrgDiscount(orgId: string): import('@tanstack/react-query').UseMutationResult<OrgDiscountDTO, unknown, {
    discountId: string;
    body?: RevokeOrgDiscountDTO;
}, unknown>;
export declare function useOrgDiscountApplications(orgId: string): import('@tanstack/react-query').UseQueryResult<{
    items: OrgDiscountApplicationDTO[];
    nextCursor: string | null;
}, Error>;
export declare function usePreviewOrgDiscounts(orgId: string): import('@tanstack/react-query').UseMutationResult<OrgPeriodRatingSummaryDTO, unknown, PreviewOrgDiscountsRequestDTO, unknown>;
//# sourceMappingURL=useDiscounts.d.ts.map