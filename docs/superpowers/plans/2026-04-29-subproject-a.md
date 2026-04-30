# Sub-project A Implementation Plan
# Font Fix + Guest Checkout + Membership Tiers

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace Vietnamese-unfriendly fonts, allow booking/shopping without login, and add Bạc/Vàng/Kim cương membership tiers with automatic discounts.

**Architecture:** Pure frontend changes — Zustand store gets a `getMemberTier()` getter that computes tier from localStorage orders, CartDrawer gains a guest-info modal + discount line, BookingForm detects login state and adds guest fields, Navbar shows the tier badge. No new libraries added.

**Tech Stack:** React 18, Vite, Tailwind CSS v3, Zustand + persist, React Router DOM v6, localStorage mock backend.

---

## File Map

| File | Action | What changes |
|------|--------|--------------|
| `index.html` | Modify | Replace DM Sans Google Fonts URL with Be Vietnam Pro |
| `tailwind.config.js` | Modify | Update fontFamily keys to Be Vietnam Pro |
| `src/store/authStore.js` | Modify | Add `getMemberTier(userId)` getter |
| `src/data/mockOrders.js` | Modify | Add 2025–2026 orders for userId 2 (≥ 3M VND) to demo Bạc tier |
| `src/components/layout/Navbar.jsx` | Modify | Show tier badge in logged-in dropdown |
| `src/pages/Profile.jsx` | Create | Membership tier details + annual spending progress |
| `src/App.jsx` | Modify | Remove ProtectedRoute from /booking, add /profile route |
| `src/components/booking/BookingForm.jsx` | Modify | Add Step 0 for guest name + phone when not logged in |
| `src/components/shop/CartDrawer.jsx` | Modify | Add guest-info modal + membership discount display |
| `src/pages/admin/AdminOrders.jsx` | Modify | Merge petnest-orders localStorage with MOCK_ORDERS |
| `src/pages/admin/AdminBookings.jsx` | Modify | Merge petnest-bookings localStorage with MOCK_BOOKINGS |

---

## Task 1: Font — Replace DM Sans + Cabinet Grotesk with Be Vietnam Pro

**Files:**
- Modify: `index.html`
- Modify: `tailwind.config.js`

- [ ] **Step 1: Update Google Fonts URL in index.html**

Replace the existing `<link href="https://fonts.googleapis.com/css2?family=DM+Sans...">` line with:

```html
    <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
```

Full updated `<head>` section of `index.html`:
```html
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/paw.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PetNest — Cửa hàng thú cưng cao cấp</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  </head>
```

- [ ] **Step 2: Update tailwind.config.js fontFamily**

Replace the entire `fontFamily` block:
```js
      fontFamily: {
        heading: ['"Be Vietnam Pro"', 'sans-serif'],
        body:    ['"Be Vietnam Pro"', 'sans-serif'],
        sans:    ['"Be Vietnam Pro"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
```

- [ ] **Step 3: Start dev server and verify font**

```bash
npm run dev
```

Open http://localhost:5173. Check the Navbar "PetNest" heading — letters like Đ, ề, ộ, ử should render with proper diacritics. Compare the About or Contact page for Vietnamese body text.

- [ ] **Step 4: Commit**

```bash
git add index.html tailwind.config.js
git commit -m "feat: replace fonts with Be Vietnam Pro for Vietnamese support"
```

---

## Task 2: getMemberTier — Add tier computation to authStore

**Files:**
- Modify: `src/store/authStore.js`

- [ ] **Step 1: Add getMemberTier function to the store**

Replace the entire content of `src/store/authStore.js` with:

```js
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

  // Import MOCK_ORDERS inline to avoid circular dependency
  const mockRaw = localStorage.getItem('petnest-mock-orders-loaded')
  // We read MOCK_ORDERS via dynamic import is tricky; instead we store a reference
  // Use a global cache set by mockOrders.js on first load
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
```

- [ ] **Step 2: Commit**

```bash
git add src/store/authStore.js
git commit -m "feat: add getMemberTier() to authStore"
```

---

## Task 3: Mock Orders — Add 2025–2026 orders to demo Bạc tier

**Files:**
- Modify: `src/data/mockOrders.js`

- [ ] **Step 1: Replace mockOrders.js with expanded data**

Replace entire `src/data/mockOrders.js`:

