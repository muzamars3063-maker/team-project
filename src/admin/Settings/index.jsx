import { useEffect, useState } from 'react'
import api, { endpoints } from '../../api/api.js'

export default function Settings() {
  const [form, setForm] = useState({
    siteName: 'Avion',
    phone: '',
    email: '',
    address: '',
    currency: 'USD',
    language: 'uz',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get(endpoints.settings)
      .then((data) => {
        if (data && typeof data === 'object') {
          setForm({
            siteName: data.siteName ?? 'Avion',
            phone: data.phone ?? '',
            email: data.email ?? '',
            address: data.address ?? '',
            currency: data.currency ?? 'USD',
            language: data.language ?? 'uz',
          })
        }
      })
      .catch(() => setError("Sozlamalarni yuklab bo'lmadi."))
      .finally(() => setLoading(false))
  }, [])

  const setField = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }))

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSaved(false)
    try {
      await api.put(endpoints.settings, { id: 1, ...form })
      setSaved(true)
    } catch {
      setError("Sozlamalarni saqlab bo'lmadi.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-[#2A254B]">Sozlamalar</h2>
        <p className="text-sm text-slate-500">Saytning asosiy ma’lumotlari va sozlamalari</p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </p>
      )}
      {saved && (
        <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
          Sozlamalar saqlandi.
        </p>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Yuklanmoqda...</p>
      ) : (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600">Sayt nomi</label>
              <input
                type="text"
                value={form.siteName}
                onChange={setField('siteName')}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Telefon</label>
              <input
                type="text"
                value={form.phone}
                onChange={setField('phone')}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={setField('email')}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Manzil</label>
              <input
                type="text"
                value={form.address}
                onChange={setField('address')}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600">Valyuta</label>
              <select
                value={form.currency}
                onChange={setField('currency')}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
              >
                <option value="USD">USD ($)</option>
                <option value="UZS">UZS (so‘m)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Til</label>
              <select
                value={form.language}
                onChange={setField('language')}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
              >
                <option value="uz">O‘zbekcha</option>
                <option value="ru">Русский</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#2A254B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3b3469]"
          >
            {saving ? 'Saqlanmoqda...' : 'Sozlamalarni saqlash'}
          </button>
        </form>
      )}
    </div>
  )
}
