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
