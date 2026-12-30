import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium leading-none tracking-wide transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'border border-espresso bg-espresso text-ivory hover:bg-charcoal hover:border-charcoal',
  secondary: 'border border-gold bg-gold text-white hover:bg-gold-dark hover:border-gold-dark',
  outline: 'border border-espresso bg-white text-espresso hover:bg-espresso hover:text-ivory',
  ghost: 'border border-transparent text-espresso hover:bg-alabaster',
  danger: 'border border-red-700 bg-red-700 text-white hover:bg-red-800 hover:border-red-800',
  success:
    'border border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800 hover:border-emerald-800',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] px-3.5 py-1.5 text-xs',
  md: 'min-h-[42px] px-5 py-2.5 text-sm',
  lg: 'min-h-[48px] px-7 py-3 text-xs uppercase tracking-[0.16em]',
};

export function buttonClassName({
  variant = 'primary',
  size = 'md',
  className = '',
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim();
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className = '',
  disabled,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, className })}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {isLoading ? 'Please wait...' : children}
    </button>
  );
}
