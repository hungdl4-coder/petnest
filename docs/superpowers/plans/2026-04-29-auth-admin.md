# Auth & Admin Panel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add customer login/register + full admin panel with 9 sections to PetNest.

**Architecture:** Zustand auth store with localStorage mock, ProtectedRoute HOC for role-based access, separate AdminLayout (sidebar + outlet) completely detached from the public Layout (Navbar + Footer).

**Tech Stack:** React 18, Vite, Zustand + persist, React Router DOM v6, Tailwind CSS v3, localStorage mock data.

---

## File Map

### New files
```
src/store/authStore.js
src/hooks/useProducts.js
src/components/auth/ProtectedRoute.jsx
src/components/admin/AdminLayout.jsx
src/components/admin/AdminSidebar.jsx
src/components/admin/StatCard.jsx
src/components/admin/DataTable.jsx
src/components/admin/BarChart.jsx
src/components/admin/PieChart.jsx
src/pages/Login.jsx
src/pages/Register.jsx
src/pages/admin/AdminDashboard.jsx
src/pages/admin/AdminCustomers.jsx
src/pages/admin/AdminOrders.jsx
src/pages/admin/AdminBookings.jsx
src/pages/admin/AdminPets.jsx
src/pages/admin/AdminProducts.jsx
src/pages/admin/AdminPayments.jsx
src/pages/admin/AdminReports.jsx
src/pages/admin/AdminFeedback.jsx
src/data/mockUsers.js
src/data/mockOrders.js
src/data/mockBookings.js
src/data/mockPayments.js
src/data/mockPetsAdmin.js
src/data/mockFeedbacks.js
src/data/mockReports.js
```

### Modified files
```
src/App.jsx               — add auth + admin routes
src/components/layout/Navbar.jsx  — add auth state (login button / avatar dropdown)
src/pages/Contact.jsx     — add feedback form for logged-in users
src/pages/Shop.jsx        — use useProducts() hook
src/pages/ProductDetail.jsx — use useProducts() hook
```

---

## Task 1: Auth Store

**Files:**
- Create: `src/store/authStore.js`
- Create: `src/store/authStore.test.js`

- [ ] **Step 1: Write the failing tests**

```js
// src/store/authStore.test.js
import { describe, it, expect, beforeEach } from 'vitest'

// Reset store between tests
beforeEach(() => {
  localStorage.clear()
  // Re-import store fresh each test via dynamic import workaround
})

describe('authStore login', () => {
  it('returns true and sets user for valid admin credentials', async () => {
    const { useAuthStore } = await import('./authStore')
    const store = useAuthStore.getState()
    const result = store.login('admin@petnest.vn', 'admin123')
    expect(result).toBe(true)
    expect(useAuthStore.getState().user.role).toBe('admin')
  })

  it('returns false for wrong password', async () => {
    const { useAuthStore } = await import('./authStore')
    const result = useAuthStore.getState().login('admin@petnest.vn', 'wrong')
    expect(result).toBe(false)
    expect(useAuthStore.getState().user).toBeNull()
  })

  it('returns true for valid customer credentials', async () => {
    const { useAuthStore } = await import('./authStore')
    const result = useAuthStore.getState().login('user@petnest.vn', 'user123')
    expect(result).toBe(true)
    expect(useAuthStore.getState().user.role).toBe('customer')
  })
})

describe('authStore register', () => {
  it('registers new user and returns true', async () => {
    const { useAuthStore } = await import('./authStore')
    const result = useAuthStore.getState().register('Test User', 'test@mail.com', 'pass123')
    expect(result).toBe(true)
  })

  it('returns false if email already exists', async () => {
    const { useAuthStore } = await import('./authStore')
    useAuthStore.getState().register('A', 'dup@mail.com', 'pass')
    const result = useAuthStore.getState().register('B', 'dup@mail.com', 'pass2')
    expect(result).toBe(false)
  })
})

describe('authStore isAdmin', () => {
  it('returns true when role is admin', async () => {
    const { useAuthStore } = await import('./authStore')
    useAuthStore.getState().login('admin@petnest.vn', 'admin123')
    expect(useAuthStore.getState().isAdmin()).toBe(true)
  })

  it('returns false when not logged in', async () => {
    const { useAuthStore } = await import('./authStore')
    expect(useAuthStore.getState().isAdmin()).toBe(false)
  })
})
```

- [ ] **Step 2: Run tests to confirm they fail**

```
npm test -- authStore
```
Expected: FAIL (authStore.js not found)

- [ ] **Step 3: Implement authStore**

```js
// src/store/authStore.js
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
```

- [ ] **Step 4: Run tests to confirm they pass**

```
npm test -- authStore
```
Expected: PASS (all 6 tests)

- [ ] **Step 5: Commit**

```bash
git add src/store/authStore.js src/store/authStore.test.js
git commit -m "feat: add Zustand auth store with mock login/register"
```

---

## Task 2: Mock Data Files

**Files:**
- Create: `src/data/mockUsers.js`
- Create: `src/data/mockOrders.js`
- Create: `src/data/mockBookings.js`
- Create: `src/data/mockPayments.js`
- Create: `src/data/mockPetsAdmin.js`
- Create: `src/data/mockFeedbacks.js`
- Create: `src/data/mockReports.js`

- [ ] **Step 1: Create mockUsers.js**

```js
// src/data/mockUsers.js
export const MOCK_USERS = [
  { id: 1, name: 'Admin', email: 'admin@petnest.vn', role: 'admin', registeredAt: '2024-01-01', petCount: 0, orderCount: 0 },
  { id: 2, name: 'Nguyễn Văn A', email: 'user@petnest.vn', role: 'customer', registeredAt: '2024-02-15', petCount: 2, orderCount: 5 },
  { id: 3, name: 'Trần Thị B', email: 'tranb@gmail.com', role: 'customer', registeredAt: '2024-03-10', petCount: 1, orderCount: 3 },
  { id: 4, name: 'Lê Minh C', email: 'leminc@gmail.com', role: 'customer', registeredAt: '2024-04-01', petCount: 3, orderCount: 8 },
  { id: 5, name: 'Phạm Thị D', email: 'phamd@gmail.com', role: 'customer', registeredAt: '2024-04-20', petCount: 1, orderCount: 2 },
  { id: 6, name: 'Hoàng Văn E', email: 'hoange@gmail.com', role: 'customer', registeredAt: '2024-05-05', petCount: 2, orderCount: 4 },
]
```

- [ ] **Step 2: Create mockOrders.js**

```js
// src/data/mockOrders.js
export const MOCK_ORDERS = [
  { id: 'ORD-001', customerId: 2, customerName: 'Nguyễn Văn A', type: 'shop', total: 450000, status: 'completed', date: '2024-04-01', items: [{ name: 'Thức ăn Royal Canin', qty: 2, price: 225000 }] },
  { id: 'ORD-002', customerId: 3, customerName: 'Trần Thị B', type: 'service', total: 250000, status: 'completed', date: '2024-04-03', items: [{ name: 'Tắm & Grooming', qty: 1, price: 250000 }] },
  { id: 'ORD-003', customerId: 4, customerName: 'Lê Minh C', type: 'shop', total: 320000, status: 'processing', date: '2024-04-10', items: [{ name: 'Vòng cổ da bò', qty: 1, price: 320000 }] },
  { id: 'ORD-004', customerId: 2, customerName: 'Nguyễn Văn A', type: 'service', total: 180000, status: 'pending', date: '2024-04-15', items: [{ name: 'Khám sức khỏe', qty: 1, price: 180000 }] },
  { id: 'ORD-005', customerId: 5, customerName: 'Phạm Thị D', type: 'shop', total: 95000, status: 'completed', date: '2024-04-18', items: [{ name: 'Đồ chơi mèo', qty: 1, price: 95000 }] },
  { id: 'ORD-006', customerId: 6, customerName: 'Hoàng Văn E', type: 'shop', total: 680000, status: 'completed', date: '2024-04-20', items: [{ name: 'Lồng vận chuyển', qty: 1, price: 680000 }] },
  { id: 'ORD-007', customerId: 4, customerName: 'Lê Minh C', type: 'service', total: 350000, status: 'cancelled', date: '2024-04-22', items: [{ name: 'Khách sạn thú cưng 1 đêm', qty: 1, price: 350000 }] },
  { id: 'ORD-008', customerId: 3, customerName: 'Trần Thị B', type: 'shop', total: 225000, status: 'pending', date: '2024-04-25', items: [{ name: 'Thức ăn Royal Canin', qty: 1, price: 225000 }] },
  { id: 'ORD-009', customerId: 2, customerName: 'Nguyễn Văn A', type: 'shop', total: 750000, status: 'processing', date: '2024-04-26', items: [{ name: 'Máng ăn tự động', qty: 1, price: 750000 }] },
  { id: 'ORD-010', customerId: 6, customerName: 'Hoàng Văn E', type: 'service', total: 250000, status: 'completed', date: '2024-04-27', items: [{ name: 'Tắm & Grooming', qty: 1, price: 250000 }] },
  { id: 'ORD-011', customerId: 4, customerName: 'Lê Minh C', type: 'shop', total: 420000, status: 'completed', date: '2024-04-27', items: [{ name: 'Thức ăn hạt cao cấp', qty: 2, price: 210000 }] },
  { id: 'ORD-012', customerId: 5, customerName: 'Phạm Thị D', type: 'service', total: 180000, status: 'completed', date: '2024-04-28', items: [{ name: 'Khám sức khỏe', qty: 1, price: 180000 }] },
]
```

