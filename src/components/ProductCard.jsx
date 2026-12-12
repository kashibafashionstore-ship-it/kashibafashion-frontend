import { Minus, Plus } from 'lucide-react'
import { money } from '../utils/format'

export default function ProductCard({ product, qtyInCart, onAdd, onDecrease }) {
  const btn = 'flex h-10 items-center justify-center text-white transition-colors'
  return (
    <div
      className={`flex min-h-[132px] min-w-0 flex-col justify-between gap-2 rounded-2xl border bg-white p-3 text-left ${
        qtyInCart > 0 ? 'border-green-400 ring-1 ring-green-200' : 'border-gray-200'
      }`}
    >
      <button onClick={() => onAdd(product)} className="min-w-0 text-left">
        <div className="line-clamp-2 break-words text-sm font-semibold leading-snug">{product.name}</div>
        <div className="mt-0.5 truncate text-[11px] text-gray-500">{product.category}</div>
        <div className="mt-1 text-base font-bold">{money(product.price)}</div>
      </button>

      {qtyInCart > 0 ? (
        <div className="flex h-10 w-full items-stretch overflow-hidden rounded-xl border border-green-200 bg-green-50">
          <button
            onClick={() => onDecrease(product)}
            aria-label={`Remove one ${product.name}`}
            className={`${btn} w-11 shrink-0 bg-red-500 active:bg-red-600`}
          >
            <Minus size={18} />
          </button>
          <span className="flex min-w-0 flex-1 items-center justify-center text-sm font-bold text-gray-900">
            {qtyInCart}
          </span>
          <button
            onClick={() => onAdd(product)}
            aria-label={`Add one ${product.name}`}
            className={`${btn} w-11 shrink-0 bg-green-600 active:bg-green-700`}
          >
            <Plus size={18} />
          </button>
        </div>
      ) : (
        <button
          onClick={() => onAdd(product)}
          aria-label={`Add ${product.name}`}
          className={`${btn} w-full gap-1.5 rounded-xl bg-green-600 text-sm font-semibold active:bg-green-700`}
        >
          <Plus size={18} /> Add
        </button>
      )}
    </div>
  )
}
