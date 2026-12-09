import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { endpoints } from '../../api/api.js'
import ProductCard from '../../components/ui/ProductCard.jsx'

export default function Category() {
  const { slug } = useParams()
  const [category, setCategory] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([api.get(endpoints.categories), api.get(endpoints.products)])
      .then(([cats, prods]) => {
        if (!active) return
        const found = Array.isArray(cats) ? cats.find((c) => c.slug === slug) : null
        setCategory(found || null)
        setProducts(
          found && Array.isArray(prods)
            ? prods.filter((p) => String(p.categoryId) === String(found.id))
            : [],
        )
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [slug])

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <Link to="/products" className="text-sm font-medium text-[#4E4D93] hover:underline">
        &larr; Barcha mahsulotlar
      </Link>
      <h1 className="mt-2 text-3xl font-bold text-[#2A254B]">
        {category?.name || `Kategoriya: ${slug}`}
      </h1>

      {loading ? (
        <p className="mt-6 text-sm text-slate-500">Yuklanmoqda...</p>
      ) : products.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          Bu kategoriyada mahsulot topilmadi.
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  )
}
