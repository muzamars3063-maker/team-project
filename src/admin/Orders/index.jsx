import { useCallback, useEffect, useState } from 'react'
import api, { endpoints } from '../../api/api.js'
import { NEXT_STATUSES, PAYMENT_LABELS, STATUSES } from './statuses.js'

const ORDERS_URL = `${endpoints.orders}?_sort=id&_order=desc`
// O'zimiz tushunarli xabar bilan tashlagan xatolar (tarmoq xatolaridan ajratish uchun)
class StatusError extends Error {}

const money = (n) => `$${Number(n).toLocaleString('en-US')}`

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [openId, setOpenId] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const applyResult = useCallback((request) => {
    return request
      .then((data) => {
        setOrders(Array.isArray(data) ? data : [])
        setError('')
      })
      .catch(() => {
        setError("Buyurtmalarni yuklab bo'lmadi. Server (npm run api) ishlayotganini tekshiring.")
      })
      .finally(() => setLoading(false))
  }, [])

  const load = () => applyResult(api.get(ORDERS_URL))

  useEffect(() => {
    applyResult(api.get(ORDERS_URL))
  }, [applyResult])

  const changeStatus = async (order, next) => {
    if (busyId) return
    if (next === 'cancelled' && !window.confirm(`#${order.id} buyurtmani bekor qilasizmi?`)) return

    setBusyId(order.id)
    setError('')
    try {
      // Boshqa admin allaqachon o'zgartirgan bo'lishi mumkin: joriy holatni bazadan tekshiramiz
      const current = await api.get(`${endpoints.orders}/${order.id}`)
      if (!(NEXT_STATUSES[current.status] ?? []).includes(next)) {
        setOrders((prev) => prev.map((o) => (o.id === current.id ? current : o)))
        throw new StatusError(
          `#${order.id} buyurtma holati allaqachon "${STATUSES[current.status]?.label ?? current.status}". Bu o'tish mumkin emas.`,
        )
      }
      const updated = await api.patch(`${endpoints.orders}/${order.id}`, { status: next })
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
    } catch (err) {
      setError(
        err instanceof StatusError
          ? err.message
          : "Holatni o'zgartirib bo'lmadi. Qayta urinib ko'ring.",
      )
    } finally {
      setBusyId(null)
    }
  }

  const visible = filter === 'all' ? orders : orders.filter((o) => o.status === filter)
  const counts = orders.reduce((acc, o) => ({ ...acc, [o.status]: (acc[o.status] ?? 0) + 1 }), {})

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-bold text-slate-900">Buyurtmalar</h2>
        <button
          type="button"
          onClick={load}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
        >
          Yangilash
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {[['all', 'Hammasi', orders.length], ...Object.entries(STATUSES).map(([k, s]) => [k, s.label, counts[k] ?? 0])].map(
          ([key, label, count]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full px-3 py-1 text-sm ${
                filter === key
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-300 hover:bg-slate-100'
              }`}
            >
              {label} ({count})
            </button>
          ),
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-8 text-slate-500">Yuklanmoqda…</p>
      ) : visible.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-400">
          Buyurtmalar yo'q
        </div>
      ) : (
        <div className="mt-6 w-0 min-w-full overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Mijoz</th>
                <th className="px-4 py-3">Sana</th>
                <th className="px-4 py-3">Jami</th>
                <th className="px-4 py-3">Holat</th>
                <th className="px-4 py-3 text-right">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {visible.map((order) => {
                const status = STATUSES[order.status] ?? { label: order.status, badge: 'bg-slate-100 text-slate-700' }
                const next = NEXT_STATUSES[order.status] ?? []
                const open = openId === order.id
                return [
                  <tr key={order.id} className="align-top">
                    <td className="px-4 py-3 font-medium text-slate-900">{order.id}</td>
                    <td className="px-4 py-3">
                      <p className="text-slate-900">{order.name || (order.userId ? `Foydalanuvchi #${order.userId}` : 'Mehmon')}</p>
                      <p className="text-xs text-slate-500">{order.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{order.createdAt}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{money(order.total)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.badge}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-2">
                        {next.map((s) => (
                          <button
                            key={s}
                            type="button"
                            disabled={busyId === order.id}
                            onClick={() => changeStatus(order, s)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-50 ${
                              s === 'cancelled'
                                ? 'border border-red-300 text-red-600 hover:bg-red-50'
                                : 'bg-slate-900 text-white hover:bg-slate-700'
                            }`}
                          >
                            {s === 'cancelled' ? 'Bekor qilish' : `→ ${STATUSES[s].label}`}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setOpenId(open ? null : order.id)}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
                        >
                          {open ? 'Yopish' : 'Batafsil'}
                        </button>
                      </div>
                    </td>
                  </tr>,
                  open && (
                    <tr key={`${order.id}-detail`} className="bg-slate-50">
                      <td colSpan={6} className="px-4 py-4">
                        <p className="text-sm text-slate-600">
                          <span className="font-medium text-slate-900">Manzil:</span> {order.address}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          <span className="font-medium text-slate-900">To'lov:</span>{' '}
                          {PAYMENT_LABELS[order.payment] ?? "Ko'rsatilmagan"}
                        </p>
                        <ul className="mt-3 space-y-1 text-sm">
                          {(order.items ?? []).map((it) => (
                            <li key={it.productId} className="flex justify-between gap-3">
                              <span className="text-slate-700">{it.title} × {it.qty}</span>
                              <span className="text-slate-900">{money(it.price * it.qty)}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  ),
                ]
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
