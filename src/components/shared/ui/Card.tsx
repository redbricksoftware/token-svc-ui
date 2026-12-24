import React from 'react';
import { cn } from './cn';

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function Card({ className, children, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={cn('rounded-lg border border-zinc-200 bg-white p-4 shadow-sm', className)}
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
      <h3 ref={ref} className={cn('mb-2 text-base font-semibold', className)} {...rest}>
        {children}
      </h3>
    );
  },
);
