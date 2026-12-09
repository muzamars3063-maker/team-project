import { useState } from 'react'
import api, { endpoints } from '../../api/api.js'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const setField = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSent(false)
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Iltimos, barcha majburiy maydonlarni to'ldiring.")
      return
    }
    setSending(true)
    try {
      await api.post(endpoints.messages, {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim() || 'Murojaat',
        message: form.message.trim(),
        isRead: false,
        createdAt: new Date().toISOString().slice(0, 10),
      })
      setForm({ name: '', email: '', subject: '', message: '' })
      setSent(true)
    } catch {
      setError("Xabarni yuborib bo'lmadi.")
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-[#2A254B]">Aloqa</h1>
        <p className="mt-1 text-sm text-slate-500">
          Savollaringiz bo‘lsa yozing — xabaringiz admin paneldagi Xabarlar bo‘limiga tushadi.
        </p>

        {sent && (
          <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
            Xabaringiz muvaffaqiyatli yuborildi!
          </p>
        )}
        {error && (
          <p className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="text"
            value={form.name}
            onChange={setField('name')}
            placeholder="Ismingiz"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
          />
          <input
            type="email"
            value={form.email}
            onChange={setField('email')}
            placeholder="Email manzilingiz"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
          />
          <input
            type="text"
            value={form.subject}
            onChange={setField('subject')}
            placeholder="Mavzu"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
          />
          <textarea
            rows={4}
            value={form.message}
            onChange={setField('message')}
            placeholder="Xabaringiz matni..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
          />
          <button
            type="submit"
            disabled={sending}
            className="rounded-xl bg-[#2A254B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3b3469]"
          >
            {sending ? 'Yuborilmoqda...' : 'Yuborish'}
          </button>
        </form>
      </div>
    </section>
  )
}
