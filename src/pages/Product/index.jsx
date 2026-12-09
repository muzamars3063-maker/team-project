import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { endpoints } from '../../api/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { useWishlist } from '../../context/WishlistContext.jsx'

export default function Product() {
  const { id } = useParams()
  const { user } = useAuth()
  const { addToCart } = useCart()
  const { isWishlisted, toggleWishlist } = useWishlist()

  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reviewText, setReviewText] = useState('')
  const [rating, setRating] = useState(5)
  const [submitting, setSubmitting] = useState(false)
  const [reviewError, setReviewError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      api.get(`${endpoints.products}/${encodeURIComponent(id)}`),
      api.get(`${endpoints.reviews}?productId=${encodeURIComponent(id)}`),
    ])
      .then(([prod, revs]) => {
        if (!active) return
        setProduct(prod)
        setReviews(
          Array.isArray(revs) ? revs.filter((r) => r.status !== 'hidden') : [],
        )
        setError('')
      })
      .catch(() => {
        if (active) setError("Mahsulot ma'lumotlarini yuklab bo'lmadi.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="text-sm text-slate-500">Mahsulot yuklanmoqda...</p>
      </section>
    )
  }

  if (error || !product) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-lg font-semibold text-slate-800">{error || 'Mahsulot topilmadi'}</p>
        <Link
          to="/products"
          className="mt-5 inline-block rounded-xl bg-[#2A254B] px-5 py-2.5 text-sm font-medium text-white"
        >
          Mahsulotlarga qaytish
        </Link>
      </section>
    )
  }

  const liked = isWishlisted(product.id)
  const outOfStock = product.stock != null && product.stock <= 0

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!reviewText.trim()) {
      setReviewError("Sharh matnini kiriting.")
      return
    }
    setReviewError('')
    setSubmitting(true)
    try {
      const created = await api.post(endpoints.reviews, {
        productId: product.id,
        userId: user?.id ?? null,
        author: user?.name ?? 'Mehmon',
        rating: Number(rating),
        comment: reviewText.trim(),
        status: 'published',
        createdAt: new Date().toISOString().slice(0, 10),
      })
      setReviews((prev) => [created, ...prev])
      setReviewText('')
    } catch {
      setReviewError("Sharhni saqlab bo'lmadi. Server ishlayotganini tekshiring.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <Link to="/products" className="text-sm font-medium text-[#4E4D93] hover:underline">
        &larr; Barcha mahsulotlar
      </Link>

      <div className="mt-6 grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2 md:p-8">
        <div className="aspect-square overflow-hidden rounded-2xl bg-slate-100">
          <img src={product.image} alt={product.title} className="h-full w-full object-cover" />
        </div>

        <div className="flex flex-col">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl font-bold text-[#2A254B] md:text-3xl">{product.title}</h1>
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label={liked ? 'Sevimlilardan olib tashlash' : "Sevimlilarga qo'shish"}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
                liked
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-slate-200 bg-white text-slate-500 hover:text-rose-500'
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
          </div>

          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-2xl font-bold text-[#2A254B]">
              ${Number(product.price || 0).toLocaleString('en-US')}
            </span>
            {product.oldPrice > product.price && (
              <span className="text-sm text-slate-400 line-through">
                ${Number(product.oldPrice).toLocaleString('en-US')}
              </span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">{product.description}</p>

          <div className="mt-5 flex flex-wrap gap-3 text-xs">
            <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
              Reyting: ★ {product.rating ?? 5}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
              Omborda: {product.stock ?? 0} dona
            </span>
          </div>

          <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2 text-lg text-slate-700"
              >
                −
              </button>
              <span className="w-8 text-center text-sm font-semibold">{qty}</span>
              <button
                type="button"
                onClick={() =>
                  setQty((q) => (product.stock ? Math.min(product.stock, q + 1) : q + 1))
                }
                className="px-3.5 py-2 text-lg text-slate-700"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, qty)}
              className="flex-1 rounded-xl bg-[#2A254B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#3b3469] disabled:bg-slate-300"
            >
              {outOfStock ? 'Omborda tugagan' : "Savatga qo'shish"}
            </button>
          </div>
        </div>
      </div>

      {/* Sharhlar */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-[#2A254B]">Sharhlar ({reviews.length})</h2>

        <form onSubmit={handleReviewSubmit} className="mt-4 flex flex-col gap-3 rounded-xl bg-slate-50 p-4 sm:flex-row">
          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                ★ {n}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Mahsulot haqida fikringiz..."
            className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#2A254B]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#2A254B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#3b3469]"
          >
            Yuborish
          </button>
        </form>
        {reviewError && (
          <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3.5 py-2 text-sm text-red-700">
            {reviewError}
          </p>
        )}

        {reviews.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500">Hozircha sharhlar yo‘q.</p>
        ) : (
          <div className="mt-5 space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-900">{r.author}</span>
                  <span className="text-xs font-semibold text-amber-600">★ {r.rating}</span>
                </div>
                <p className="mt-1.5 text-sm text-slate-600">{r.comment}</p>
                <p className="mt-1 text-xs text-slate-400">{r.createdAt}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
