import { useEffect, useState } from 'react'
import { api, fail } from '../api'
const box = 'h-11 min-w-0 flex-1 rounded-xl border border-gray-200 px-3'
export default function CategoryManager() {
  const [list, setList] = useState([])
  const [name, setName] = useState('')
  const load = () => api('/categories').then((r) => setList(r.data)).catch(fail)
  useEffect(() => { load() }, [])
  const run = (...args) => api(...args).then(load).catch(fail)
  return (
    <section className="space-y-2 rounded-2xl border border-gray-200 bg-white p-4">
      <h2 className="text-sm font-bold">Product categories</h2>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run('/categories', 'POST', { name }); setName('') }}>
        <input className={box} value={name} onChange={(e) => setName(e.target.value)} placeholder="New category" />
        <button className="rounded-xl bg-green-600 px-4 text-sm font-semibold text-white">Add</button>
      </form>
      {list.map((c) => (
        <form key={c._id + c.name} className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run(`/categories/${c._id}`, 'PUT', { name: e.target.elements.n.value }) }}>
          <input name="n" className={box} defaultValue={c.name} aria-label="Category name" />
          <button className="text-sm font-semibold text-green-700">Update</button>
          <button type="button" className="text-sm text-red-600" onClick={() => window.confirm(`Delete ${c.name}?`) && run(`/categories/${c._id}`, 'DELETE')}>Delete</button>
        </form>
      ))}
    </section>
  )
}
