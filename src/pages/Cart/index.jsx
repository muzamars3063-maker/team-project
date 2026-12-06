import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext.jsx'

const money = (n) => `$${Number(n).toLocaleString('en-US')}`

// Figma "Shopping baskets": to'q binafsha (#2A254B), ikkilamchi matn (#4E4D93), yengil chiziq (#EBE8F4)
const INK = 'text-[#2A254B]'
const SOFT = 'text-[#4E4D93]'

export default function Cart() {
  const { items, total, updateQty, removeFromCart } = useCart()

  if (items.length === 0) {
    return (
      <section className={`mx-auto max-w-5xl px-5 py-24 text-center ${INK}`}>
        <h1 className="text-3xl font-light md:text-4xl">Your shopping cart is empty</h1>
        <p className={`mt-3 text-sm ${SOFT}`}>Add something you love and it will show up here.</p>
        <Link
          to="/products"
          className="mt-8 inline-block bg-[#2A254B] px-8 py-4 text-sm text-white hover:bg-[#3d3770]"
        >
          View our products
        </Link>
      </section>
    )
  }

  return (
    <section className={`mx-auto max-w-5xl px-5 py-10 md:py-16 ${INK}`}>
      <h1 className="text-3xl font-light md:text-4xl">Your shopping cart</h1>

      {/* Ustun sarlavhalari faqat kompyuterda */}
      <div className="mt-10 hidden grid-cols-[108px_1fr_140px_90px] gap-x-6 border-b border-[#EBE8F4] pb-4 text-sm md:grid">
        <span className="col-span-2">Product</span>
        <span className="text-center">Quantity</span>
        <span className="text-right">Total</span>
      </div>

      <ul className="mt-6 md:mt-0">
        {items.map((item) => {
          const atMax = item.stock != null && item.qty >= item.stock
          return (
            <li
              key={item.id}
              className="grid grid-cols-[96px_1fr] gap-x-4 gap-y-3 border-b border-[#EBE8F4] py-6 md:grid-cols-[108px_1fr_140px_90px] md:items-start md:gap-x-6 md:border-0 md:py-6"
            >
              <Link
                to={`/product/${item.id}`}
                className="row-span-2 block aspect-[4/5] overflow-hidden bg-[#F0EFF3] md:row-span-1"
              >
                {item.image && (
                  <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                )}
              </Link>

              <div className="min-w-0">
                <Link to={`/product/${item.id}`} className="block text-lg font-light hover:underline">
                  {item.title}
                </Link>
                <p className="mt-2 text-sm">{money(item.price)}</p>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  className={`mt-3 text-xs underline underline-offset-2 hover:text-red-600 ${SOFT}`}
                >
                  Remove
                </button>
              </div>

              <div className="md:text-center">
                <div className="inline-flex items-center text-sm">
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, item.qty - 1)}
                    disabled={item.qty <= 1}
                    aria-label="Decrease quantity"
                    className="h-8 w-8 text-lg hover:bg-[#EBE8F4] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    −
                  </button>
                  <span className="w-8 text-center" aria-live="polite">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, item.qty + 1)}
                    disabled={atMax}
                    aria-label="Increase quantity"
                    className="h-8 w-8 text-lg hover:bg-[#EBE8F4] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
                {atMax && <p className="mt-1 text-xs text-amber-700">Only {item.stock} in stock</p>}
              </div>

              <p className="hidden text-right md:block">{money(item.price * item.qty)}</p>
            </li>
          )
        })}
      </ul>

      <div className="border-t border-[#EBE8F4] pt-8 md:text-right">
        <p className="flex items-baseline justify-end gap-4">
          <span className={`text-lg font-light ${SOFT}`}>Subtotal</span>
          <span className="text-2xl">{money(total)}</span>
        </p>
        <p className={`mt-3 text-xs ${SOFT}`}>Taxes and shipping are calculated at checkout</p>
        <Link
          to="/checkout"
          className="mt-8 block bg-[#2A254B] px-8 py-4 text-center text-sm text-white hover:bg-[#3d3770] md:ml-auto md:inline-block"
        >
          Go to checkout
        </Link>
      </div>
    </section>
  )
}
