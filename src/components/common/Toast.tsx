import React from 'react';
import { useToastActions, useToastState } from '../../context/ToastContext';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export const ToastContainer: React.FC = React.memo(() => {
  const toasts = useToastState();
  const { removeToast } = useToastActions();

  if (toasts.length === 0) return null;

  return (
    <div id="toast-container" className="fixed bottom-20 md:bottom-6 end-6 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map(toast => {
        const icon =
          toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
          ) : toast.type === 'warning' ? (
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
          ) : (
            <Info className="w-5 h-5 text-indigo-500 shrink-0" />
          );

        const borderClass =
          toast.type === 'success'
            ? 'border-emerald-200 bg-emerald-50/95 text-emerald-950 dark:bg-emerald-950/90 dark:text-emerald-100'
            : toast.type === 'error'
            ? 'border-rose-200 bg-rose-50/95 text-rose-950 dark:bg-rose-950/90 dark:text-rose-100'
            : toast.type === 'warning'
            ? 'border-amber-200 bg-amber-50/95 text-amber-950 dark:bg-amber-950/90 dark:text-amber-100'
            : 'border-indigo-200 bg-white/95 text-slate-900 dark:bg-slate-900/90 dark:text-white';

        return (
          <div
            key={toast.id}
            id={`toast-${toast.id}`}
            className={`pointer-events-auto p-4 rounded-xl shadow-lg border backdrop-blur-sm transition-all duration-300 flex items-start gap-3 ${borderClass}`}
          >
            {icon}
            <div className="flex-1 text-sm">
              <h4 className="font-semibold text-xs leading-none mb-1">{toast.title}</h4>
              <p className="text-xs opacity-90 leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 rounded-lg opacity-60 hover:opacity-100 hover:bg-black/5 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
});
ToastContainer.displayName = 'ToastContainer';
