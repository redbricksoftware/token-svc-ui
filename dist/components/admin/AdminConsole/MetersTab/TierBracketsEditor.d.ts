import { PricingTierDTO } from '../../../../types';
import { decimalToMicroString } from '../../../../money/usdConfig';
export { decimalToMicroString };
export interface TierDraftRow {
    upToUnits: string;
    unitPriceUsd: string;
    flatFeeUsd: string;
}
export declare function tierRowsToDtos(rows: TierDraftRow[], pricePerUnits?: number): PricingTierDTO[];
export interface TierBracketsEditorProps {
    rows: TierDraftRow[];
    onChange: (rows: TierDraftRow[]) => void;
    pricePerUnits?: number;
    unitLabel?: string;
}
export declare function TierBracketsEditor({ rows, onChange, pricePerUnits, unitLabel, }: TierBracketsEditorProps): import('react').JSX.Element;
//# sourceMappingURL=TierBracketsEditor.d.ts.map