import { BadgeCheck, CheckCircle2, Eye, Printer } from 'lucide-react'
import { money } from '../utils/format'
import Spinner from './Spinner'

export default function Checkout({
  totals,
  receiptWidth,
  onReceiptWidthChange,
  completed,
  receiptNo,
  onComplete,
  onPreview,
  onPrint,
  onNewBill,
  hasItems,
  busy = false,
}) {
  const seg = (active) =>
    `w-16 flex-none rounded-lg text-sm font-semibold transition-colors ${
      active ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
    }`

  return (
    <div className="space-y-3">
      {/* Bill total */}
      <div className="rounded-2xl border border-gray-200 bg-white p-3">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">
            {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
          </span>
        </div>
        <div className="mt-1 flex items-end justify-between">
          <span className="text-sm font-semibold text-gray-700">Total</span>
          <span className="text-3xl font-extrabold">{money(totals.total)}</span>
        </div>
      </div>

      {/* Receipt width */}
      <div className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-white p-3">
        <span className="text-sm text-gray-500">Paper width</span>
        <div className="ml-auto flex rounded-xl bg-gray-100 p-1">
          {[58, 80].map((w) => (
            <button
              key={w}
              onClick={() => onReceiptWidthChange(w)}
              className={seg(receiptWidth === w)}
              style={{ height: 36 }}
            >
              {w}mm
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      {completed ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2 rounded-2xl bg-green-50 p-3 text-green-800">
            <CheckCircle2 size={22} />
            <div className="text-sm">
              <div className="font-bold">Bill completed</div>
              <div className="text-xs">Receipt #{receiptNo}</div>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onPrint}
              disabled={busy}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white font-semibold disabled:opacity-60"
            >
              <Printer size={18} /> Print again
            </button>
            <button
              onClick={onNewBill}
              className="h-12 flex-1 rounded-xl bg-green-600 font-semibold text-white active:bg-green-700"
            >
              New bill
            </button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2">
          <button
            onClick={onPreview}
            disabled={!hasItems}
            aria-label="Preview receipt"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 disabled:opacity-40"
          >
            <Eye size={20} />
          </button>
          <button
            onClick={onComplete}
            disabled={!hasItems || busy}
            className="flex h-14 flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 text-base font-bold text-white active:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:data-[busy=true]:bg-green-600 disabled:data-[busy=true]:opacity-80"
            data-busy={busy}
          >
            {busy ? <Spinner size={20} /> : <BadgeCheck size={20} />} {busy ? 'Saving…' : 'Complete & Print'}
          </button>
        </div>
      )}
    </div>
  )
}
