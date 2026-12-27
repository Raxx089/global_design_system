import { X, CheckCircle2, AlertCircle } from 'lucide-react'
import { useStore } from '../lib/store'

export default function Toaster() {
  const { toasts, dismissToast } = useStore()
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[500] flex flex-col items-center gap-2 px-4 md:right-6 md:left-auto md:items-end">
      {toasts.map((t) => (
        <div key={t.id} role="status" className="animate-fade-up pointer-events-auto flex min-h-12 w-full max-w-[420px] items-center gap-3 rounded-xs bg-inverse-surface py-2 pr-2 pl-4 text-sm text-inverse-on-surface shadow-e3">
          {t.tone === 'success' && <CheckCircle2 size={18} className="shrink-0 opacity-80" aria-hidden />}
          {t.tone === 'error' && <AlertCircle size={18} className="shrink-0 opacity-80" aria-hidden />}
          <span className="flex-1">{t.message}</span>
          {t.action && (
            <button
              type="button"
              className="sl rounded-sm px-3 py-1.5 text-sm font-semibold text-primary-container"
              onClick={() => {
                t.action?.onClick()
                dismissToast(t.id)
              }}
            >
              {t.action.label}
            </button>
          )}
          <button type="button" aria-label="Dismiss" onClick={() => dismissToast(t.id)} className="sl inline-flex size-8 items-center justify-center rounded-full">
            <X size={16} aria-hidden />
          </button>
        </div>
      ))}
    </div>
  )
}
