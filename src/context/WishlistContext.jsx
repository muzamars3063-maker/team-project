import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api, { endpoints } from '../api/api.js'
import { useAuth } from './AuthContext.jsx'

const WishlistContext = createContext(null)
const STORAGE_KEY = 'avion-wishlist-v1'

const sameId = (a, b) => String(a) === String(b)

function toWishlistProduct(product) {
  return {
    id: product.id,
    title: product.title,
    price: Number(product.price) || 0,
    oldPrice: product.oldPrice != null ? Number(product.oldPrice) : null,
    image: product.image ?? '',
    rating: product.rating ?? null,
    stock: product.stock ?? null,
    categoryId: product.categoryId ?? null,
  }
}

function loadLocalWishlist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item) => item && item.id != null).map(toWishlistProduct)
  } catch {
    return []
  }
}

export function WishlistProvider({ children }) {
  const { user } = useAuth()
  const [items, setItems] = useState(loadLocalWishlist)
  const [serverMap, setServerMap] = useState({})

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // localStorage yopiq bo'lsa ham sessiyada ishlayveradi
    }
  }, [items])

  // Tizimga kirgan foydalanuvchi uchun json-server /wishlist bilan sinxronlash
  useEffect(() => {
    if (!user?.id) return
    let active = true
    Promise.all([
      api.get(`${endpoints.wishlist}?userId=${encodeURIComponent(user.id)}`),
      api.get(endpoints.products),
    ])
      .then(([wishRows, allProducts]) => {
        if (!active || !Array.isArray(wishRows) || !Array.isArray(allProducts)) return
        const map = {}
        const fromServer = []
        for (const row of wishRows) {
          map[String(row.productId)] = row.id
          const prod = allProducts.find((p) => sameId(p.id, row.productId))
          if (prod) fromServer.push(toWishlistProduct(prod))
        }
        setServerMap(map)
        setItems((prev) => {
          const merged = [...fromServer]
          for (const localItem of prev) {
            if (!merged.some((m) => sameId(m.id, localItem.id))) {
              merged.push(localItem)
            }
          }
          return merged
        })
      })
      .catch(() => {
        // API o'chiq bo'lsa localStorage bilan davom etadi
      })
    return () => {
      active = false
    }
  }, [user?.id])

  const isWishlisted = useCallback(
    (productId) => items.some((item) => sameId(item.id, productId)),
    [items],
  )

  const addToWishlist = useCallback(
    async (product) => {
      if (!product || product.id == null) return
      const normalized = toWishlistProduct(product)
      setItems((prev) =>
        prev.some((item) => sameId(item.id, normalized.id)) ? prev : [normalized, ...prev],
      )

      if (user?.id) {
        try {
          const created = await api.post(endpoints.wishlist, {
            userId: user.id,
            productId: product.id,
          })
          if (created?.id != null) {
            setServerMap((prev) => ({ ...prev, [String(product.id)]: created.id }))
          }
        } catch {
          // Lokal ro'yxat allaqachon yangilangan
        }
      }
    },
    [user],
  )

  const removeFromWishlist = useCallback(
    async (productId) => {
      setItems((prev) => prev.filter((item) => !sameId(item.id, productId)))

      if (user?.id) {
        const key = String(productId)
        const wishRecordId = serverMap[key]
        try {
          if (wishRecordId != null) {
            await api.delete(`${endpoints.wishlist}/${encodeURIComponent(wishRecordId)}`)
          } else {
            const rows = await api.get(
              `${endpoints.wishlist}?userId=${encodeURIComponent(user.id)}&productId=${encodeURIComponent(productId)}`,
            )
            if (Array.isArray(rows)) {
              await Promise.all(
                rows.map((r) => api.delete(`${endpoints.wishlist}/${encodeURIComponent(r.id)}`)),
              )
            }
          }
          setServerMap((prev) => {
            const next = { ...prev }
            delete next[key]
            return next
          })
        } catch {
          // Lokal o'chirish allaqachon bajarilgan
        }
      }
    },
    [serverMap, user],
  )

  const toggleWishlist = useCallback(
    (product) => {
      if (!product || product.id == null) return false
      if (isWishlisted(product.id)) {
        removeFromWishlist(product.id)
        return false
      }
      addToWishlist(product)
      return true
    },
    [addToWishlist, isWishlisted, removeFromWishlist],
  )

  const value = useMemo(
    () => ({
      items,
      wishlistCount: items.length,
      isWishlisted,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
    }),
    [items, isWishlisted, addToWishlist, removeFromWishlist, toggleWishlist],
  )

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist faqat WishlistProvider ichida ishlatilishi kerak')
  return ctx
}

export default WishlistContext
