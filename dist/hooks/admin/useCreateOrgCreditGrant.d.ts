import { CreateCreditGrantDTO, CreditGrantRowDTO } from '../../types';
export type CreateCreditGrantInput = Omit<CreateCreditGrantDTO, 'actorUserId'> & {
    actorUserId?: string;
};
export declare function useCreateOrgCreditGrant(orgId: string): import('@tanstack/react-query').UseMutationResult<CreditGrantRowDTO, unknown, CreateCreditGrantInput, unknown>;
//# sourceMappingURL=useCreateOrgCreditGrant.d.ts.map