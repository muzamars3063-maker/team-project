import { useEffect, useState } from 'react'
import api, { endpoints } from '../../api/api.js'

export default function Messages() {
  const [messages, setMessages] = useState([])
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api
      .get(`${endpoints.messages}?_sort=id&_order=desc`)
      .then((data) => {
        if (!active) return
        setMessages(Array.isArray(data) ? data : [])
        setError('')
      })
      .catch(() => {
        if (active) setError("Xabarlarni yuklab bo'lmadi.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const markRead = async (msg, isRead) => {
    try {
      const updated = await api.patch(`${endpoints.messages}/${msg.id}`, { isRead })
      setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)))
      if (selected?.id === updated.id) setSelected(updated)
    } catch {
      setError("Xabar holatini yangilab bo'lmadi.")
    }
  }

  const openMessage = (msg) => {
    setSelected(msg)
    if (!msg.isRead) markRead(msg, true)
  }

  const handleDelete = async (msg) => {
    if (!window.confirm(`${msg.name} xabarini o'chirasizmi?`)) return
    try {
      await api.delete(`${endpoints.messages}/${msg.id}`)
      setMessages((prev) => prev.filter((m) => m.id !== msg.id))
      if (selected?.id === msg.id) setSelected(null)
    } catch {
      setError("Xabarni o'chirib bo'lmadi.")
    }
  }

  const visible =
    filter === 'unread' ? messages.filter((m) => !m.isRead) : messages

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#2A254B]">Xabarlar</h2>
          <p className="text-sm text-slate-500">Foydalanuvchilardan kelgan murojaatlar</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
              filter === 'all'
                ? 'bg-[#2A254B] text-white'
                : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            Hammasi ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
              filter === 'unread'
                ? 'bg-[#2A254B] text-white'
                : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            O‘qilmagan ({messages.filter((m) => !m.isRead).length})
          </button>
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
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Yuboruvchi</th>
                  <th className="px-4 py-3">Mavzu</th>
                  <th className="px-4 py-3">Holat</th>
                  <th className="px-4 py-3 text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((m) => (
                  <tr
                    key={m.id}
                    onClick={() => openMessage(m)}
                    className={`cursor-pointer hover:bg-slate-50 ${
                      selected?.id === m.id ? 'bg-amber-50/50' : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{m.name}</p>
                      <p className="text-xs text-slate-500">{m.email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{m.subject}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          m.isRead
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-[#FEF3C7] text-[#2A254B]'
                        }`}
                      >
                        {m.isRead ? 'O‘qilgan' : 'Yangi'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => handleDelete(m)}
                        className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        O‘chirish
                      </button>
                    </td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-slate-400">
                      Xabarlar topilmadi
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
            {selected ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-[#2A254B]">{selected.subject}</h3>
                    <p className="text-xs text-slate-500">
                      {selected.name} ({selected.email}) · {selected.createdAt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => markRead(selected, !selected.isRead)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {selected.isRead ? 'O‘qilmagan qilish' : 'O‘qilgan qilish'}
                  </button>
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {selected.message}
                </p>
              </div>
            ) : (
              <p className="py-12 text-center text-sm text-slate-400">
                Xabarni ko‘rish uchun jadvaldan birini tanlang
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
