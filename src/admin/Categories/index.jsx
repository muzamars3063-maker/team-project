import { useCallback, useEffect, useState } from 'react'
import api, { endpoints } from '../../api/api.js'

const emptyForm = { name: '', slug: '', image: '' }

const slugify = (value) =>
  String(value)
    .toLocaleLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadCategories = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.get(`${endpoints.categories}?_sort=id&_order=asc`)
      setCategories(Array.isArray(data) ? data : [])
      setError('')
    } catch {
      setError("Kategoriyalarni yuklab bo‘lmadi. Server (npm run api) ishlayotganini tekshiring.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === 'name' && editingId == null ? { slug: slugify(value) } : {}),
    }))
    setNotice('')
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const saveCategory = async (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const slug = slugify(form.slug || name)
    setError('')
    setNotice('')

    if (name.length < 2 || !slug) {
      setError('Kategoriya nomini kiriting (kamida 2 ta belgi).')
      return
    }

    setSaving(true)
    const payload = {
      name,
      slug,
      image: form.image.trim() || `https://picsum.photos/seed/cat-${encodeURIComponent(slug)}/400/400`,
    }

    try {
      if (editingId != null) {
        const updated = await api.put(`${endpoints.categories}/${editingId}`, { ...payload, id: editingId })
        setCategories((current) =>
          current.map((category) => (String(category.id) === String(editingId) ? updated : category))
        )
        setNotice('Kategoriya yangilandi.')
      } else {
        const created = await api.post(endpoints.categories, payload)
        setCategories((current) => [...current, created])
        setNotice('Yangi kategoriya qo‘shildi.')
      }
      resetForm()
    } catch {
      setError("Saqlab bo‘lmadi. Serverni tekshirib, qayta urinib ko‘ring.")
    } finally {
      setSaving(false)
    }
  }

  const editCategory = (category) => {
    setEditingId(category.id)
    setForm({ name: category.name || '', slug: category.slug || '', image: category.image || '' })
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const deleteCategory = async (category) => {
    if (!window.confirm(`“${category.name}” kategoriyasini o‘chirishni xohlaysizmi?`)) return
    setError('')
    setNotice('')
    try {
      await api.delete(`${endpoints.categories}/${category.id}`)
      setCategories((current) => current.filter((item) => String(item.id) !== String(category.id)))
      if (String(editingId) === String(category.id)) resetForm()
      setNotice('Kategoriya o‘chirildi.')
    } catch {
      setError("Kategoriyani o‘chirib bo‘lmadi. Qayta urinib ko‘ring.")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Avion Admin</p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">Kategoriyalar</h2>
          <p className="mt-1 text-sm text-slate-500">Mahsulot bo‘limlarini boshqaring.</p>
        </div>
        <button
          type="button"
          onClick={loadCategories}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Yangilash
        </button>
      </div>

      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</p>}

      <form onSubmit={saveCategory} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-slate-900">
              {editingId == null ? 'Kategoriya qo‘shish' : 'Kategoriyani tahrirlash'}
            </h3>
            <p className="mt-1 text-xs text-slate-500">Nom va havola manzilini kiriting.</p>
          </div>
          {editingId != null && (
            <button type="button" onClick={resetForm} className="text-sm text-slate-500 underline underline-offset-2">
              Bekor qilish
            </button>
          )}
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <label className="text-sm font-medium text-slate-700">
            Kategoriya nomi
            <input
              name="name"
              value={form.name}
              onChange={updateField}
              required
              maxLength={60}
              placeholder="Masalan, Mebel"
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Slug
            <input
              name="slug"
              value={form.slug}
              onChange={updateField}
              required
              maxLength={70}
              placeholder="mebel"
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Rasm URL <span className="font-normal text-slate-400">(ixtiyoriy)</span>
            <input
              name="image"
              type="url"
              value={form.image}
              onChange={updateField}
              placeholder="https://..."
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
        </div>
        <div className="mt-5 flex justify-end">
          <button
            disabled={saving}
            type="submit"
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? 'Saqlanmoqda…' : editingId == null ? 'Kategoriya qo‘shish' : 'O‘zgarishlarni saqlash'}
          </button>
        </div>
      </form>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="font-semibold text-slate-900">Barcha kategoriyalar</h3>
            <p className="mt-1 text-xs text-slate-500">Jami: {categories.length} ta</p>
          </div>
        </div>
        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">Yuklanmoqda…</p>
        ) : categories.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-medium text-slate-700">Hozircha kategoriya yo‘q</p>
            <p className="mt-1 text-sm text-slate-500">Yuqoridagi formadan birinchi kategoriyani qo‘shing.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Kategoriya</th>
                  <th className="px-5 py-3">Slug</th>
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3 text-right">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.map((category) => (
                  <tr key={category.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {category.image ? (
                          <img src={category.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                        ) : (
                          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-lg text-indigo-600">◇</span>
                        )}
                        <span className="font-medium text-slate-900">{category.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">/{category.slug}</td>
                    <td className="px-5 py-3.5 text-slate-500">{category.id}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => editCategory(category)}
                          className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Tahrirlash
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCategory(category)}
                          className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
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
      </section>
    </div>
  )
}
