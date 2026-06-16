import { useToastStore } from '../store/toastStore'

const borderColors = {
  success: 'border-l-primary',
  error: 'border-l-[#FF4444]',
  info: 'border-l-[#888888]',
}

export default function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts)
  const removeToast = useToastStore((s) => s.removeToast)

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 max-sm:bottom-4 max-sm:left-4 max-sm:right-4 z-[100] flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`border border-border bg-surface p-3 border-l-4 ${borderColors[toast.type]} shadow-none flex items-center gap-2 animate-slide-in`}
        >
          <span className="text-xs text-text-primary flex-1">{toast.message}</span>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-text-secondary hover:text-text-primary text-xs"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}
