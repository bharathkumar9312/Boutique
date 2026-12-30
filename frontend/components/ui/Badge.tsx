import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'gold' | 'success' | 'warning' | 'danger';
  className?: string;
}

export function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  const styles = {
    default: 'bg-alabaster text-charcoal border-sand',
    gold: 'bg-gold/10 text-gold-dark border-gold/30',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    danger: 'bg-red-50 text-red-800 border-red-200',
  };

  return (
    <span
      className={`inline-flex items-center border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