- [ ] **Step 3: Create mockBookings.js**

```js
// src/data/mockBookings.js
export const MOCK_BOOKINGS = [
  { id: 'BK-001', customerId: 2, customerName: 'Nguyễn Văn A', petName: 'Mochi', service: 'Tắm & Grooming', date: '2024-04-29', time: '09:00', note: '', status: 'confirmed' },
  { id: 'BK-002', customerId: 3, customerName: 'Trần Thị B', petName: 'Bống', service: 'Khám sức khỏe', date: '2024-04-29', time: '10:30', note: 'Chó bị ho', status: 'pending' },
  { id: 'BK-003', customerId: 4, customerName: 'Lê Minh C', petName: 'Cún', service: 'Khách sạn thú cưng', date: '2024-04-29', time: '14:00', note: '2 đêm', status: 'confirmed' },
  { id: 'BK-004', customerId: 6, customerName: 'Hoàng Văn E', petName: 'Méo', service: 'Tắm & Grooming', date: '2024-04-30', time: '09:00', note: '', status: 'pending' },
  { id: 'BK-005', customerId: 2, customerName: 'Nguyễn Văn A', petName: 'Buddy', service: 'Khám sức khỏe', date: '2024-04-30', time: '11:00', note: '', status: 'pending' },
  { id: 'BK-006', customerId: 5, customerName: 'Phạm Thị D', petName: 'Kiko', service: 'Tắm & Grooming', date: '2024-05-01', time: '10:00', note: 'Mèo lông dài', status: 'confirmed' },
  { id: 'BK-007', customerId: 3, customerName: 'Trần Thị B', petName: 'Bống', service: 'Khách sạn thú cưng', date: '2024-05-02', time: '08:00', note: '3 đêm', status: 'pending' },
  { id: 'BK-008', customerId: 4, customerName: 'Lê Minh C', petName: 'Bùi', service: 'Tắm & Grooming', date: '2024-05-03', time: '15:00', note: '', status: 'cancelled' },
]
```

- [ ] **Step 4: Create mockPayments.js**

```js
// src/data/mockPayments.js
export const MOCK_PAYMENTS = [
  { id: 'PAY-001', orderId: 'ORD-001', customerName: 'Nguyễn Văn A', method: 'cod', amount: 450000, date: '2024-04-01', status: 'paid' },
  { id: 'PAY-002', orderId: 'ORD-002', customerName: 'Trần Thị B', method: 'transfer', amount: 250000, date: '2024-04-03', status: 'paid' },
  { id: 'PAY-003', orderId: 'ORD-003', customerName: 'Lê Minh C', method: 'momo', amount: 320000, date: '2024-04-10', status: 'pending' },
  { id: 'PAY-004', orderId: 'ORD-004', customerName: 'Nguyễn Văn A', method: 'transfer', amount: 180000, date: '2024-04-15', status: 'pending' },
  { id: 'PAY-005', orderId: 'ORD-005', customerName: 'Phạm Thị D', method: 'cod', amount: 95000, date: '2024-04-18', status: 'paid' },
  { id: 'PAY-006', orderId: 'ORD-006', customerName: 'Hoàng Văn E', method: 'momo', amount: 680000, date: '2024-04-20', status: 'paid' },
  { id: 'PAY-007', orderId: 'ORD-007', customerName: 'Lê Minh C', method: 'transfer', amount: 350000, date: '2024-04-22', status: 'refunded' },
  { id: 'PAY-008', orderId: 'ORD-008', customerName: 'Trần Thị B', method: 'cod', amount: 225000, date: '2024-04-25', status: 'pending' },
  { id: 'PAY-009', orderId: 'ORD-009', customerName: 'Nguyễn Văn A', method: 'momo', amount: 750000, date: '2024-04-26', status: 'paid' },
  { id: 'PAY-010', orderId: 'ORD-010', customerName: 'Hoàng Văn E', method: 'transfer', amount: 250000, date: '2024-04-27', status: 'paid' },
  { id: 'PAY-011', orderId: 'ORD-011', customerName: 'Lê Minh C', method: 'cod', amount: 420000, date: '2024-04-27', status: 'paid' },
  { id: 'PAY-012', orderId: 'ORD-012', customerName: 'Phạm Thị D', method: 'momo', amount: 180000, date: '2024-04-28', status: 'paid' },
]

export const MOCK_REFUND_REQUESTS = [
  { id: 'REF-001', paymentId: 'PAY-007', customerName: 'Lê Minh C', amount: 350000, reason: 'Dịch vụ bị hủy do thời tiết', status: 'approved' },
]
```

- [ ] **Step 5: Create mockPetsAdmin.js**

```js
// src/data/mockPetsAdmin.js
export const MOCK_PETS_ADMIN = [
  {
    id: 1, name: 'Mochi', species: 'Chó', breed: 'Corgi', age: 2, weight: 8.5,
    ownerId: 2, ownerName: 'Nguyễn Văn A',
    vaccineStatus: 'valid', nextVaccineDate: '2024-10-01',
    weightHistory: [
      { date: '2024-01-01', weight: 7.2 },
      { date: '2024-02-01', weight: 7.8 },
      { date: '2024-03-01', weight: 8.1 },
      { date: '2024-04-01', weight: 8.5 },
    ],
    vaccineHistory: [
      { date: '2024-04-01', vaccine: 'Dại', doctor: 'BS. Minh' },
      { date: '2023-10-01', vaccine: 'Cúm chó', doctor: 'BS. Lan' },
    ],
    medicalHistory: [
      { date: '2024-03-15', symptoms: 'Biếng ăn', result: 'Viêm dạ dày nhẹ', prescription: 'Amoxicillin 5 ngày' },
    ],
  },
  {
    id: 2, name: 'Buddy', species: 'Chó', breed: 'Golden', age: 4, weight: 28,
    ownerId: 2, ownerName: 'Nguyễn Văn A',
    vaccineStatus: 'expiring', nextVaccineDate: '2024-05-10',
    weightHistory: [
      { date: '2024-01-01', weight: 25 },
      { date: '2024-02-01', weight: 26.5 },
      { date: '2024-03-01', weight: 27.2 },
      { date: '2024-04-01', weight: 28 },
    ],
    vaccineHistory: [
      { date: '2023-05-10', vaccine: 'Dại', doctor: 'BS. Minh' },
    ],
    medicalHistory: [],
  },
  {
    id: 3, name: 'Bống', species: 'Chó', breed: 'Poodle', age: 1, weight: 4.2,
    ownerId: 3, ownerName: 'Trần Thị B',
    vaccineStatus: 'valid', nextVaccineDate: '2024-12-01',
    weightHistory: [
      { date: '2024-02-01', weight: 3.5 },
      { date: '2024-03-01', weight: 3.8 },
      { date: '2024-04-01', weight: 4.2 },
    ],
    vaccineHistory: [
      { date: '2023-12-01', vaccine: 'Dại + Cúm chó', doctor: 'BS. Lan' },
    ],
    medicalHistory: [
      { date: '2024-04-10', symptoms: 'Ho', result: 'Viêm họng', prescription: 'Kháng sinh 3 ngày' },
    ],
  },
  {
    id: 4, name: 'Kiko', species: 'Mèo', breed: 'Maine Coon', age: 3, weight: 6.1,
    ownerId: 5, ownerName: 'Phạm Thị D',
    vaccineStatus: 'expired', nextVaccineDate: '2024-01-01',
    weightHistory: [
      { date: '2024-01-01', weight: 5.8 },
      { date: '2024-03-01', weight: 6.1 },
    ],
    vaccineHistory: [
      { date: '2023-01-01', vaccine: 'Dại mèo', doctor: 'BS. Tuấn' },
    ],
    medicalHistory: [],
  },
]
```

- [ ] **Step 6: Create mockFeedbacks.js**

```js
// src/data/mockFeedbacks.js
export const MOCK_FEEDBACKS = [
  { id: 1, userId: 2, userName: 'Nguyễn Văn A', avatar: 'NVA', rating: 5, content: 'Dịch vụ tuyệt vời, nhân viên thân thiện!', date: '2024-04-10', read: true },
  { id: 2, userId: 3, userName: 'Trần Thị B', avatar: 'TTB', rating: 4, content: 'Thú cưng của tôi rất vui sau khi được tắm.', date: '2024-04-15', read: false },
  { id: 3, userId: 4, userName: 'Lê Minh C', avatar: 'LMC', rating: 3, content: 'Chờ hơi lâu nhưng kết quả tốt.', date: '2024-04-20', read: false },
  { id: 4, userId: 6, userName: 'Hoàng Văn E', avatar: 'HVE', rating: 5, content: 'Shop rất đẹp, sản phẩm chất lượng!', date: '2024-04-25', read: false },
  { id: 5, userId: 5, userName: 'Phạm Thị D', avatar: 'PTD', rating: 4, content: 'Giá hợp lý, giao hàng nhanh.', date: '2024-04-28', read: false },
]
```

