'use client';

import { forwardRef } from 'react';

type Variant = 'primary' | 'secondary' | 'glass' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variants: Record<Variant, string> = {
  primary: 'button-primary',
  secondary: 'button-secondary',
  glass: 'button-glass',
  ghost:
    'inline-flex items-center justify-center gap-2 rounded-12 text-ink transition-colors duration-200 hover:bg-ink/[0.05]',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-4 text-[13px]',
  md: '',
  lg: 'h-[54px] px-7 text-base',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', children, type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={`${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
