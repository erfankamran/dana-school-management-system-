import React from 'react';
import { useApp } from '../../context/AppContext';

interface BadgeProps {
  variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'purple';
  children: React.ReactNode;
  className?: string;
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  children,
  className = '',
  dot = false
}) => {
  const styles = {
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    warning: 'bg-amber-50 text-amber-700 border-amber-200/80',
    error: 'bg-rose-50 text-rose-700 border-rose-200/80',
    info: 'bg-sky-50 text-sky-700 border-sky-200/80',
    purple: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200'
  };

  const dotColors = {
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    error: 'bg-rose-500',
    info: 'bg-sky-500',
    purple: 'bg-indigo-500',
    neutral: 'bg-slate-400'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${styles[variant]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant]}`} />}
      {children}
    </span>
  );
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const { t } = useApp();

  let variant: BadgeProps['variant'] = 'neutral';
  let label = status;

  switch (status) {
    case 'active':
    case 'present':
    case 'paid':
    case 'graded':
    case 'completed':
      variant = 'success';
      label = t[status as keyof typeof t] || status;
      break;
    case 'probation':
    case 'late':
    case 'partial':
    case 'ongoing':
    case 'submitted':
      variant = 'warning';
      label = t[status as keyof typeof t] || status;
      break;
    case 'absent':
    case 'overdue':
      variant = 'error';
      label = t[status as keyof typeof t] || status;
      break;
    case 'pending':
    case 'upcoming':
    case 'excused':
      variant = 'info';
      label = t[status as keyof typeof t] || status;
      break;
    default:
      variant = 'neutral';
      label = t[status as keyof typeof t] || status;
  }

  return (
    <Badge variant={variant} dot>
      {label}
    </Badge>
  );
};
