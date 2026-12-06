import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)

const STORAGE_KEY = 'avion-cart-v1'

// id ba'zan son (5), ba'zan URL'dan kelgan satr ("5") bo'ladi: bir xil mahsulot deb hisoblaymiz
const sameId = (a, b) => String(a) === String(b)

// Savatda faqat kerakli maydonlar saqlanadi (butun mahsulot obyekti emas)
function toCartItem(product, qty) {
  return {
    id: product.id,
    title: product.title,
    price: Number(product.price) || 0,
    image: product.image ?? '',
    stock: product.stock ?? null,
    qty,
  }
}

// Brauzer xotirasidagi savatni xavfsiz o'qish: buzilgan bo'lsa bo'sh savat
function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item) => item && item.id != null && Number(item.qty) > 0)
      .map((item) => toCartItem(item, Math.floor(Number(item.qty))))
  } catch {
    return []
  }
}

// Soni 1 dan kam bo'lmasin, ombordagi sondan oshmasin
function clampQty(qty, stock) {
  const n = Math.max(1, Math.floor(Number(qty)) || 1)
  return stock != null && stock > 0 ? Math.min(n, stock) : n
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadItems)

  // Har o'zgarishda saqlaymiz: sahifa yangilansa ham savat qoladi
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // xotira to'la yoki yopiq bo'lsa, savat shu sessiyada ishlayveradi
    }
  }, [items])

  // Boshqa tabda savat o'zgarsa (masalan, buyurtma berilib tozalansa), shu yerda ham yangilanadi
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY || e.key === null) setItems(loadItems())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const addToCart = (product, qty = 1) => {
    if (!product || product.id == null) return
    if (product.stock != null && product.stock <= 0) return // tugagan mahsulot
    const amount = Math.floor(Number(qty))
    if (!(amount >= 1)) return
    setItems((prev) => {
      const found = prev.find((item) => sameId(item.id, product.id))
      if (found) {
        return prev.map((item) =>
          sameId(item.id, product.id)
            ? { ...item, qty: clampQty(item.qty + amount, item.stock) }
            : item,
        )
      }
      return [...prev, toCartItem(product, clampQty(amount, product.stock))]
    })
  }

  const updateQty = (id, qty) => {
    setItems((prev) =>
      prev.map((item) =>
        sameId(item.id, id) ? { ...item, qty: clampQty(qty, item.stock) } : item,
      ),
    )
  }

  const removeFromCart = (id) => {
    setItems((prev) => prev.filter((item) => !sameId(item.id, id)))
  }

  const clearCart = () => setItems([])

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.qty, 0),
    [items],
  )

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items],
  )

  const value = { items, itemCount, total, addToCart, updateQty, removeFromCart, clearCart }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart faqat CartProvider ichida ishlatilishi kerak')
  return ctx
}

export default CartContext
