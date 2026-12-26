import React from 'react';
import { cn } from './cn';

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function Card({ className, children, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={cn('rounded-lg border border-zinc-200 bg-white p-4 text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100', className)}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

export const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  function CardTitle({ className, children, ...rest }, ref) {
    return (
      <h3 ref={ref} className={cn('mb-2 text-base font-semibold text-zinc-900 dark:text-zinc-100', className)} {...rest}>
        {children}
      </h3>
    );
  },
);
