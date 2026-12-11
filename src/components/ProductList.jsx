import { PackageSearch } from 'lucide-react'
import ProductCard from './ProductCard'

export default function ProductList({ products, cart, onAdd, onDecrease, hasAnyProducts, onManage }) {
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
