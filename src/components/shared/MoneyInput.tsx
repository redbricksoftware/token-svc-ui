import React, { useEffect, useRef, useState } from 'react';
import type { Control, ControllerRenderProps, FieldValues, Path } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import { parseMoneyInput } from '../../money/parseMoneyInput';
import { formatMoney } from '../../money/formatMoney';
import { cn } from './ui/cn';
import { STRINGS } from '../../strings';

export interface MoneyInputProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  currency: string;
  locale?: string;
  className?: string;
  placeholder?: string;
}

type MoneyValue = { cents: bigint; currency: string } | undefined;

interface MoneyInputFieldProps {
  field: {
    value: MoneyValue;
    onChange: (v: MoneyValue) => void;
    onBlur: () => void;
  };
  currency: string;
  locale?: string;
  className?: string;
  placeholder?: string;
}

function MoneyInputField({ field, currency, locale, className, placeholder = '0.00' }: MoneyInputFieldProps) {
  const value = field.value;
  const [text, setText] = useState(
    value ? formatMoney({ cents: value.cents, currency: value.currency, locale }) : '',
  );
  const [error, setError] = useState<string | null>(null);
  const isFocusedRef = useRef(false);
  const errorId = `${React.useId()}-error`;

  // Resync the displayed text when the bound field value changes externally
  // (e.g. form.reset / a fetched default lands after first render). Skip while
  // the field is focused so we never clobber what the user is typing.
  useEffect(() => {
    if (isFocusedRef.current) return;
    setText(value ? formatMoney({ cents: value.cents, currency: value.currency, locale }) : '');
    // formatMoney is pure; depend on the value identity + currency + locale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value?.cents, value?.currency, locale]);

  return (
    <div>
      <input
        type="text"
        inputMode="decimal"
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          'h-9 rounded-md border border-zinc-300 px-3 text-sm',
          error && 'border-red-500',
          className,
        )}
        value={text}
        placeholder={placeholder}
        onFocus={() => {
          isFocusedRef.current = true;
        }}
        onChange={(e) => {
          setText(e.target.value);
          setError(null);
        }}
        onBlur={() => {
          isFocusedRef.current = false;
          if (text.trim() === '') {
            field.onChange(undefined);
            return;
          }
          const parsed = parseMoneyInput(text, currency, { locale });
          if ('error' in parsed) {
            setError(
              parsed.error === 'TOO_MANY_DECIMALS'
                ? STRINGS.money.tooManyDecimals
                : STRINGS.money.notANumber,
            );
            return;
          }
          field.onChange(parsed);
          setText(formatMoney({ cents: parsed.cents, currency: parsed.currency, locale }));
        }}
      />
      {error && (
        <div id={errorId} role="alert" className="mt-1 text-xs text-red-600">{error}</div>
      )}
    </div>
  );
}

/**
 * Adapts the generic ControllerRenderProps to the concrete MoneyInputField field shape.
 * MoneyInput enforces at the API level that the field value is a MoneyValue, so the
 * narrowing is intentional: we read `value` as MoneyValue and wrap `onChange` + `onBlur`.
 */
function toMoneyField<T extends FieldValues>(
  field: ControllerRenderProps<T, Path<T>>,
): MoneyInputFieldProps['field'] {
  return {
    value: field.value as MoneyValue,
    onChange: field.onChange as (v: MoneyValue) => void,
    onBlur: field.onBlur,
  };
}

export function MoneyInput<T extends FieldValues>({
  control,
  name,
  currency,
  locale,
  className,
  placeholder,
}: MoneyInputProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <MoneyInputField
          field={toMoneyField(field)}
          currency={currency}
          locale={locale}
          className={className}
          placeholder={placeholder}
        />
      )}
    />
  );
}
