import { useEffect, useState } from 'react'
import api, { endpoints } from '../../api/api.js'

export default function Subscribers() {
  const [subscribers, setSubscribers] = useState([])
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api
      .get(`${endpoints.subscribers}?_sort=id&_order=desc`)
      .then((data) => {
        if (!active) return
        setSubscribers(Array.isArray(data) ? data : [])
        setError('')
      })
      .catch(() => {
        if (active) setError("Obunachilarni yuklab bo'lmadi.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    const clean = email.trim().toLowerCase()
    if (!clean.includes('@')) {
      setError("To'g'ri email kiriting.")
      return
    }
    setError('')
    try {
      const created = await api.post(endpoints.subscribers, {
        email: clean,
        createdAt: new Date().toISOString().slice(0, 10),
      })
      setSubscribers((prev) => [created, ...prev])
      setEmail('')
    } catch {
      setError("Obunachi qo'shib bo'lmadi.")
    }
  }

  const handleDelete = async (sub) => {
    if (!window.confirm(`${sub.email} obunachisini o'chirasizmi?`)) return
    try {
      await api.delete(`${endpoints.subscribers}/${sub.id}`)
      setSubscribers((prev) => prev.filter((s) => s.id !== sub.id))
    } catch {
      setError("Obunachini o'chirib bo'lmadi.")
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#2A254B]">Obunachilar</h2>
          <p className="text-sm text-slate-500">Yangiliklarga obuna bo‘lgan email manzillar</p>
        </div>

        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@example.com"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#2A254B]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#2A254B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3b3469]"
          >
            Qo‘shish
          </button>
        </form>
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
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Sana</th>
                <th className="px-4 py-3 text-right">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subscribers.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 text-slate-500">{s.id}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{s.email}</td>
                  <td className="px-4 py-3 text-slate-500">{s.createdAt}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(s)}
                      className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                    >
                      O‘chirish
                    </button>
                  </td>
                </tr>
              ))}
              {subscribers.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-400">
                    Obunachilar yo‘q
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
