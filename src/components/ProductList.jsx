import { PackageSearch } from 'lucide-react'
import ProductCard from './ProductCard'

export default function ProductList({ products, cart, onAdd, onDecrease, hasAnyProducts, onManage, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4" aria-busy="true" aria-label="Loading products">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="min-h-[132px] animate-pulse rounded-2xl border border-gray-200 bg-white p-3">
            <div className="h-3.5 w-3/4 rounded bg-gray-200" />
            <div className="mt-2 h-2.5 w-1/3 rounded bg-gray-100" />
            <div className="mt-3 h-4 w-1/2 rounded bg-gray-200" />
            <div className="mt-4 h-10 w-full rounded-xl bg-gray-100" />
          </div>
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-4 py-14 text-center">
        <PackageSearch size={36} className="text-gray-300" />
        <p className="mt-3 font-semibold text-gray-700">
          {hasAnyProducts ? 'No products match' : 'No products yet'}
        </p>
        <p className="mt-1 text-sm text-gray-500">
          {hasAnyProducts
            ? 'Try another name or category, or add a custom item in the bill.'
            : 'Add products to start billing quickly.'}
        </p>
        {!hasAnyProducts && (
          <button
            onClick={onManage}
            className="mt-4 h-11 rounded-xl bg-green-600 px-5 text-sm font-semibold text-white"
          >
            Add products
          </button>
        )}
      </div>
    )
  }

  const qtyById = Object.fromEntries(cart.map((i) => [i.productId, i.qty]))

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} qtyInCart={qtyById[p.id] || 0} onAdd={onAdd} onDecrease={onDecrease} />
      ))}
    </div>
  )
}
