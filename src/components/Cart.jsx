import { useState } from 'react'
import { PencilLine, Plus, ShoppingCart } from 'lucide-react'
import CartItem from './CartItem'

function CustomItemForm({ onAdd }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [qty, setQty] = useState(1)
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const p = Number(price)
    if (!name.trim()) return setError('Enter the item name')
    if (price === '' || !(p >= 0)) return setError('Enter the price')
    setError('')
    onAdd({ name: name.trim(), price: p, qty: Math.max(1, Math.floor(Number(qty)) || 1) })
    setName('')
    setPrice('')
    setQty(1)
    setOpen(false)
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 text-sm font-semibold text-gray-600 active:bg-gray-100"
      >
        <PencilLine size={16} /> Add custom item
      </button>
    )
  }

  const input =
    'h-11 rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-green-500'

  return (
    <form onSubmit={submit} className="space-y-2 rounded-2xl border border-gray-200 bg-gray-50 p-3">
      <input
        autoFocus
        value={name}
        onChange={(e) => { setName(e.target.value); setError('') }}
        placeholder="Item name"
        className={`${input} w-full`}
      />
      <div className="flex gap-2">
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          value={price}
          onChange={(e) => { setPrice(e.target.value < 0 ? '0' : e.target.value); setError('') }}
          placeholder="Price ₹"
          className={`${input} min-w-0 flex-1`}
        />
        <input
          type="number"
          inputMode="numeric"
          min="1"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          aria-label="Quantity"
          className={`${input} w-20`}
        />
      </div>
      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="h-11 flex-1 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-green-600 text-sm font-semibold text-white"
        >
          <Plus size={16} /> Add to bill
        </button>
      </div>
    </form>
  )
}

export default function Cart({ cart, onChange, onRemove, onAddCustom }) {
  return (
    <div className="space-y-2.5">
      {cart.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 px-4 py-10 text-center">
          <ShoppingCart size={34} className="text-gray-300" />
          <p className="mt-3 font-semibold text-gray-700">Cart is empty</p>
          <p className="mt-1 text-sm text-gray-500">Tap a product to add it to the bill.</p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {cart.map((item) => (
            <CartItem key={item.id} item={item} onChange={onChange} onRemove={onRemove} />
          ))}
        </ul>
      )}
      <CustomItemForm onAdd={onAddCustom} />
    </div>
  )
}
