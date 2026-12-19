import * as React from 'react';
import { cn } from '../../lib/utils';
import { Card } from './card';

export interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  subtext?: string;
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  change,
  isPositive = true,
  subtext,
  icon: Icon,
  className
}) => {
  return (
    <Card className={cn('p-4 sm:p-5 flex flex-col justify-between hover:-translate-y-0.5 transition-all duration-300 group', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-zinc-600 group-hover:text-zinc-900 transition-colors">{label}</span>
        {Icon && (
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-500/10 via-amber-500/10 to-indigo-500/10 border border-white/80 flex items-center justify-center text-zinc-700 shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="text-2xl sm:text-3xl font-semibold text-zinc-900 tracking-tight font-sans">
          {value}
        </div>

        {(change || subtext) && (
          <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
            {change && (
              <span
                className={cn(
                  'font-medium px-1.5 py-0.5 rounded-full text-[10px] backdrop-blur-xs',
                  isPositive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' : 'bg-rose-50 text-rose-700 border border-rose-200/60'
                )}
              >
                {isPositive ? '↑' : '↓'} {change}
              </span>
            )}
            {subtext && <span className="text-zinc-500">{subtext}</span>}
          </div>
        )}
      </div>
    </Card>
  );
};
