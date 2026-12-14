import { Minus, Plus } from "lucide-react";
import { money } from "../utils/format";

export default function ProductCard({ product, qtyInCart, onAdd, onDecrease }) {
  return (
    <div className="flex min-w-0 min-h-[165px] flex-col justify-between rounded-2xl border border-gray-200 bg-white p-3 sm:min-h-[190px] sm:p-4 shadow-sm">
      {/* Product Details */}
      <button
        onClick={() => onAdd(product)}
        className="w-full min-w-0 text-left"
      >
        <div className="line-clamp-2 break-words text-base font-bold leading-snug text-gray-900 sm:text-xl">
          {product.name}
        </div>

        <div className="mt-1 truncate text-xs text-gray-500 sm:text-sm">
          {product.category}
        </div>

        <div className="mt-2 text-lg font-bold text-gray-950 sm:text-2xl">
          ₹{Number(product.price).toLocaleString("en-IN")}
        </div>
      </button>

      {/* Quantity Controls */}
      <div className="mt-3 flex w-full items-center justify-center">
        {qtyInCart > 0 ? (
          <div className="flex w-full items-center justify-between">
            <button
              onClick={() => onDecrease(product)}
              aria-label={`Remove one ${product.name}`}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-red-50 text-red-400 active:scale-90"
            >
              <Minus size={19} strokeWidth={2.5} />
            </button>

            <span className="text-base font-semibold text-gray-900">
              {qtyInCart}
            </span>

            <button
              onClick={() => onAdd(product)}
              aria-label={`Add one ${product.name}`}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-green-700 active:scale-90"
            >
              <Plus size={21} strokeWidth={2.5} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => onAdd(product)}
            aria-label={`Add ${product.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-green-700 transition active:scale-90"
          >
            <Plus size={22} strokeWidth={2.5} />
          </button>
        )}
      </div>
    </div>
  );
}
