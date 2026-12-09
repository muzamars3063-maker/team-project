import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api, { endpoints } from '../api/api.js'

const AuthContext = createContext(null)
const STORAGE_KEY = 'avion-auth-v1'

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || parsed.id == null) return null
    return parsed
  } catch {
    return null
  }
}

function saveStoredUser(user) {
  try {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // localStorage mavjud bo'lmasa ham sessiya xotirada ishlayveradi
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser)

  useEffect(() => {
    saveStoredUser(user)
  }, [user])

  // Boshqa tabda kirish/chiqish bo'lsa holatni sinxronlash
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY || e.key === null) {
        setUser(loadStoredUser())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  // Ilova ochilganda foydalanuvchi bloklangan yoki o'chirilgan bo'lsa chiqarib yuborish
  useEffect(() => {
    if (!user?.id) return
    let active = true
    api
      .get(`${endpoints.users}/${encodeURIComponent(user.id)}`)
      .then((fresh) => {
        if (!active) return
        if (!fresh || fresh.blocked) {
          setUser(null)
        } else {
          setUser(fresh)
        }
      })
      .catch((err) => {
        if (active && err instanceof Error && err.message.startsWith('API xatosi 404')) {
          setUser(null)
        }
      })
    return () => {
      active = false
    }
  }, [user?.id])

  const login = (userData) => {
    if (userData?.blocked) {
      throw new Error("Hisobingiz bloklangan. Administrator bilan bog'laning.")
    }
    setUser(userData)
  }

  const updateUser = (userData) => {
    setUser((prev) => (prev ? { ...prev, ...userData } : userData))
  }

  const logout = () => setUser(null)

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      login,
      updateUser,
      logout,
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth faqat AuthProvider ichida ishlatilishi kerak')
  return ctx
}

export default AuthContext
