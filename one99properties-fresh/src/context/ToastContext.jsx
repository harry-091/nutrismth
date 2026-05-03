import { createContext, useContext, useMemo, useState } from 'react';
import { X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  const value = useMemo(
    () => ({
      notify({ title, message, type = 'info' }) {
        const id = crypto.randomUUID();
        setItems((current) => [...current, { id, title, message, type }]);
        window.setTimeout(() => {
          setItems((current) => current.filter((item) => item.id !== id));
        }, 4500);
      },
      dismiss(id) {
        setItems((current) => current.filter((item) => item.id !== id));
      },
    }),
    [],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack">
        {items.map((item) => (
          <div key={item.id} className={`toast toast-${item.type}`}>
            <div>
              <p className="toast-title">{item.title}</p>
              <p className="toast-message">{item.message}</p>
            </div>
            <button type="button" className="icon-button" onClick={() => value.dismiss(item.id)} aria-label="Dismiss">
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}
