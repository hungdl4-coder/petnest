import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const MOCK_USERS = [
  { id: 1, name: 'Admin', email: 'admin@petnest.vn', password: 'admin123', role: 'admin', registeredAt: '2024-01-01' },
  { id: 2, name: 'Nguyễn Văn A', email: 'user@petnest.vn', password: 'user123', role: 'customer', registeredAt: '2024-02-15' },
]

function getAllUsers() {
  const stored = localStorage.getItem('petnest-registered-users')
  const extra = stored ? JSON.parse(stored) : []
  return [...MOCK_USERS, ...extra]
}

export function getMemberTier(userId) {
  const stored = localStorage.getItem('petnest-orders')
  const lsOrders = stored ? JSON.parse(stored) : []
  const mockOrders = window.__MOCK_ORDERS__ || []
  const allOrders = [...mockOrders, ...lsOrders]
  const cutoff = new Date()
  cutoff.setFullYear(cutoff.getFullYear() - 1)

  const annual = allOrders
    .filter(
      (o) =>
        o.customerId === userId &&
        o.status !== 'cancelled' &&
        new Date(o.date || o.createdAt) >= cutoff
    )
    .reduce((sum, o) => sum + (o.total || 0), 0)

  if (annual >= 15_000_000) return { tier: 'diamond', label: 'Kim cương', emoji: '💎', discount: 0.15, spending: annual }
  if (annual >= 8_000_000)  return { tier: 'gold',    label: 'Vàng',      emoji: '🥇', discount: 0.10, spending: annual }
  if (annual >= 3_000_000)  return { tier: 'silver',  label: 'Bạc',       emoji: '🥈', discount: 0.05, spending: annual }
  return { tier: 'none', label: '', emoji: '', discount: 0, spending: annual }
}

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,

      login(email, password) {
        const found = getAllUsers().find(
          (u) => u.email === email && u.password === password
        )
        if (!found) return false
        const { password: _, ...safe } = found
        set({ user: safe })
        return true
      },

      logout() {
        set({ user: null })
      },

      register(name, email, password) {
        const exists = getAllUsers().some((u) => u.email === email)
        if (exists) return false
        const stored = localStorage.getItem('petnest-registered-users')
        const extra = stored ? JSON.parse(stored) : []
        const newUser = {
          id: Date.now(),
          name,
          email,
          password,
          role: 'customer',
          registeredAt: new Date().toISOString().split('T')[0],
        }
        localStorage.setItem('petnest-registered-users', JSON.stringify([...extra, newUser]))
        const { password: _, ...safe } = newUser
        set({ user: safe })
        return true
      },

      isAdmin() {
        return get().user?.role === 'admin'
      },
    }),
    { name: 'petnest-auth' }
  )
)
