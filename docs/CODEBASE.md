# PetNest — Tài liệu toàn bộ source code

> Tạo ngày: 2026-05-01  
> Commit cuối: `a361cb1` (Firebase Auth integration)

---

## Mục lục

1. [Tổng quan dự án](#1-tổng-quan-dự-án)
2. [Tech stack & Dependencies](#2-tech-stack--dependencies)
3. [Cấu trúc thư mục](#3-cấu-trúc-thư-mục)
4. [Cấu hình](#4-cấu-hình)
5. [Entry points](#5-entry-points)
6. [State Management](#6-state-management)
7. [Firebase & Services](#7-firebase--services)
8. [Layout](#8-layout)
9. [Auth Components](#9-auth-components)
10. [UI Components](#10-ui-components)
11. [Monitor (Camera)](#11-monitor-camera)
12. [Shop Components](#12-shop-components)
13. [Pages — Customer](#13-pages--customer)
14. [Pages — Admin](#14-pages--admin)
15. [Localization](#15-localization)
16. [Data flow & Patterns](#16-data-flow--patterns)

---

## 1. Tổng quan dự án

**PetNest** là nền tảng dịch vụ thú cưng tích hợp e-commerce, đặt lịch dịch vụ, và giám sát camera CCTV. Ứng dụng hỗ trợ tiếng Việt và tiếng Anh, có hệ thống thành viên tích điểm (Silver/Gold/Diamond), và tích hợp Firebase Auth cho đăng nhập Gmail + Facebook.

**URL Local:** `http://localhost:5177` (hoặc port khả dụng tiếp theo)

---

## 2. Tech stack & Dependencies

### `package.json`

```json
{
  "name": "petnest",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "test": "vitest"
  },
  "dependencies": {
    "crypto-js": "^4.2.0",
    "firebase": "^12.12.1",
    "gsap": "^3.15.0",
    "hls.js": "^1.6.16",
    "i18next": "^26.0.8",
    "react": "^19.2.5",
    "react-dom": "^19.2.5",
    "react-i18next": "^17.0.6",
    "react-router-dom": "^7.14.2",
    "zustand": "^5.0.12"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^6.0.1",
    "tailwindcss": "^3.4.19",
    "vitest": "^4.1.5",
    "@testing-library/react": "^16.3.2"
  }
}
```

---

## 3. Cấu trúc thư mục

```
PetShopProject/
├── public/
├── src/
│   ├── authListener.js          ← Firebase onAuthStateChanged bootstrap
│   ├── i18n.js                  ← i18next setup
│   ├── main.jsx                 ← React entry
│   ├── App.jsx                  ← Router config
│   ├── index.css                ← Global CSS + animations
│   ├── lib/
│   │   └── firebase.js          ← Firebase init
│   ├── services/
│   │   └── imouApi.js           ← IMOU camera API
│   ├── store/
│   │   ├── authStore.js         ← Firebase Auth + member tier
│   │   └── cartStore.js         ← Shopping cart
│   ├── components/
│   │   ├── auth/
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── OAuthButtons.jsx
│   │   ├── layout/
│   │   │   ├── Layout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── Footer.jsx
│   │   ├── ui/
│   │   │   ├── Button.jsx
│   │   │   ├── Badge.jsx
│   │   │   └── SectionTitle.jsx
│   │   ├── admin/
│   │   │   ├── AdminLayout.jsx
│   │   │   ├── AdminSidebar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── BarChart.jsx
│   │   │   ├── PieChart.jsx
│   │   │   └── DataTable.jsx
│   │   ├── home/
│   │   │   ├── Hero.jsx
│   │   │   ├── ServicesHighlight.jsx
│   │   │   ├── ShopHighlights.jsx
│   │   │   ├── Testimonials.jsx
│   │   │   └── CameraTeaser.jsx
│   │   ├── shop/
│   │   │   ├── ProductCard.jsx
│   │   │   ├── ProductFilter.jsx
│   │   │   └── CartDrawer.jsx
│   │   ├── booking/
│   │   │   └── BookingForm.jsx
│   │   └── monitor/
│   │       ├── useSimulation.js
│   │       ├── CameraCanvas.jsx
│   │       ├── ImouLivePlayer.jsx
│   │       ├── PetStatusSidebar.jsx
│   │       └── ToastContainer.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Shop.jsx
│   │   ├── ProductDetail.jsx
│   │   ├── Services.jsx
│   │   ├── Booking.jsx
│   │   ├── Monitor.jsx
│   │   ├── MyPets.jsx
│   │   ├── About.jsx
│   │   ├── Contact.jsx
│   │   ├── Profile.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Orders.jsx
│   │   └── admin/
│   │       ├── AdminDashboard.jsx
│   │       ├── AdminCustomers.jsx
│   │       ├── AdminOrders.jsx
│   │       ├── AdminBookings.jsx
│   │       ├── AdminPets.jsx
│   │       ├── AdminProducts.jsx
│   │       ├── AdminPayments.jsx
│   │       ├── AdminReports.jsx
│   │       └── AdminFeedback.jsx
│   ├── data/
│   │   ├── products.json
│   │   ├── pets.json
│   │   ├── services.json
│   │   ├── testimonials.json
│   │   ├── mockUsers.js
│   │   ├── mockOrders.js
│   │   ├── mockBookings.js
│   │   ├── mockPayments.js
│   │   ├── mockPetsAdmin.js
│   │   ├── mockReports.js
│   │   └── mockFeedbacks.js
│   └── locales/
│       ├── vi.json
│       └── en.json
├── docs/
│   └── superpowers/
│       ├── specs/
│       │   ├── 2026-04-29-auth-admin-design.md
│       │   ├── 2026-04-29-subproject-a-design.md
│       │   ├── 2026-04-30-monitor-simulation-design.md
│       │   └── 2026-05-01-firebase-auth-design.md
│       └── plans/
├── tailwind.config.js
├── vite.config.js
├── .env.local               ← Firebase credentials (không commit)
└── package.json
```

---

## 4. Cấu hình

### `tailwind.config.js`

```js
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg:         '#FFF8F6',   // nền trang chính (hồng đào nhạt)
        surface:    '#FFF0EC',   // card, sidebar
        border:     '#F0D8D0',   // viền
        accent:     '#FF7B5A',   // cam san hô (CTA, link active)
        danger:     '#E84040',
        muted:      '#A07060',   // text phụ
        foreground: '#3D1A12',   // text chính
      },
      fontFamily: {
        heading: ['"Be Vietnam Pro"', 'sans-serif'],
        body:    ['"Be Vietnam Pro"', 'sans-serif'],
        sans:    ['"Be Vietnam Pro"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
```

### `vite.config.js`

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/imou-api': {
        target: 'https://open.imoulife.com',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/imou-api/, ''),
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test-setup.js',
    globals: true,
  },
})
```

### `.env.local` (template — không commit)

```
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_ADMIN_EMAILS=admin@petnest.vn,hungdl4@gmail.com
```

---

## 5. Entry points

### `src/main.jsx`

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import './i18n'
import './authListener'   // registers Firebase onAuthStateChanged listener
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
```

### `src/App.jsx`

```jsx
import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import ProtectedRoute from './components/auth/ProtectedRoute'

// Pages
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import Services from './pages/Services'
import Booking from './pages/Booking'
import Monitor from './pages/Monitor'
import MyPets from './pages/MyPets'
import About from './pages/About'
import Contact from './pages/Contact'
import Profile from './pages/Profile'
import Login from './pages/Login'
import Register from './pages/Register'
import Orders from './pages/Orders'

// Admin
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
        <Route path="orders" element={<Orders />} />
      </Route>
    </Routes>
  )
}
```

### `src/i18n.js`

```js
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import vi from './locales/vi.json'
import en from './locales/en.json'

i18n.use(initReactI18next).init({
  resources: { vi: { translation: vi }, en: { translation: en } },
  lng: localStorage.getItem('petnest-lang') || 'vi',
  fallbackLng: 'vi',
  interpolation: { escapeValue: false },
})

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('petnest-lang', lng)
})

export default i18n
```

### `src/authListener.js`

```js
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './lib/firebase'
import { useAuthStore } from './store/authStore'

onAuthStateChanged(auth, (firebaseUser) => {
  const store = useAuthStore.getState()
  if (firebaseUser) {
    store._setUser({
      uid:          firebaseUser.uid,
      name:         firebaseUser.displayName ?? firebaseUser.email,
      email:        firebaseUser.email,
      photoURL:     firebaseUser.photoURL ?? null,
      role:         store._deriveRole(firebaseUser.email),
      registeredAt: new Date(firebaseUser.metadata.creationTime).toISOString().split('T')[0],
    })
  } else {
    store._setUser(null)
  }
  store._setLoading(false)
})
```

---

## 6. State Management

### `src/store/authStore.js`

```js
import { create } from 'zustand'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { auth, googleProvider, facebookProvider } from '../lib/firebase'

// Admin email whitelist từ .env.local
const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS ?? '')
  .split(',').map((e) => e.trim()).filter(Boolean)

function deriveRole(email) {
  return ADMIN_EMAILS.includes(email) ? 'admin' : 'customer'
}

// Tính hạng thành viên từ orders trong localStorage (theo uid)
export function getMemberTier(uid) {
  const stored = localStorage.getItem('petnest-orders')
  const allOrders = stored ? JSON.parse(stored) : []
  const cutoff = new Date()
  cutoff.setFullYear(cutoff.getFullYear() - 1)

  const annual = allOrders
    .filter((o) => o.uid === uid && o.status !== 'cancelled' && new Date(o.date ?? o.createdAt) >= cutoff)
    .reduce((sum, o) => sum + (o.total ?? 0), 0)

  if (annual >= 15_000_000) return { tier: 'diamond', label: 'Kim cương', emoji: '💎', discount: 0.15, spending: annual }
  if (annual >= 8_000_000)  return { tier: 'gold',    label: 'Vàng',      emoji: '🥇', discount: 0.10, spending: annual }
  if (annual >= 3_000_000)  return { tier: 'silver',  label: 'Bạc',       emoji: '🥈', discount: 0.05, spending: annual }
  return { tier: 'none', label: '', emoji: '', discount: 0, spending: annual }
}

function mapFirebaseError(code) {
  const map = {
    'auth/user-not-found':                           'auth.wrongCredentials',
    'auth/wrong-password':                           'auth.wrongCredentials',
    'auth/invalid-credential':                       'auth.wrongCredentials',
    'auth/email-already-in-use':                     'auth.emailTaken',
    'auth/weak-password':                            'auth.passwordTooShort',
    'auth/account-exists-with-different-credential': 'auth.oauthConflict',
    'auth/popup-closed-by-user':                     null,
    'auth/cancelled-popup-request':                  null,
  }
  return map[code] ?? 'auth.unknownError'
}

export const useAuthStore = create((set, get) => ({
  user: null,
  loading: true,

  _setUser:    (user)    => set({ user }),
  _setLoading: (loading) => set({ loading }),
  _deriveRole: deriveRole,

  async login(email, password) {
    try {
      await signInWithEmailAndPassword(auth, email, password)
      return { ok: true }
    } catch (e) {
      const key = mapFirebaseError(e.code)
      if (!key) return { ok: false, errorKey: null }
      return { ok: false, errorKey: key }
    }
  },

  async loginWithGoogle() {
    try {
      await signInWithPopup(auth, googleProvider)
      return { ok: true }
    } catch (e) {
      const key = mapFirebaseError(e.code)
      if (!key) return { ok: false, errorKey: null }
      return { ok: false, errorKey: key }
    }
  },

  async loginWithFacebook() {
    try {
      await signInWithPopup(auth, facebookProvider)
      return { ok: true }
    } catch (e) {
      const key = mapFirebaseError(e.code)
      if (!key) return { ok: false, errorKey: null }
      return { ok: false, errorKey: key }
    }
  },

  async register(name, email, password) {
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(credential.user, { displayName: name })
      set({
        user: {
          uid:          credential.user.uid,
          name,
          email:        credential.user.email,
          photoURL:     credential.user.photoURL ?? null,
          role:         deriveRole(credential.user.email),
          registeredAt: new Date().toISOString().split('T')[0],
        },
      })
      return { ok: true }
    } catch (e) {
      const key = mapFirebaseError(e.code)
      return { ok: false, errorKey: key ?? 'auth.unknownError' }
    }
  },

  logout() { signOut(auth) },

  isAdmin() { return get().user?.role === 'admin' },
}))
```

**User object shape:**
```js
{
  uid:          'firebase-uid-string',
  name:         'Nguyen Van A',
  email:        'user@gmail.com',
  photoURL:     'https://...' | null,
  role:         'customer' | 'admin',
  registeredAt: '2026-05-01',
}
```

**Member tier thresholds (chi tiêu hàng năm):**
- `none` — < 3,000,000đ
- `silver` 🥈 — ≥ 3,000,000đ → giảm 5%
- `gold` 🥇 — ≥ 8,000,000đ → giảm 10%
- `diamond` 💎 — ≥ 15,000,000đ → giảm 15%

---

### `src/store/cartStore.js`

```js
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (product) => {
        const items = get().items
        const existing = items.find((i) => i.id === product.id)
        if (existing) {
          set({ items: items.map((i) => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i) })
        } else {
          set({ items: [...items, { ...product, quantity: 1 }] })
        }
      },

      removeItem: (id) => set({ items: get().items.filter((i) => i.id !== id) }),

      updateQuantity: (id, quantity) => {
        if (quantity < 1) return get().removeItem(id)
        set({ items: get().items.map((i) => i.id === id ? { ...i, quantity } : i) })
      },

      clearCart:  () => set({ items: [] }),
      toggleCart: () => set({ isOpen: !get().isOpen }),
      total:      () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      count:      () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: 'petnest-cart' }
  )
)
```

**localStorage key:** `petnest-cart`

---

## 7. Firebase & Services

### `src/lib/firebase.js`

```js
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, FacebookAuthProvider } from 'firebase/auth'

const firebaseConfig = {
  apiKey:     import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:  import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId:      import.meta.env.VITE_FIREBASE_APP_ID,
}

export const firebaseApp      = initializeApp(firebaseConfig)
export const auth             = getAuth(firebaseApp)
export const googleProvider   = new GoogleAuthProvider()
export const facebookProvider = new FacebookAuthProvider()
```

### `src/services/imouApi.js`

Tích hợp camera IMOU qua proxy Vite (`/imou-api` → `https://open.imoulife.com`).

```js
import CryptoJS from 'crypto-js'

const APP_ID     = 'lc4c6530b08cf345e2'
const APP_SECRET = 'db8bec9bb8664a4789600ec134a668'
const CAMERA_SERIAL = '7924DAAPSFF5B7C'
const CAMERA_CODE   = 'L2F71DC5'
const BASE_URL = '/imou-api/openapi/http/api'

let _token = null
let _tokenExpiry = 0

function buildSystem(token) {
  const time = Math.floor(Date.now() / 1000)
  const sign = CryptoJS.MD5(`time=${time}&appSecret=${APP_SECRET}`).toString()
  const sys = { ver: '1.0', sign, appId: APP_ID, time, id: crypto.randomUUID() }
  if (token) sys.accessToken = token
  return sys
}

async function call(cmd, params = {}, token = null) {
  const res = await fetch(`${BASE_URL}?cmd=${cmd}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system: buildSystem(token), params }),
  })
  const text = await res.text()
  if (!text) throw new Error(`IMOU [${cmd}] empty response (HTTP ${res.status})`)
  let json
  try { json = JSON.parse(text) } catch {
    throw new Error(`IMOU [${cmd}] invalid JSON: ${text.slice(0, 200)}`)
  }
  if (json.result?.code !== '0') {
    throw new Error(`IMOU [${cmd}] ${json.result?.msg} (code: ${json.result?.code})`)
  }
  return json.params?.data ?? json.params
}

async function getToken() {
  if (_token && Date.now() / 1000 < _tokenExpiry - 60) return _token
  const data = await call('accessToken')
  _token = data.accessToken
  _tokenExpiry = data.expireTime
  return _token
}

export async function bindCamera() {
  const token = await getToken()
  await call('bindDeviceByCloudId', { deviceId: CAMERA_SERIAL, checkCode: CAMERA_CODE }, token)
}

export async function fetchDeviceList() {
  const token = await getToken()
  const data = await call('deviceBaseList', { bindingNum: 50, beginNum: 0 }, token)
  return data.deviceList ?? []
}

export async function fetchLiveStreamUrl(deviceId) {
  const token = await getToken()
  const data = await call('getLiveStreamInfo', { deviceId, streamId: 0, protocol: 2 }, token)
  return data.hls ?? data.url ?? null
}
```

---

## 8. Layout

### `src/components/layout/Layout.jsx`

```jsx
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

### `src/components/layout/Navbar.jsx`

```jsx
import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useCartStore } from '../../store/cartStore'
import { useAuthStore, getMemberTier } from '../../store/authStore'

const TIER_STYLES = {
  silver:  'bg-slate-400/20 text-slate-300 border border-slate-400/40',
  gold:    'bg-yellow-400/20 text-yellow-300 border border-yellow-400/40',
  diamond: 'bg-cyan-400/20 text-cyan-300 border border-cyan-400/40',
}

export default function Navbar() {
  const { t, i18n } = useTranslation()
  const [scrolled, setScrolled]       = useState(false)
  const [menuOpen, setMenuOpen]       = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)
  const count     = useCartStore((s) => s.count())
  const toggleCart = useCartStore((s) => s.toggleCart)
  const user    = useAuthStore((s) => s.user)
  const logout  = useAuthStore((s) => s.logout)
  const isAdmin = useAuthStore((s) => s.isAdmin)
  const navigate = useNavigate()

  const tier = user ? getMemberTier(user.id) : null

  const links = [
    { to: '/',         label: t('nav.home') },
    { to: '/shop',     label: t('nav.shop') },
    { to: '/services', label: t('nav.services') },
    { to: '/booking',  label: t('nav.booking') },
    { to: '/monitor',  label: t('nav.camera') },
    { to: '/my-pets',  label: t('nav.myPets') },
  ]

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

  function handleLogout() { logout(); setDropdownOpen(false); navigate('/') }
  function toggleLang() { i18n.changeLanguage(i18n.language === 'vi' ? 'en' : 'vi') }

  const initials = user ? user.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : ''

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-bg/90 backdrop-blur border-b border-surface' : 'bg-transparent'}`}>
      {/* ... desktop nav, cart button, user dropdown, mobile menu */}
    </nav>
  )
}
```

**Tính năng Navbar:**
- Fixed top, transparent → blur khi scroll > 20px
- Desktop: links, language toggle, cart badge, user dropdown với tier badge
- Mobile: hamburger menu
- User dropdown: Profile, Orders, Admin (nếu admin), Logout
- Cart badge hiện số lượng sản phẩm

### `src/components/layout/Footer.jsx`

4 cột: brand + tagline, nav links, contact info (địa chỉ, SĐT, email, giờ làm việc), social links (Facebook, Zalo, Instagram).

---

## 9. Auth Components

### `src/components/auth/ProtectedRoute.jsx`

```jsx
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

export default function ProtectedRoute({ children, adminOnly = false }) {
  const user    = useAuthStore((s) => s.user)
  const loading = useAuthStore((s) => s.loading)

  // Chờ Firebase restore session trước khi redirect
  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />
  return children
}
```

### `src/components/auth/OAuthButtons.jsx`

```jsx
// Google SVG icon và Facebook SVG icon (inline, không cần external dep)
export default function OAuthButtons({ onGoogle, onFacebook, loading }) {
  const { t } = useTranslation()
  return (
    <div>
      {/* OR divider */}
      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-surface px-3 text-xs text-muted">{t('auth.orContinueWith')}</span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <button onClick={onGoogle} disabled={loading} className="flex items-center justify-center gap-3 w-full border border-border bg-bg ...">
          <GoogleIcon />
          {t('auth.continueWithGoogle')}
        </button>
        <button onClick={onFacebook} disabled={loading} className="...">
          <FacebookIcon />
          {t('auth.continueWithFacebook')}
        </button>
      </div>
    </div>
  )
}
```

---

## 10. UI Components

### `src/components/ui/Button.jsx`

```jsx
export default function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  const variants = {
    primary: 'bg-accent text-bg hover:scale-105 hover:shadow-[0_0_20px_rgba(124,245,162,0.3)]',
    outline: 'border border-accent text-accent hover:bg-accent hover:text-bg',
    ghost:   'text-foreground hover:text-accent',
    danger:  'bg-danger text-white hover:opacity-90',
  }
  const sizes = {
    sm: 'px-4 py-1.5 text-sm',
    md: 'px-6 py-2.5 text-base',
    lg: 'px-8 py-3.5 text-lg',
  }
  return (
    <button className={`inline-flex items-center justify-center font-body font-medium rounded-full transition-all duration-200 ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  )
}
```

### `src/components/ui/SectionTitle.jsx`

```jsx
export default function SectionTitle({ label, title, subtitle, center = false }) {
  return (
    <div className={`mb-12 ${center ? 'text-center' : ''}`}>
      {label && <span className="font-mono text-accent text-sm tracking-widest uppercase mb-3 block">{label}</span>}
      <h2 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">{title}</h2>
      {subtitle && <p className={`text-muted text-lg max-w-xl ${center ? 'mx-auto' : ''}`}>{subtitle}</p>}
    </div>
  )
}
```

### `src/components/ui/Badge.jsx`

Variants: `accent` (text-accent), `danger` (text-danger), `muted` (text-muted). Background 10% opacity, border 30% opacity.

---

## 11. Monitor (Camera)

### `src/components/monitor/useSimulation.js`

Hook quản lý simulation 3 thú cưng qua state machine.

```js
// 3 pets mặc định
const PETS_DEF = [
  { id: 'mochi', name: 'Mochi',    emoji: '🐱', color: '#7CF5A2', room: 'grooming', species: 'Mèo Anh lông ngắn' },
  { id: 'buddy', name: 'Buddy',    emoji: '🐶', color: '#FF6B6B', room: 'hotel',    species: 'Chó Golden Retriever' },
  { id: 'snow',  name: 'Snowball', emoji: '🐰', color: '#A78BFA', room: 'waiting',  species: 'Thỏ trắng' },
]

// State machines theo phòng
export const ROOM_STATES = {
  grooming: [
    { state: 'waiting', duration: 30,  mood: 'relaxing',      label: 'Đang chờ' },
    { state: 'bathing', duration: 90,  mood: 'being_groomed', label: 'Đang tắm' },
    { state: 'drying',  duration: 60,  mood: 'being_groomed', label: 'Đang sấy' },
    { state: 'done',    duration: 20,  mood: 'just_done',     label: 'Hoàn thành' },
  ],
  hotel: [
    { state: 'sleeping', duration: 120, mood: 'sleeping', label: 'Đang ngủ' },
    { state: 'waking',   duration: 10,  mood: 'happy',    label: 'Thức dậy' },
    { state: 'eating',   duration: 45,  mood: 'happy',    label: 'Đang ăn' },
    { state: 'playing',  duration: 60,  mood: 'happy',    label: 'Đang chơi' },
  ],
  waiting: [
    { state: 'sitting',        duration: 30, mood: 'relaxing', label: 'Đang ngồi' },
    { state: 'looking_around', duration: 15, mood: 'relaxing', label: 'Nhìn xung quanh' },
    { state: 'lying_down',     duration: 45, mood: 'sleeping', label: 'Nằm nghỉ' },
  ],
}

export const MOOD_MAP = {
  relaxing:      { emoji: '😌', label: 'Thư giãn' },
  being_groomed: { emoji: '🥰', label: 'Đang được chăm sóc' },
  just_done:     { emoji: '🎉', label: 'Vừa xong dịch vụ' },
  sleeping:      { emoji: '😴', label: 'Đang ngủ' },
  happy:         { emoji: '😊', label: 'Vui vẻ' },
}
```

**Intervals:**
- **1s** — Main tick, đếm ngược `stateTimer`, chuyển state khi hết giờ
- **5s** — Cập nhật `temp` (±0.4°C, clamp 23–26°C) và `activity` (% pet đang hoạt động)
- **8s** — Cập nhật `humidity` (±2%, clamp 50–65%)

**Pattern quan trọng — petsRef:**
```js
const petsRef = useRef([])
useEffect(() => { petsRef.current = pets }, [pets])
// Interval 5s đọc petsRef.current trực tiếp thay vì lồng setMetrics trong setPets
```

**Returns:** `{ pets, metrics, feed, toasts, dismissToast }`

---

### `src/components/monitor/CameraCanvas.jsx`

Canvas 640×360, `requestAnimationFrame`, CCTV aesthetic.

**Props:** `{ roomId, roomLabel, pets }`

**Drawing pipeline:**
1. `drawBackground(ctx, W, H)` — wall gradient + floor gradient + grid lines
2. `drawGroomingProps` / `drawHotelProps` / `drawWaitingProps` — room props (bàn grooming, giường, ghế chờ)
3. `drawPet(ctx, pet, pos, frame)` — emoji + state FX (💧 bathing, zzz sleeping, ✨ done, trail playing)
4. `drawHUD(ctx, W, H, roomLabel, time, frame)` — scanlines + vignette + REC blink + timestamp

**Pet positions:**
```js
const PET_TARGETS = {
  grooming: { waiting: [0.45, 0.75], bathing: [0.50, 0.50], ... },
  hotel:    { sleeping: [0.27, 0.60], eating: [0.72, 0.63], ... },
  waiting:  { sitting: [0.28, 0.57], lying_down: [0.50, 0.74], ... },
}
// Interpolation: pos.x += (tx - pos.x) * 0.015 (smooth lerp)
```

---

### `src/components/monitor/PetStatusSidebar.jsx`

**Props:** `{ pets, metrics, feed }`

Hiển thị:
- Pet cards: emoji, tên, species, state badge (màu = pet.color), progress bar, mood
- Health metrics: 🌡️ temp, 💧 humidity, ⚡ activity (bar chart inline)
- Activity feed: max 8 entries, scrollable

---

### `src/components/monitor/ImouLivePlayer.jsx`

HLS video player cho camera IMOU thật.

**Flow:** `bindCamera()` → `fetchDeviceList()` → `setSelectedId(list[0])` → `fetchLiveStreamUrl(id)` → `Hls.loadSource(url)`

**States:** `idle` → `binding` → `loading` → `playing` / `error`

**Fallback:** Manual URL input khi auto-connect thất bại.

---

### `src/components/monitor/ToastContainer.jsx`

```jsx
export default function ToastContainer({ toasts, onDismiss }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />)}
    </div>
  )
}

function Toast({ toast, onDismiss }) {
  useEffect(() => {
    const t = setTimeout(() => onDismiss(toast.id), 4000)
    return () => clearTimeout(t)
  }, [toast.id, onDismiss])
  // animation: slideIn 0.3s ease-out forwards (defined in index.css)
}
```

### `src/pages/Monitor.jsx`

```jsx
const ROOMS = [
  { id: 'grooming', label: 'Grooming Room · Cam 1' },
  { id: 'hotel',    label: 'Pet Hotel · Cam 2' },
  { id: 'waiting',  label: 'Waiting Area · Cam 3' },
]

export default function Monitor() {
  const [mode, setMode] = useState('simulation')  // 'simulation' | 'live'
  const { pets, metrics, feed, toasts, dismissToast } = useSimulation()

  return (
    // mode=simulation: 3 CameraCanvas (1 per room)
    // mode=live: ImouLivePlayer
    // Sidebar: PetStatusSidebar (luôn hiện)
    // ToastContainer: fixed bottom-right
  )
}
```

---

## 12. Shop Components

### `src/components/shop/ProductCard.jsx`

**Props:** `{ product }`

Product data shape:
```js
{
  id, name, name_en, price, originalPrice?,
  image,   // URL (placehold.co hoặc thật)
  category: 'food' | 'accessories' | 'grooming' | 'medicine',
  pet:      'dog' | 'cat' | 'other' | 'both',
  badge?:   'Mới' | 'Giảm giá' | 'Bán chạy',
  rating, reviews, inStock
}
```

Click vào card → navigate `/shop/:id`. Nút "Thêm vào giỏ" → `addItem(product)` + `toggleCart()`.

### `src/components/shop/ProductFilter.jsx`

**Props:** `{ filters, onChange }`

```js
filters = { category: '', pet: '', sort: 'newest' }
```

Filter bằng radio buttons (category, pet/species) + select (sort: newest/popular/price-asc/price-desc).

### `src/components/shop/CartDrawer.jsx`

Slide-out drawer từ phải. 3 states:
1. **Cart items** — list sản phẩm, quantity ±, remove, tổng tiền + discount badge
2. **Delivery form** — name, phone, address → tạo order trong localStorage
3. **Success** — link tới /orders

**Order object khi checkout:**
```js
{
  id: 'ORD-{timestamp}',
  uid: user.uid,          // Firebase UID (sau migration)
  customerId: user.id,    // legacy (vẫn giữ để backward compat)
  guest: false,
  customerName, guestPhone, guestAddress,
  type: 'shop',
  items: [{ name, qty, price }],
  subtotal, discount, total,
  status: 'pending',
  paymentMethod: 'COD',
  date: 'YYYY-MM-DD',
  createdAt: ISO string,
}
```

**localStorage key:** `petnest-orders`

---

## 13. Pages — Customer

### `src/pages/Login.jsx`

```jsx
// Email + password form (async)
// + OAuthButtons (Google, Facebook)
// Bỏ demo credentials
// Loading spinner trong button
// Error messages từ i18n keys
```

### `src/pages/Register.jsx`

```jsx
// 4 fields: name, email, password, confirm
// + OAuthButtons
// Validation: password match, min 6 chars
// Error từ Firebase mapped qua i18n
```

### `src/pages/Profile.jsx`

```jsx
// User card: photoURL (nếu OAuth) hoặc initials avatar
// Tier card: tier label, emoji, discount, annual spending, progress bar
// Tier legend: all 4 tiers
```

### `src/pages/Shop.jsx`

```jsx
export default function Shop() {
  const [filters, setFilters] = useState({ category: '', pet: '', sort: 'newest' })
  const filtered = useMemo(() => {
    let list = [...products]
    if (filters.category) list = list.filter((p) => p.category === filters.category)
    if (filters.pet) list = list.filter((p) => p.pet === filters.pet || p.pet === 'both')
    if (filters.sort === 'price-asc')  list.sort((a, b) => a.price - b.price)
    if (filters.sort === 'price-desc') list.sort((a, b) => b.price - a.price)
    if (filters.sort === 'popular')    list.sort((a, b) => b.reviews - a.reviews)
    return list
  }, [filters])
  // Layout: ProductFilter sidebar + product grid
}
```

### Các trang khác

| Page | Mô tả |
|------|-------|
| `Home.jsx` | Compose Hero + ServicesHighlight + ShopHighlights + Testimonials + CameraTeaser |
| `ProductDetail.jsx` | Chi tiết sản phẩm, related products, add to cart |
| `Services.jsx` | Danh sách dịch vụ (grooming, hotel, vet, training) |
| `Booking.jsx` | Wrapper cho BookingForm multi-step |
| `MyPets.jsx` | Quản lý pet profiles người dùng (protected) |
| `About.jsx` | Câu chuyện PetNest, team, stats |
| `Contact.jsx` | Form liên hệ + gửi feedback |
| `Orders.jsx` | Tab Orders + Bookings, đọc từ localStorage |

---

## 14. Pages — Admin

Tất cả admin routes được bọc trong `<ProtectedRoute adminOnly>`.

| Page | Chức năng chính |
|------|----------------|
| `AdminDashboard.jsx` | Stats overview + BarChart + PieChart |
| `AdminCustomers.jsx` | Danh sách khách hàng, modal xem pets |
| `AdminOrders.jsx` | Quản lý orders, filter theo status |
| `AdminBookings.jsx` | Booking list/calendar view, cập nhật status |
| `AdminPets.jsx` | Directory thú cưng, medical history modal |
| `AdminProducts.jsx` | CRUD sản phẩm với form modal |
| `AdminPayments.jsx` | Thanh toán theo phương thức, refund requests |
| `AdminReports.jsx` | Analytics với export CSV |
| `AdminFeedback.jsx` | Feedback khách hàng, filter, xóa |

**Data source:** Tất cả admin pages đọc từ `src/data/mock*.js` files.

---

## 15. Localization

**File:** `src/locales/vi.json` và `src/locales/en.json`

**Namespace keys (top-level):**

```
nav, hero, services, shop, product, cart, booking, monitor,
sidebar, footer, auth, profile, orders, contact, about,
myPets, common, admin
```

**Keys quan trọng — auth:**
```json
{
  "auth": {
    "loginTitle":            "Đăng nhập tài khoản",
    "registerTitle":         "Tạo tài khoản mới",
    "orContinueWith":        "Hoặc tiếp tục với",
    "continueWithGoogle":    "Tiếp tục với Google",
    "continueWithFacebook":  "Tiếp tục với Facebook",
    "wrongCredentials":      "Email hoặc mật khẩu không đúng.",
    "emailTaken":            "Email này đã được đăng ký.",
    "passwordTooShort":      "Mật khẩu phải có ít nhất 6 ký tự.",
    "passwordMismatch":      "Mật khẩu xác nhận không khớp.",
    "oauthConflict":         "Email này đã được đăng ký theo cách khác...",
    "unknownError":          "Đã có lỗi xảy ra. Vui lòng thử lại."
  }
}
```

**Language toggle:** `i18n.changeLanguage('en' | 'vi')` → lưu vào `localStorage['petnest-lang']`

---

## 16. Data flow & Patterns

### localStorage keys

| Key | Dữ liệu |
|-----|---------|
| `petnest-cart` | Cart items (Zustand persist) |
| `petnest-orders` | Orders từ checkout (`[{ uid, id, items, total, status, ... }]`) |
| `petnest-bookings` | Bookings từ BookingForm |
| `petnest-lang` | `'vi'` hoặc `'en'` |

> **Note:** `petnest-auth` và `petnest-registered-users` từ mock auth cũ đã bị xóa. Session hiện do Firebase quản lý.

### Firebase Auth flow

```
App load → main.jsx import authListener.js
         → onAuthStateChanged registers
         → loading = true (ProtectedRoute hiển thị spinner)
         → Firebase restore session
         → _setUser(user) / _setUser(null)
         → _setLoading(false)
         → ProtectedRoute redirect nếu cần
```

### petsRef pattern (tránh stale closure trong animation)

```js
// Trong useSimulation.js:
const petsRef = useRef([])
useEffect(() => { petsRef.current = pets }, [pets])

// Interval đọc petsRef.current thay vì đóng closure trên pets
// → không cần thêm [pets] vào dependency array
// → không restart interval khi pets thay đổi
```

### Member tier & Order linking

Sau khi tích hợp Firebase, orders được tạo với `uid` (Firebase UID string):
```js
const order = { uid: user.uid, ... }
```
`getMemberTier(uid)` lọc orders theo `o.uid === uid`.

---

*File này được tạo tự động từ source code tại commit `a361cb1`.*
