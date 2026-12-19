import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';

export interface Toast {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface ToastActionsContextType {
  showToast: (title: string, message: string, type?: Toast['type']) => void;
  removeToast: (id: string) => void;
}

const ToastStateContext = createContext<Toast[] | undefined>(undefined);
const ToastActionsContext = createContext<ToastActionsContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const removeToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, message: string, type: Toast['type'] = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts(prev => [...prev.slice(-3), { id, title, message, type }]);
      const timer = setTimeout(() => {
        timersRef.current.delete(id);
        setToasts(prev => prev.filter(toast => toast.id !== id));
      }, 4500);
      timersRef.current.set(id, timer);
    },
    []
  );

  useEffect(() => {
    return () => {
      timersRef.current.forEach(timer => clearTimeout(timer));
      timersRef.current.clear();
    };
  }, []);

  const actions = useMemo(
    () => ({ showToast, removeToast }),
    [showToast, removeToast]
  );

  return (
    <ToastActionsContext.Provider value={actions}>
      <ToastStateContext.Provider value={toasts}>{children}</ToastStateContext.Provider>
    </ToastActionsContext.Provider>
  );
};

export const useToastState = () => {
  const ctx = useContext(ToastStateContext);
  if (ctx === undefined) {
    throw new Error('useToastState must be used within a ToastProvider');
  }
  return ctx;
};

export const useToastActions = () => {
  const ctx = useContext(ToastActionsContext);
  if (!ctx) {
    throw new Error('useToastActions must be used within a ToastProvider');
  }
  return ctx;
};
