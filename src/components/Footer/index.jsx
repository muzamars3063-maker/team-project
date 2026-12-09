import { useState } from 'react'
import { Link } from 'react-router-dom'
import api, { endpoints } from '../../api/api.js'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('')

  const handleSubscribe = async (e) => {
    e.preventDefault()
    const clean = email.trim().toLowerCase()
    if (!clean.includes('@')) {
      setStatus("To'g'ri email kiriting.")
      return
    }
    try {
      await api.post(endpoints.subscribers, {
        email: clean,
        createdAt: new Date().toISOString().slice(0, 10),
      })
      setEmail('')
      setStatus('Obuna muvaffaqiyatli saqlandi!')
    } catch {
      setStatus("Obuna bo'lishda xatolik yuz berdi.")
    }
  }

  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-lg font-bold text-[#2A254B]">Avion</p>
            <p className="mt-1 text-xs text-slate-500">
              Yangiliklar va chegirmalardan xabardor bo‘lish uchun obuna bo‘ling.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="flex flex-wrap gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email manzilingiz..."
              className="w-60 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#2A254B]"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#2A254B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3b3469]"
            >
              Obuna bo‘lish
            </button>
          </form>
        </div>

        {status && <p className="mt-2 text-right text-xs font-medium text-[#4E4D93]">{status}</p>}

        <div className="mt-8 flex flex-col gap-3 border-t border-slate-200 pt-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {CURRENT_YEAR} Avion. Barcha huquqlar himoyalangan.</p>
          <nav className="flex flex-wrap gap-4">
            <Link to="/products" className="hover:text-[#2A254B]">Mahsulotlar</Link>
            <Link to="/wishlist" className="hover:text-[#2A254B]">Sevimlilar</Link>
            <Link to="/about" className="hover:text-[#2A254B]">Biz haqimizda</Link>
            <Link to="/contact" className="hover:text-[#2A254B]">Aloqa</Link>
            <Link to="/landing" className="hover:text-[#2A254B]">Landing</Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
