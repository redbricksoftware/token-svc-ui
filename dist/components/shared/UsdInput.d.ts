import { default as React } from 'react';
export interface UsdInputProps {
    id?: string;
    value: string;
    onChange: (value: string) => void;
    ariaLabel?: string;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    allowNegative?: boolean;
    minCents?: bigint;
    maxDecimals?: number;
    className?: string;
    error?: string | null;
}
export declare function UsdInput({ id, value, onChange, ariaLabel, placeholder, required, disabled, allowNegative, minCents, maxDecimals, className, error: externalError, }: UsdInputProps): React.JSX.Element;
//# sourceMappingURL=UsdInput.d.ts.map