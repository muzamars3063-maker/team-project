// Buyurtma holatlari: yangi (pending) → tasdiqlandi (confirmed) → yetkazildi (delivered), yoki bekor (cancelled)
export const STATUSES = {
  pending: { label: 'Yangi', badge: 'bg-amber-100 text-amber-800' },
  confirmed: { label: 'Tasdiqlandi', badge: 'bg-blue-100 text-blue-800' },
  delivered: { label: 'Yetkazildi', badge: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Bekor qilindi', badge: 'bg-slate-200 text-slate-700' },
}

// Qaysi holatdan qaysi holatga o'tish mumkin (yetkazilgan va bekor — yakuniy)
export const NEXT_STATUSES = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
}

export const PAYMENT_LABELS = { cash: 'Naqd pul', card: 'Karta' }
