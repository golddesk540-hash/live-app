import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'vip' | 'cyan' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-semibold transition-all duration-200 select-none active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-surface';

    const variants = {
      primary:
        'bg-cta-gradient hover:brightness-105 text-white shadow-glow-purple focus-visible:ring-primary border border-transparent',
      secondary:
        'bg-surface hover:bg-bgPage text-primary border-2 border-primary focus-visible:ring-primary',
      outline:
        'bg-surface border border-divider text-textPrimary hover:bg-bgPage hover:border-primary/40 focus-visible:ring-primary/30',
      ghost:
        'bg-transparent hover:bg-searchFill text-textSecondary hover:text-textPrimary focus-visible:ring-primary/20',
      vip:
        'bg-popo-gold text-textPrimary font-bold shadow-glow-gold hover:brightness-105 border border-yellow-200/40 focus-visible:ring-popo-gold',
      cyan:
        'bg-popo-cyan text-textPrimary font-bold shadow-glow-cyan hover:opacity-95 focus-visible:ring-popo-cyan',
      danger:
        'bg-dangerBadge text-white hover:brightness-95 focus-visible:ring-dangerBadge',
    };

    const sizes = {
      xs: 'text-xs h-7 px-2.5 rounded-full gap-1',
      sm: 'text-xs md:text-sm h-8 px-3.5 rounded-full gap-1.5',
      md: 'text-sm h-10 px-5 rounded-full gap-2',
      lg: 'text-base h-12 px-6 rounded-full gap-2.5',
      icon: 'h-10 w-10 rounded-full p-0 flex items-center justify-center',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        {children && <span>{children}</span>}
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
