import { useState } from 'react'
import { Plus, UserRound, X } from 'lucide-react'
import Spinner from './Spinner'

// Choose who is making the bill; sellers can be added/removed on the spot.
export default function SellerSelect({ sellers, value, onChange, onAdd, onRemove, canManage = true }) {
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [removing, setRemoving] = useState(false)

  const add = async (e) => {
    e.preventDefault()
    const n = name.trim()
    if (!n || saving) return
    setSaving(true)
    try {
      await onAdd(n)
      setName('')
      setAdding(false)
    } finally { setSaving(false) }
  }

  const remove = async () => {
    setRemoving(true)
    try { await onRemove(value) } finally { setRemoving(false) }
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-3">
      <div className="flex items-center gap-2">
        <UserRound size={18} className="shrink-0 text-gray-500" />
        <span className="text-sm text-gray-500">Seller</span>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Seller"
          className="ml-auto h-11 min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-2 text-sm font-semibold outline-none focus:border-green-500"
        >
          <option value="">— Select seller —</option>
          {sellers.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {canManage && <button
          onClick={() => setAdding((a) => !a)}
          aria-label="Add seller"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-700 active:bg-gray-100"
        >
          {adding ? <X size={18} /> : <Plus size={18} />}
        </button>}
      </div>

      {canManage && adding && (
        <form onSubmit={add} className="mt-2 flex gap-2">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Type name, then tap Add"
            className="h-11 min-w-0 flex-1 rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-green-500"
          />
          <button type="submit" disabled={saving} className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-green-600 px-4 text-sm font-semibold text-white disabled:opacity-70">
            {saving && <Spinner />}
            Add
          </button>
        </form>
      )}

      {!value && (
        <p className="mt-2 text-xs font-medium text-amber-700">
          Select a seller so the name prints on the receipt.
        </p>
      )}
      {canManage && value && (
        <button
          onClick={remove}
          disabled={removing}
          className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-red-600 disabled:opacity-70"
        >
          {removing && <Spinner size={12} />}
          Remove "{value}" from list
        </button>
      )}
    </div>
  )
}
