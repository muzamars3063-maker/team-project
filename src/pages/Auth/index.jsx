import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import api, { endpoints } from '../../api/api.js'
import { useAuth } from '../../context/AuthContext.jsx'

function localDate() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export default function Auth() {
  const { isAuthenticated, user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from?.pathname

  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    avatar: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) {
    return <Navigate to={redirectTo || (user?.role === 'admin' ? '/admin' : '/profile')} replace />
  }

  const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const email = form.email.trim().toLowerCase()
    const password = form.password

    if (!email || !password) {
      setError("Email va parolni kiriting.")
      return
    }

    if (mode === 'register' && form.name.trim().length < 2) {
      setError("Ism kamida 2 ta harfdan iborat bo'lishi kerak.")
      return
    }

    if (mode === 'register' && password.length < 4) {
      setError("Parol kamida 4 ta belgidan iborat bo'lishi kerak.")
      return
    }

    setLoading(true)
    try {
      if (mode === 'login') {
        const users = await api.get(`${endpoints.users}?email=${encodeURIComponent(email)}`)
        const found = Array.isArray(users)
          ? users.find((u) => String(u.email).toLowerCase() === email && u.password === password)
          : null

        if (!found) {
          setError("Email yoki parol noto'g'ri.")
          return
        }

        if (found.blocked) {
          setError("Hisobingiz bloklangan. Administrator bilan bog'laning.")
          return
        }

        login(found)
        const target = redirectTo || (found.role === 'admin' ? '/admin' : '/profile')
        navigate(target, { replace: true })
      } else {
        const existing = await api.get(`${endpoints.users}?email=${encodeURIComponent(email)}`)
        if (Array.isArray(existing) && existing.some((u) => String(u.email).toLowerCase() === email)) {
          setError("Bu email bilan foydalanuvchi allaqachon ro'yxatdan o'tgan.")
          return
        }

        const created = await api.post(endpoints.users, {
          name: form.name.trim(),
          email,
          password,
          role: 'customer',
          blocked: false,
          avatar: form.avatar.trim(),
          phone: '',
          address: '',
          createdAt: localDate(),
        })

        login(created)
        navigate(redirectTo || '/profile', { replace: true })
      }
    } catch {
      setError("Server bilan bog'lanib bo'lmadi. `npm run api` ishlayotganini tekshiring.")
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (email, password) => {
    setMode('login')
    setError('')
    setForm((prev) => ({ ...prev, email, password }))
  }

  return (
    <section className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="text-center">
          <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-[#2A254B]">
            Avion hisobi
          </span>
          <h1 className="mt-3 text-2xl font-bold text-[#2A254B]">
            {mode === 'login' ? 'Tizimga kirish' : "Ro'yxatdan o'tish"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {redirectTo
              ? 'Davom etish uchun avval tizimga kiring.'
              : 'Profil va buyurtmalaringizni boshqarish uchun kiring.'}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm font-medium">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError('')
            }}
            className={`rounded-lg py-2 transition ${
              mode === 'login'
                ? 'bg-[#2A254B] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Kirish
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register')
              setError('')
            }}
            className={`rounded-lg py-2 transition ${
              mode === 'register'
                ? 'bg-[#2A254B] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Ro‘yxatdan o‘tish
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-sm font-medium text-slate-700">
                Ism familiya
              </label>
              <input
                id="auth-name"
                type="text"
                value={form.name}
                onChange={setField('name')}
                placeholder="Ali Valiyev"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#2A254B] focus:bg-white"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-sm font-medium text-slate-700">
              Email manzil
            </label>
            <input
              id="auth-email"
              type="email"
              value={form.email}
              onChange={setField('email')}
              placeholder="ali@example.com"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#2A254B] focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-sm font-medium text-slate-700">
              Parol
            </label>
            <input
              id="auth-password"
              type="password"
              value={form.password}
              onChange={setField('password')}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#2A254B] focus:bg-white"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label htmlFor="auth-avatar" className="block text-sm font-medium text-slate-700">
                Profil rasmi URL (ixtiyoriy)
              </label>
              <input
                id="auth-avatar"
                type="url"
                value={form.avatar}
                onChange={setField('avatar')}
                placeholder="https://..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#2A254B] focus:bg-white"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#2A254B] py-3 text-sm font-semibold text-white transition hover:bg-[#3b3469] disabled:opacity-60"
          >
            {loading
              ? 'Tekshirilmoqda...'
              : mode === 'login'
                ? 'Kirish'
                : "Ro'yxatdan o'tish"}
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
          <p className="font-semibold text-slate-800">Tezkor kirish (demo hisoblar):</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fillDemo('ali@example.com', 'user123')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:border-[#2A254B]"
            >
              Mijoz: ali@example.com
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@avion.uz', 'admin123')}
              className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 font-medium text-[#2A254B] hover:bg-amber-100"
            >
              Admin: admin@avion.uz
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
