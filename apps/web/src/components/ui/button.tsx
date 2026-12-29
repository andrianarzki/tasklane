import clsx from 'clsx';
import { LoaderCircle } from 'lucide-react';
import type { ComponentProps } from 'react';

const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  secondary: 'border border-border bg-surface text-on-surface hover:bg-background',
  danger: 'bg-error text-white hover:bg-error-hover',
  dangerText: 'text-error hover:bg-error-soft',
};

interface ButtonProps extends ComponentProps<'button'> {
  variant?: keyof typeof variants;
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(
        'inline-flex h-11 items-center justify-center gap-2 rounded-md px-4 text-label-md whitespace-nowrap transition-colors disabled:opacity-60 md:h-10',
        variants[variant],
        className,
      )}
      {...props}
    >
      {loading && <LoaderCircle size={16} className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
