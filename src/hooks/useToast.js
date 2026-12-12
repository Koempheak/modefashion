import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const ToastContext = createContext(null);

const TONES = {
  success: 'bg-ink text-cream border-ink',
  error: 'bg-sale text-white border-sale',
  info: 'bg-white text-ink border-ink/15',
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach((timer) => clearTimeout(timer)), []);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (message, options = {}) => {
      if (!message) return null;
      const id = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
      const toast = { id, message, tone: options.tone ?? 'success' };
      setToasts((prev) => [...prev.slice(-2), toast]);
      const timer = setTimeout(() => dismiss(id), options.duration ?? 3200);
      timers.current.push(timer);
      return id;
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toasts, push, dismiss }), [toasts, push, dismiss]);

  const host = createElement(
    'div',
    {
      className: 'pointer-events-none fixed inset-x-0 bottom-6 z-[120] flex flex-col items-center gap-2 px-4',
      'aria-live': 'polite',
      'aria-atomic': 'true',
    },
    toasts.map((toast) =>
      createElement(
        'div',
        {
          key: toast.id,
          role: 'status',
          className: `pointer-events-auto flex max-w-sm items-center gap-3 border px-5 py-3 text-[11px] font-medium uppercase tracking-widest2 shadow-soft animate-fade-up ${
            TONES[toast.tone] ?? TONES.success
          }`,
        },
        createElement('span', { className: 'h-1.5 w-1.5 shrink-0 rounded-full bg-current' }),
        createElement('span', null, toast.message),
      ),
    ),
  );

  return createElement(ToastContext.Provider, { value }, children, host);
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>');
  return context;
}
