import { useMemo, useState } from 'react'
import { Plus, RotateCcw, Trash2 } from 'lucide-react'
import Modal from './Modal'
import ProductSearch from './ProductSearch'
import Spinner from './Spinner'

export default function ProductManagement({
  products,
  categories,
  isAdmin = true,
  onAddCategory,
  onAdd,
  onUpdate,
  onDelete,
  onReset,
  onClose,
}) {
  const [query, setQuery] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [price, setPrice] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? products.filter((p) => p.name.toLowerCase().includes(q)) : products
  }, [products, query])

  const input =
    'h-11 rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-green-500'

  const [newCat, setNewCat] = useState('')
  const [addingCat, setAddingCat] = useState(false)
  const [adding, setAdding] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const chosen = category && categories.includes(category) ? category : categories[0] || ''

  const addCat = async (e) => {
    e.preventDefault()
    if (!newCat.trim() || addingCat) return
    setAddingCat(true)
    try {
      await onAddCategory(newCat.trim())
      setCategory(newCat.trim())
      setNewCat('')
    } finally { setAddingCat(false) }
  }

  const add = async (e) => {
    e.preventDefault()
    if (!name.trim() || price === '' || Number(price) < 0 || !chosen || adding) return
    setAdding(true)
    try {
      await onAdd({ name: name.trim(), category: chosen, price: Number(price) })
      setName('')
      setPrice('')
    } finally { setAdding(false) }
  }

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return
    setDeletingId(p.id)
    try { await onDelete(p.id) } finally { setDeletingId(null) }
  }

  const reset = () => {
    if (window.confirm('Replace all products with the demo list? Your current list will be lost.')) onReset()
  }

  return (
    <Modal
      title={`Products (${products.length})`}
      onClose={onClose}
      wide
      full
      footer={
        <div className="flex gap-2">
          <button onClick={onClose} className="h-12 flex-1 rounded-xl bg-green-600 font-semibold text-white">
            Done
          </button>
        </div>
      }
    >
      <div className="space-y-3 p-3 sm:p-4">
        {/* Add category */}
        <form onSubmit={addCat} className="flex gap-2 rounded-2xl border border-gray-200 bg-gray-50 p-3">
          <input
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            placeholder="New category"
            aria-label="New category"
            className={`${input} min-w-0 flex-1`}
          />
          <button type="submit" disabled={addingCat} className="flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-green-600 px-4 text-sm font-semibold text-white disabled:opacity-70">
            {addingCat && <Spinner />}
            Add category
          </button>
        </form>

        {/* Add form */}
        <form onSubmit={add} className="space-y-2 rounded-2xl border border-gray-200 bg-gray-50 p-3">
          <div className="text-sm font-semibold">Add new product</div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Product name"
            className={`${input} w-full`}
          />
          <div className="flex gap-2">
            <select value={chosen} onChange={(e) => setCategory(e.target.value)} className={`${input} min-w-0 flex-1`}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={price}
              onChange={(e) => setPrice(e.target.value < 0 ? '0' : e.target.value)}
              placeholder="Price ₹"
              className={`${input} w-28`}
            />
          </div>
          <button
            type="submit"
            disabled={adding}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-green-600 font-semibold text-white disabled:opacity-70"
          >
            {adding ? <Spinner /> : <Plus size={18} />} {adding ? 'Adding…' : 'Add product'}
          </button>
        </form>

        <ProductSearch value={query} onChange={setQuery} />

        {/* List: admins can edit/delete, sellers can only view and add */}
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500">No products found.</p>
        ) : (
          <ul className="space-y-2">
            {!isAdmin && filtered.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 rounded-2xl border border-gray-200 bg-white p-3 text-sm">
                <span className="min-w-0"><span className="block truncate font-medium">{p.name}</span><span className="text-xs text-gray-500">{p.category}</span></span>
                <span className="font-semibold">₹{p.price}</span>
              </li>
            ))}
            {isAdmin && filtered.map((p) => (
              <li key={p.id} className="rounded-2xl border border-gray-200 bg-white p-2.5">
                <div className="flex gap-2">
                  <input
                    value={p.name}
                    onChange={(e) => onUpdate(p.id, { name: e.target.value })}
                    onBlur={(e) => !e.target.value.trim() && onUpdate(p.id, { name: 'Untitled product' })}
                    aria-label="Product name"
                    className={`${input} min-w-0 flex-1 font-medium`}
                  />
                  <button
                    onClick={() => remove(p)}
                    disabled={deletingId === p.id}
                    aria-label={`Delete ${p.name}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-red-500 active:bg-red-50 disabled:opacity-70"
                  >
                    {deletingId === p.id ? <Spinner /> : <Trash2 size={18} />}
                  </button>
                </div>
                <div className="mt-2 flex gap-2">
                  <select
                    value={p.category}
                    onChange={(e) => onUpdate(p.id, { category: e.target.value })}
                    aria-label="Category"
                    className={`${input} min-w-0 flex-1`}
                  >
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={p.price}
                    onChange={(e) =>
                      onUpdate(p.id, { price: e.target.value === '' ? '' : Math.max(0, Number(e.target.value)) })
                    }
                    onBlur={(e) => e.target.value === '' && onUpdate(p.id, { price: 0 })}
                    aria-label="Price"
                    className={`${input} w-28 text-right font-semibold`}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  )
}