- [ ] **Step 7: Create mockReports.js**

```js
// src/data/mockReports.js
export const TOP_PRODUCTS = [
  { name: 'Thức ăn Royal Canin', sold: 48, revenue: 10800000 },
  { name: 'Vòng cổ da bò', sold: 35, revenue: 11200000 },
  { name: 'Đồ chơi mèo', sold: 30, revenue: 2850000 },
  { name: 'Máng ăn tự động', sold: 22, revenue: 16500000 },
  { name: 'Lồng vận chuyển', sold: 18, revenue: 12240000 },
]

export const TOP_CUSTOMERS = [
  { name: 'Lê Minh C', email: 'leminc@gmail.com', totalSpent: 1770000, orderCount: 8 },
  { name: 'Nguyễn Văn A', email: 'user@petnest.vn', totalSpent: 1380000, orderCount: 5 },
  { name: 'Hoàng Văn E', email: 'hoange@gmail.com', totalSpent: 930000, orderCount: 4 },
  { name: 'Trần Thị B', email: 'tranb@gmail.com', totalSpent: 475000, orderCount: 3 },
  { name: 'Phạm Thị D', email: 'phamd@gmail.com', totalSpent: 275000, orderCount: 2 },
]

export const REVENUE_BY_CATEGORY = [
  { category: 'Thức ăn', revenue: 12500000, color: '#7CF5A2' },
  { category: 'Phụ kiện', revenue: 8700000, color: '#4A9EFF' },
  { category: 'Dịch vụ', revenue: 6200000, color: '#FF6B6B' },
  { category: 'Đồ chơi', revenue: 3100000, color: '#F0A500' },
]

export const WEEKLY_REVENUE = [
  { day: 'T2', revenue: 1200000 },
  { day: 'T3', revenue: 850000 },
  { day: 'T4', revenue: 2100000 },
  { day: 'T5', revenue: 1750000 },
  { day: 'T6', revenue: 3200000 },
  { day: 'T7', revenue: 2800000 },
  { day: 'CN', revenue: 1900000 },
]

export const ORDER_STATUS_RATIO = {
  completed: 58,
  processing: 25,
  cancelled: 17,
}
```

- [ ] **Step 8: Commit**

```bash
git add src/data/mock*.js
git commit -m "feat: add mock data files for admin panel"
```

---

## Task 3: ProtectedRoute + Login + Register Pages

**Files:**
- Create: `src/components/auth/ProtectedRoute.jsx`
- Create: `src/pages/Login.jsx`
- Create: `src/pages/Register.jsx`

- [ ] **Step 1: Create ProtectedRoute**

```jsx
// src/components/auth/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

export default function ProtectedRoute({ children, adminOnly = false }) {
  const user = useAuthStore((s) => s.user)

  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />
  return children
}
```

- [ ] **Step 2: Create Login page**

```jsx
// src/pages/Login.jsx
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const login = useAuthStore((s) => s.login)
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()

  // Already logged in
  if (user) {
    navigate(user.role === 'admin' ? '/admin' : '/', { replace: true })
    return null
  }

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const ok = login(email, password)
    if (!ok) {
      setError('Email hoặc mật khẩu không đúng.')
      return
    }
    const role = useAuthStore.getState().user?.role
    navigate(role === 'admin' ? '/admin' : '/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="font-heading text-3xl font-bold text-accent">🐾 PetNest</Link>
          <p className="text-muted mt-2 text-sm">Đăng nhập tài khoản</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-surface border border-surface rounded-2xl p-8 space-y-5">
          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-400 text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className="w-full bg-bg border border-surface rounded-lg px-4 py-3 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full bg-bg border border-surface rounded-lg px-4 py-3 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-accent text-bg font-semibold py-3 rounded-full hover:bg-accent/90 transition-colors"
          >
            Đăng nhập
          </button>

          <p className="text-center text-sm text-muted">
            Chưa có tài khoản?{' '}
            <Link to="/register" className="text-accent hover:underline">Đăng ký ngay</Link>
          </p>

          <div className="border-t border-surface pt-4 text-center text-xs text-muted space-y-1">
            <p>Demo: <span className="text-accent">admin@petnest.vn</span> / admin123</p>
            <p>Demo: <span className="text-accent">user@petnest.vn</span> / user123</p>
          </div>
        </form>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create Register page**

```jsx
// src/pages/Register.jsx
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const register = useAuthStore((s) => s.register)
  const navigate = useNavigate()

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) {
      setError('Mật khẩu xác nhận không khớp.')
      return
    }
    if (form.password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.')
      return
    }
    const ok = register(form.name, form.email, form.password)
    if (!ok) {
      setError('Email này đã được đăng ký.')
      return
    }
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="font-heading text-3xl font-bold text-accent">🐾 PetNest</Link>
          <p className="text-muted mt-2 text-sm">Tạo tài khoản mới</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-surface border border-surface rounded-2xl p-8 space-y-5">
          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-400 text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {[
            { name: 'name', label: 'Họ và tên', type: 'text', placeholder: 'Nguyễn Văn A' },
            { name: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' },
            { name: 'password', label: 'Mật khẩu', type: 'password', placeholder: '••••••••' },
            { name: 'confirm', label: 'Xác nhận mật khẩu', type: 'password', placeholder: '••••••••' },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-foreground mb-2">{field.label}</label>
              <input
                type={field.type}
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                required
                placeholder={field.placeholder}
                className="w-full bg-bg border border-surface rounded-lg px-4 py-3 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent transition-colors"
              />
            </div>
          ))}

          <button
            type="submit"
            className="w-full bg-accent text-bg font-semibold py-3 rounded-full hover:bg-accent/90 transition-colors"
          >
            Đăng ký
          </button>

          <p className="text-center text-sm text-muted">
            Đã có tài khoản?{' '}
            <Link to="/login" className="text-accent hover:underline">Đăng nhập</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/auth/ProtectedRoute.jsx src/pages/Login.jsx src/pages/Register.jsx
git commit -m "feat: add ProtectedRoute, Login, and Register pages"
```

---

## Task 4: Navbar Auth Integration

**Files:**
- Modify: `src/components/layout/Navbar.jsx`

- [ ] **Step 1: Replace Navbar with auth-aware version**

Replace entire file content:

```jsx
// src/components/layout/Navbar.jsx
import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useCartStore } from '../../store/cartStore'
import { useAuthStore } from '../../store/authStore'

const links = [
  { to: '/', label: 'Trang chủ' },
  { to: '/shop', label: 'Shop' },
  { to: '/services', label: 'Dịch vụ' },
  { to: '/booking', label: 'Đặt lịch' },
  { to: '/monitor', label: 'Camera' },
  { to: '/my-pets', label: 'Thú cưng' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)
  const count = useCartStore((s) => s.count())
  const toggleCart = useCartStore((s) => s.toggleCart)
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const isAdmin = useAuthStore((s) => s.isAdmin)
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleLogout() {
    logout()
    setDropdownOpen(false)
    navigate('/')
  }

  const initials = user ? user.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : ''

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-bg/90 backdrop-blur border-b border-surface' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-16">
        <Link to="/" className="font-heading text-2xl font-bold text-accent">
          🐾 PetNest
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${isActive ? 'text-accent' : 'text-foreground hover:text-accent'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button onClick={toggleCart} className="relative text-foreground hover:text-accent transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            {count > 0 && (
              <span className="absolute -top-2 -right-2 bg-accent text-bg text-xs font-mono w-5 h-5 rounded-full flex items-center justify-center">
                {count}
              </span>
            )}
          </button>

          {!user ? (
            <Link
              to="/login"
              className="hidden md:block bg-accent text-bg text-sm font-semibold px-4 py-2 rounded-full hover:bg-accent/90 transition-colors"
            >
              Đăng nhập
            </Link>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 hover:text-accent transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-accent text-bg text-xs font-bold flex items-center justify-center">
                  {initials}
                </div>
                <span className="hidden md:block text-sm font-medium text-foreground">{user.name.split(' ').pop()}</span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-10 w-44 bg-surface border border-surface rounded-xl shadow-xl py-1 z-50">
                  {isAdmin() && (
                    <Link
                      to="/admin"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-accent hover:bg-bg transition-colors"
                    >
                      ⚙️ Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-sm text-foreground hover:bg-bg hover:text-accent transition-colors"
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            className="md:hidden text-foreground"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-surface border-t border-surface px-6 py-4 flex flex-col gap-4">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `text-sm font-medium ${isActive ? 'text-accent' : 'text-foreground'}`}
            >
              {l.label}
            </NavLink>
          ))}
          {!user ? (
            <Link to="/login" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-accent">
              Đăng nhập
            </Link>
          ) : (
            <button onClick={() => { handleLogout(); setMenuOpen(false) }} className="text-left text-sm font-medium text-foreground">
              Đăng xuất ({user.name})
            </button>
          )}
        </div>
      )}
    </nav>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/layout/Navbar.jsx
