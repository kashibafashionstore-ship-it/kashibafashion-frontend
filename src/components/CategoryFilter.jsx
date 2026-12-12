export default function CategoryFilter({ categories, active, onChange, loading }) {
  const all = ['All Products', ...categories]
  return (
    <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 sm:mx-0 sm:px-0">
      {all.map((c) => {
        const isActive = active === c
        return (
          <button
            key={c}
            onClick={() => onChange(c)}
            aria-busy={isActive && loading}
            className={`h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors ${
              isActive
                ? 'border-green-600 bg-green-600 text-white'
                : 'border-gray-200 bg-white text-gray-700 active:bg-gray-100'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {isActive && loading && (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              {c}
            </span>
          </button>
        )
      })}
    </div>
  )
}
