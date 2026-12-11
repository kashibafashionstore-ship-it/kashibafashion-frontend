export default function CategoryFilter({ categories, active, onChange }) {
  const all = ['All Products', ...categories]
  return (
    <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 sm:mx-0 sm:px-0">
      {all.map((c) => {
        const isActive = active === c
        return (
          <button
            key={c}
            onClick={() => onChange(c)}
            className={`h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors ${
              isActive
                ? 'border-green-600 bg-green-600 text-white'
                : 'border-gray-200 bg-white text-gray-700 active:bg-gray-100'
            }`}
          >
            {c}
          </button>
        )
      })}
    </div>
  )
}