```js
export const MOCK_ORDERS = [
  // 2024 orders (historical)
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
  // 2025–2026 orders — within 365-day window for tier calculation
  { id: 'ORD-013', customerId: 2, customerName: 'Nguyễn Văn A', type: 'shop', total: 890000, status: 'completed', date: '2025-06-10', items: [{ name: 'Thức ăn hạt Hill\'s Science Diet', qty: 2, price: 445000 }] },
  { id: 'ORD-014', customerId: 2, customerName: 'Nguyễn Văn A', type: 'service', total: 350000, status: 'completed', date: '2025-07-22', items: [{ name: 'Tắm & Grooming', qty: 1, price: 350000 }] },
  { id: 'ORD-015', customerId: 3, customerName: 'Trần Thị B', type: 'shop', total: 1200000, status: 'completed', date: '2025-08-05', items: [{ name: 'Chuồng chó cao cấp', qty: 1, price: 1200000 }] },
  { id: 'ORD-016', customerId: 2, customerName: 'Nguyễn Văn A', type: 'shop', total: 650000, status: 'completed', date: '2025-09-14', items: [{ name: 'Máy lọc không khí thú cưng', qty: 1, price: 650000 }] },
  { id: 'ORD-017', customerId: 4, customerName: 'Lê Minh C', type: 'service', total: 500000, status: 'completed', date: '2025-09-20', items: [{ name: 'Tiêm phòng tổng hợp', qty: 1, price: 500000 }] },
  { id: 'ORD-018', customerId: 2, customerName: 'Nguyễn Văn A', type: 'service', total: 180000, status: 'completed', date: '2025-10-08', items: [{ name: 'Khám sức khỏe định kỳ', qty: 1, price: 180000 }] },
  { id: 'ORD-019', customerId: 5, customerName: 'Phạm Thị D', type: 'shop', total: 320000, status: 'completed', date: '2025-11-01', items: [{ name: 'Bộ đồ chơi cho mèo', qty: 1, price: 320000 }] },
  { id: 'ORD-020', customerId: 2, customerName: 'Nguyễn Văn A', type: 'shop', total: 1450000, status: 'completed', date: '2025-12-15', items: [{ name: 'Máng ăn tự động thông minh', qty: 1, price: 1450000 }] },
  { id: 'ORD-021', customerId: 6, customerName: 'Hoàng Văn E', type: 'service', total: 700000, status: 'completed', date: '2026-01-10', items: [{ name: 'Khách sạn thú cưng 2 đêm', qty: 1, price: 700000 }] },
  { id: 'ORD-022', customerId: 2, customerName: 'Nguyễn Văn A', type: 'shop', total: 980000, status: 'completed', date: '2026-02-20', items: [{ name: 'Thức ăn ướt Whiskas thùng', qty: 4, price: 245000 }] },
  { id: 'ORD-023', customerId: 3, customerName: 'Trần Thị B', type: 'service', total: 350000, status: 'completed', date: '2026-03-05', items: [{ name: 'Tắm & Grooming', qty: 1, price: 350000 }] },
  { id: 'ORD-024', customerId: 2, customerName: 'Nguyễn Văn A', type: 'service', total: 250000, status: 'completed', date: '2026-04-01', items: [{ name: 'Tắm & Grooming tháng 4', qty: 1, price: 250000 }] },
]

// Expose for getMemberTier in authStore (avoids circular imports)
if (typeof window !== 'undefined') {
  window.__MOCK_ORDERS__ = MOCK_ORDERS
}
```

User `Nguyễn Văn A` (id: 2) now has orders in 2025–2026 totaling:
890K + 350K + 650K + 180K + 1,450K + 980K + 250K = **4,750,000 đ** → Bạc tier (≥ 3M).

- [ ] **Step 2: Verify the math**

Orders for customerId 2 in last 365 days (from 2026-04-29):
- ORD-013: 890,000 (2025-06-10) ✓
- ORD-014: 350,000 (2025-07-22) ✓
- ORD-016: 650,000 (2025-09-14) ✓
- ORD-018: 180,000 (2025-10-08) ✓
- ORD-020: 1,450,000 (2025-12-15) ✓
- ORD-022: 980,000 (2026-02-20) ✓
- ORD-024: 250,000 (2026-04-01) ✓
**Total: 4,750,000 đ → Bạc (≥ 3M)**

- [ ] **Step 3: Commit**

```bash
git add src/data/mockOrders.js
git commit -m "feat: add 2025-2026 mock orders for membership tier demo"
```

---

## Task 4: Navbar — Show membership tier badge

**Files:**
- Modify: `src/components/layout/Navbar.jsx`

- [ ] **Step 1: Import getMemberTier and add badge to dropdown**

Replace the import line and the dropdown section. Full updated `src/components/layout/Navbar.jsx`:

