import { OrgBillingModeENUM, AssignOrgDiscountInputDTO, PlanDTO } from '../../../../../types';
export interface PlanDiscountDraftEditorProps {
    orgBillingMode?: OrgBillingModeENUM | null;
    billingOrgId?: string | null;
    selectedPlan: PlanDTO | null;
    activePegMicroCents?: string | null;
    value: AssignOrgDiscountInputDTO[];
    onChange: (next: AssignOrgDiscountInputDTO[]) => void;
}
export declare function PlanDiscountDraftEditor({ orgBillingMode, billingOrgId, selectedPlan, activePegMicroCents, value, onChange, }: PlanDiscountDraftEditorProps): import('react').JSX.Element;
export declare function OrgActiveDiscountsCard({ orgId, orgBillingMode, billingOrgId, }: {
    orgId: string;
    orgBillingMode?: OrgBillingModeENUM | null;
    billingOrgId?: string | null;
}): import('react').JSX.Element;
//# sourceMappingURL=OrgDiscountsPanel.d.ts.map