import { useEffect, useMemo, useState } from 'react'
import api, { endpoints } from '../../api/api.js'
import ProductCard from '../../components/ui/ProductCard.jsx'

export default function Search() {
  const [query, setQuery] = useState('')
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    api
      .get(endpoints.products)
      .then((data) => {
        if (active) setProducts(Array.isArray(data) ? data : [])
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return products
    return products.filter(
      (p) =>
        String(p.title).toLowerCase().includes(q) ||
        String(p.description || '').toLowerCase().includes(q),
    )
  }, [products, query])

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl font-bold text-[#2A254B]">Mahsulot qidirish</h1>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Nomi yoki tavsifi bo‘yicha qidiring..."
        className="mt-4 w-full max-w-lg rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#2A254B]"
      />

      {loading ? (
        <p className="mt-8 text-sm text-slate-500">Yuklanmoqda...</p>
      ) : results.length === 0 ? (
        <p className="mt-8 text-sm text-slate-500">Hech qanday mahsulot topilmadi.</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  )
}