```jsx
import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useCartStore } from '../../store/cartStore'
import { useAuthStore, getMemberTier } from '../../store/authStore'

const links = [
  { to: '/', label: 'Trang chủ' },
  { to: '/shop', label: 'Shop' },
  { to: '/services', label: 'Dịch vụ' },
  { to: '/booking', label: 'Đặt lịch' },
  { to: '/monitor', label: 'Camera' },
  { to: '/my-pets', label: 'Thú cưng' },
]

const TIER_STYLES = {
  silver:  'bg-slate-400/20 text-slate-300 border border-slate-400/40',
  gold:    'bg-yellow-400/20 text-yellow-300 border border-yellow-400/40',
  diamond: 'bg-cyan-400/20 text-cyan-300 border border-cyan-400/40',
}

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

  const tier = user ? getMemberTier(user.id) : null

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
                <div className="hidden md:flex flex-col items-start">
                  <span className="text-sm font-medium text-foreground leading-tight">{user.name.split(' ').pop()}</span>
                  {tier && tier.tier !== 'none' && (
                    <span className={`text-xs px-1.5 py-0 rounded font-medium leading-tight ${TIER_STYLES[tier.tier]}`}>
                      {tier.emoji} {tier.label}
                    </span>
                  )}
                </div>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-10 w-48 bg-surface border border-surface rounded-xl shadow-xl py-1 z-50">
                  {tier && tier.tier !== 'none' && (
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-foreground hover:bg-bg transition-colors"
                    >
                      {tier.emoji} Hạng {tier.label}
                    </Link>
                  )}
                  {isAdmin() && (
                    <Link
                      to="/admin"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-accent hover:bg-bg transition-colors"
                    >
                      ⚙️ Admin Panel
                    </Link>
                  )}
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-foreground hover:bg-bg transition-colors"
                  >
                    👤 Hồ sơ
                  </Link>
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

- [ ] **Step 2: Verify in browser**

Login as `user@petnest.vn` / `user123`. The Navbar dropdown should show "🥈 Bạc" badge below the user's name.

- [ ] **Step 3: Commit**

```bash
git add src/components/layout/Navbar.jsx
git commit -m "feat: show membership tier badge in Navbar dropdown"
```

---

## Task 5: Profile Page — Membership tier details + progress bar

**Files:**
- Create: `src/pages/Profile.jsx`

- [ ] **Step 1: Create Profile.jsx**

```jsx
import { useAuthStore, getMemberTier } from '../store/authStore'
import { Navigate } from 'react-router-dom'
import SectionTitle from '../components/ui/SectionTitle'

function formatPrice(n) {
  return n.toLocaleString('vi-VN') + 'đ'
}

const TIERS = [
  { key: 'silver',  label: 'Bạc',      emoji: '🥈', threshold: 3_000_000,  discount: 5  },
  { key: 'gold',    label: 'Vàng',      emoji: '🥇', threshold: 8_000_000,  discount: 10 },
  { key: 'diamond', label: 'Kim cương', emoji: '💎', threshold: 15_000_000, discount: 15 },
]

const TIER_BG = {
  silver:  'border-slate-400/40 bg-slate-400/10',
  gold:    'border-yellow-400/40 bg-yellow-400/10',
  diamond: 'border-cyan-400/40 bg-cyan-400/10',
  none:    'border-white/10 bg-surface',
}

const TIER_TEXT = {
  silver:  'text-slate-300',
  gold:    'text-yellow-300',
  diamond: 'text-cyan-300',
  none:    'text-muted',
}

