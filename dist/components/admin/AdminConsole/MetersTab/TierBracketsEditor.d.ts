import { PricingTierDTO } from '../../../../types';
export interface TierDraftRow {
    upToUnits: string;
    unitPriceMicroCents: string;
    flatFeeCents: string;
}
export declare function decimalToMicroString(raw: string): string | null;
export declare function tierRowsToDtos(rows: TierDraftRow[]): PricingTierDTO[];
export interface TierBracketsEditorProps {
    rows: TierDraftRow[];
    onChange: (rows: TierDraftRow[]) => void;
}
export declare function TierBracketsEditor({ rows, onChange }: TierBracketsEditorProps): import('react').JSX.Element;
//# sourceMappingURL=TierBracketsEditor.d.ts.map