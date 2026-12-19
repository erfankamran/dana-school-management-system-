import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  id: string;
  title: string;
  value: string | number;
  subValue?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  color?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky' | 'slate';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  id,
  title,
  value,
  subValue,
  icon: Icon,
  trend,
  color = 'indigo',
  onClick
}) => {
  const colorMap = {
    indigo: {
      bg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400',
      border: 'hover:border-indigo-300'
    },
    emerald: {
      bg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400',
      border: 'hover:border-emerald-300'
    },
    amber: {
      bg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400',
      border: 'hover:border-amber-300'
    },
    rose: {
      bg: 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400',
      border: 'hover:border-rose-300'
    },
    sky: {
      bg: 'bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400',
      border: 'hover:border-sky-300'
    },
    slate: {
      bg: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
      border: 'hover:border-slate-300'
    }
  };

  return (
    <div
      id={id}
      onClick={onClick}
      className={`relative p-5 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:shadow-md ' + colorMap[color].border : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-slate-500 truncate mb-1.5">{title}</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl font-bold tracking-tight text-slate-900">{value}</h3>
            {subValue && <span className="text-xs text-slate-400 font-normal">{subValue}</span>}
          </div>
          {trend && (
            <div className="flex items-center gap-1 mt-2 text-xs">
              <span
                className={`font-semibold ${
                  trend.isPositive ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {trend.isPositive ? '↑' : '↓'} {trend.value}
              </span>
              <span className="text-slate-400">نسبت به هفته قبل</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl shrink-0 ${colorMap[color].bg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};
