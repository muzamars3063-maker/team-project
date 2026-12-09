import { useEffect, useMemo, useState } from 'react'
import api, { endpoints } from '../../api/api.js'

const EMPTY_PRODUCT = {
  title: '',
  price: '',
  oldPrice: '',
  stock: '10',
  categoryId: '',
  image: '',
  description: '',
  rating: '4.8',
}

function toSlug(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [catFilter, setCatFilter] = useState('all')

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_PRODUCT)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([
      api.get(`${endpoints.products}?_sort=id&_order=desc`),
      api.get(endpoints.categories),
    ])
      .then(([prods, cats]) => {
        if (!active) return
        setProducts(Array.isArray(prods) ? prods : [])
        setCategories(Array.isArray(cats) ? cats : [])
        setError('')
      })
      .catch(() => {
        if (active) setError("Mahsulotlarni yuklab bo'lmadi.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const catName = (id) =>
    categories.find((c) => String(c.id) === String(id))?.name ?? 'Kategoriyasiz'

  const openAdd = () => {
    setEditing(null)
    setForm({
      ...EMPTY_PRODUCT,
      categoryId: categories[0]?.id ? String(categories[0].id) : '',
    })
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (p) => {
    setEditing(p)
    setForm({
      title: p.title ?? '',
      price: String(p.price ?? ''),
      oldPrice: p.oldPrice != null ? String(p.oldPrice) : '',
      stock: String(p.stock ?? 0),
      categoryId: p.categoryId != null ? String(p.categoryId) : '',
      image: p.image ?? '',
      description: p.description ?? '',
      rating: String(p.rating ?? 4.8),
    })
    setFormError('')
    setModalOpen(true)
  }

  const setField = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }))

  const handleSave = async (e) => {
    e.preventDefault()
    setFormError('')

    if (form.title.trim().length < 2) {
      setFormError("Mahsulot nomini kiriting.")
      return
    }
    const price = Number(form.price)
    if (!(price > 0)) {
      setFormError("Narx 0 dan katta bo'lishi kerak.")
      return
    }

    setSaving(true)
    try {
      const payload = {
        title: form.title.trim(),
        slug: toSlug(form.title),
        price,
        oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
        stock: Math.max(0, Number(form.stock) || 0),
        categoryId: form.categoryId ? Number(form.categoryId) || form.categoryId : null,
        image:
          form.image.trim() ||
          `https://picsum.photos/seed/${encodeURIComponent(toSlug(form.title) || 'item')}/600/600`,
        description: form.description.trim(),
        rating: Number(form.rating) || 4.8,
      }

      if (editing) {
        const updated = await api.patch(`${endpoints.products}/${editing.id}`, payload)
        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
      } else {
        const created = await api.post(endpoints.products, {
          ...payload,
          reviewsCount: 0,
          createdAt: new Date().toISOString().slice(0, 10),
        })
        setProducts((prev) => [created, ...prev])
      }
      setModalOpen(false)
    } catch {
      setFormError("Mahsulotni saqlab bo'lmadi.")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (p) => {
    if (!window.confirm(`"${p.title}" mahsulotini o'chirasizmi?`)) return
    try {
      await api.delete(`${endpoints.products}/${p.id}`)
      setProducts((prev) => prev.filter((item) => item.id !== p.id))
    } catch {
      setError("Mahsulotni o'chirib bo'lmadi.")
    }
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => {
      const qOk = !q || String(p.title).toLowerCase().includes(q)
      const cOk = catFilter === 'all' || String(p.categoryId) === String(catFilter)
      return qOk && cOk
    })
  }, [products, query, catFilter])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#2A254B]">Mahsulotlar</h2>
          <p className="text-sm text-slate-500">Mahsulot qo‘shish, tahrirlash va o‘chirish</p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="rounded-xl bg-[#2A254B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3b3469]"
        >
          + Mahsulot qo‘shish
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#2A254B]"
        >
          <option value="all">Barcha kategoriyalar</option>
          {categories.map((c) => (
            <option key={c.id} value={String(c.id)}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Mahsulot qidirish..."
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-[#2A254B] sm:w-64"
        />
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
                <th className="px-4 py-3">Mahsulot</th>
                <th className="px-4 py-3">Kategoriya</th>
                <th className="px-4 py-3">Narx</th>
                <th className="px-4 py-3">Ombor</th>
                <th className="px-4 py-3">Reyting</th>
                <th className="px-4 py-3 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.image}
                        alt={p.title}
                        className="h-10 w-10 rounded-xl bg-slate-100 object-cover"
                      />
                      <span className="font-semibold text-slate-900">{p.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{catName(p.categoryId)}</td>
                  <td className="px-4 py-3 font-semibold text-[#2A254B]">
                    ${Number(p.price).toLocaleString('en-US')}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        p.stock > 0
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {p.stock} dona
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">★ {p.rating ?? '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        Tahrirlash
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        O‘chirish
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#2A254B]">
                {editing ? 'Mahsulotni tahrirlash' : "Yangi mahsulot qo'shish"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {formError && (
              <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                {formError}
              </p>
            )}

            <form onSubmit={handleSave} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Nomi</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={setField('title')}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Narx ($)</label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={setField('price')}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Eski narx ($)</label>
                  <input
                    type="number"
                    value={form.oldPrice}
                    onChange={setField('oldPrice')}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Soni (ombor)</label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={setField('stock')}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Kategoriya</label>
                  <select
                    value={form.categoryId}
                    onChange={setField('categoryId')}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={String(c.id)}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Rasm URL</label>
                  <input
                    type="text"
                    value={form.image}
                    onChange={setField('image')}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Tavsif</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={setField('description')}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#2A254B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#3b3469]"
                >
                  {saving ? 'Saqlanmoqda...' : 'Saqlash'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
