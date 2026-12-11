import { Search, X } from 'lucide-react'

export default function ProductSearch({ value, onChange }) {
  return (
    <div className="relative">
      <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search products…"
        className="h-12 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-10 text-base outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100"
        >
          <X size={18} />
        </button>
      )}
    </div>
  )
}