git commit -m "feat: add auth state to Navbar (login button / user dropdown)"
```

---

## Task 5: useProducts Hook + Update App.jsx Routes

**Files:**
- Create: `src/hooks/useProducts.js`
- Modify: `src/App.jsx`

- [ ] **Step 1: Create useProducts hook**

```js
// src/hooks/useProducts.js
import { useState, useEffect } from 'react'
import productsData from '../data/products.json'

export function useProducts() {
  const [products, setProducts] = useState(() => {
    const stored = localStorage.getItem('petnest-products')
    return stored ? JSON.parse(stored) : productsData
  })

  useEffect(() => {
    function sync() {
      const stored = localStorage.getItem('petnest-products')
      setProducts(stored ? JSON.parse(stored) : productsData)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function saveProducts(updated) {
    localStorage.setItem('petnest-products', JSON.stringify(updated))
    setProducts(updated)
  }

  return { products, saveProducts }
}
```

- [ ] **Step 2: Update App.jsx with all routes**

Replace entire file:

```jsx
// src/App.jsx
import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import ProtectedRoute from './components/auth/ProtectedRoute'

import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import Services from './pages/Services'
import Booking from './pages/Booking'
import Monitor from './pages/Monitor'
import MyPets from './pages/MyPets'
import About from './pages/About'
import Contact from './pages/Contact'
import Login from './pages/Login'
import Register from './pages/Register'

import AdminLayout from './components/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminCustomers from './pages/admin/AdminCustomers'
import AdminOrders from './pages/admin/AdminOrders'
import AdminBookings from './pages/admin/AdminBookings'
import AdminPets from './pages/admin/AdminPets'
import AdminProducts from './pages/admin/AdminProducts'
import AdminPayments from './pages/admin/AdminPayments'
import AdminReports from './pages/admin/AdminReports'
import AdminFeedback from './pages/admin/AdminFeedback'

export default function App() {
  return (
    <Routes>
      {/* Public auth pages — no Layout wrapper */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin panel — own layout */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="pets" element={<AdminPets />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="feedback" element={<AdminFeedback />} />
      </Route>

      {/* Public website — shared Layout */}
      <Route
        path="/"
        element={<Layout />}
      >
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="shop/:productId" element={<ProductDetail />} />
        <Route path="services" element={<Services />} />
        <Route
          path="booking"
          element={<ProtectedRoute><Booking /></ProtectedRoute>}
        />
        <Route path="monitor" element={<Monitor />} />
        <Route
          path="my-pets"
          element={<ProtectedRoute><MyPets /></ProtectedRoute>}
        />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
      </Route>
    </Routes>
  )
}
```

- [ ] **Step 3: Update Layout to use Outlet**

Read `src/components/layout/Layout.jsx` and verify it renders `{children}`. Since routes now use nested routing, Layout needs to render `<Outlet />` instead of `{children}`. Update it:

```jsx
// src/components/layout/Layout.jsx
import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import CartDrawer from '../shop/CartDrawer'

export default function Layout() {
  return (
    <div className="min-h-screen bg-bg text-foreground flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add src/hooks/useProducts.js src/App.jsx src/components/layout/Layout.jsx
git commit -m "feat: add useProducts hook, update App routes and Layout for nested routing"
```

---

## Task 6: Admin Layout + Sidebar

**Files:**
- Create: `src/components/admin/AdminLayout.jsx`
- Create: `src/components/admin/AdminSidebar.jsx`

- [ ] **Step 1: Create AdminSidebar**

```jsx
// src/components/admin/AdminSidebar.jsx
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

const menu = [
  { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
  { to: '/admin/customers', label: 'Khách hàng', icon: '👥' },
  { to: '/admin/orders', label: 'Hóa đơn', icon: '🧾' },
  { to: '/admin/bookings', label: 'Lịch đặt', icon: '📅' },
  { to: '/admin/pets', label: 'Thú cưng', icon: '🐾' },
  { to: '/admin/products', label: 'Sản phẩm', icon: '🛒' },
  { to: '/admin/payments', label: 'Thanh toán', icon: '💳' },
  { to: '/admin/reports', label: 'Báo cáo', icon: '📈' },
  { to: '/admin/feedback', label: 'Feedback', icon: '💬' },
]

export default function AdminSidebar() {
  const logout = useAuthStore((s) => s.logout)
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <aside className="w-56 shrink-0 bg-surface border-r border-surface min-h-screen flex flex-col">
      <div className="px-5 py-5 border-b border-surface">
        <a href="/" className="font-heading text-xl font-bold text-accent">🐾 PetNest</a>
        <p className="text-xs text-muted mt-1">Admin Panel</p>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        {menu.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-5 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'bg-accent/10 text-accent border-r-2 border-accent'
                  : 'text-muted hover:text-foreground hover:bg-bg'
              }`
            }
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-surface">
        <div className="text-xs text-muted mb-3">
          <p className="font-medium text-foreground">{user?.name}</p>
          <p>{user?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left text-xs text-muted hover:text-accent transition-colors"
        >
          Đăng xuất →
        </button>
      </div>
    </aside>
  )
}
```

- [ ] **Step 2: Create AdminLayout**

```jsx
// src/components/admin/AdminLayout.jsx
import { Outlet } from 'react-router-dom'
import AdminSidebar from './AdminSidebar'

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-bg text-foreground">
      <AdminSidebar />
      <main className="flex-1 overflow-auto p-8">
        <Outlet />
      </main>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/admin/AdminLayout.jsx src/components/admin/AdminSidebar.jsx
git commit -m "feat: add AdminLayout with fixed sidebar"
```

---

## Task 7: Shared Admin Components

**Files:**
- Create: `src/components/admin/StatCard.jsx`
- Create: `src/components/admin/DataTable.jsx`
- Create: `src/components/admin/BarChart.jsx`
- Create: `src/components/admin/PieChart.jsx`

- [ ] **Step 1: Create StatCard**

```jsx
// src/components/admin/StatCard.jsx
export default function StatCard({ label, value, sub, color = 'text-accent' }) {
  return (
    <div className="bg-surface border border-surface rounded-xl p-5">
      <p className="text-xs text-muted mb-1">{label}</p>
      <p className={`text-2xl font-bold font-heading ${color}`}>{value}</p>
      {sub && <p className="text-xs text-muted mt-1">{sub}</p>}
    </div>
  )
}
```

- [ ] **Step 2: Create DataTable**

```jsx
// src/components/admin/DataTable.jsx
export default function DataTable({ columns, rows, onRowClick }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-surface">
            {columns.map((col) => (
              <th key={col.key} className="text-left text-xs text-muted font-medium px-4 py-3">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={i}
              onClick={() => onRowClick?.(row)}
              className={`border-b border-surface/50 transition-colors ${onRowClick ? 'cursor-pointer hover:bg-surface' : ''}`}
            >
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 text-foreground">
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-muted text-sm">
                Không có dữ liệu
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
```

- [ ] **Step 3: Create BarChart**

```jsx
// src/components/admin/BarChart.jsx
export default function BarChart({ data, valueKey = 'value', labelKey = 'label', color = '#7CF5A2' }) {
  const max = Math.max(...data.map((d) => d[valueKey]), 1)
  return (
    <div className="flex items-end gap-2 h-40">
      {data.map((item, i) => {
        const height = Math.round((item[valueKey] / max) * 100)
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div
              className="w-full rounded-t-sm transition-all duration-500"
              style={{ height: `${height}%`, backgroundColor: color, minHeight: 4 }}
              title={`${item[labelKey]}: ${item[valueKey].toLocaleString()}`}
            />
            <span className="text-xs text-muted truncate w-full text-center">{item[labelKey]}</span>
          </div>
        )
      })}
    </div>
  )
}
```

- [ ] **Step 4: Create PieChart**

```jsx
// src/components/admin/PieChart.jsx
export default function PieChart({ data }) {
  // data: [{ label, value, color }]
  const total = data.reduce((s, d) => s + d.value, 0)
  let cumulative = 0
  const slices = data.map((d) => {
    const start = (cumulative / total) * 360
    cumulative += d.value
    const end = (cumulative / total) * 360
    return { ...d, start, end, pct: Math.round((d.value / total) * 100) }
  })

  function describeArc(cx, cy, r, startAngle, endAngle) {
    const toRad = (a) => ((a - 90) * Math.PI) / 180
    const x1 = cx + r * Math.cos(toRad(startAngle))
    const y1 = cy + r * Math.sin(toRad(startAngle))
    const x2 = cx + r * Math.cos(toRad(endAngle))
    const y2 = cy + r * Math.sin(toRad(endAngle))
    const large = endAngle - startAngle > 180 ? 1 : 0
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`
  }

  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 120 120" className="w-32 h-32 shrink-0">
        {slices.map((s, i) => (
          <path key={i} d={describeArc(60, 60, 55, s.start, s.end)} fill={s.color} />
        ))}
      </svg>
      <div className="flex flex-col gap-2">
        {slices.map((s, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: s.color }} />
            <span className="text-muted">{s.label}</span>
            <span className="text-foreground font-medium ml-auto pl-4">{s.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add src/components/admin/StatCard.jsx src/components/admin/DataTable.jsx src/components/admin/BarChart.jsx src/components/admin/PieChart.jsx
git commit -m "feat: add shared admin components (StatCard, DataTable, BarChart, PieChart)"
```

---

## Task 8: Admin Dashboard

**Files:**
- Create: `src/pages/admin/AdminDashboard.jsx`

- [ ] **Step 1: Create AdminDashboard**

```jsx
// src/pages/admin/AdminDashboard.jsx
import StatCard from '../../components/admin/StatCard'
import BarChart from '../../components/admin/BarChart'
import { MOCK_ORDERS } from '../../data/mockOrders'
import { MOCK_BOOKINGS } from '../../data/mockBookings'
import { MOCK_USERS } from '../../data/mockUsers'
import { WEEKLY_REVENUE } from '../../data/mockReports'

export default function AdminDashboard() {
  const today = new Date().toISOString().split('T')[0]
  const monthRevenue = MOCK_ORDERS
    .filter((o) => o.status === 'completed')
    .reduce((s, o) => s + o.total, 0)
  const todayBookings = MOCK_BOOKINGS.filter((b) => b.date === today)
  const customers = MOCK_USERS.filter((u) => u.role === 'customer')

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-foreground mb-6">Dashboard</h1>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Doanh thu tháng này"
          value={monthRevenue.toLocaleString('vi-VN') + '₫'}
          sub="Đơn hoàn thành"
        />
        <StatCard
          label="Tổng đơn hàng"
          value={MOCK_ORDERS.length}
          sub={`${MOCK_ORDERS.filter((o) => o.status === 'pending').length} chờ xử lý`}
          color="text-blue-400"
        />
        <StatCard
          label="Khách hàng"
          value={customers.length}
          sub="Đã đăng ký"
          color="text-purple-400"
        />
        <StatCard
          label="Lịch hẹn hôm nay"
          value={todayBookings.length}
          sub={today}
          color="text-orange-400"
        />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-surface border border-surface rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">Doanh thu 7 ngày</h2>
          <BarChart data={WEEKLY_REVENUE} valueKey="revenue" labelKey="day" />
        </div>

        <div className="bg-surface border border-surface rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">Lịch hẹn hôm nay</h2>
          {todayBookings.length === 0 ? (
            <p className="text-muted text-sm">Không có lịch hẹn hôm nay</p>
          ) : (
            <div className="space-y-3">
              {todayBookings.slice(0, 5).map((b) => (
                <div key={b.id} className="text-xs border-b border-surface/50 pb-2">
                  <p className="text-foreground font-medium">{b.customerName} — {b.petName}</p>
                  <p className="text-muted">{b.service} lúc {b.time}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/admin/AdminDashboard.jsx
git commit -m "feat: add AdminDashboard with stats and revenue chart"
```

---

## Task 9: AdminCustomers + AdminOrders

**Files:**
- Create: `src/pages/admin/AdminCustomers.jsx`
- Create: `src/pages/admin/AdminOrders.jsx`

- [ ] **Step 1: Create AdminCustomers**

```jsx
// src/pages/admin/AdminCustomers.jsx
import { useState } from 'react'
import { MOCK_USERS } from '../../data/mockUsers'
import { MOCK_PETS_ADMIN } from '../../data/mockPetsAdmin'
import DataTable from '../../components/admin/DataTable'

export default function AdminCustomers() {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  const customers = MOCK_USERS.filter((u) => u.role === 'customer')
  const filtered = customers.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  )

  const columns = [
    { key: 'name', label: 'Tên' },
    { key: 'email', label: 'Email' },
    { key: 'registeredAt', label: 'Ngày đăng ký' },
    { key: 'petCount', label: 'Thú cưng', render: (v) => <span className="text-accent">{v}</span> },
    { key: 'orderCount', label: 'Đơn hàng', render: (v) => <span className="text-blue-400">{v}</span> },
  ]

  const selectedPets = selected ? MOCK_PETS_ADMIN.filter((p) => p.ownerId === selected.id) : []

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-foreground mb-6">Khách hàng</h1>

      <div className="bg-surface border border-surface rounded-xl p-5 mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên hoặc email..."
          className="w-full max-w-sm bg-bg border border-surface rounded-lg px-4 py-2 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent"
        />
      </div>

      <div className="bg-surface border border-surface rounded-xl overflow-hidden">
        <DataTable columns={columns} rows={filtered} onRowClick={setSelected} />
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setSelected(null)}>
          <div className="bg-surface border border-surface rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">{selected.name}</h2>
              <button onClick={() => setSelected(null)} className="text-muted hover:text-foreground">✕</button>
            </div>
            <p className="text-sm text-muted mb-1">{selected.email}</p>
            <p className="text-sm text-muted mb-4">Đăng ký: {selected.registeredAt}</p>

            <h3 className="text-sm font-semibold text-foreground mb-3">Thú cưng ({selectedPets.length})</h3>
            {selectedPets.length === 0 ? (
              <p className="text-sm text-muted">Chưa có thú cưng</p>
            ) : (
              <div className="space-y-2">
                {selectedPets.map((pet) => (
                  <div key={pet.id} className="bg-bg rounded-lg px-4 py-3 text-sm">
                    <p className="text-foreground font-medium">{pet.name} — {pet.breed}</p>
                    <p className="text-muted text-xs">{pet.age} tuổi · {pet.weight}kg</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create AdminOrders**

```jsx
// src/pages/admin/AdminOrders.jsx
import { useState } from 'react'
import { MOCK_ORDERS } from '../../data/mockOrders'
import DataTable from '../../components/admin/DataTable'

const STATUS_COLORS = {
  pending: 'text-yellow-400',
  processing: 'text-blue-400',
  completed: 'text-green-400',
  cancelled: 'text-red-400',
}
const STATUS_LABELS = {
  pending: 'Chờ xử lý',
  processing: 'Đang thực hiện',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
}
const NEXT_STATUS = {
  pending: 'processing',
  processing: 'completed',
}

export default function AdminOrders() {
  const [orders, setOrders] = useState(MOCK_ORDERS)
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType] = useState('all')

  const filtered = orders.filter(
    (o) =>
      (filterStatus === 'all' || o.status === filterStatus) &&
      (filterType === 'all' || o.type === filterType)
  )

  function advanceStatus(order) {
    const next = NEXT_STATUS[order.status]
    if (!next) return
    setOrders(orders.map((o) => (o.id === order.id ? { ...o, status: next } : o)))
  }

  const columns = [
    { key: 'id', label: 'Mã đơn' },
    { key: 'customerName', label: 'Khách hàng' },
    { key: 'type', label: 'Loại', render: (v) => v === 'shop' ? 'Shop' : 'Dịch vụ' },
    { key: 'total', label: 'Tổng tiền', render: (v) => v.toLocaleString('vi-VN') + '₫' },
    {
      key: 'status', label: 'Trạng thái',
      render: (v) => <span className={STATUS_COLORS[v]}>{STATUS_LABELS[v]}</span>,
    },
    { key: 'date', label: 'Ngày' },
    {
      key: '_action', label: '',
      render: (_, row) =>
        NEXT_STATUS[row.status] ? (
          <button
            onClick={(e) => { e.stopPropagation(); advanceStatus(row) }}
            className="text-xs bg-accent/10 text-accent px-2 py-1 rounded hover:bg-accent/20 transition-colors"
          >
            → {STATUS_LABELS[NEXT_STATUS[row.status]]}
          </button>
        ) : null,
    },
  ]

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-foreground mb-6">Hóa đơn</h1>

      <div className="flex gap-3 mb-4">
        {['all', 'pending', 'processing', 'completed', 'cancelled'].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${filterStatus === s ? 'bg-accent text-bg border-accent' : 'border-surface text-muted hover:text-foreground'}`}
          >
            {s === 'all' ? 'Tất cả' : STATUS_LABELS[s]}
          </button>
        ))}
        <div className="ml-auto">
          {['all', 'shop', 'service'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors mr-1 ${filterType === t ? 'bg-accent text-bg border-accent' : 'border-surface text-muted hover:text-foreground'}`}
            >
              {t === 'all' ? 'Tất cả' : t === 'shop' ? 'Shop' : 'Dịch vụ'}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-surface border border-surface rounded-xl overflow-hidden">
        <DataTable columns={columns} rows={filtered} />
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/pages/admin/AdminCustomers.jsx src/pages/admin/AdminOrders.jsx
git commit -m "feat: add AdminCustomers and AdminOrders pages"
```

---

## Task 10: AdminBookings + AdminPets

**Files:**
- Create: `src/pages/admin/AdminBookings.jsx`
- Create: `src/pages/admin/AdminPets.jsx`

- [ ] **Step 1: Create AdminBookings**

```jsx
// src/pages/admin/AdminBookings.jsx
import { useState } from 'react'
import { MOCK_BOOKINGS } from '../../data/mockBookings'
import DataTable from '../../components/admin/DataTable'

const STATUS_COLORS = { pending: 'text-yellow-400', confirmed: 'text-blue-400', completed: 'text-green-400', cancelled: 'text-red-400' }
const STATUS_LABELS = { pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận', completed: 'Hoàn thành', cancelled: 'Đã hủy' }

export default function AdminBookings() {
  const [bookings, setBookings] = useState(MOCK_BOOKINGS)
  const [view, setView] = useState('list')

  function setStatus(id, status) {
    setBookings(bookings.map((b) => (b.id === id ? { ...b, status } : b)))
  }

  const columns = [
    { key: 'customerName', label: 'Khách hàng' },
    { key: 'petName', label: 'Thú cưng' },
    { key: 'service', label: 'Dịch vụ' },
    { key: 'date', label: 'Ngày' },
    { key: 'time', label: 'Giờ' },
    { key: 'status', label: 'Trạng thái', render: (v) => <span className={STATUS_COLORS[v]}>{STATUS_LABELS[v]}</span> },
    {
      key: '_actions', label: '',
      render: (_, row) => (
        <div className="flex gap-1">
          {row.status === 'pending' && (
            <button onClick={() => setStatus(row.id, 'confirmed')} className="text-xs bg-blue-500/10 text-blue-400 px-2 py-1 rounded">Xác nhận</button>
          )}
          {row.status === 'confirmed' && (
            <button onClick={() => setStatus(row.id, 'completed')} className="text-xs bg-green-500/10 text-green-400 px-2 py-1 rounded">Hoàn thành</button>
          )}
          {['pending', 'confirmed'].includes(row.status) && (
            <button onClick={() => setStatus(row.id, 'cancelled')} className="text-xs bg-red-500/10 text-red-400 px-2 py-1 rounded">Hủy</button>
          )}
        </div>
      ),
    },
  ]

  // Build calendar: get unique dates
  const dates = [...new Set(bookings.map((b) => b.date))].sort()

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold text-foreground">Lịch đặt</h1>
        <div className="flex gap-2">
          {['list', 'calendar'].map((v) => (
            <button key={v} onClick={() => setView(v)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${view === v ? 'bg-accent text-bg border-accent' : 'border-surface text-muted'}`}>
              {v === 'list' ? 'Danh sách' : 'Lịch'}
            </button>
          ))}
        </div>
      </div>

      {view === 'list' ? (
        <div className="bg-surface border border-surface rounded-xl overflow-hidden">
          <DataTable columns={columns} rows={bookings} />
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-4">
          {dates.map((date) => {
            const dayBookings = bookings.filter((b) => b.date === date)
            return (
              <div key={date} className="bg-surface border border-surface rounded-xl p-4">
                <p className="text-xs font-semibold text-accent mb-3">{date}</p>
                <p className="text-2xl font-bold text-foreground mb-2">{dayBookings.length}</p>
                <p className="text-xs text-muted mb-3">lịch hẹn</p>
                {dayBookings.map((b) => (
                  <div key={b.id} className="text-xs text-muted border-t border-surface/50 pt-2 mt-2">
                    {b.time} — {b.customerName}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create AdminPets**

```jsx
// src/pages/admin/AdminPets.jsx
import { useState } from 'react'
import { MOCK_PETS_ADMIN } from '../../data/mockPetsAdmin'
import DataTable from '../../components/admin/DataTable'

const VACCINE_COLORS = { valid: 'text-green-400', expiring: 'text-yellow-400', expired: 'text-red-400' }
const VACCINE_LABELS = { valid: 'Còn hạn', expiring: 'Sắp hết hạn', expired: 'Đã hết hạn' }

export default function AdminPets() {
  const [selected, setSelected] = useState(null)

  const columns = [
    { key: 'name', label: 'Tên' },
    { key: 'species', label: 'Loài' },
    { key: 'breed', label: 'Giống' },
    { key: 'age', label: 'Tuổi', render: (v) => `${v} tuổi` },
    { key: 'ownerName', label: 'Chủ sở hữu' },
    {
      key: 'vaccineStatus', label: 'Vaccine',
      render: (v) => (
        <span className={`${VACCINE_COLORS[v]} text-xs font-medium`}>
          {v === 'expiring' && '⚠️ '}{VACCINE_LABELS[v]}
        </span>
      ),
    },
  ]

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-foreground mb-6">Thú cưng</h1>

      <div className="bg-surface border border-surface rounded-xl overflow-hidden">
        <DataTable columns={columns} rows={MOCK_PETS_ADMIN} onRowClick={setSelected} />
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setSelected(null)}>
          <div className="bg-surface border border-surface rounded-2xl p-6 w-full max-w-xl max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">{selected.name}</h2>
              <button onClick={() => setSelected(null)} className="text-muted hover:text-foreground">✕</button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5 text-sm">
              {[
                ['Loài', selected.species], ['Giống', selected.breed],
                ['Tuổi', `${selected.age} tuổi`], ['Cân nặng', `${selected.weight} kg`],
                ['Chủ sở hữu', selected.ownerName], ['Vaccine tiếp theo', selected.nextVaccineDate],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-xs text-muted">{k}</p>
                  <p className="text-foreground">{v}</p>
                </div>
              ))}
            </div>

            <h3 className="text-sm font-semibold text-foreground mb-2">Lịch sử cân nặng</h3>
            <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
              {selected.weightHistory.map((w, i) => (
                <div key={i} className="bg-bg rounded-lg px-3 py-2 text-center shrink-0">
                  <p className="text-xs text-muted">{w.date}</p>
                  <p className="text-accent font-bold">{w.weight}kg</p>
                </div>
              ))}
            </div>

            <h3 className="text-sm font-semibold text-foreground mb-2">Lịch sử tiêm phòng</h3>
            <div className="space-y-2 mb-5">
              {selected.vaccineHistory.map((v, i) => (
                <div key={i} className="bg-bg rounded-lg px-3 py-2 text-sm">
                  <p className="text-foreground">{v.vaccine}</p>
                  <p className="text-xs text-muted">{v.date} — {v.doctor}</p>
                </div>
              ))}
            </div>

            <h3 className="text-sm font-semibold text-foreground mb-2">Lịch sử khám bệnh</h3>
            {selected.medicalHistory.length === 0 ? (
              <p className="text-sm text-muted">Chưa có lịch sử khám</p>
            ) : (
              <div className="space-y-2">
                {selected.medicalHistory.map((m, i) => (
                  <div key={i} className="bg-bg rounded-lg px-3 py-2 text-sm">
                    <p className="text-foreground font-medium">{m.date}</p>
                    <p className="text-muted text-xs">Triệu chứng: {m.symptoms}</p>
                    <p className="text-muted text-xs">Kết quả: {m.result}</p>
                    <p className="text-muted text-xs">Đơn thuốc: {m.prescription}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/pages/admin/AdminBookings.jsx src/pages/admin/AdminPets.jsx
git commit -m "feat: add AdminBookings (list + calendar) and AdminPets pages"
```

---

## Task 11: AdminProducts

**Files:**
- Create: `src/pages/admin/AdminProducts.jsx`

- [ ] **Step 1: Create AdminProducts**

```jsx
// src/pages/admin/AdminProducts.jsx
import { useState } from 'react'
import { useProducts } from '../../hooks/useProducts'

const EMPTY_FORM = { name: '', price: '', originalPrice: '', category: '', pet: 'dog', description: '', badge: '', inStock: true }

export default function AdminProducts() {
  const { products, saveProducts } = useProducts()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  function handleEdit(product) {
    setForm({
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice || '',
      category: product.category,
      pet: product.pet,
      description: product.description || '',
      badge: product.badge || '',
      inStock: product.inStock,
    })
    setEditId(product.id)
    setShowForm(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    const updated = {
      ...form,
      price: Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
      rating: 5,
      reviews: 0,
      image: 'https://placehold.co/300x300/1a1a2e/7CF5A2?text=' + encodeURIComponent(form.name),
    }
    if (editId !== null) {
      saveProducts(products.map((p) => (p.id === editId ? { ...p, ...updated } : p)))
    } else {
      saveProducts([...products, { id: Date.now(), ...updated }])
    }
    setShowForm(false)
    setEditId(null)
    setForm(EMPTY_FORM)
  }

  function handleDelete(id) {
    if (confirm('Xóa sản phẩm này?')) {
      saveProducts(products.filter((p) => p.id !== id))
    }
  }

  function toggleVisible(id) {
    saveProducts(products.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p)))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold text-foreground">Sản phẩm</h1>
        <button
          onClick={() => { setForm(EMPTY_FORM); setEditId(null); setShowForm(true) }}
          className="bg-accent text-bg text-sm font-semibold px-4 py-2 rounded-full hover:bg-accent/90 transition-colors"
        >
          + Thêm sản phẩm
        </button>
      </div>

      <div className="bg-surface border border-surface rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface">
              {['Tên', 'Danh mục', 'Giá', 'Trạng thái', 'Hành động'].map((h) => (
                <th key={h} className="text-left text-xs text-muted font-medium px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-surface/50">
                <td className="px-4 py-3 text-foreground font-medium">{p.name}</td>
                <td className="px-4 py-3 text-muted">{p.category}</td>
                <td className="px-4 py-3 text-accent">{p.price.toLocaleString('vi-VN')}₫</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleVisible(p.id)}
                    className={`text-xs px-2 py-1 rounded-full transition-colors ${p.inStock ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}
                  >
                    {p.inStock ? 'Hiển thị' : 'Ẩn'}
                  </button>
                </td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => handleEdit(p)} className="text-xs text-blue-400 hover:underline">Sửa</button>
                  <button onClick={() => handleDelete(p.id)} className="text-xs text-red-400 hover:underline">Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setShowForm(false)}>
          <form
            onSubmit={handleSubmit}
            className="bg-surface border border-surface rounded-2xl p-6 w-full max-w-lg max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-foreground mb-5">{editId ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>

            <div className="space-y-4">
              {[
                { name: 'name', label: 'Tên sản phẩm', type: 'text' },
                { name: 'price', label: 'Giá (₫)', type: 'number' },
                { name: 'originalPrice', label: 'Giá gốc (₫, để trống nếu không)', type: 'number' },
                { name: 'category', label: 'Danh mục', type: 'text' },
                { name: 'badge', label: 'Badge (VD: Bán chạy)', type: 'text' },
                { name: 'description', label: 'Mô tả', type: 'text' },
              ].map((f) => (
                <div key={f.name}>
                  <label className="block text-xs text-muted mb-1">{f.label}</label>
                  <input
                    type={f.type}
                    name={f.name}
                    value={form[f.name]}
                    onChange={handleChange}
                    required={['name', 'price', 'category'].includes(f.name)}
                    className="w-full bg-bg border border-surface rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent"
                  />
                </div>
              ))}

              <div>
                <label className="block text-xs text-muted mb-1">Loài thú cưng</label>
                <select name="pet" value={form.pet} onChange={handleChange}
                  className="w-full bg-bg border border-surface rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent">
                  <option value="dog">Chó</option>
                  <option value="cat">Mèo</option>
                  <option value="both">Cả hai</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-sm text-foreground">
                <input type="checkbox" name="inStock" checked={form.inStock} onChange={handleChange} className="accent-accent" />
                Hiển thị trong shop
              </label>
            </div>

            <div className="flex gap-3 mt-6">
              <button type="submit" className="flex-1 bg-accent text-bg font-semibold py-2 rounded-full hover:bg-accent/90 transition-colors text-sm">
                {editId ? 'Lưu thay đổi' : 'Thêm sản phẩm'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 border border-surface text-muted py-2 rounded-full text-sm hover:text-foreground transition-colors">
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/admin/AdminProducts.jsx
git commit -m "feat: add AdminProducts with full CRUD and localStorage persistence"
```

---

## Task 12: AdminPayments + AdminReports + AdminFeedback

**Files:**
- Create: `src/pages/admin/AdminPayments.jsx`
- Create: `src/pages/admin/AdminReports.jsx`
- Create: `src/pages/admin/AdminFeedback.jsx`

- [ ] **Step 1: Create AdminPayments**

```jsx
// src/pages/admin/AdminPayments.jsx
import { useState } from 'react'
import { MOCK_PAYMENTS, MOCK_REFUND_REQUESTS } from '../../data/mockPayments'
import StatCard from '../../components/admin/StatCard'
import DataTable from '../../components/admin/DataTable'

const METHOD_LABELS = { cod: 'COD', transfer: 'Chuyển khoản', momo: 'MoMo' }
const STATUS_COLORS = { paid: 'text-green-400', pending: 'text-yellow-400', refunded: 'text-red-400' }
const STATUS_LABELS = { paid: 'Đã thanh toán', pending: 'Chờ thanh toán', refunded: 'Đã hoàn tiền' }

export default function AdminPayments() {
  const [payments] = useState(MOCK_PAYMENTS)
  const [filterMethod, setFilterMethod] = useState('all')

  const filtered = filterMethod === 'all' ? payments : payments.filter((p) => p.method === filterMethod)

  const codTotal = payments.filter((p) => p.method === 'cod' && p.status === 'paid').reduce((s, p) => s + p.amount, 0)
  const transferTotal = payments.filter((p) => p.method === 'transfer' && p.status === 'paid').reduce((s, p) => s + p.amount, 0)
  const momoTotal = payments.filter((p) => p.method === 'momo' && p.status === 'paid').reduce((s, p) => s + p.amount, 0)

  const columns = [
    { key: 'id', label: 'Mã GD' },
    { key: 'customerName', label: 'Khách hàng' },
    { key: 'method', label: 'Phương thức', render: (v) => METHOD_LABELS[v] },
    { key: 'amount', label: 'Số tiền', render: (v) => v.toLocaleString('vi-VN') + '₫' },
    { key: 'date', label: 'Ngày' },
    { key: 'status', label: 'Trạng thái', render: (v) => <span className={STATUS_COLORS[v]}>{STATUS_LABELS[v]}</span> },
  ]

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-foreground mb-6">Thanh toán</h1>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard label="COD" value={codTotal.toLocaleString('vi-VN') + '₫'} sub="Tiền mặt khi nhận" />
        <StatCard label="Chuyển khoản" value={transferTotal.toLocaleString('vi-VN') + '₫'} color="text-blue-400" />
        <StatCard label="MoMo" value={momoTotal.toLocaleString('vi-VN') + '₫'} color="text-pink-400" />
      </div>

      <div className="flex gap-2 mb-4">
        {['all', 'cod', 'transfer', 'momo'].map((m) => (
          <button key={m} onClick={() => setFilterMethod(m)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${filterMethod === m ? 'bg-accent text-bg border-accent' : 'border-surface text-muted'}`}>
            {m === 'all' ? 'Tất cả' : METHOD_LABELS[m]}
          </button>
        ))}
      </div>

      <div className="bg-surface border border-surface rounded-xl overflow-hidden mb-6">
        <DataTable columns={columns} rows={filtered} />
      </div>

      {MOCK_REFUND_REQUESTS.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">Yêu cầu hoàn tiền</h2>
          <div className="bg-surface border border-surface rounded-xl overflow-hidden">
            <DataTable
              columns={[
                { key: 'id', label: 'Mã' },
                { key: 'customerName', label: 'Khách hàng' },
                { key: 'amount', label: 'Số tiền', render: (v) => v.toLocaleString('vi-VN') + '₫' },
                { key: 'reason', label: 'Lý do' },
                { key: 'status', label: 'Trạng thái', render: (v) => <span className="text-green-400">{v === 'approved' ? 'Đã chấp nhận' : 'Từ chối'}</span> },
              ]}
              rows={MOCK_REFUND_REQUESTS}
            />
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create AdminReports**

```jsx
// src/pages/admin/AdminReports.jsx
import StatCard from '../../components/admin/StatCard'
import BarChart from '../../components/admin/BarChart'
import PieChart from '../../components/admin/PieChart'
import { TOP_PRODUCTS, TOP_CUSTOMERS, REVENUE_BY_CATEGORY, ORDER_STATUS_RATIO } from '../../data/mockReports'

function exportCSV(filename, rows, headers) {
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => r[h] ?? '').join(','))].join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function AdminReports() {
  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-foreground mb-6">Báo cáo</h1>

      <div className="grid grid-cols-2 gap-6">
        {/* Top products */}
        <div className="bg-surface border border-surface rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">Top sản phẩm bán chạy</h2>
            <button
              onClick={() => exportCSV('top-products.csv', TOP_PRODUCTS, ['name', 'sold', 'revenue'])}
              className="text-xs text-accent hover:underline"
            >
              Xuất CSV
            </button>
          </div>
          <BarChart data={TOP_PRODUCTS} valueKey="sold" labelKey="name" />
        </div>

        {/* Doanh thu theo danh mục */}
        <div className="bg-surface border border-surface rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">Doanh thu theo danh mục</h2>
            <button
              onClick={() => exportCSV('revenue-by-category.csv', REVENUE_BY_CATEGORY, ['category', 'revenue'])}
              className="text-xs text-accent hover:underline"
            >
              Xuất CSV
            </button>
          </div>
          <PieChart data={REVENUE_BY_CATEGORY.map((d) => ({ label: d.category, value: d.revenue, color: d.color }))} />
        </div>

        {/* Top customers */}
        <div className="bg-surface border border-surface rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">Khách hàng VIP</h2>
            <button
              onClick={() => exportCSV('top-customers.csv', TOP_CUSTOMERS, ['name', 'email', 'totalSpent', 'orderCount'])}
              className="text-xs text-accent hover:underline"
            >
              Xuất CSV
            </button>
          </div>
          <div className="space-y-3">
            {TOP_CUSTOMERS.map((c, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-accent/20 text-accent text-xs font-bold flex items-center justify-center">{i + 1}</div>
                  <div>
                    <p className="text-sm text-foreground">{c.name}</p>
                    <p className="text-xs text-muted">{c.orderCount} đơn hàng</p>
                  </div>
                </div>
                <p className="text-sm text-accent font-medium">{c.totalSpent.toLocaleString('vi-VN')}₫</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tỷ lệ đơn hàng */}
        <div className="bg-surface border border-surface rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">Tỷ lệ đơn hàng</h2>
          <PieChart data={[
            { label: 'Hoàn thành', value: ORDER_STATUS_RATIO.completed, color: '#7CF5A2' },
            { label: 'Đang xử lý', value: ORDER_STATUS_RATIO.processing, color: '#4A9EFF' },
            { label: 'Đã hủy', value: ORDER_STATUS_RATIO.cancelled, color: '#FF6B6B' },
          ]} />
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create AdminFeedback**

```jsx
// src/pages/admin/AdminFeedback.jsx
import { useState } from 'react'
import { MOCK_FEEDBACKS } from '../../data/mockFeedbacks'

export default function AdminFeedback() {
  const [feedbacks, setFeedbacks] = useState(MOCK_FEEDBACKS)
  const [filterRating, setFilterRating] = useState(0)
  const [filterUnread, setFilterUnread] = useState(false)

  const filtered = feedbacks.filter(
    (f) =>
      (filterRating === 0 || f.rating === filterRating) &&
      (!filterUnread || !f.read)
  )

  function markRead(id) {
    setFeedbacks(feedbacks.map((f) => (f.id === id ? { ...f, read: true } : f)))
  }

  function deleteFeedback(id) {
    setFeedbacks(feedbacks.filter((f) => f.id !== id))
  }

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-foreground mb-6">Feedback</h1>

      <div className="flex gap-3 mb-5 flex-wrap">
        {[0, 5, 4, 3, 2, 1].map((r) => (
          <button key={r} onClick={() => setFilterRating(r)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${filterRating === r ? 'bg-accent text-bg border-accent' : 'border-surface text-muted'}`}>
            {r === 0 ? 'Tất cả' : '★'.repeat(r)}
          </button>
        ))}
        <button
          onClick={() => setFilterUnread(!filterUnread)}
          className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${filterUnread ? 'bg-accent text-bg border-accent' : 'border-surface text-muted'}`}
        >
          Chưa đọc ({feedbacks.filter((f) => !f.read).length})
        </button>
      </div>

      <div className="space-y-3">
        {filtered.map((f) => (
          <div key={f.id} className={`bg-surface border rounded-xl p-5 ${!f.read ? 'border-accent/30' : 'border-surface'}`}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-accent/20 text-accent text-xs font-bold flex items-center justify-center">
                  {f.avatar}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{f.userName}</p>
                  <p className="text-xs text-muted">{f.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-yellow-400 text-sm">{'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}</span>
                {!f.read && <span className="text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full">Chưa đọc</span>}
              </div>
            </div>

            <p className="text-sm text-foreground mt-3 mb-3">{f.content}</p>

            <div className="flex gap-2">
              {!f.read && (
                <button onClick={() => markRead(f.id)} className="text-xs text-accent hover:underline">Đánh dấu đã đọc</button>
              )}
              <button onClick={() => deleteFeedback(f.id)} className="text-xs text-red-400 hover:underline">Xóa</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-muted text-sm py-8">Không có feedback nào</p>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add src/pages/admin/AdminPayments.jsx src/pages/admin/AdminReports.jsx src/pages/admin/AdminFeedback.jsx
git commit -m "feat: add AdminPayments, AdminReports, and AdminFeedback pages"
```

---

## Task 13: Contact Page Feedback Form + Final Wiring

**Files:**
- Modify: `src/pages/Contact.jsx`

- [ ] **Step 1: Add feedback section to Contact**

Read `src/pages/Contact.jsx` first. Then add a feedback form section at the bottom of the page (before the closing tag). The section should appear only for logged-in users.

Add these imports at the top:
```jsx
import { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { Link } from 'react-router-dom'
```

Add this state inside the component:
```jsx
const user = useAuthStore((s) => s.user)
const [rating, setRating] = useState(0)
const [feedbackText, setFeedbackText] = useState('')
const [submitted, setSubmitted] = useState(false)

function handleFeedbackSubmit(e) {
  e.preventDefault()
  if (rating === 0) return
  const stored = localStorage.getItem('petnest-feedbacks')
  const existing = stored ? JSON.parse(stored) : []
  const newFeedback = {
    id: Date.now(),
    userId: user.id,
    userName: user.name,
    avatar: user.name.split(' ').map((w) => w[0]).join('').slice(0, 3).toUpperCase(),
    rating,
    content: feedbackText,
    date: new Date().toISOString().split('T')[0],
    read: false,
  }
  localStorage.setItem('petnest-feedbacks', JSON.stringify([...existing, newFeedback]))
  setSubmitted(true)
}
```

Add this JSX block at the bottom of the page (before the final closing `</div>` or `</section>`):
```jsx
{/* Feedback section */}
<section className="py-16 bg-surface">
  <div className="max-w-2xl mx-auto px-6">
    <h2 className="text-2xl font-heading font-bold text-foreground mb-2">Gửi đánh giá</h2>
    <p className="text-muted text-sm mb-6">Chia sẻ trải nghiệm của bạn với PetNest</p>

    {!user ? (
      <div className="bg-bg border border-surface rounded-xl p-6 text-center">
        <p className="text-muted text-sm mb-4">Vui lòng đăng nhập để gửi đánh giá</p>
        <Link to="/login" className="bg-accent text-bg text-sm font-semibold px-6 py-2 rounded-full hover:bg-accent/90 transition-colors">
          Đăng nhập để đánh giá
        </Link>
      </div>
    ) : submitted ? (
      <div className="bg-bg border border-accent/30 rounded-xl p-6 text-center">
        <p className="text-accent text-2xl mb-2">✓</p>
        <p className="text-foreground font-medium">Cảm ơn bạn đã gửi đánh giá!</p>
      </div>
    ) : (
      <form onSubmit={handleFeedbackSubmit} className="bg-bg border border-surface rounded-xl p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Đánh giá của bạn</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className={`text-2xl transition-colors ${star <= rating ? 'text-yellow-400' : 'text-surface hover:text-yellow-400/50'}`}
              >
                ★
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Nội dung</label>
          <textarea
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            required
            rows={4}
            placeholder="Chia sẻ trải nghiệm của bạn..."
            className="w-full bg-surface border border-surface rounded-lg px-4 py-3 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent resize-none"
          />
        </div>
        <button
          type="submit"
          disabled={rating === 0}
          className="bg-accent text-bg text-sm font-semibold px-6 py-2 rounded-full hover:bg-accent/90 transition-colors disabled:opacity-50"
        >
          Gửi đánh giá
        </button>
      </form>
    )}
  </div>
</section>
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/Contact.jsx
git commit -m "feat: add feedback form to Contact page for logged-in users"
```

---

## Task 14: Verify Everything Works

- [ ] **Step 1: Start dev server**

```bash
npm run dev
```

- [ ] **Step 2: Test customer auth flow**

1. Open http://localhost:5174
2. Click "Đăng nhập" in navbar → should go to `/login`
3. Enter `user@petnest.vn` / `user123` → should redirect to `/`
4. Navbar should show user avatar + name dropdown
5. Try `/booking` and `/my-pets` → should work (logged in)
6. Click "Đăng xuất" → navbar shows "Đăng nhập" again
7. Try `/booking` without login → should redirect to `/login`

- [ ] **Step 3: Test admin flow**

1. Login with `admin@petnest.vn` / `admin123`
2. Navbar shows "⚙️ Admin Panel" link in dropdown
3. Click → goes to `/admin`
4. Sidebar shows all 9 menu items
5. Navigate each admin page

- [ ] **Step 4: Test admin pages**

- Dashboard: stats cards + bar chart visible
- Customers: table with search, click row → modal
- Orders: filter by status, click "→ Đang thực hiện" button
- Bookings: toggle list/calendar view, confirm/cancel buttons
- Pets: vaccine badge colors, click row → detail panel
- Products: add/edit/delete product, toggle visibility
- Payments: 3 summary cards, filter by method
- Reports: bar chart + pie chart + CSV export
- Feedback: filter by rating, mark read, delete

- [ ] **Step 5: Test registration**

1. Go to `/register`
2. Fill in new user form
3. On success → redirected to `/`, logged in as new user
4. Try registering same email again → should show error

- [ ] **Step 6: Commit final**

```bash
git add -A
git commit -m "feat: complete auth + admin panel implementation"
```
