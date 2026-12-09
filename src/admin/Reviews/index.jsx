import { useEffect, useState } from 'react'
import api, { endpoints } from '../../api/api.js'

export default function Reviews() {
  const [reviews, setReviews] = useState([])
  const [products, setProducts] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      api.get(`${endpoints.reviews}?_sort=id&_order=desc`),
      api.get(endpoints.products),
    ])
      .then(([revs, prods]) => {
        if (!active) return
        setReviews(Array.isArray(revs) ? revs : [])
        setProducts(Array.isArray(prods) ? prods : [])
        setError('')
      })
      .catch(() => {
        if (active) setError("Sharhlarni yuklab bo'lmadi.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const productTitle = (productId) =>
    products.find((p) => String(p.id) === String(productId))?.title ?? `Mahsulot #${productId}`

  const toggleStatus = async (review) => {
    const nextStatus = review.status === 'hidden' ? 'published' : 'hidden'
    try {
      const updated = await api.patch(`${endpoints.reviews}/${review.id}`, {
        status: nextStatus,
      })
      setReviews((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
    } catch {
      setError("Sharh holatini o'zgartirib bo'lmadi.")
    }
  }

  const handleDelete = async (review) => {
    if (!window.confirm("Ushbu sharhni o'chirasizmi?")) return
    try {
      await api.delete(`${endpoints.reviews}/${review.id}`)
      setReviews((prev) => prev.filter((r) => r.id !== review.id))
    } catch {
      setError("Sharhni o'chirib bo'lmadi.")
    }
  }

  const visible = reviews.filter((r) => {
    if (filter === 'hidden') return r.status === 'hidden'
    if (filter === 'published') return r.status !== 'hidden'
    return true
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#2A254B]">Sharhlar</h2>
          <p className="text-sm text-slate-500">Mijozlar sharhlarini ko‘rish, yashirish va o‘chirish</p>
        </div>
        <div className="flex gap-2">
          {[
            ['all', `Hammasi (${reviews.length})`],
            ['published', 'Ko‘rinadigan'],
            ['hidden', 'Yashirilgan'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                filter === k
                  ? 'bg-[#2A254B] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Yuklanmoqda...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Muallif</th>
                <th className="px-4 py-3">Mahsulot</th>
                <th className="px-4 py-3">Baho</th>
                <th className="px-4 py-3">Izoh</th>
                <th className="px-4 py-3">Holat</th>
                <th className="px-4 py-3 text-right">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((r) => {
                const isHidden = r.status === 'hidden'
                return (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{r.author}</p>
                      <p className="text-xs text-slate-400">{r.createdAt}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{productTitle(r.productId)}</td>
                    <td className="px-4 py-3 font-semibold text-amber-600">★ {r.rating}</td>
                    <td className="max-w-xs px-4 py-3 text-slate-600">{r.comment}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isHidden
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {isHidden ? 'Yashirilgan' : 'Faol'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleStatus(r)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          {isHidden ? 'Ko‘rsatish' : 'Yashirish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(r)}
                          className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                        >
                          O‘chirish
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    Sharhlar topilmadi
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
