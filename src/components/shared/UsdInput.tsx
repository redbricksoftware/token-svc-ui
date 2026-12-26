import React, { useId } from 'react';
import {
  MICROS_PER_CENT,
  centsToUsdInput,
  microCentsToUsdInputExact,
  parseUsdToCents,
  parseUsdToMicroCents,
  usdParseErrorMessage,
} from '../../money/usdConfig';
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
  maxDecimals?: number;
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
  maxDecimals = 2,
  className,
  error: externalError,
}: UsdInputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;

  let localError: string | null = null;
  if (value.trim() !== '') {
    if (maxDecimals === 2) {
      const parsed = parseUsdToCents(value, { allowNegative });
      if ('error' in parsed) {
        localError = usdParseErrorMessage(parsed.error, 2);
      } else if (minCents !== undefined && parsed.cents < minCents) {
        localError = STRINGS.money.minAmount(centsToUsdInput(minCents));
      }
    } else {
      const parsed = parseUsdToMicroCents(value, { allowNegative, maxDecimals });
      if ('error' in parsed) {
        localError = usdParseErrorMessage(parsed.error, maxDecimals);
      } else if (minCents !== undefined && parsed.microCents < minCents * MICROS_PER_CENT) {
        localError = STRINGS.money.minAmount(centsToUsdInput(minCents));
      }
    }
  }

  const displayedError = externalError ?? localError;

  return (
    <div className={cn('w-full', className)}>
      <div className="relative flex items-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-2.5 select-none text-sm text-zinc-500 dark:text-zinc-400"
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
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => {
            if (value.trim() === '' || localError) return;
            if (maxDecimals === 2) {
              const parsed = parseUsdToCents(value, { allowNegative });
              if (!('error' in parsed)) {
                onChange(centsToUsdInput(parsed.cents));
              }
            } else {
              const parsed = parseUsdToMicroCents(value, { allowNegative, maxDecimals });
              if (!('error' in parsed)) {
                onChange(microCentsToUsdInputExact(parsed.microCents, 2));
              }
            }
          }}
          className={cn(
            'box-border block h-9 w-full rounded-md border border-zinc-300 bg-white pl-6 pr-2.5 text-sm text-zinc-900 disabled:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:disabled:bg-zinc-900',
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
