'use client';

import { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={`
          h-12 w-full rounded-12 border border-line bg-white/70 px-4 text-[15px] font-medium text-ink
          placeholder:text-ink/35 focus:border-ink/30 focus:bg-white focus:outline-none
          focus:ring-2 focus:ring-ink/10 transition-all duration-200
          ${className}
        `}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';
