import { useEffect, useState } from 'react'
import { api, fail } from '../api'
import Spinner from './Spinner'
const box = 'h-11 min-w-0 flex-1 rounded-xl border border-gray-200 px-3'
export default function CategoryManager() {
  const [list, setList] = useState([])
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(null) // which action is running, e.g. 'add', 'upd-<id>', 'del-<id>'
  const load = () => api('/categories').then((r) => setList(r.data)).catch(fail)
  useEffect(() => { load() }, [])
  const run = (key, ...args) => {
    setBusy(key)
    return api(...args).then(load).catch(fail).finally(() => setBusy(null))
  }
  return (
    <section className="space-y-2 rounded-2xl border border-gray-200 bg-white p-4">
      <h2 className="text-sm font-bold">Product categories</h2>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim() || busy) return
          run('add', '/categories', 'POST', { name }).then(() => setName(''))
        }}
      >
        <input className={box} value={name} onChange={(e) => setName(e.target.value)} placeholder="New category" />
        <button disabled={busy === 'add'} className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-green-600 px-4 text-sm font-semibold text-white disabled:opacity-70">
          {busy === 'add' && <Spinner />} Add
        </button>
      </form>
      {list.map((c) => (
        <form
          key={c._id + c.name}
          className="flex items-center gap-2"
          onSubmit={(e) => { e.preventDefault(); if (!busy) run(`upd-${c._id}`, `/categories/${c._id}`, 'PUT', { name: e.target.elements.n.value }) }}
        >
          <input name="n" className={box} defaultValue={c.name} aria-label="Category name" />
          <button disabled={busy === `upd-${c._id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-700 disabled:opacity-70">
            {busy === `upd-${c._id}` && <Spinner size={14} />} Update
          </button>
          <button
            type="button"
            disabled={busy === `del-${c._id}`}
            className="inline-flex items-center gap-1.5 text-sm text-red-600 disabled:opacity-70"
            onClick={() => window.confirm(`Delete ${c.name}?`) && run(`del-${c._id}`, `/categories/${c._id}`, 'DELETE')}
          >
            {busy === `del-${c._id}` && <Spinner size={14} />} Delete
          </button>
        </form>
      ))}
    </section>
  )
}
