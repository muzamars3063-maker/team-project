import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { endpoints } from '../../api/api.js'
import ProductCard from '../../components/ui/ProductCard.jsx'

export default function Home() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([api.get(endpoints.products), api.get(endpoints.categories)])
      .then(([prods, cats]) => {
        if (!active) return
        setProducts(Array.isArray(prods) ? prods : [])
        setCategories(Array.isArray(cats) ? cats : [])
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-8 pb-12">
        <div className="grid overflow-hidden rounded-2xl bg-[#2A254B] text-white md:grid-cols-[1.2fr_0.8fr]">
          <div className="flex flex-col justify-between p-8 md:p-12">
            <div>
              <span className="inline-block rounded-full bg-amber-200 px-3 py-1 text-xs font-semibold text-[#2A254B]">
                Yangi kolleksiya
              </span>
              <h1 className="mt-4 text-3xl font-bold leading-tight md:text-4xl">
                Zamonaviy texnika va gadjetlar bir joyda
              </h1>
              <p className="mt-3 max-w-lg text-sm text-purple-100/80 md:text-base">
                Yoqqan mahsulotlarni sevimlilarga qo‘shing, savatga joylang va buyurtmangiz holatini
                shaxsiy profilingizda kuzating.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="rounded-xl bg-amber-200 px-6 py-3 text-sm font-semibold text-[#2A254B] transition hover:bg-amber-300"
              >
                Mahsulotlarni ko‘rish
              </Link>
              <Link
                to="/wishlist"
                className="rounded-xl border border-white/25 px-6 py-3 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Sevimlilar
              </Link>
            </div>
          </div>

          <div className="hidden bg-[#393262] p-8 md:flex md:flex-col md:justify-center">
            <div className="grid grid-cols-2 gap-4">
              {products.slice(0, 4).map((p) => (
                <Link
                  key={p.id}
                  to={`/product/${p.id}`}
                  className="overflow-hidden rounded-xl bg-white/10 p-2 transition hover:bg-white/20"
                >
                  <img
                    src={p.image}
                    alt={p.title}
                    className="aspect-square w-full rounded-lg object-cover"
                  />
                  <p className="mt-2 truncate text-xs font-medium text-white">{p.title}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Kategoriyalar */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-[#2A254B]">Kategoriyalar</h2>
            <Link to="/products" className="text-sm font-medium text-[#4E4D93] hover:underline">
              Barchasi &rarr;
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 md:grid-cols-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-3 transition hover:border-[#2A254B] hover:bg-white"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-200">
                  {cat.image && (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  )}
                </div>
                <p className="mt-2.5 text-center text-sm font-semibold text-slate-900">
                  {cat.name}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Mashhur mahsulotlar */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[#2A254B]">Mashhur mahsulotlar</h2>
          <Link to="/products" className="text-sm font-medium text-[#4E4D93] hover:underline">
            Barcha mahsulotlar &rarr;
          </Link>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Mahsulotlar yuklanmoqda...</p>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
