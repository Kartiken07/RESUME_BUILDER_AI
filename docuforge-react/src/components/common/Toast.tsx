import type { Toast as ToastType } from '../../hooks/useToast';

interface Props {
  toasts: ToastType[];
  onRemove: (id: number) => void;
}

const ICONS: Record<ToastType['type'], string> = {
  success: '✓',
  error: '!',
  info: 'i',
  loading: '…',
};

export function ToastContainer({ toasts, onRemove }: Props) {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <div key={toast.id} className={`toast-item toast-${toast.type}`}>
          <span className="toast-icon">{ICONS[toast.type]}</span>
          <p className="toast-message">{toast.message}</p>
          <button className="toast-close" onClick={() => onRemove(toast.id)} aria-label="Dismiss notification">×</button>
        </div>
      ))}
    </div>
  );
}
