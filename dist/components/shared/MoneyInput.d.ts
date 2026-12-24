import { default as React } from 'react';
import { Control, FieldValues, Path } from 'react-hook-form';
export interface MoneyInputProps<T extends FieldValues> {
    control: Control<T>;
    name: Path<T>;
    currency: string;
    locale?: string;
    className?: string;
    placeholder?: string;
}
export declare function MoneyInput<T extends FieldValues>({ control, name, currency, locale, className, placeholder, }: MoneyInputProps<T>): React.JSX.Element;
//# sourceMappingURL=MoneyInput.d.ts.map