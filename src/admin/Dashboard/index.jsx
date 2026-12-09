import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { endpoints } from '../../api/api.js'
import { STATUSES } from '../Orders/statuses.js'

const money = (n) => `$${Number(n || 0).toLocaleString('en-US')}`

export default function Dashboard() {
  const [stats, setStats] = useState({
    products: [],
    orders: [],
    users: [],
    messages: [],
    reviews: [],
    categories: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      api.get(endpoints.products),
      api.get(endpoints.orders),
      api.get(endpoints.users),
      api.get(endpoints.messages),
      api.get(endpoints.reviews),
      api.get(endpoints.categories),
    ])
      .then(([products, orders, users, messages, reviews, categories]) => {
        if (!active) return
        setStats({
          products: Array.isArray(products) ? products : [],
          orders: Array.isArray(orders) ? orders : [],
          users: Array.isArray(users) ? users : [],
          messages: Array.isArray(messages) ? messages : [],
          reviews: Array.isArray(reviews) ? reviews : [],
          categories: Array.isArray(categories) ? categories : [],
        })
      })
      .catch(() => {
        if (active) setError("Statistikani yuklab bo'lmadi. `npm run api` ishlayotganini tekshiring.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const revenue = stats.orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total || 0), 0)
  const unreadMessages = stats.messages.filter((m) => !m.isRead).length
  const blockedUsers = stats.users.filter((u) => u.blocked).length

  const cards = [
    {
      label: 'Umumiy tushum',
      value: money(revenue),
      sub: `${stats.orders.length} ta buyurtmadan`,
      to: '/admin/orders',
      tone: 'bg-slate-50',
    },
    {
      label: 'Mahsulotlar',
      value: stats.products.length,
      sub: `${stats.categories.length} ta kategoriya`,
      to: '/admin/products',
      tone: 'bg-white',
    },
    {
      label: 'Foydalanuvchilar',
      value: stats.users.length,
      sub: blockedUsers > 0 ? `${blockedUsers} ta bloklangan` : 'Barchasi faol',
      to: '/admin/users',
      tone: 'bg-slate-50',
    },
    {
      label: 'Yangi xabarlar',
      value: unreadMessages,
      sub: `Jami ${stats.messages.length} ta xabar`,
      to: '/admin/messages',
      tone: 'bg-white',
    },
  ]

  const recentOrders = [...stats.orders].sort((a, b) => Number(b.id) - Number(a.id)).slice(0, 5)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#2A254B]">Dashboard</h2>
        <p className="text-sm text-slate-500">Do‘konning umumiy ko‘rsatkichlari</p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Yuklanmoqda...</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
              <Link
                key={card.label}
                to={card.to}
                className={`rounded-2xl border border-slate-200 ${card.tone} p-5 shadow-sm transition hover:border-[#2A254B]`}
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-[#2A254B]">{card.value}</p>
                <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
              </Link>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#2A254B]">So‘nggi buyurtmalar</h3>
                <Link to="/admin/orders" className="text-xs font-semibold text-[#4E4D93] hover:underline">
                  Barchasi &rarr;
                </Link>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="rounded-l-lg px-3 py-2">#</th>
                      <th className="px-3 py-2">Sana</th>
                      <th className="px-3 py-2">Jami</th>
                      <th className="rounded-r-lg px-3 py-2">Holat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentOrders.map((order) => {
                      const status = STATUSES[order.status] ?? {
                        label: order.status,
                        badge: 'bg-slate-100 text-slate-700',
                      }
                      return (
                        <tr key={order.id}>
                          <td className="px-3 py-2.5 font-semibold text-slate-900">#{order.id}</td>
                          <td className="px-3 py-2.5 text-slate-500">{order.createdAt}</td>
                          <td className="px-3 py-2.5 font-medium text-slate-900">
                            {money(order.total)}
                          </td>
                          <td className="px-3 py-2.5">
                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status.badge}`}>
                              {status.label}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#2A254B]">So‘nggi xabarlar</h3>
                <Link to="/admin/messages" className="text-xs font-semibold text-[#4E4D93] hover:underline">
                  Barchasi &rarr;
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {stats.messages.slice(0, 4).map((msg) => (
                  <div key={msg.id} className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">{msg.name}</p>
                      {!msg.isRead && (
                        <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#2A254B]">
                          Yangi
                        </span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-600">{msg.subject}</p>
                  </div>
                ))}
                {stats.messages.length === 0 && (
                  <p className="text-sm text-slate-500">Xabarlar yo‘q.</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