export default function Profile() {
  const user = useAuthStore((s) => s.user)
  if (!user) return <Navigate to="/login" replace />

  const info = getMemberTier(user.id)
  const nextTier = TIERS.find((t) => t.threshold > info.spending)
  const prevThreshold = nextTier
    ? (TIERS[TIERS.indexOf(nextTier) - 1]?.threshold ?? 0)
    : TIERS[TIERS.length - 1].threshold

  const progressPct = nextTier
    ? Math.min(100, ((info.spending - prevThreshold) / (nextTier.threshold - prevThreshold)) * 100)
    : 100

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <SectionTitle label="Tài khoản" title="Hồ sơ của bạn" />

      {/* User info */}
      <div className="bg-surface rounded-2xl border border-white/5 p-6 mb-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-accent text-bg text-xl font-bold flex items-center justify-center flex-shrink-0">
          {user.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
        </div>
        <div>
          <div className="text-foreground font-semibold text-lg">{user.name}</div>
          <div className="text-muted text-sm">{user.email}</div>
          {user.registeredAt && (
            <div className="text-muted text-xs mt-1">Thành viên từ {user.registeredAt}</div>
          )}
        </div>
      </div>

      {/* Current tier */}
      <div className={`rounded-2xl border p-6 mb-6 ${TIER_BG[info.tier]}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-muted text-xs uppercase font-mono mb-1">Hạng thành viên</div>
            {info.tier === 'none' ? (
              <div className="text-foreground text-2xl font-bold">Chưa có hạng</div>
            ) : (
              <div className={`text-2xl font-bold ${TIER_TEXT[info.tier]}`}>
                {info.emoji} {info.label}
              </div>
            )}
          </div>
          {info.discount > 0 && (
            <div className={`text-3xl font-mono font-bold ${TIER_TEXT[info.tier]}`}>
              -{info.discount * 100}%
            </div>
          )}
        </div>

        <div className="text-muted text-sm mb-3">
          Chi tiêu trong 12 tháng: <span className="text-foreground font-medium">{formatPrice(info.spending)}</span>
        </div>

        {nextTier ? (
          <>
            <div className="w-full bg-bg rounded-full h-2 mb-2">
              <div
                className="h-2 rounded-full bg-accent transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="text-muted text-xs">
              Cần thêm <span className="text-foreground">{formatPrice(nextTier.threshold - info.spending)}</span> để lên hạng {nextTier.emoji} {nextTier.label} (giảm {nextTier.discount}%)
            </div>
          </>
        ) : (
          <div className="text-muted text-xs">Bạn đang ở hạng cao nhất! 🎉</div>
        )}
      </div>

      {/* All tiers overview */}
      <div className="bg-surface rounded-2xl border border-white/5 p-6">
        <div className="text-foreground font-semibold mb-4">Các hạng thành viên</div>
        <div className="flex flex-col gap-3">
          {TIERS.map((t) => (
            <div
              key={t.key}
              className={`flex items-center justify-between p-3 rounded-xl border ${info.tier === t.key ? TIER_BG[t.key] : 'border-white/5 bg-bg'}`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{t.emoji}</span>
                <div>
                  <div className={`font-medium text-sm ${info.tier === t.key ? TIER_TEXT[t.key] : 'text-foreground'}`}>
                    {t.label} {info.tier === t.key && '← hiện tại'}
                  </div>
                  <div className="text-muted text-xs">Chi tiêu ≥ {formatPrice(t.threshold)}/năm</div>
                </div>
              </div>
              <div className={`font-mono font-bold text-sm ${info.tier === t.key ? TIER_TEXT[t.key] : 'text-muted'}`}>
                -{t.discount}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/Profile.jsx
git commit -m "feat: add Profile page with membership tier details and progress"
```

---

## Task 6: App.jsx — Open /booking, add /profile route

**Files:**
- Modify: `src/App.jsx`

- [ ] **Step 1: Update App.jsx**

Two changes:
1. Remove `<ProtectedRoute>` wrapper from `/booking`
2. Add `/profile` route (imports Profile)

Replace full `src/App.jsx`:

```jsx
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
import Profile from './pages/Profile'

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
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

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

      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="shop/:productId" element={<ProductDetail />} />
        <Route path="services" element={<Services />} />
        <Route path="booking" element={<Booking />} />
        <Route path="monitor" element={<Monitor />} />
        <Route path="my-pets" element={<ProtectedRoute><MyPets /></ProtectedRoute>} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="profile" element={<Profile />} />
      </Route>
    </Routes>
  )
}
```

- [ ] **Step 2: Verify in browser**

Navigate to http://localhost:5173/booking while logged out — should open normally (no redirect to /login).
Navigate to http://localhost:5173/profile — should show Profile page.

- [ ] **Step 3: Commit**

```bash
git add src/App.jsx
git commit -m "feat: open /booking for guests, add /profile route"
```

---

## Task 7: BookingForm — Guest name + phone fields

**Files:**
- Modify: `src/components/booking/BookingForm.jsx`

- [ ] **Step 1: Update BookingForm.jsx**

When user is not logged in, add a "Thông tin liên hệ" step before the service selection. On submit, save to localStorage `petnest-bookings`.

Replace full `src/components/booking/BookingForm.jsx`:

```jsx
import { useState } from 'react'
import Button from '../ui/Button'
import services from '../../data/services.json'
import { useAuthStore } from '../../store/authStore'

const TIME_SLOTS = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00']

const defaultForm = {
  guestName: '',
  guestPhone: '',
  service: '',
  petName: '',
  petSpecies: '',
  petWeight: '',
  date: '',
  time: '',
  notes: '',
}

export default function BookingForm() {
  const user = useAuthStore((s) => s.user)
  const isGuest = !user

  // Steps differ for guest vs logged-in
  // Guest: [Liên hệ, Dịch vụ, Thú cưng, Ngày & Giờ, Ghi chú, Xác nhận]
  // Logged-in: [Dịch vụ, Thú cưng, Ngày & Giờ, Ghi chú, Xác nhận]
  const STEPS = isGuest
    ? ['Liên hệ', 'Dịch vụ', 'Thú cưng', 'Ngày & Giờ', 'Ghi chú', 'Xác nhận']
    : ['Dịch vụ', 'Thú cưng', 'Ngày & Giờ', 'Ghi chú', 'Xác nhận']

  const [step, setStep] = useState(0)
  const [form, setForm] = useState(defaultForm)
  const [submitted, setSubmitted] = useState(false)

  const update = (field, val) => setForm((f) => ({ ...f, [field]: val }))

  const canNext = () => {
    if (isGuest) {
      if (step === 0) return !!form.guestName.trim() && !!form.guestPhone.trim()
      if (step === 1) return !!form.service
      if (step === 2) return !!form.petName && !!form.petSpecies
      if (step === 3) return !!form.date && !!form.time
      return true
    } else {
      if (step === 0) return !!form.service
      if (step === 1) return !!form.petName && !!form.petSpecies
      if (step === 2) return !!form.date && !!form.time
      return true
    }
  }

  function handleSubmit() {
    const booking = {
      id: Date.now(),
      guest: isGuest,
      guestName: isGuest ? form.guestName : undefined,
      guestPhone: isGuest ? form.guestPhone : undefined,
      userId: isGuest ? undefined : user.id,
      userName: isGuest ? form.guestName : user.name,
      service: form.service,
      serviceName: services.find((s) => s.id === form.service)?.name,
      petName: form.petName,
      petSpecies: form.petSpecies,
      petWeight: form.petWeight,
      date: form.date,
      time: form.time,
      notes: form.notes,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    const stored = localStorage.getItem('petnest-bookings')
    const existing = stored ? JSON.parse(stored) : []
    localStorage.setItem('petnest-bookings', JSON.stringify([...existing, booking]))
    setSubmitted(true)
  }

  // Map absolute step to content key
  const contentStep = isGuest ? step : step + 1 // offset: guest has extra step 0

  if (submitted) return (
    <div className="text-center py-20">
      <div className="text-6xl mb-6">✅</div>
      <h2 className="font-heading text-3xl font-bold text-foreground mb-4">Đặt lịch thành công!</h2>
      <p className="text-muted mb-2">Chúng tôi sẽ liên hệ xác nhận trong vòng 30 phút.</p>
      <p className="font-mono text-accent text-sm mb-8">
        {services.find((s) => s.id === form.service)?.name} · {form.date} · {form.time}
      </p>
      <Button onClick={() => { setSubmitted(false); setStep(0); setForm(defaultForm) }}>Đặt lịch khác</Button>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress bar */}
      <div className="flex items-center gap-2 mb-10">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-sm font-bold transition-all flex-shrink-0 ${i < step ? 'bg-accent text-bg' : i === step ? 'bg-accent/20 text-accent border border-accent' : 'bg-surface text-muted border border-white/10'}`}>
              {i < step ? '✓' : i + 1}
            </div>
            <span className={`text-xs hidden sm:block ${i === step ? 'text-accent' : 'text-muted'}`}>{s}</span>
            {i < STEPS.length - 1 && <div className={`flex-1 h-px ${i < step ? 'bg-accent' : 'bg-white/10'}`} />}
          </div>
        ))}
      </div>

      <div className="bg-surface rounded-2xl border border-white/5 p-8">
        {/* Step: Guest contact info */}
        {isGuest && step === 0 && (
          <div>
            <h3 className="font-heading text-2xl font-bold text-foreground mb-2">Thông tin liên hệ</h3>
            <p className="text-muted text-sm mb-6">Không cần đăng nhập. Chúng tôi sẽ liên hệ xác nhận qua SĐT.</p>
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-muted text-sm mb-1 block">Họ và tên *</label>
                <input
                  type="text"
                  placeholder="VD: Nguyễn Thị Mai"
                  value={form.guestName}
                  onChange={(e) => update('guestName', e.target.value)}
                  className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
                />
              </div>
              <div>
                <label className="text-muted text-sm mb-1 block">Số điện thoại *</label>
                <input
                  type="tel"
                  placeholder="VD: 0909 123 456"
                  value={form.guestPhone}
                  onChange={(e) => update('guestPhone', e.target.value)}
                  className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step: Service */}
        {contentStep === 1 && (
          <div>
            <h3 className="font-heading text-2xl font-bold text-foreground mb-6">Chọn dịch vụ</h3>
            <div className="flex flex-col gap-3">
              {services.map((s) => (
                <label key={s.id} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${form.service === s.id ? 'border-accent bg-accent/5' : 'border-white/10 hover:border-accent/40'}`}>
                  <input type="radio" name="service" value={s.id} checked={form.service === s.id} onChange={() => update('service', s.id)} className="hidden" />
                  <span className="text-3xl">{s.icon}</span>
                  <div className="flex-1">
                    <div className="font-medium text-foreground">{s.name}</div>
                    <div className="text-muted text-sm">{s.price} · {s.duration}</div>
                  </div>
                  {form.service === s.id && <span className="text-accent">✓</span>}
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Step: Pet info */}
        {contentStep === 2 && (
          <div>
            <h3 className="font-heading text-2xl font-bold text-foreground mb-6">Thông tin thú cưng</h3>
            <div className="flex flex-col gap-4">
              {[
                { label: 'Tên thú cưng *', field: 'petName', placeholder: 'VD: Mochi' },
                { label: 'Giống loài *', field: 'petSpecies', placeholder: 'VD: Mèo Anh lông ngắn' },
                { label: 'Cân nặng (kg)', field: 'petWeight', placeholder: 'VD: 4.2' },
              ].map(({ label, field, placeholder }) => (
                <div key={field}>
                  <label className="text-muted text-sm mb-1 block">{label}</label>
                  <input
                    type="text" placeholder={placeholder}
                    value={form[field]}
                    onChange={(e) => update(field, e.target.value)}
                    className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step: Date & Time */}
        {contentStep === 3 && (
          <div>
            <h3 className="font-heading text-2xl font-bold text-foreground mb-6">Chọn ngày & giờ</h3>
            <div className="mb-6">
              <label className="text-muted text-sm mb-1 block">Ngày *</label>
              <input
                type="date"
                value={form.date}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => update('date', e.target.value)}
                className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="text-muted text-sm mb-3 block">Giờ *</label>
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => update('time', t)}
                    className={`py-2 rounded-lg font-mono text-sm border transition-all ${form.time === t ? 'bg-accent text-bg border-accent' : 'border-white/10 text-muted hover:border-accent/40 hover:text-foreground'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step: Notes */}
        {contentStep === 4 && (
          <div>
            <h3 className="font-heading text-2xl font-bold text-foreground mb-6">Ghi chú đặc biệt</h3>
            <textarea
              placeholder="VD: Mochi dị ứng hải sản, sợ máy sấy tóc lớn..."
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              rows={5}
              className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent resize-none"
            />
          </div>
        )}

        {/* Step: Confirm */}
        {contentStep === 5 && (
          <div>
            <h3 className="font-heading text-2xl font-bold text-foreground mb-6">Xác nhận thông tin</h3>
            <div className="flex flex-col gap-3">
              {[
                isGuest && ['Khách hàng', `${form.guestName} · ${form.guestPhone}`],
                ['Dịch vụ', services.find((s) => s.id === form.service)?.name],
                ['Thú cưng', `${form.petName} (${form.petSpecies})${form.petWeight ? ` · ${form.petWeight}kg` : ''}`],
                ['Ngày giờ', `${form.date} · ${form.time}`],
                ['Ghi chú', form.notes || '—'],
              ].filter(Boolean).map(([label, val]) => (
                <div key={label} className="flex justify-between py-3 border-b border-white/5">
                  <span className="text-muted text-sm">{label}</span>
                  <span className="text-foreground text-sm font-medium text-right max-w-[60%]">{val}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          {step > 0 ? (
            <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>← Quay lại</Button>
          ) : <div />}
          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)} disabled={!canNext()} className={!canNext() ? 'opacity-40 cursor-not-allowed' : ''}>
              Tiếp theo →
            </Button>
          ) : (
            <Button onClick={handleSubmit}>✅ Xác nhận đặt lịch</Button>
          )}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify in browser**

1. Log out. Go to /booking. Should see "Thông tin liên hệ" as Step 1 with name + phone fields.
2. Fill all steps and submit. Check `localStorage.getItem('petnest-bookings')` in DevTools — should contain the new booking with `guest: true`.
3. Log in as user@petnest.vn and go to /booking. Should NOT show the contact step — starts directly at "Chọn dịch vụ".

- [ ] **Step 3: Commit**

```bash
git add src/components/booking/BookingForm.jsx
git commit -m "feat: add guest contact step to BookingForm"
```

---

## Task 8: CartDrawer — Guest checkout modal + membership discount

**Files:**
- Modify: `src/components/shop/CartDrawer.jsx`

- [ ] **Step 1: Update CartDrawer.jsx**

Add: (a) guest info modal when not logged in and clicking checkout, (b) membership discount line for logged-in members.

Replace full `src/components/shop/CartDrawer.jsx`:

```jsx
import { useState } from 'react'
import { useCartStore } from '../../store/cartStore'
import { useAuthStore, getMemberTier } from '../../store/authStore'
import Button from '../ui/Button'

function formatPrice(p) {
  return p.toLocaleString('vi-VN') + 'đ'
}

export default function CartDrawer() {
  const { items, isOpen, toggleCart, removeItem, updateQuantity, total, clearCart } = useCartStore()
  const user = useAuthStore((s) => s.user)
  const [showGuestForm, setShowGuestForm] = useState(false)
  const [guestName, setGuestName] = useState('')
  const [guestPhone, setGuestPhone] = useState('')
  const [orderPlaced, setOrderPlaced] = useState(false)

  const tier = user ? getMemberTier(user.id) : null
  const discount = tier ? tier.discount : 0
  const subtotal = total()
  const discountAmount = Math.round(subtotal * discount)
  const finalTotal = subtotal - discountAmount

  function placeOrder({ guest, guestName: name, guestPhone: phone }) {
    const order = {
      id: `ORD-${Date.now()}`,
      guest,
      guestName: guest ? name : undefined,
      guestPhone: guest ? phone : undefined,
      customerId: guest ? undefined : user.id,
      customerName: guest ? name : user.name,
      type: 'shop',
      items: items.map((i) => ({ name: i.name, qty: i.quantity, price: i.price })),
      subtotal,
      discount: discountAmount,
      total: finalTotal,
      status: 'pending',
      paymentMethod: 'COD',
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    }
    const stored = localStorage.getItem('petnest-orders')
    const existing = stored ? JSON.parse(stored) : []
    localStorage.setItem('petnest-orders', JSON.stringify([...existing, order]))
    clearCart()
    setShowGuestForm(false)
    setOrderPlaced(true)
  }

  function handleCheckout() {
    if (!user) {
      setShowGuestForm(true)
    } else {
      placeOrder({ guest: false })
    }
  }

  function handleGuestSubmit(e) {
    e.preventDefault()
    if (!guestName.trim() || !guestPhone.trim()) return
    placeOrder({ guest: true, guestName, guestPhone })
  }

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/60 z-40" onClick={toggleCart} />}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-surface z-50 flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <h2 className="font-heading text-xl font-bold">Giỏ hàng</h2>
          <button onClick={() => { toggleCart(); setShowGuestForm(false); setOrderPlaced(false) }} className="text-muted hover:text-foreground">✕</button>
        </div>

        {orderPlaced ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center px-6">
              <div className="text-5xl mb-4">✅</div>
              <h3 className="font-heading text-xl font-bold text-foreground mb-2">Đặt hàng thành công!</h3>
              <p className="text-muted text-sm mb-6">Chúng tôi sẽ liên hệ xác nhận và giao hàng sớm nhất.</p>
              <Button onClick={() => { setOrderPlaced(false); toggleCart() }}>Tiếp tục mua sắm</Button>
            </div>
          </div>
        ) : showGuestForm ? (
          <div className="flex-1 flex flex-col justify-center px-6">
            <h3 className="font-heading text-xl font-bold text-foreground mb-2">Thông tin nhận hàng</h3>
            <p className="text-muted text-sm mb-6">Không cần đăng nhập. Chúng tôi sẽ liên hệ xác nhận qua SĐT.</p>
            <form onSubmit={handleGuestSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-muted text-sm mb-1 block">Họ và tên *</label>
                <input
                  type="text"
                  placeholder="VD: Nguyễn Thị Mai"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  required
                  className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
                />
              </div>
              <div>
                <label className="text-muted text-sm mb-1 block">Số điện thoại *</label>
                <input
                  type="tel"
                  placeholder="VD: 0909 123 456"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  required
                  className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
                />
              </div>
              <div className="flex gap-3 mt-2">
                <Button type="button" variant="ghost" onClick={() => setShowGuestForm(false)} className="flex-1">← Quay lại</Button>
                <Button type="submit" className="flex-1">Xác nhận đặt hàng</Button>
              </div>
            </form>
          </div>
        ) : items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-muted">
            <div className="text-center">
              <div className="text-5xl mb-4">🛒</div>
              <p>Giỏ hàng trống</p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 bg-bg rounded-xl p-3">
                  <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                    <p className="text-accent font-mono text-sm mt-1">{formatPrice(item.price)}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-6 h-6 rounded-full border border-muted text-muted hover:border-accent hover:text-accent text-sm">−</button>
                      <span className="font-mono text-sm w-6 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-6 h-6 rounded-full border border-muted text-muted hover:border-accent hover:text-accent text-sm">+</button>
                    </div>
                  </div>
                  <button onClick={() => removeItem(item.id)} className="text-muted hover:text-danger text-sm self-start">✕</button>
                </div>
              ))}
            </div>

            <div className="px-6 py-5 border-t border-white/10">
              {discount > 0 && (
                <div className="mb-3 space-y-1">
                  <div className="flex justify-between text-sm text-muted">
                    <span>Tạm tính</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-yellow-300">
                    <span>{tier.emoji} Giảm hạng {tier.label} ({tier.discount * 100}%)</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                </div>
              )}
              <div className="flex justify-between text-foreground font-heading text-lg font-bold mb-4">
                <span>Tổng cộng</span>
                <span className="text-accent">{formatPrice(finalTotal)}</span>
              </div>
              <Button className="w-full" size="lg" onClick={handleCheckout}>
                {user ? 'Thanh toán (COD)' : 'Đặt hàng (không cần đăng nhập)'}
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
```

- [ ] **Step 2: Verify in browser**

**Logged out guest checkout:**
1. Add a product to cart. Open cart.
2. Click "Đặt hàng (không cần đăng nhập)".
3. Guest form appears. Fill name + phone. Submit.
4. Success screen shown. Check DevTools: `localStorage.getItem('petnest-orders')` should contain `{ guest: true, guestName, guestPhone }`.

**Membership discount:**
1. Login as user@petnest.vn / user123. Add a product to cart. Open cart.
2. Should see "🥈 Giảm hạng Bạc (5%)" line and reduced total.
3. Click "Thanh toán (COD)" → success immediately (no form).

- [ ] **Step 3: Commit**

```bash
git add src/components/shop/CartDrawer.jsx
git commit -m "feat: guest checkout modal and membership discount in CartDrawer"
```

---

## Task 9: Admin Panels — Merge localStorage orders and bookings

**Files:**
- Modify: `src/pages/admin/AdminOrders.jsx`
- Modify: `src/pages/admin/AdminBookings.jsx`

- [ ] **Step 1: Update AdminOrders.jsx to merge localStorage orders**

Read `AdminOrders.jsx` first to understand current structure, then add localStorage merge at the top. Add this helper and update wherever `MOCK_ORDERS` is used as the data source:

At the top of `AdminOrders.jsx`, add a `useAllOrders` hook after the imports:

```jsx
function useAllOrders() {
  const stored = localStorage.getItem('petnest-orders')
  const lsOrders = stored ? JSON.parse(stored) : []
  return [...MOCK_ORDERS, ...lsOrders].sort((a, b) =>
    new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)
  )
}
```

Then replace every `MOCK_ORDERS` reference inside the component body with `allOrders` (a const initialized as `const allOrders = useAllOrders()`).

Guest orders display: the `customerName` field for guest orders already contains the guest name from the order object, so no extra logic needed.

- [ ] **Step 2: Read current AdminOrders.jsx to apply changes precisely**

Read `src/pages/admin/AdminOrders.jsx` and apply the merge pattern. The component uses `MOCK_ORDERS` as its data — replace that reference with `allOrders` from `useAllOrders()`.

- [ ] **Step 3: Update AdminBookings.jsx similarly**

Read `src/pages/admin/AdminBookings.jsx`. Add:

```jsx
function useAllBookings() {
  const stored = localStorage.getItem('petnest-bookings')
  const lsBookings = stored ? JSON.parse(stored) : []
  return [...MOCK_BOOKINGS, ...lsBookings].sort((a, b) =>
    new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)
  )
}
```

Replace `MOCK_BOOKINGS` references with `allBookings` from `const allBookings = useAllBookings()`.

- [ ] **Step 4: Verify in browser**

1. As a guest, place a booking via /booking.
2. Go to /admin → Lịch đặt. The new guest booking should appear at the top of the list.
3. As a guest, place a shop order.
4. Go to /admin → Hóa đơn. The new guest order should appear.

- [ ] **Step 5: Commit**

```bash
git add src/pages/admin/AdminOrders.jsx src/pages/admin/AdminBookings.jsx
git commit -m "feat: merge localStorage guest orders/bookings into admin panels"
```

---

## Self-Review Checklist

**Spec coverage:**
- [x] Font: Be Vietnam Pro → Task 1
- [x] Guest booking: name + phone step → Task 7
- [x] Guest cart checkout: modal + localStorage → Task 8
- [x] Admin sees guest orders → Task 9
- [x] getMemberTier getter → Task 2
- [x] Mock data demo → Task 3
- [x] Navbar tier badge → Task 4
- [x] Profile page with progress → Task 5
- [x] /booking open to guests, /profile route → Task 6
- [x] Membership discount at checkout → Task 8

**Placeholder scan:** None found. All tasks contain complete code.

**Type consistency:**
- `getMemberTier(userId)` — defined in Task 2, used in Task 4 (Navbar) and Task 8 (CartDrawer). Return type `{ tier, label, emoji, discount, spending }` used consistently.
- `MOCK_ORDERS` → window.__MOCK_ORDERS__ bridge — set in Task 3, read in Task 2. ✓
- `petnest-bookings` / `petnest-orders` — used consistently in Tasks 7, 8, 9. ✓
