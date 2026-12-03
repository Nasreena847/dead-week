import type { Toast as ToastItem } from '../hooks/useToast'
import '../styles/toast.css'

interface ToastProps {
  toasts: ToastItem[]
  onDismiss: (id: number) => void
}

/** Toast region. Always mounted so screen readers announce newly added toasts. */
export function Toast({ toasts, onDismiss }: ToastProps) {
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.kind ?? 'info'}`}>
          <span className="toast__message">{t.message}</span>
          <button
            type="button"
            className="toast__dismiss"
            aria-label="Dismiss notification"
            onClick={() => onDismiss(t.id)}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      ))}
    </div>
  )
}

export default Toast
