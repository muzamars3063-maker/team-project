import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { endpoints } from '../../api/api.js'
import ProductCard from '../../components/ui/ProductCard.jsx'
import { useWishlist } from '../../context/WishlistContext.jsx'

export default function Wishlist() {
  const { items } = useWishlist()
  const [freshMap, setFreshMap] = useState({})

  useEffect(() => {
    let active = true
    api
      .get(endpoints.products)
      .then((list) => {
        if (!active || !Array.isArray(list)) return
        const map = {}
        for (const p of list) map[String(p.id)] = p
        setFreshMap(map)
      })
      .catch(() => {
        // API o'chiq bo'lsa saqlangan ma'lumotlardan foydalanamiz
      })
    return () => {
      active = false
    }
  }, [])

  const products = items.map((item) => freshMap[String(item.id)] ?? item)

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4E4D93]">
            Tanlangan mahsulotlar
          </p>
          <h1 className="mt-1 text-3xl font-bold text-[#2A254B]">Sevimlilar</h1>
        </div>
        <span className="rounded-full bg-amber-100 px-3.5 py-1 text-sm font-semibold text-[#2A254B]">
          {products.length} ta mahsulot
        </span>
      </div>

      {products.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center shadow-sm">
          <p className="text-lg font-semibold text-slate-800">
            Sevimlilar ro‘yxatingiz hozircha bo‘sh
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Mahsulot kartochkalaridagi yurakcha belgisini bosib yoqqan mahsulotlarni saqlang.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-block rounded-xl bg-[#2A254B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#3b3469]"
          >
            Mahsulotlarni ko‘rish
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  )
}
