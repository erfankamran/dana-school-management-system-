import * as React from 'react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link' | 'glass' | 'pinterest' | 'glassPrimary';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-xs font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none';

    const variants = {
      default: 'bg-zinc-900/90 hover:bg-zinc-900 text-white shadow-xs active:scale-[0.98]',
      destructive:
        'bg-rose-600 text-white hover:bg-rose-700 shadow-xs active:scale-[0.98]',
      outline:
        'border border-white/80 bg-white/70 backdrop-blur-md text-zinc-800 hover:bg-white hover:border-white shadow-2xs active:scale-[0.98]',
      secondary:
        'bg-white/80 backdrop-blur-md text-zinc-800 hover:bg-white border border-white/60 shadow-2xs active:scale-[0.98]',
      ghost: 'text-zinc-700 hover:bg-white/60 hover:text-zinc-950 backdrop-blur-xs',
      link: 'text-rose-600 underline-offset-4 hover:underline',
      glass:
        'border border-white/80 bg-white/65 hover:bg-white/90 backdrop-blur-xl text-zinc-800 shadow-[0_4px_16px_rgba(0,0,0,0.03)] active:scale-[0.98]',
      pinterest:
        'bg-rose-600 hover:bg-rose-700 text-white shadow-[0_4px_16px_rgba(225,29,72,0.35)] active:scale-[0.98] font-medium',
      glassPrimary:
        'bg-gradient-to-r from-rose-600 via-pink-600 to-amber-600 text-white shadow-[0_6px_20px_rgba(225,29,72,0.25)] hover:shadow-[0_8px_24px_rgba(225,29,72,0.35)] hover:opacity-95 active:scale-[0.98]'
    };

    const sizes = {
      default: 'h-9 px-4 py-2 rounded-xl',
      sm: 'h-8 rounded-lg px-3 text-[11px]',
      lg: 'h-10 rounded-2xl px-6 text-sm',
      icon: 'h-8 w-8 rounded-xl p-0'
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
