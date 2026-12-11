import { Minus, Plus, Trash2 } from 'lucide-react'
import { lineTotal } from '../utils/calc'
import { money } from '../utils/format'

export default function CartItem({ item, onChange, onRemove }) {
  const setQty = (q) => {
    const n = Math.floor(Number(q))
    onChange(item.id, { qty: Number.isFinite(n) && n >= 1 ? n : 1 })
  }

  const setPrice = (v) => {
    if (v === '') return onChange(item.id, { price: '' })
    const n = Number(v)
    onChange(item.id, { price: n < 0 ? 0 : v })
  }

  const btn =
    'flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 active:bg-gray-100'

  return (
    <li className="rounded-2xl border border-gray-200 bg-white p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 text-sm font-semibold leading-snug">{item.name}</div>
        <button
          onClick={() => onRemove(item.id)}
          aria-label={`Remove ${item.name}`}
          className="-mr-1 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-red-500 active:bg-red-50"
        >
          <Trash2 size={18} />
        </button>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <label className="flex h-10 w-24 shrink-0 items-center rounded-xl border border-gray-200 bg-gray-50 px-2 focus-within:border-green-500 focus-within:bg-white">
          <span className="text-sm text-gray-500">₹</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={item.price}
            onChange={(e) => setPrice(e.target.value)}
            onFocus={(e) => e.target.select()}
            aria-label="Unit price"
            className="w-full bg-transparent pl-1 text-sm font-semibold outline-none"
          />
        </label>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setQty(item.qty - 1)}
            disabled={item.qty <= 1}
            aria-label="Decrease quantity"
            className={`${btn} disabled:opacity-40`}
          >
            <Minus size={16} />
          </button>
          <input
            type="number"
            inputMode="numeric"
            min="1"
            value={item.qty}
            onChange={(e) => setQty(e.target.value)}
            onFocus={(e) => e.target.select()}
            aria-label="Quantity"
            className="h-10 w-11 rounded-xl border border-gray-200 text-center text-sm font-bold outline-none focus:border-green-500"
          />
          <button onClick={() => setQty(item.qty + 1)} aria-label="Increase quantity" className={btn}>
            <Plus size={16} />
          </button>
        </div>

        <div className="ml-auto text-right text-sm font-bold">{money(lineTotal(item))}</div>
      </div>
    </li>
  )
}
