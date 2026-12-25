import React, { useId, useState } from 'react';
import { centsToUsdInput, parseUsdToCents } from '../../money/usdConfig';
import { STRINGS } from '../../strings';
import { cn } from './ui/cn';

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
  className?: string;
  error?: string | null;
}

export function UsdInput({
  id,
  value,
  onChange,
  ariaLabel,
  placeholder = '0.00',
  required,
  disabled,
  allowNegative = false,
  minCents,
  className,
  error: externalError,
}: UsdInputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;
  const [localError, setLocalError] = useState<string | null>(null);

  const displayedError = externalError ?? localError;

  function validate(raw: string): string | null {
    if (raw.trim() === '') return null;
    const parsed = parseUsdToCents(raw, { allowNegative });
    if ('error' in parsed) {
      if (parsed.error === 'TOO_MANY_DECIMALS') return STRINGS.money.tooManyDecimals;
      if (parsed.error === 'NEGATIVE') return STRINGS.money.nonNegative;
      return STRINGS.money.notANumber;
    }
    if (minCents !== undefined && parsed.cents < minCents) {
      return STRINGS.money.minAmount(centsToUsdInput(minCents));
    }
    return null;
  }

  return (
    <div className={cn('w-full', className)}>
      <div className="relative flex items-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-2.5 select-none text-sm text-zinc-500"
        >
          $
        </span>
        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          aria-label={ariaLabel}
          aria-invalid={Boolean(displayedError)}
          aria-describedby={displayedError ? errorId : undefined}
          required={required}
          disabled={disabled}
          placeholder={placeholder}
          value={value}
          onChange={(e) => {
            const next = e.target.value;
            onChange(next);
            setLocalError(validate(next));
          }}
          onBlur={() => {
            if (value.trim() === '') {
              setLocalError(null);
              return;
            }
            const err = validate(value);
            setLocalError(err);
            if (!err) {
              const parsed = parseUsdToCents(value, { allowNegative });
              if (!('error' in parsed)) {
                onChange(centsToUsdInput(parsed.cents));
              }
            }
          }}
          className={cn(
            'box-border block h-9 w-full rounded-md border border-zinc-300 bg-white pl-6 pr-2.5 text-sm text-zinc-900 disabled:bg-zinc-100',
            displayedError && 'border-red-500',
          )}
        />
      </div>
      {displayedError && (
        <span id={errorId} role="alert" className="mt-1 block text-xs text-red-700">
          {displayedError}
        </span>
      )}
    </div>
  );
}
