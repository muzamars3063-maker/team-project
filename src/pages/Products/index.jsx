import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, endpoints } from '../../api/api.js'
import { useCart } from '../../context/CartContext.jsx'

const fallbackProducts = [
  { id: 1, title: 'The Dandy chair', price: 250, image: 'https://images.unsplash.com/photo-1598300053653-4e8b43f4b3a3?auto=format&fit=crop&w=800&q=85', categoryId: 2, rating: 4.8, stock: 12, description: 'Yog‘och va tabiiy matodan ishlangan qulay kreslo.' },
  { id: 2, title: 'Rustic vase set', price: 155, image: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=800&q=85', categoryId: 3, rating: 4.9, stock: 20, description: 'Qo‘lda ishlangan dekorativ sopol vazalar to‘plami.' },
  { id: 3, title: 'The Silky vase', price: 125, image: 'https://images.unsplash.com/photo-1612196808214-b7e1d6145a8c?auto=format&fit=crop&w=800&q=85', categoryId: 3, rating: 4.7, stock: 18, description: 'Uy interyeri uchun nafis va sodda sopol vaza.' },
  { id: 4, title: 'The Lucy lamp', price: 399, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=85', categoryId: 5, rating: 4.8, stock: 9, description: 'Iliq yorug‘lik beruvchi zamonaviy stol chirog‘i.' },
  { id: 5, title: 'Nordic ceramic bowl', price: 85, image: 'https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=800&q=85', categoryId: 3, rating: 4.6, stock: 26, description: 'Har kuni ishlatish uchun qo‘lda sirlangan kosa.' },
  { id: 6, title: 'Oak side table', price: 320, image: 'https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=800&q=85', categoryId: 2, rating: 4.9, stock: 7, description: 'Mustahkam eman yog‘ochidan tayyorlangan ixcham stol.' },
  { id: 7, title: 'Soft linen cushion', price: 65, image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=85', categoryId: 5, rating: 4.5, stock: 30, description: 'Tabiiy zig‘ir matoli yumshoq dekor yostig‘i.' },
  { id: 8, title: 'Stoneware mug', price: 42, image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=85', categoryId: 3, rating: 4.8, stock: 40, description: 'Har kuni sevimli ichimliklaringiz uchun sopol krujka.' },
]

const fallbackCategories = [
  { id: 0, name: 'Barchasi' },
  { id: 2, name: 'Mebel' },
  { id: 3, name: 'Keramika' },
  { id: 5, name: 'Uy aksessuarlari' },
]

const formatPrice = (price) => `£${Number(price || 0).toLocaleString('en-GB')}`

export default function Products() {
  const [products, setProducts] = useState(fallbackProducts)
  const [categories, setCategories] = useState(fallbackCategories)
  const [activeCategory, setActiveCategory] = useState(0)
  const [sort, setSort] = useState('featured')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [addedId, setAddedId] = useState(null)
  const { addToCart } = useCart()

  useEffect(() => {
    let active = true
    Promise.all([api.get(endpoints.products), api.get(endpoints.categories)])
      .then(([productData, categoryData]) => {
        if (!active) return
        if (Array.isArray(productData) && productData.length) setProducts(productData)
        if (Array.isArray(categoryData) && categoryData.length) {
          setCategories([{ id: 0, name: 'Barchasi' }, ...categoryData])
        }
        setError('')
      })
      .catch(() => {
        if (active) setError("Mahsulotlarni serverdan yuklab bo‘lmadi. `npm run api` ishlayotganini tekshiring.")
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const visibleProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      const matchesCategory = !activeCategory || String(product.categoryId) === String(activeCategory)
      const matchesQuery = `${product.title} ${product.description || ''}`.toLowerCase().includes(query.trim().toLowerCase())
      return matchesCategory && matchesQuery
    })
    if (sort === 'price-low') return filtered.sort((a, b) => Number(a.price) - Number(b.price))
    if (sort === 'price-high') return filtered.sort((a, b) => Number(b.price) - Number(a.price))
    if (sort === 'rating') return filtered.sort((a, b) => Number(b.rating) - Number(a.rating))
    return filtered
  }, [products, activeCategory, query, sort])

  function handleAdd(product) {
    addToCart(product)
    setAddedId(product.id)
    window.setTimeout(() => setAddedId(null), 1400)
  }

  return (
    <div className="avion-products-page">
      <section className="avion-products-banner">
        <p className="avion-page-eyebrow">Avion — yaxshi narsalar, puxta ishlangan</p>
        <h1>Uy uchun go‘zal buyumlar</h1>
        <p>Har kuni ishlatishga mo‘ljallangan, puxta tanlangan mebel va uy buyumlari.</p>
      </section>

      <main className="avion-catalog">
        <div className="avion-catalog-heading">
          <div><p className="avion-page-eyebrow">Bizning tanlov</p><h2>Mahsulotlar</h2></div>
          <label className="avion-sort-label">Saralash
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="featured">Tavsiya etilgan</option><option value="price-low">Narx: arzondan</option><option value="price-high">Narx: qimmatdan</option><option value="rating">Reyting bo‘yicha</option>
            </select>
          </label>
        </div>

        <div className="avion-catalog-tools">
          <div className="avion-category-filters" aria-label="Mahsulot kategoriyalari">
            {categories.map((category) => <button type="button" key={category.id} className={String(activeCategory) === String(category.id) ? 'active' : ''} onClick={() => setActiveCategory(category.id)}>{category.name}</button>)}
          </div>
          <label className="avion-product-search"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Mahsulot qidirish" aria-label="Mahsulot qidirish" /></label>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <p className="avion-product-count">{loading ? 'Mahsulotlar yuklanmoqda…' : `${visibleProducts.length} ta mahsulot`}</p>
        {visibleProducts.length ? <div className="avion-catalog-grid">
          {visibleProducts.map((product) => <article className="avion-catalog-card" key={product.id}>
            <Link to={`/product/${product.id}`} className="avion-catalog-photo"><img src={product.image || 'https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=800&q=85'} alt={product.title} loading="lazy" />{product.oldPrice && <span className="avion-sale-badge">Chegirma</span>}</Link>
            <div className="avion-catalog-card-copy"><div><Link to={`/product/${product.id}`} className="avion-catalog-title">{product.title}</Link><p className="avion-catalog-description">{product.description}</p></div><span className="avion-rating">★ {Number(product.rating || 4.8).toFixed(1)}</span></div>
            <div className="avion-catalog-card-bottom"><div><strong>{formatPrice(product.price)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</div><button type="button" onClick={() => handleAdd(product)} disabled={Number(product.stock) === 0}>{Number(product.stock) === 0 ? 'Tugagan' : addedId === product.id ? 'Savatga qo‘shildi ✓' : 'Savatga qo‘shish'}</button></div>
          </article>)}
        </div> : <div className="avion-empty-products"><span>⌕</span><h3>Mahsulot topilmadi</h3><p>Boshqa so‘z bilan qidiring yoki barcha kategoriyalarni tanlang.</p><button type="button" onClick={() => { setQuery(''); setActiveCategory(0) }}>Filtrlarni tozalash</button></div>}
      </main>

      <section className="avion-catalog-promise"><div><span>✳</span><p><strong>Puxta tanlangan</strong><br />Har bir buyumda sifat va qulaylik.</p></div><div><span>♧</span><p><strong>Ehtiyotkor qadoqlash</strong><br />Buyumingiz sizga butun yetib boradi.</p></div><div><span>↗</span><p><strong>Yordam kerakmi?</strong><br /><Link to="/contact">Biz bilan bog‘laning</Link></p></div></section>
    </div>
  )
}
