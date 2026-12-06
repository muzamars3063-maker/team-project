const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  })

  if (!res.ok) {
    throw new Error(`API xatosi ${res.status}: ${res.statusText}`)
  }

  if (res.status === 204) return null
  return res.json()
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: 'DELETE' }),
}

export const endpoints = {
  products: '/products',
  categories: '/categories',
  users: '/users',
  orders: '/orders',
  reviews: '/reviews',
  messages: '/messages',
  subscribers: '/subscribers',
  wishlist: '/wishlist',
  cart: '/cart',
  settings: '/settings',
}

export default api
