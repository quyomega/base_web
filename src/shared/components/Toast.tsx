import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import './Toast.css';

type ToastMessage = { id: number; message: string; kind: 'success' | 'error' };
type ToastContextValue = {
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);
let nextToastId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback((message: string, kind: ToastMessage['kind']) => {
    const id = ++nextToastId;
    setToasts((current) => [...current, { id, message, kind }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 4000);
  }, []);
  const showSuccess = useCallback((message: string) => addToast(message, 'success'), [addToast]);
  const showError = useCallback((message: string) => addToast(message, 'error'), [addToast]);

  return (
    <ToastContext.Provider value={{ showSuccess, showError }}>
      {children}
      <div aria-label="Thông báo" className="toast-viewport" role="region">
        {toasts.map((toast) => (
          <div className={`app-toast app-toast--${toast.kind}`} key={toast.id} role={toast.kind === 'error' ? 'alert' : 'status'}>
            <i aria-hidden="true" className={`fa-solid ${toast.kind === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}`} />
            <span>{toast.message}</span>
            <button aria-label="Đóng thông báo" onClick={() => dismiss(toast.id)} type="button"><i aria-hidden="true" className="fa-solid fa-xmark" /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast phải được dùng bên trong ToastProvider.');
  return context;
}
