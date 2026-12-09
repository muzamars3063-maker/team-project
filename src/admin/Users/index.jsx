import { useEffect, useMemo, useState } from 'react'
import api, { endpoints } from '../../api/api.js'
import { useAuth } from '../../context/AuthContext.jsx'

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'customer',
  avatar: '',
  phone: '',
  address: '',
}

export default function Users() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    let active = true
    api
      .get(`${endpoints.users}?_sort=id&_order=desc`)
      .then((data) => {
        if (!active) return
        setUsers(Array.isArray(data) ? data : [])
        setError('')
      })
      .catch(() => {
        if (active) setError("Foydalanuvchilarni yuklab bo'lmadi.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const openAdd = () => {
    setEditingUser(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (u) => {
    setEditingUser(u)
    setForm({
      name: u.name ?? '',
      email: u.email ?? '',
      password: '',
      role: u.role ?? 'customer',
      avatar: u.avatar ?? '',
      phone: u.phone ?? '',
      address: u.address ?? '',
    })
    setFormError('')
    setModalOpen(true)
  }

  const setField = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }))

  const handleSave = async (e) => {
    e.preventDefault()
    setFormError('')

    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()
    if (name.length < 2) {
      setFormError("Ism kamida 2 ta harf bo'lishi kerak.")
      return
    }
    if (!email.includes('@')) {
      setFormError("To'g'ri email manzilini kiriting.")
      return
    }
    if (!editingUser && form.password.trim().length < 4) {
      setFormError("Yangi foydalanuvchi uchun parol kamida 4 ta belgi bo'lishi kerak.")
      return
    }

    setSaving(true)
    try {
      if (editingUser) {
        const payload = {
          name,
          email,
          role: form.role,
          avatar: form.avatar.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
        }
        if (form.password.trim()) {
          payload.password = form.password.trim()
        }
        const updated = await api.patch(`${endpoints.users}/${editingUser.id}`, payload)
        setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
      } else {
        const created = await api.post(endpoints.users, {
          name,
          email,
          password: form.password.trim(),
          role: form.role,
          blocked: false,
          avatar: form.avatar.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          createdAt: new Date().toISOString().slice(0, 10),
        })
        setUsers((prev) => [created, ...prev])
      }
      setModalOpen(false)
    } catch {
      setFormError("Saqlashda xatolik yuz berdi.")
    } finally {
      setSaving(false)
    }
  }

  const toggleBlock = async (u) => {
    if (String(u.id) === String(currentUser?.id)) {
      setError("O'zingizning hisobingizni bloklay olmaysiz.")
      return
    }
    setBusyId(u.id)
    setError('')
    try {
      const updated = await api.patch(`${endpoints.users}/${u.id}`, {
        blocked: !u.blocked,
      })
      setUsers((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
    } catch {
      setError("Foydalanuvchi holatini o'zgartirib bo'lmadi.")
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (u) => {
    if (String(u.id) === String(currentUser?.id)) {
      setError("Joriy admin hisobini o'chirib bo'lmaydi.")
      return
    }
    if (!window.confirm(`${u.name} foydalanuvchisini o'chirasizmi?`)) return
    setBusyId(u.id)
    setError('')
    try {
      await api.delete(`${endpoints.users}/${u.id}`)
      setUsers((prev) => prev.filter((item) => item.id !== u.id))
    } catch {
      setError("Foydalanuvchini o'chirib bo'lmadi.")
    } finally {
      setBusyId(null)
    }
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return users.filter((u) => {
      const qOk =
        !q ||
        String(u.name).toLowerCase().includes(q) ||
        String(u.email).toLowerCase().includes(q)
      const sOk =
        statusFilter === 'all' ||
        (statusFilter === 'blocked' && u.blocked) ||
        (statusFilter === 'active' && !u.blocked)
      return qOk && sOk
    })
  }, [users, query, statusFilter])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#2A254B]">Foydalanuvchilar</h2>
          <p className="text-sm text-slate-500">
            Foydalanuvchilarni ko‘rish, qo‘shish, tahrirlash, bloklash va o‘chirish
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="rounded-xl bg-[#2A254B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3b3469]"
        >
          + Yangi foydalanuvchi
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
        <div className="flex flex-wrap gap-2">
          {[
            ['all', `Hammasi (${users.length})`],
            ['active', `Faol (${users.filter((u) => !u.blocked).length})`],
            ['blocked', `Bloklangan (${users.filter((u) => u.blocked).length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === key
                  ? 'bg-[#2A254B] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ism yoki email..."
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
                <th className="px-4 py-3">Foydalanuvchi</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3">Holat</th>
                <th className="px-4 py-3">Sana</th>
                <th className="px-4 py-3 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {u.avatar ? (
                        <img
                          src={u.avatar}
                          alt={u.name}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2A254B] text-xs font-bold text-[#FEF3C7]">
                          {(u.name || 'U').charAt(0).toUpperCase()}
                        </span>
                      )}
                      <div>
                        <p className="font-semibold text-slate-900">{u.name}</p>
                        {u.phone && <p className="text-xs text-slate-500">{u.phone}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        u.role === 'admin'
                          ? 'bg-[#FEF3C7] text-[#2A254B]'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {u.role === 'admin' ? 'Admin' : 'Mijoz'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        u.blocked
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {u.blocked ? 'Bloklangan' : 'Faol'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{u.createdAt || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        Tahrirlash
                      </button>
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => toggleBlock(u)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium disabled:opacity-50 ${
                          u.blocked
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                        }`}
                      >
                        {u.blocked ? 'Blokdan chiqarish' : 'Bloklash'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => handleDelete(u)}
                        className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                      >
                        O‘chirish
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    Foydalanuvchilar topilmadi
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#2A254B]">
                {editingUser ? 'Foydalanuvchini tahrirlash' : "Yangi foydalanuvchi qo'shish"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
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
                <label className="block text-xs font-medium text-slate-600">Ism</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={setField('name')}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={setField('email')}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Rol</label>
                  <select
                    value={form.role}
                    onChange={setField('role')}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                  >
                    <option value="customer">Mijoz</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    {editingUser ? 'Yangi parol (ixtiyoriy)' : 'Parol'}
                  </label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={setField('password')}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Telefon</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={setField('phone')}
                  placeholder="+998901234567"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Avatar URL</label>
                <input
                  type="text"
                  value={form.avatar}
                  onChange={setField('avatar')}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#2A254B] focus:bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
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
                  className="rounded-xl bg-[#2A254B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#3b3469] disabled:opacity-60"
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
