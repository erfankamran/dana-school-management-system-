import * as React from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?:
    | 'default'
    | 'secondary'
    | 'outline'
    | 'destructive'
    | 'success'
    | 'warning'
    | 'info'
    | 'neutral'
    | 'pinterest';
}

export function Badge({
  className,
  variant = 'default',
  ...props
}: BadgeProps) {
  const variants = {
    default: 'bg-zinc-900/90 text-white border-white/20 shadow-2xs',
    secondary: 'bg-white/80 backdrop-blur-md text-zinc-800 border-white/80 shadow-2xs',
    outline: 'border-white/80 text-zinc-700 bg-white/40 backdrop-blur-xs',
    destructive: 'bg-rose-50/90 backdrop-blur-xs text-rose-700 border-rose-200/80 shadow-2xs',
    success: 'bg-emerald-50/90 backdrop-blur-xs text-emerald-700 border-emerald-200/80 shadow-2xs',
    warning: 'bg-amber-50/90 backdrop-blur-xs text-amber-800 border-amber-200/80 shadow-2xs',
    info: 'bg-sky-50/90 backdrop-blur-xs text-sky-700 border-sky-200/80 shadow-2xs',
    neutral: 'bg-zinc-100/80 backdrop-blur-xs text-zinc-700 border-zinc-200/70',
    pinterest: 'bg-rose-600 text-white border-rose-500 shadow-sm'
  };

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-tight transition-all select-none',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
