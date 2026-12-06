import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import api, { endpoints } from '../../api/api.js'

const money = (n) => `$${Number(n).toLocaleString('en-US')}`

// Figma "Shopping baskets" uslubi: to'q binafsha (#2A254B), ikkilamchi matn (#4E4D93), yengil chiziq (#EBE8F4)
const INK = 'text-[#2A254B]'
const SOFT = 'text-[#4E4D93]'
const PRIMARY_BTN = 'bg-[#2A254B] px-8 py-4 text-sm text-white hover:bg-[#3d3770]'

const PAYMENTS = [
  { value: 'cash', label: 'Cash' },
  { value: 'card', label: 'Card' },
]

// O'zimiz tushunarli xabar bilan tashlagan xatolar (tarmoq xatolaridan ajratish uchun)
class OrderError extends Error {}

const PHONE_RE = /^\+998\d{9}$/

// Buyurtma sanasi: foydalanuvchi vaqti bo'yicha YYYY-MM-DD (toISOString UTC beradi, tunda kechagi sana chiqadi)
function localDate() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Mahsulotni bazadan olish: 404 bo'lsa null (o'chirilgan), boshqa xato (server o'chiq) qayta tashlanadi
async function fetchProduct(id) {
  try {
    return await api.get(`${endpoints.products}/${encodeURIComponent(id)}`)
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('API xatosi 404')) return null
    throw err
  }
}

function validate(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = 'Please enter your name (at least 2 letters)'
  if (!PHONE_RE.test(form.phone.replace(/\s+/g, ''))) {
    errors.phone = 'Phone must look like +998901234567'
  }
  if (form.address.trim().length < 5) errors.address = 'Please enter a full address'
  return errors
}

