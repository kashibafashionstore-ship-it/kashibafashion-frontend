import { CheckCircle2, AlertCircle } from 'lucide-react'

export default function Toast({ toasts }) {
  return (
    <div className="screen-only pointer-events-none fixed inset-x-0 top-3 z-50 flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast-in flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white shadow-lg ${
            t.type === 'error' ? 'bg-red-600' : 'bg-gray-900'
          }`}
        >
          {t.type === 'error' ? (
            <AlertCircle size={16} />
          ) : (
            <CheckCircle2 size={16} className="text-green-400" />
          )}
          {t.message}
        </div>
      ))}
    </div>
  )
}
