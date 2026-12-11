import { Minus, Plus } from 'lucide-react'
import { money } from '../utils/format'

export default function ProductCard({ product, qtyInCart, onAdd, onDecrease }) {
  const step = 'flex h-9 w-9 items-center justify-center rounded-xl text-white'
  return (
    <div
      className={`flex min-h-[112px] flex-col justify-between rounded-2xl border bg-white p-3 text-left ${
        qtyInCart > 0 ? 'border-green-400' : 'border-gray-200'
      }`}
    >
      <button onClick={() => onAdd(product)} className="text-left">
        <div className="line-clamp-2 text-sm font-semibold leading-snug">{product.name}</div>
        <div className="mt-0.5 text-[11px] text-gray-500">{product.category}</div>
      </button>
      <div className="mt-2 flex items-center justify-between gap-1">
        <span className="text-base font-bold">{money(product.price)}</span>
        {qtyInCart > 0 ? (
          <span className="flex items-center gap-1">
            <button onClick={() => onDecrease(product)} aria-label={`Remove one ${product.name}`} className={`${step} bg-red-500 active:bg-red-600`}>
              <Minus size={18} />
            </button>
            <span className="min-w-6 text-center text-sm font-bold">{qtyInCart}</span>
            <button onClick={() => onAdd(product)} aria-label={`Add one ${product.name}`} className={`${step} bg-green-600 active:bg-green-700`}>
              <Plus size={18} />
            </button>
          </span>
        ) : (
          <button onClick={() => onAdd(product)} aria-label={`Add ${product.name}`} className={`${step} bg-green-600 active:bg-green-700`}>
            <Plus size={20} />
          </button>
        )}
      </div>
    </div>
  )
}
