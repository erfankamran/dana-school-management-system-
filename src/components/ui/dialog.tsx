import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'person-centric' | 'cv' | 'full';
  className?: string;
}

const sizeClasses: Record<string, string> = {
  sm: 'w-full max-w-md p-6 max-h-[90vh] rounded-xl',
  md: 'w-full max-w-lg p-6 max-h-[90vh] rounded-xl',
  lg: 'w-full max-w-2xl p-6 max-h-[90vh] rounded-xl',
  xl: 'w-full max-w-4xl p-6 max-h-[90vh] rounded-2xl',
  '2xl': 'w-full max-w-5xl p-6 sm:p-8 max-h-[90vh] rounded-2xl',
  'person-centric': 'w-full h-full sm:h-[88vh] sm:max-h-[88vh] sm:w-[86vw] sm:max-w-5xl md:max-w-6xl rounded-none sm:rounded-2xl p-0 overflow-hidden flex flex-col',
  cv: 'w-full h-full sm:h-[94vh] sm:max-h-[94vh] sm:w-[95vw] sm:max-w-7xl rounded-none sm:rounded-2xl p-0 overflow-hidden flex flex-col shadow-2xl',
  full: 'w-full h-full max-w-none max-h-none rounded-none p-4 sm:p-6'
};

export const Dialog: React.FC<DialogProps> = ({
  open,
  onOpenChange,
  children,
  size = 'md',
  className
}) => {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center sm:p-4 bg-zinc-950/45 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={() => onOpenChange(false)}
    >
      <div
        onClick={e => e.stopPropagation()}
        className={cn(
          'relative border border-zinc-200/80 bg-white shadow-xl text-zinc-950 overflow-y-auto',
          sizeClasses[size] || sizeClasses.md,
          className
        )}
      >
        {children}
      </div>
    </div>
  );
};

export const DialogHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => (
  <div
    className={cn('flex flex-col space-y-1.5 text-start pb-4 border-b border-zinc-100', className)}
    {...props}
  />
);

export const DialogContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div className={cn('relative flex flex-col h-full', className)} {...props}>
    {children}
  </div>
);

export const DialogTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  ...props
}) => (
  <h2
    className={cn('text-base font-semibold text-zinc-900 tracking-tight', className)}
    {...props}
  />
);

export const DialogDescription: React.FC<
  React.HTMLAttributes<HTMLParagraphElement>
> = ({ className, ...props }) => (
  <p className={cn('text-xs text-zinc-500 leading-relaxed', className)} {...props} />
);

export const DialogFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => (
  <div
    className={cn(
      'flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-4 border-t border-zinc-100',
      className
    )}
    {...props}
  />
);

export const DialogClose: React.FC<{
  onClose: () => void;
  className?: string;
}> = ({ onClose, className }) => (
  <button
    type="button"
    onClick={onClose}
    className={cn(
      'absolute top-4 end-4 rounded-md p-1 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors',
      className
    )}
  >
    <X className="w-4 h-4" />
    <span className="sr-only">Close</span>
  </button>
);
