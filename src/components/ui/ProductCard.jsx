import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext.jsx'
import { useWishlist } from '../../context/WishlistContext.jsx'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const [added, setAdded] = useState(false)

  if (!product) return null

  const liked = isWishlisted(product.id)
  const outOfStock = product.stock != null && product.stock <= 0

  const handleToggleHeart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    toggleWishlist(product)
  }

  const handleAdd = () => {
    addToCart(product, 1)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1200)
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <Link to={`/product/${product.id}`} className="block h-full w-full">
          {product.image ? (
            <img
              src={product.image}
              alt={product.title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-slate-400">
              Rasm yo‘q
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={handleToggleHeart}
          aria-label={liked ? 'Sevimlilardan olib tashlash' : "Sevimlilarga qo'shish"}
          aria-pressed={liked}
          className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border shadow-sm transition ${
            liked
              ? 'border-rose-200 bg-rose-50 text-rose-600'
              : 'border-slate-200 bg-white/90 text-slate-500 hover:text-rose-500'
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill={liked ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.9"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
            />
          </svg>
        </button>

        {product.oldPrice > product.price && (
          <span className="absolute top-3 left-3 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#2A254B]">
            Chegirma
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/product/${product.id}`}
            className="line-clamp-2 font-semibold text-slate-900 hover:text-[#2A254B]"
          >
            {product.title ?? 'Mahsulot nomi'}
          </Link>
          {product.rating != null && (
            <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
              ★ {product.rating}
            </span>
          )}
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <p className="text-lg font-bold text-[#2A254B]">
            ${Number(product.price || 0).toLocaleString('en-US')}
          </p>
          {product.oldPrice > product.price && (
            <p className="text-xs text-slate-400 line-through">
              ${Number(product.oldPrice).toLocaleString('en-US')}
            </p>
          )}
        </div>

        <div className="mt-auto pt-4">
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            className={`w-full rounded-xl px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:bg-slate-300 ${
              added
                ? 'bg-emerald-600 text-white'
                : 'bg-[#2A254B] text-white hover:bg-[#3b3469]'
            }`}
          >
            {outOfStock ? 'Tugagan' : added ? 'Savatga qo‘shildi ✓' : "Savatga qo'shish"}
          </button>
        </div>
      </div>
    </div>
  )
}
