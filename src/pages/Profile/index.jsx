import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { endpoints } from '../../api/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { PAYMENT_LABELS, STATUSES } from '../../admin/Orders/statuses.js'

const money = (n) => `$${Number(n || 0).toLocaleString('en-US')}`

export default function Profile() {
  const { user, updateUser, logout } = useAuth()

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    avatar: user?.avatar ?? '',
    phone: user?.phone ?? '',
    address: user?.address ?? '',
    password: '',
  })
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [saveError, setSaveError] = useState('')

  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [ordersError, setOrdersError] = useState('')

  const applyOrders = useCallback((req) => {
    return req
      .then((data) => {
        setOrders(Array.isArray(data) ? data : [])
        setOrdersError('')
      })
      .catch(() => {
        setOrdersError("Buyurtmalarni yuklab bo'lmadi. Server (npm run api) ishlayotganini tekshiring.")
      })
      .finally(() => setOrdersLoading(false))
  }, [])

  const loadOrders = () => {
    if (!user?.id) return
    setOrdersLoading(true)
    applyOrders(
      api.get(`${endpoints.orders}?userId=${encodeURIComponent(user.id)}&_sort=id&_order=desc`),
    )
  }

  useEffect(() => {
    if (!user?.id) return
    applyOrders(
      api.get(`${endpoints.orders}?userId=${encodeURIComponent(user.id)}&_sort=id&_order=desc`),
    )
  }, [applyOrders, user?.id])

  const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1024 * 1024) {
      setSaveError("Rasm hajmi 1 MB dan oshmasligi kerak.")
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, avatar: reader.result }))
        setSaveError('')
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaveError('')
    setSaveMessage('')

    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()
    if (name.length < 2) {
      setSaveError("Ism kamida 2 ta belgidan iborat bo'lishi kerak.")
      return
    }
    if (!email.includes('@')) {
      setSaveError("To'g'ri email manzilini kiriting.")
      return
    }
    if (form.password && form.password.length < 4) {
      setSaveError("Yangi parol kamida 4 ta belgidan iborat bo'lishi kerak.")
      return
    }

    setSaving(true)
    try {
      const payload = {
        name,
        email,
        avatar: form.avatar.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      }
      if (form.password.trim()) {
        payload.password = form.password.trim()
      }

      const updated = await api.patch(`${endpoints.users}/${encodeURIComponent(user.id)}`, payload)
      updateUser(updated)
      setForm((prev) => ({ ...prev, password: '' }))
      setEditing(false)
      setSaveMessage("Shaxsiy ma'lumotlar muvaffaqiyatli yangilandi.")
    } catch {
      setSaveError("Ma'lumotlarni saqlab bo'lmadi. Server ishlayotganini tekshiring.")
    } finally {
      setSaving(false)
    }
  }

  const initials = (user?.name || 'F').trim().charAt(0).toUpperCase()

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4E4D93]">
            Shaxsiy kabinet
          </p>
          <h1 className="mt-1 text-3xl font-bold text-[#2A254B]">Profil</h1>
        </div>
        <div className="flex items-center gap-3">
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="rounded-xl bg-amber-100 px-4 py-2 text-sm font-semibold text-[#2A254B] hover:bg-amber-200"
            >
              Admin panelga o‘tish
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Hisobdan chiqish
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[360px_1fr]">
        {/* Chap karta: Profil ma'lumotlari va tahrirlash */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="h-20 w-20 rounded-2xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#2A254B] text-2xl font-bold text-amber-200">
                {initials}
              </div>
            )}

            <div className="min-w-0">
              <h2 className="truncate text-xl font-bold text-slate-900">{user?.name}</h2>
              <p className="truncate text-sm text-slate-500">{user?.email}</p>
              <span className="mt-2 inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-[#2A254B]">
                {user?.role === 'admin' ? 'Administrator' : 'Foydalanuvchi'}
              </span>
            </div>
          </div>

          <div className="mt-6 space-y-2.5 rounded-xl bg-slate-50 p-4 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Telefon:</span>
              <span className="font-medium text-slate-800">{user?.phone || 'Kiritilmagan'}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Manzil:</span>
              <span className="text-right font-medium text-slate-800">
                {user?.address || 'Kiritilmagan'}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Ro‘yxatdan o‘tgan:</span>
              <span className="font-medium text-slate-800">{user?.createdAt || '—'}</span>
            </div>
          </div>

          {saveMessage && (
            <p className="mt-4 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
              {saveMessage}
            </p>
          )}
          {saveError && (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {saveError}
            </p>
          )}

          {!editing ? (
            <button
              type="button"
              onClick={() => {
                setForm({
                  name: user?.name ?? '',
                  email: user?.email ?? '',
                  avatar: user?.avatar ?? '',
                  phone: user?.phone ?? '',
                  address: user?.address ?? '',
                  password: '',
                })
                setEditing(true)
                setSaveMessage('')
                setSaveError('')
              }}
              className="mt-5 w-full rounded-xl bg-[#2A254B] py-2.5 text-sm font-semibold text-white transition hover:bg-[#3b3469]"
            >
              Shaxsiy ma’lumotlarni tahrirlash
            </button>
          ) : (
            <form onSubmit={handleSaveProfile} className="mt-5 space-y-3 border-t border-slate-200 pt-5">
              <h3 className="text-sm font-semibold text-[#2A254B]">Ma’lumotlarni tahrirlash</h3>

              <div>
                <label htmlFor="prof-name" className="block text-xs font-medium text-slate-600">
                  Ism
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={form.name}
                  onChange={setField('name')}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="prof-email" className="block text-xs font-medium text-slate-600">
                  Email
                </label>
                <input
                  id="prof-email"
                  type="email"
                  value={form.email}
                  onChange={setField('email')}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="prof-avatar" className="block text-xs font-medium text-slate-600">
                  Profil rasmi URL
                </label>
                <input
                  id="prof-avatar"
                  type="text"
                  value={form.avatar}
                  onChange={setField('avatar')}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                />
                <label className="mt-2 inline-block cursor-pointer text-xs font-medium text-[#4E4D93] hover:underline">
                  Yoki qurilmadan rasm yuklash
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label htmlFor="prof-phone" className="block text-xs font-medium text-slate-600">
                  Telefon
                </label>
                <input
                  id="prof-phone"
                  type="text"
                  value={form.phone}
                  onChange={setField('phone')}
                  placeholder="+998901234567"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="prof-address" className="block text-xs font-medium text-slate-600">
                  Manzil
                </label>
                <input
                  id="prof-address"
                  type="text"
                  value={form.address}
                  onChange={setField('address')}
                  placeholder="Toshkent shahri..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="prof-pass" className="block text-xs font-medium text-slate-600">
                  Yangi parol (o‘zgartirish shart bo‘lmasa bo‘sh qoldiring)
                </label>
                <input
                  id="prof-pass"
                  type="password"
                  value={form.password}
                  onChange={setField('password')}
                  placeholder="••••••"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-[#2A254B] py-2.5 text-sm font-semibold text-white hover:bg-[#3b3469] disabled:opacity-60"
                >
                  {saving ? 'Saqlanmoqda...' : 'Saqlash'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Bekor qilish
                </button>
              </div>
            </form>
          )}
        </div>

        {/* O'ng qism: Buyurtmalarim bo'limi */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#2A254B]">Buyurtmalarim</h2>
              <p className="text-sm text-slate-500">
                Barcha buyurtmalaringiz va ularning joriy holati
              </p>
            </div>
            <button
              type="button"
              onClick={loadOrders}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Yangilash
            </button>
          </div>

          {ordersError && (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {ordersError}
            </p>
          )}

          {ordersLoading ? (
            <p className="mt-8 text-sm text-slate-500">Buyurtmalar yuklanmoqda...</p>
          ) : orders.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center">
              <p className="text-sm font-medium text-slate-600">Hozircha buyurtmalaringiz yo‘q</p>
              <Link
                to="/products"
                className="mt-4 inline-block rounded-xl bg-[#2A254B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#3b3469]"
              >
                Xaridni boshlash
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {orders.map((order) => {
                const statusInfo = STATUSES[order.status] ?? {
                  label: order.status || 'Noma’lum',
                  badge: 'bg-slate-100 text-slate-700',
                }
                return (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-bold text-[#2A254B]">Buyurtma #{order.id}</span>
                        <span className="text-xs text-slate-500">{order.createdAt || '—'}</span>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusInfo.badge}`}
                      >
                        {statusInfo.label}
                      </span>
                    </div>

                    <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
                      {(order.items || []).map((item, idx) => (
                        <li key={`${order.id}-${item.productId ?? idx}`} className="flex justify-between gap-4">
                          <span>
                            {item.title} × {item.qty}
                          </span>
                          <span className="font-medium text-slate-900">
                            {money(Number(item.price || 0) * Number(item.qty || 1))}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs text-slate-500">
                      <div>
                        <span>Manzil: {order.address || '—'}</span>
                        {order.payment && (
                          <span className="ml-3">
                            To‘lov: {PAYMENT_LABELS[order.payment] ?? order.payment}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-bold text-[#2A254B]">
                        Jami: {money(order.total)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