export default function Checkout() {
  const { items, total, clearCart } = useCart()
  const { user } = useAuth()

  const [form, setForm] = useState({
    name: user?.name ?? '',
    phone: '+998',
    address: '',
    payment: 'cash',
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [placed, setPlaced] = useState(null)
  const sending = useRef(false) // tez ikki marta bosilganda ikkita buyurtma ketmasligi uchun

  const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))

  // Buyurtma qabul qilingandan keyin (savat bo'sh bo'lsa ham) tasdiq ko'rsatiladi
  if (placed) {
    return (
      <section className={`mx-auto max-w-xl px-5 py-24 text-center ${INK}`}>
        <p className="text-5xl font-light">✓</p>
        <h1 className="mt-4 text-3xl font-light md:text-4xl">Order received</h1>
        <p className={`mt-4 ${SOFT}`}>
          Your order number is <span className={INK}>#{placed.id}</span> and the total is{' '}
          <span className={INK}>{money(placed.total)}</span>. We will contact you soon.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/products" className={PRIMARY_BTN}>
            Continue shopping
          </Link>
          {user && (
            <Link
              to="/profile"
              className="border border-[#2A254B] px-8 py-4 text-sm hover:bg-[#EBE8F4]"
            >
              My orders
            </Link>
          )}
        </div>
      </section>
    )
  }

  if (items.length === 0) {
    return (
      <section className={`mx-auto max-w-5xl px-5 py-24 text-center ${INK}`}>
        <h1 className="text-3xl font-light md:text-4xl">Checkout</h1>
        <p className={`mt-3 text-sm ${SOFT}`}>Your cart is empty. Add a product to place an order.</p>
        <Link to="/products" className={`mt-8 inline-block ${PRIMARY_BTN}`}>
          View our products
        </Link>
      </section>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (sending.current) return

    const found = validate(form)
    setErrors(found)
    setSubmitError('')
    if (Object.keys(found).length > 0) return

    sending.current = true
    setSubmitting(true)
    try {
      // Narx va ombor qoldig'ini bazadan qayta olamiz: brauzerdagi savatga ishonmaymiz
      const fresh = await Promise.all(items.map((item) => fetchProduct(item.id)))

      const orderItems = []
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i]
        const product = fresh[i]
        if (!product) {
          throw new OrderError(`"${item.title}" is no longer available. Please remove it from your cart.`)
        }
        if (product.stock != null && item.qty > product.stock) {
          throw new OrderError(
            `Only ${product.stock} of "${product.title}" left in stock. Please lower the quantity in your cart.`,
          )
        }
        orderItems.push({
          productId: product.id,
          title: product.title,
          price: Number(product.price),
          qty: item.qty,
        })
      }

      const orderTotal = orderItems.reduce((sum, it) => sum + it.price * it.qty, 0)

      const order = await api.post(endpoints.orders, {
        userId: user?.id ?? null,
        name: form.name.trim(),
        phone: form.phone.replace(/\s+/g, ''),
        address: form.address.trim(),
        payment: form.payment,
        items: orderItems,
        total: orderTotal,
        status: 'pending',
        createdAt: localDate(),
      })

      clearCart()
      setPlaced({ id: order.id, total: orderTotal })
    } catch (err) {
      setSubmitError(
        err instanceof OrderError
          ? err.message
          : 'We could not place your order. Please check that the server is running and try again.',
      )
    } finally {
      sending.current = false
      setSubmitting(false)
    }
  }

  const inputClass = (key) =>
    `mt-2 w-full border bg-white px-4 py-3 text-sm outline-none focus:border-[#2A254B] ${
      errors[key] ? 'border-red-400' : 'border-[#EBE8F4]'
    }`

  return (
    <section className={`mx-auto max-w-5xl px-5 py-10 md:py-16 ${INK}`}>
      <h1 className="text-3xl font-light md:text-4xl">Checkout</h1>

      <div className="mt-10 grid gap-10 md:grid-cols-[1fr_320px]">
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <div>
            <label htmlFor="name" className="text-sm">Name</label>
            <input
              id="name"
              value={form.name}
              onChange={setField('name')}
              autoComplete="name"
              maxLength={80}
              className={inputClass('name')}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="phone" className="text-sm">Phone</label>
            <input
              id="phone"
              type="tel"
              value={form.phone}
              onChange={setField('phone')}
              autoComplete="tel"
              maxLength={17}
              placeholder="+998901234567"
              className={inputClass('phone')}
            />
            {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="address" className="text-sm">Address</label>
            <textarea
              id="address"
              rows={3}
              value={form.address}
              onChange={setField('address')}
              autoComplete="street-address"
              maxLength={200}
              className={inputClass('address')}
            />
            {errors.address && <p className="mt-1 text-xs text-red-600">{errors.address}</p>}
          </div>

          <fieldset>
            <legend className="text-sm">Payment method</legend>
            <div className="mt-2 flex gap-3">
              {PAYMENTS.map((p) => (
                <label
                  key={p.value}
                  className={`flex flex-1 cursor-pointer items-center justify-center border px-4 py-3 text-sm ${
                    form.payment === p.value
                      ? 'border-[#2A254B] bg-[#2A254B] text-white'
                      : 'border-[#EBE8F4] bg-white hover:bg-[#EBE8F4]'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={p.value}
                    checked={form.payment === p.value}
                    onChange={setField('payment')}
                    className="sr-only"
                  />
                  {p.label}
                </label>
              ))}
            </div>
          </fieldset>

          {submitError && (
            <p role="alert" className="bg-red-50 px-4 py-3 text-sm text-red-700">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`block w-full text-center disabled:cursor-not-allowed disabled:opacity-60 md:w-auto ${PRIMARY_BTN}`}
          >
            {submitting ? 'Placing order…' : 'Place order'}
          </button>
        </form>

        <aside className="h-fit border border-[#EBE8F4] bg-white p-6">
          <h2 className="text-xl font-light">Your order</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span className={`min-w-0 truncate ${SOFT}`}>
                  {item.title} × {item.qty}
                </span>
                <span className="shrink-0">{money(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 flex items-baseline justify-between border-t border-[#EBE8F4] pt-4">
            <span className={`text-lg font-light ${SOFT}`}>Subtotal</span>
            <span className="text-2xl">{money(total)}</span>
          </p>
          <Link to="/cart" className={`mt-5 block text-center text-xs underline underline-offset-2 ${SOFT}`}>
            Back to cart
          </Link>
        </aside>
      </div>
    </section>
  )
}
