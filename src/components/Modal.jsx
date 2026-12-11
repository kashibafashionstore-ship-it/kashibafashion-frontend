import { X } from 'lucide-react'

// Generic modal. `full` makes it a full-screen sheet on mobile.
export default function Modal({ title, onClose, children, footer, wide = false, full = false }) {
  return (
    <div className="screen-only fixed inset-0 z-40 flex items-end justify-center bg-black/40 sm:items-center">
      <div
        className={`sheet-in flex w-full flex-col bg-white shadow-xl sm:rounded-2xl ${
          full ? 'h-full sm:h-auto sm:max-h-[90vh]' : 'max-h-[92vh] rounded-t-2xl'
        } ${wide ? 'sm:max-w-3xl' : 'sm:max-w-md'}`}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <h2 className="text-base font-semibold">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100 active:bg-gray-200"
          >
            <X size={20} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && <div className="border-t border-gray-200 p-3">{footer}</div>}
      </div>
    </div>
  )
}
