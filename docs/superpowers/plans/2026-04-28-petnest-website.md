# PetNest Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full dark-theme pet shop website (PetNest) with React + Vite including shop, booking, camera monitor, and pet dashboard.

**Architecture:** Single-page app with React Router for routing, Zustand for cart state, mock JSON data for all content, Canvas API for camera simulation, GSAP for scroll animations.

**Tech Stack:** React 18, Vite, React Router DOM, Tailwind CSS, GSAP, Zustand, Vitest + React Testing Library

---

## File Structure

```
D:/ClaudeCode/PetShopProject/
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── package.json
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── data/
│   │   ├── products.json
│   │   ├── pets.json
│   │   ├── services.json
│   │   └── testimonials.json
│   ├── store/
│   │   └── cartStore.js
│   ├── hooks/
│   │   └── useScrollReveal.js
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   └── Layout.jsx
│   │   ├── ui/
│   │   │   ├── Button.jsx
│   │   │   ├── Badge.jsx
│   │   │   └── SectionTitle.jsx
│   │   ├── home/
│   │   │   ├── Hero.jsx
│   │   │   ├── ServicesHighlight.jsx
│   │   │   ├── CameraTeaser.jsx
│   │   │   ├── ShopHighlights.jsx
│   │   │   └── Testimonials.jsx
│   │   ├── shop/
│   │   │   ├── ProductCard.jsx
│   │   │   ├── ProductFilter.jsx
│   │   │   └── CartDrawer.jsx
│   │   ├── monitor/
│   │   │   ├── CameraCanvas.jsx
│   │   │   └── PetStatusSidebar.jsx
│   │   └── booking/
│   │       └── BookingForm.jsx
│   └── pages/
│       ├── Home.jsx
│       ├── Shop.jsx
│       ├── ProductDetail.jsx
│       ├── Services.jsx
│       ├── Booking.jsx
│       ├── Monitor.jsx
│       ├── MyPets.jsx
│       ├── About.jsx
│       └── Contact.jsx
```

---

### Task 1: Project Setup

**Files:**
- Create: `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `index.html`

- [ ] **Step 1: Scaffold project**

```bash
cd D:/ClaudeCode/PetShopProject
npm create vite@latest . -- --template react
```

- [ ] **Step 2: Install dependencies**

```bash
npm install
npm install react-router-dom zustand gsap
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom @vitejs/plugin-react
```

- [ ] **Step 3: Configure `tailwind.config.js`**

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0A0A0F',
        surface: '#13131A',
        accent: '#7CF5A2',
        danger: '#FF6B6B',
        muted: '#555566',
        foreground: '#F0F0F0',
      },
      fontFamily: {
        heading: ['"Cabinet Grotesk"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
```

- [ ] **Step 4: Configure `vite.config.js`**

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test-setup.js',
    globals: true,
  },
})
```

- [ ] **Step 5: Create `src/test-setup.js`**

```js
import '@testing-library/jest-dom'
```

- [ ] **Step 6: Commit**

```bash
git init
git add .
git commit -m "chore: scaffold React+Vite project with Tailwind and dependencies"
```

---

### Task 2: Global Styles & Fonts

**Files:**
- Modify: `src/index.css`
- Modify: `index.html`

- [ ] **Step 1: Add Google Fonts to `index.html`**

```html
<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/paw.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PetNest — Cửa hàng thú cưng cao cấp</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 2: Write `src/index.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@700,800,900&display=swap');

@layer base {
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    @apply bg-bg text-foreground font-body;
    -webkit-font-smoothing: antialiased;
  }
  h1, h2, h3, h4 { @apply font-heading; }
}

@layer utilities {
  .glow-accent {
    box-shadow: 0 0 20px rgba(124, 245, 162, 0.3);
  }
  .glow-accent-lg {
    box-shadow: 0 0 40px rgba(124, 245, 162, 0.2);
  }
  .card-hover {
    @apply transition-all duration-300 hover:-translate-y-1 hover:glow-accent;
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "style: global CSS, fonts, Tailwind theme"
```

---

### Task 3: Mock Data

**Files:**
- Create: `src/data/products.json`
- Create: `src/data/pets.json`
- Create: `src/data/services.json`
- Create: `src/data/testimonials.json`

- [ ] **Step 1: Create `src/data/products.json`**

```json
[
  {
    "id": "p1",
    "name": "Thức ăn Royal Canin cho mèo",
    "category": "food",
    "pet": "cat",
    "price": 320000,
    "originalPrice": 380000,
    "badge": "Bán chạy",
    "rating": 4.8,
    "reviews": 142,
    "image": "https://placehold.co/400x400/13131A/7CF5A2?text=Royal+Canin",
    "description": "Thức ăn hạt cao cấp dành riêng cho mèo trưởng thành, giàu protein và dưỡng chất thiết yếu.",
    "inStock": true
  },
  {
    "id": "p2",
    "name": "Vòng cổ da bò cho chó",
    "category": "accessories",
    "pet": "dog",
    "price": 150000,
    "originalPrice": null,
    "badge": "Mới",
    "rating": 4.5,
    "reviews": 38,
    "image": "https://placehold.co/400x400/13131A/7CF5A2?text=Dog+Collar",
    "description": "Vòng cổ da bò thật, bền đẹp, có thể điều chỉnh kích thước phù hợp mọi giống chó.",
    "inStock": true
  },
  {
    "id": "p3",
    "name": "Chuồng lưới inox cho thỏ",
    "category": "accessories",
    "pet": "other",
    "price": 450000,
    "originalPrice": 550000,
    "badge": "Giảm giá",
    "rating": 4.3,
    "reviews": 21,
    "image": "https://placehold.co/400x400/13131A/7CF5A2?text=Rabbit+Cage",
    "description": "Chuồng inox cao cấp, thoáng khí, dễ vệ sinh, phù hợp cho thỏ và các thú nhỏ.",
    "inStock": true
  },
  {
    "id": "p4",
    "name": "Sữa tắm cho chó mèo Bio",
    "category": "grooming",
    "pet": "both",
    "price": 85000,
    "originalPrice": null,
    "badge": null,
    "rating": 4.6,
    "reviews": 89,
    "image": "https://placehold.co/400x400/13131A/7CF5A2?text=Pet+Shampoo",
    "description": "Sữa tắm chiết xuất tự nhiên, không kích ứng da, giúp lông bóng mượt và thơm lâu.",
    "inStock": true
  },
  {
    "id": "p5",
    "name": "Pate Whiskas cho mèo con",
    "category": "food",
    "pet": "cat",
    "price": 25000,
    "originalPrice": null,
    "badge": "Mới",
    "rating": 4.7,
    "reviews": 203,
    "image": "https://placehold.co/400x400/13131A/7CF5A2?text=Pate+Whiskas",
    "description": "Pate mềm giàu dinh dưỡng cho mèo con từ 2-12 tháng tuổi.",
    "inStock": true
  },
  {
    "id": "p6",
    "name": "Thuốc nhỏ gáy Frontline chó",
    "category": "medicine",
    "pet": "dog",
    "price": 120000,
    "originalPrice": 140000,
    "badge": "Giảm giá",
    "rating": 4.9,
    "reviews": 311,
    "image": "https://placehold.co/400x400/13131A/7CF5A2?text=Frontline",
    "description": "Phòng và trị ve, bọ chét hiệu quả trong 1 tháng. An toàn cho chó từ 2kg trở lên.",
    "inStock": true
  },
  {
    "id": "p7",
    "name": "Đồ chơi cần câu mèo",
    "category": "accessories",
    "pet": "cat",
    "price": 45000,
    "originalPrice": null,
    "badge": null,
    "rating": 4.4,
    "reviews": 67,
    "image": "https://placehold.co/400x400/13131A/7CF5A2?text=Cat+Toy",
    "description": "Cần câu mèo dài 60cm, lông vũ thay thế được, giúp mèo vận động và giảm stress.",
    "inStock": true
  },
  {
    "id": "p8",
    "name": "Thức ăn Pedigree cho chó lớn",
    "category": "food",
    "pet": "dog",
    "price": 285000,
    "originalPrice": 320000,
    "badge": "Bán chạy",
    "rating": 4.6,
    "reviews": 178,
    "image": "https://placehold.co/400x400/13131A/7CF5A2?text=Pedigree",
    "description": "Thức ăn khô cân bằng dinh dưỡng cho chó lớn trên 25kg, giúp xương chắc và cơ bắp khỏe.",
    "inStock": false
  }
]
```

- [ ] **Step 2: Create `src/data/pets.json`**

```json
[
  {
    "id": "pet1",
    "name": "Mochi",
    "species": "Mèo Anh lông ngắn",
    "age": "2 tuổi",
    "weight": "4.2kg",
    "avatar": "https://placehold.co/100x100/13131A/7CF5A2?text=Mochi",
    "notes": "Dị ứng hải sản",
    "vaccineDate": "2026-05-05",
    "services": [
      { "date": "20/04/2026", "service": "Grooming", "staff": "Minh", "status": "done" },
      { "date": "25/04/2026", "service": "Hotel (2 đêm)", "staff": "—", "status": "ongoing" }
    ]
  },
  {
    "id": "pet2",
    "name": "Buddy",
    "species": "Chó Golden Retriever",
    "age": "3 tuổi",
    "weight": "28kg",
    "avatar": "https://placehold.co/100x100/13131A/FF6B6B?text=Buddy",
    "notes": "Sợ tiếng ồn lớn",
    "vaccineDate": "2026-06-15",
    "services": [
      { "date": "15/04/2026", "service": "Tắm & Cắt tỉa", "staff": "Lan", "status": "done" }
    ]
  }
]
```

- [ ] **Step 3: Create `src/data/services.json`**

```json
[
  {
    "id": "grooming",
    "icon": "🛁",
    "name": "Grooming",
    "tagline": "Làm đẹp chuyên nghiệp",
    "description": "Tắm gội, cắt tỉa, vệ sinh tai mắt bởi đội ngũ groomer được chứng nhận.",
    "price": "Từ 150,000đ",
    "duration": "60–120 phút",
    "features": ["Tắm + sấy lông", "Cắt móng", "Vệ sinh tai", "Nước hoa thú cưng"]
  },
  {
    "id": "hotel",
    "icon": "🏨",
    "name": "Pet Hotel",
    "tagline": "Nghỉ dưỡng 5 sao",
    "description": "Phòng nghỉ riêng biệt, ăn uống đúng giờ, vui chơi có người giám sát 24/7.",
    "price": "Từ 250,000đ/đêm",
    "duration": "Tối thiểu 1 đêm",
    "features": ["Phòng riêng thoáng mát", "Camera giám sát", "Bữa ăn theo yêu cầu", "Vui chơi buổi chiều"]
  },
  {
    "id": "vet",
    "icon": "🩺",
    "name": "Thú Y",
    "tagline": "Chăm sóc sức khỏe",
    "description": "Khám tổng quát, tiêm vaccine, tư vấn dinh dưỡng bởi bác sĩ thú y có kinh nghiệm.",
    "price": "Từ 100,000đ",
    "duration": "30–60 phút",
    "features": ["Khám tổng quát", "Tiêm vaccine", "Xét nghiệm cơ bản", "Tư vấn dinh dưỡng"]
  }
]
```

- [ ] **Step 4: Create `src/data/testimonials.json`**

```json
[
  { "id": 1, "name": "Chị Hà Linh", "pet": "Mèo Mochi", "avatar": "HL", "text": "PetNest grooming xịn lắm, lần nào Mochi về cũng thơm và đẹp hơn. Camera giám sát giúp mình yên tâm khi đi làm!", "rating": 5 },
  { "id": 2, "name": "Anh Tuấn Anh", "pet": "Chó Buddy", "avatar": "TA", "text": "Dịch vụ hotel rất chu đáo. Nhân viên báo cáo tình trạng Buddy hàng ngày qua app. Mình sẽ quay lại!", "rating": 5 },
  { "id": 3, "name": "Chị Minh Châu", "pet": "Thỏ Snowball", "avatar": "MC", "text": "Bác sĩ thú y tư vấn rất tận tâm, giải thích cặn kẽ về chế độ dinh dưỡng cho thỏ. Highly recommend!", "rating": 5 },
  { "id": 4, "name": "Anh Đức Khoa", "pet": "Chó Shiba", "avatar": "ĐK", "text": "Shop đa dạng sản phẩm, giao hàng nhanh. Đặt lịch online tiện hơn hẳn, không cần gọi điện nữa.", "rating": 4 },
  { "id": 5, "name": "Chị Thu Hương", "pet": "Mèo Persian", "avatar": "TH", "text": "UI website đẹp, tìm sản phẩm dễ dàng. Camera live feed là tính năng mình thích nhất của PetNest!", "rating": 5 }
]
```

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: add mock data for products, pets, services, testimonials"
```

---

### Task 4: Cart Store (Zustand)

**Files:**
- Create: `src/store/cartStore.js`
- Create: `src/store/cartStore.test.js`

- [ ] **Step 1: Write failing test**

```js
// src/store/cartStore.test.js
import { describe, it, expect, beforeEach } from 'vitest'
import { useCartStore } from './cartStore'
import { act } from '@testing-library/react'

beforeEach(() => {
  useCartStore.setState({ items: [] })
})

describe('cartStore', () => {
  it('adds item to cart', () => {
    act(() => useCartStore.getState().addItem({ id: 'p1', name: 'Test', price: 100000 }))
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0].quantity).toBe(1)
  })

  it('increments quantity for existing item', () => {
    act(() => {
      useCartStore.getState().addItem({ id: 'p1', name: 'Test', price: 100000 })
      useCartStore.getState().addItem({ id: 'p1', name: 'Test', price: 100000 })
    })
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0].quantity).toBe(2)
  })

  it('removes item from cart', () => {
    act(() => {
      useCartStore.getState().addItem({ id: 'p1', name: 'Test', price: 100000 })
      useCartStore.getState().removeItem('p1')
    })
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('calculates total correctly', () => {
    act(() => {
      useCartStore.getState().addItem({ id: 'p1', name: 'A', price: 100000 })
      useCartStore.getState().addItem({ id: 'p2', name: 'B', price: 200000 })
    })
    expect(useCartStore.getState().total()).toBe(300000)
  })
})
```

- [ ] **Step 2: Run test — expect FAIL**

```bash
npx vitest run src/store/cartStore.test.js
```

- [ ] **Step 3: Implement `src/store/cartStore.js`**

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

      clearCart: () => set({ items: [] }),

      toggleCart: () => set({ isOpen: !get().isOpen }),

      total: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      count: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: 'petnest-cart' }
  )
)
```

- [ ] **Step 4: Run test — expect PASS**

```bash
npx vitest run src/store/cartStore.test.js
```

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: cart store with Zustand + persist, tests passing"
```

---

### Task 5: UI Components (Button, Badge, SectionTitle)

**Files:**
- Create: `src/components/ui/Button.jsx`
- Create: `src/components/ui/Badge.jsx`
- Create: `src/components/ui/SectionTitle.jsx`

- [ ] **Step 1: Create `src/components/ui/Button.jsx`**

```jsx
export default function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  const base = 'inline-flex items-center justify-center font-body font-medium rounded-full transition-all duration-200 cursor-pointer'
  const variants = {
    primary: 'bg-accent text-bg hover:glow-accent hover:scale-105',
    outline: 'border border-accent text-accent hover:bg-accent hover:text-bg',
    ghost: 'text-foreground hover:text-accent',
    danger: 'bg-danger text-white hover:opacity-90',
  }
  const sizes = {
    sm: 'px-4 py-1.5 text-sm',
    md: 'px-6 py-2.5 text-base',
    lg: 'px-8 py-3.5 text-lg',
  }
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  )
}
```

- [ ] **Step 2: Create `src/components/ui/Badge.jsx`**

```jsx
export default function Badge({ children, variant = 'accent' }) {
  const variants = {
    accent: 'bg-accent/20 text-accent border-accent/30',
    danger: 'bg-danger/20 text-danger border-danger/30',
    muted: 'bg-muted/20 text-muted border-muted/30',
  }
  return (
    <span className={`font-mono text-xs px-2 py-0.5 rounded-full border ${variants[variant]}`}>
      {children}
    </span>
  )
}
```

- [ ] **Step 3: Create `src/components/ui/SectionTitle.jsx`**

```jsx
export default function SectionTitle({ label, title, subtitle, center = false }) {
  return (
    <div className={`mb-12 ${center ? 'text-center' : ''}`}>
      {label && (
        <span className="font-mono text-accent text-sm tracking-widest uppercase mb-3 block">
          {label}
        </span>
      )}
      <h2 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
        {title}
      </h2>
      {subtitle && <p className="text-muted text-lg max-w-xl">{subtitle}</p>}
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: reusable UI components Button, Badge, SectionTitle"
```

---

### Task 6: Layout (Navbar, Footer, Layout)

**Files:**
- Create: `src/components/layout/Navbar.jsx`
- Create: `src/components/layout/Footer.jsx`
- Create: `src/components/layout/Layout.jsx`
- Modify: `src/main.jsx`
- Modify: `src/App.jsx`

- [ ] **Step 1: Create `src/components/layout/Navbar.jsx`**

```jsx
import { useState, useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useCartStore } from '../../store/cartStore'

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
  const count = useCartStore((s) => s.count())
  const toggleCart = useCartStore((s) => s.toggleCart)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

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
        </div>
      )}
    </nav>
  )
}
```

- [ ] **Step 2: Create `src/components/layout/Footer.jsx`**

```jsx
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-surface border-t border-white/5 mt-20">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <div className="font-heading text-2xl font-bold text-accent mb-3">🐾 PetNest</div>
          <p className="text-muted text-sm leading-relaxed max-w-sm">
            Cửa hàng thú cưng cao cấp — Nơi mỗi thú cưng đều được yêu thương và chăm sóc tận tình.
          </p>
          <div className="flex gap-4 mt-6">
            {['Facebook', 'Zalo', 'Instagram'].map((s) => (
              <a key={s} href="#" className="font-mono text-xs text-muted hover:text-accent transition-colors border border-muted/30 px-3 py-1.5 rounded-full">
                {s}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-heading font-semibold text-foreground mb-4">Điều hướng</h4>
          <div className="flex flex-col gap-2">
            {[['/', 'Trang chủ'], ['/shop', 'Shop'], ['/services', 'Dịch vụ'], ['/booking', 'Đặt lịch'], ['/monitor', 'Camera'], ['/about', 'Về chúng tôi']].map(([to, label]) => (
              <Link key={to} to={to} className="text-muted text-sm hover:text-accent transition-colors">{label}</Link>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-heading font-semibold text-foreground mb-4">Liên hệ</h4>
          <div className="flex flex-col gap-2 text-muted text-sm">
            <p>📍 123 Đường Nguyễn Huệ, Q1, TP.HCM</p>
            <p>📞 <a href="tel:0901234567" className="hover:text-accent">0901 234 567</a></p>
            <p>✉️ <a href="mailto:hello@petnest.vn" className="hover:text-accent">hello@petnest.vn</a></p>
            <p className="mt-2 font-mono text-xs">Mở cửa: 8:00 – 20:00 hàng ngày</p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/5 px-6 py-4 text-center text-muted text-xs">
        © 2026 PetNest. All rights reserved.
      </div>
    </footer>
  )
}
```

- [ ] **Step 3: Create `src/components/layout/Layout.jsx`**

```jsx
import Navbar from './Navbar'
import Footer from './Footer'
import CartDrawer from '../shop/CartDrawer'

export default function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main className="pt-16">{children}</main>
      <Footer />
      <CartDrawer />
    </>
  )
}
```

- [ ] **Step 4: Update `src/main.jsx`**

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
```

- [ ] **Step 5: Create placeholder `src/App.jsx`** (routes wired in Task 16)

```jsx
import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import Services from './pages/Services'
import Booking from './pages/Booking'
import Monitor from './pages/Monitor'
import MyPets from './pages/MyPets'
import About from './pages/About'
import Contact from './pages/Contact'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/shop/:productId" element={<ProductDetail />} />
        <Route path="/services" element={<Services />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/monitor" element={<Monitor />} />
        <Route path="/my-pets" element={<MyPets />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </Layout>
  )
}
```

- [ ] **Step 6: Create stub pages** so app compiles. Create each file with just `export default function PageName() { return <div className="min-h-screen p-20 text-foreground">PageName</div> }` for: Home, Shop, ProductDetail, Services, Booking, Monitor, MyPets, About, Contact.

- [ ] **Step 7: Run dev server — verify no errors**

```bash
npm run dev
```
Open http://localhost:5173 — should see navbar + stub content.

- [ ] **Step 8: Commit**

```bash
git add .
git commit -m "feat: routing, layout, navbar, footer skeleton"
```

---

### Task 7: Cart Drawer Component

**Files:**
- Create: `src/components/shop/CartDrawer.jsx`

- [ ] **Step 1: Create `src/components/shop/CartDrawer.jsx`**

```jsx
import { useCartStore } from '../../store/cartStore'
import Button from '../ui/Button'

function formatPrice(p) {
  return p.toLocaleString('vi-VN') + 'đ'
}

export default function CartDrawer() {
  const { items, isOpen, toggleCart, removeItem, updateQuantity, total } = useCartStore()

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/60 z-40" onClick={toggleCart} />}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-surface z-50 flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <h2 className="font-heading text-xl font-bold">Giỏ hàng</h2>
          <button onClick={toggleCart} className="text-muted hover:text-foreground">✕</button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-muted">
            <div className="text-center">
              <div className="text-5xl mb-4">🛒</div>
              <p>Giỏ hàng trống</p>
            </div>
          </div>
        ) : (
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
        )}

        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-white/10">
            <div className="flex justify-between text-foreground font-heading text-lg font-bold mb-4">
              <span>Tổng cộng</span>
              <span className="text-accent">{formatPrice(total())}</span>
            </div>
            <Button className="w-full" size="lg">Thanh toán (COD)</Button>
          </div>
        )}
      </div>
    </>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add .
git commit -m "feat: slide-in cart drawer"
```

---

### Task 8: Product Card Component

**Files:**
- Create: `src/components/shop/ProductCard.jsx`

- [ ] **Step 1: Create `src/components/shop/ProductCard.jsx`**

```jsx
import { Link } from 'react-router-dom'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { useCartStore } from '../../store/cartStore'

function formatPrice(p) {
  return p.toLocaleString('vi-VN') + 'đ'
}

const badgeVariant = (b) => {
  if (b === 'Giảm giá') return 'danger'
  if (b === 'Mới') return 'accent'
  return 'muted'
}

export default function ProductCard({ product }) {
  const addItem = useCartStore((s) => s.addItem)
  const toggleCart = useCartStore((s) => s.toggleCart)

  const handleAdd = (e) => {
    e.preventDefault()
    addItem(product)
    toggleCart()
  }

  return (
    <Link to={`/shop/${product.id}`} className="group bg-surface rounded-2xl overflow-hidden border border-white/5 hover:border-accent/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(124,245,162,0.1)] block">
      <div className="relative overflow-hidden aspect-square">
        <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        {product.badge && (
          <div className="absolute top-3 left-3">
            <Badge variant={badgeVariant(product.badge)}>{product.badge}</Badge>
          </div>
        )}
        {!product.inStock && (
          <div className="absolute inset-0 bg-bg/70 flex items-center justify-center">
            <span className="font-mono text-muted text-sm">Hết hàng</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-medium text-foreground text-sm leading-snug mb-2 line-clamp-2">{product.name}</h3>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-accent font-mono font-semibold">{formatPrice(product.price)}</span>
          {product.originalPrice && (
            <span className="text-muted text-xs line-through">{formatPrice(product.originalPrice)}</span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted text-xs">⭐ {product.rating} ({product.reviews})</span>
          {product.inStock && (
            <Button size="sm" onClick={handleAdd}>+ Thêm</Button>
          )}
        </div>
      </div>
    </Link>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add .
git commit -m "feat: ProductCard component"
```

---

### Task 9: Landing Page

**Files:**
- Create: `src/components/home/Hero.jsx`
- Create: `src/components/home/ServicesHighlight.jsx`
- Create: `src/components/home/CameraTeaser.jsx`
- Create: `src/components/home/ShopHighlights.jsx`
- Create: `src/components/home/Testimonials.jsx`
- Modify: `src/pages/Home.jsx`

- [ ] **Step 1: Create `src/components/home/Hero.jsx`**

```jsx
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import Button from '../ui/Button'

export default function Hero() {
  const titleRef = useRef(null)

  useEffect(() => {
    const el = titleRef.current
    if (!el) return
    el.style.opacity = '0'
    el.style.transform = 'translateY(30px)'
    setTimeout(() => {
      el.style.transition = 'opacity 0.8s ease, transform 0.8s ease'
      el.style.opacity = '1'
      el.style.transform = 'translateY(0)'
    }, 100)
  }, [])

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-bg">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-danger/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-32 grid md:grid-cols-2 gap-16 items-center">
        <div ref={titleRef}>
          <span className="font-mono text-accent text-sm tracking-widest uppercase mb-6 block">
            🐾 Cửa hàng thú cưng cao cấp
          </span>
          <h1 className="font-heading text-6xl md:text-7xl font-black text-foreground leading-tight mb-6">
            Yêu thương<br />
            <span className="text-accent">thú cưng</span><br />
            của bạn
          </h1>
          <p className="text-muted text-lg leading-relaxed mb-8 max-w-md">
            Grooming chuyên nghiệp, hotel 5 sao và camera giám sát trực tiếp — tất cả trong một nơi.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/services">
              <Button size="lg">Khám phá dịch vụ</Button>
            </Link>
            <Link to="/monitor">
              <Button size="lg" variant="outline">📷 Xem camera live</Button>
            </Link>
          </div>

          <div className="flex gap-8 mt-12">
            {[['500+', 'Khách hàng'], ['3', 'Dịch vụ'], ['4.9★', 'Đánh giá']].map(([num, label]) => (
              <div key={label}>
                <div className="font-heading text-2xl font-bold text-accent">{num}</div>
                <div className="text-muted text-sm">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating pet cards */}
        <div className="relative hidden md:block h-96">
          {[
            { emoji: '🐱', name: 'Mochi', top: '10%', left: '20%', delay: '0s' },
            { emoji: '🐶', name: 'Buddy', top: '40%', left: '60%', delay: '0.5s' },
            { emoji: '🐰', name: 'Snowy', top: '70%', left: '10%', delay: '1s' },
          ].map((pet) => (
            <div
              key={pet.name}
              className="absolute bg-surface border border-accent/20 rounded-2xl px-4 py-3 flex items-center gap-3"
              style={{ top: pet.top, left: pet.left, animation: `float 3s ease-in-out infinite`, animationDelay: pet.delay }}
            >
              <span className="text-3xl">{pet.emoji}</span>
              <div>
                <div className="font-heading text-sm font-semibold text-foreground">{pet.name}</div>
                <div className="font-mono text-xs text-accent">● Online</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
      `}</style>
    </section>
  )
}
```

- [ ] **Step 2: Create `src/components/home/ServicesHighlight.jsx`**

```jsx
import { Link } from 'react-router-dom'
import services from '../../data/services.json'
import SectionTitle from '../ui/SectionTitle'
import Button from '../ui/Button'

export default function ServicesHighlight() {
  return (
    <section className="max-w-7xl mx-auto px-6 py-24">
      <SectionTitle
        label="Dịch vụ"
        title="Chăm sóc toàn diện"
        subtitle="Từ grooming đến nghỉ dưỡng — chúng tôi lo tất cả."
        center
      />
      <div className="grid md:grid-cols-3 gap-6">
        {services.map((s, i) => (
          <div
            key={s.id}
            className="bg-surface border border-white/5 hover:border-accent/40 rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(124,245,162,0.08)]"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <div className="text-5xl mb-5">{s.icon}</div>
            <h3 className="font-heading text-xl font-bold text-foreground mb-2">{s.name}</h3>
            <p className="text-muted text-sm leading-relaxed mb-4">{s.description}</p>
            <div className="font-mono text-accent text-sm mb-6">{s.price}</div>
            <ul className="flex flex-col gap-1 mb-6">
              {s.features.map((f) => (
                <li key={f} className="text-muted text-sm flex items-center gap-2">
                  <span className="text-accent text-xs">✓</span> {f}
                </li>
              ))}
            </ul>
            <Link to="/booking">
              <Button variant="outline" size="sm">Đặt lịch ngay</Button>
            </Link>
          </div>
        ))}
      </div>
    </section>
  )
}
```

- [ ] **Step 3: Create `src/components/home/CameraTeaser.jsx`**

```jsx
import { Link } from 'react-router-dom'
import Button from '../ui/Button'

export default function CameraTeaser() {
  return (
    <section className="bg-surface border-y border-white/5 py-24">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
        <div>
          <span className="font-mono text-accent text-sm tracking-widest uppercase mb-4 block">📷 Live Camera</span>
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-6">
            Xem thú cưng của bạn <span className="text-accent">trực tiếp</span>
          </h2>
          <p className="text-muted leading-relaxed mb-8">
            Camera IMOU tích hợp cho phép bạn theo dõi quá trình grooming và nghỉ ngơi của thú cưng theo thời gian thực. Không cần lo lắng khi xa nhà.
          </p>
          <Link to="/monitor">
            <Button size="lg">Xem camera ngay →</Button>
          </Link>
        </div>

        {/* Mock camera feed */}
        <div className="relative bg-bg rounded-2xl overflow-hidden border border-accent/20 aspect-video">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-bounce">🐱</div>
              <p className="font-mono text-muted text-sm">Grooming Room · Cam 1</p>
            </div>
          </div>
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-danger animate-pulse" />
            <span className="font-mono text-xs text-danger">LIVE</span>
          </div>
          <div className="absolute bottom-3 right-3 font-mono text-xs text-muted">
            PetNest · 08:42:17
          </div>
          {/* Scan line effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent/2 to-transparent animate-scan pointer-events-none" />
        </div>
      </div>
      <style>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        .animate-scan { animation: scan 4s linear infinite; }
      `}</style>
    </section>
  )
}
```

- [ ] **Step 4: Create `src/components/home/ShopHighlights.jsx`**

```jsx
import { Link } from 'react-router-dom'
import products from '../../data/products.json'
import ProductCard from '../shop/ProductCard'
import SectionTitle from '../ui/SectionTitle'
import Button from '../ui/Button'

export default function ShopHighlights() {
  const featured = products.slice(0, 4)
  return (
    <section className="max-w-7xl mx-auto px-6 py-24">
      <div className="flex items-end justify-between mb-12">
        <SectionTitle label="Shop" title="Sản phẩm nổi bật" />
        <Link to="/shop"><Button variant="outline">Xem tất cả →</Button></Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {featured.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  )
}
```

- [ ] **Step 5: Create `src/components/home/Testimonials.jsx`**

```jsx
import testimonials from '../../data/testimonials.json'
import SectionTitle from '../ui/SectionTitle'

export default function Testimonials() {
  return (
    <section className="bg-surface border-t border-white/5 py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-12">
        <SectionTitle label="Đánh giá" title="Khách hàng nói gì?" center />
      </div>
      <div className="flex gap-5 overflow-x-auto pb-4 px-6 scrollbar-hide snap-x">
        {[...testimonials, ...testimonials].map((t, i) => (
          <div key={`${t.id}-${i}`} className="bg-bg border border-white/5 rounded-2xl p-6 min-w-[300px] max-w-[320px] snap-start flex-shrink-0">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center font-mono text-accent text-sm font-bold">
                {t.avatar}
              </div>
              <div>
                <div className="font-medium text-sm text-foreground">{t.name}</div>
                <div className="text-muted text-xs">{t.pet}</div>
              </div>
            </div>
            <p className="text-muted text-sm leading-relaxed">"{t.text}"</p>
            <div className="mt-3 text-accent text-sm">{'⭐'.repeat(t.rating)}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
```

- [ ] **Step 6: Update `src/pages/Home.jsx`**

```jsx
import Hero from '../components/home/Hero'
import ServicesHighlight from '../components/home/ServicesHighlight'
import CameraTeaser from '../components/home/CameraTeaser'
import ShopHighlights from '../components/home/ShopHighlights'
import Testimonials from '../components/home/Testimonials'

export default function Home() {
  return (
    <>
      <Hero />
      <ServicesHighlight />
      <CameraTeaser />
      <ShopHighlights />
      <Testimonials />
    </>
  )
}
```

- [ ] **Step 7: Run dev — verify landing page looks correct**

```bash
npm run dev
```

- [ ] **Step 8: Commit**

```bash
git add .
git commit -m "feat: landing page with hero, services, camera teaser, shop highlights, testimonials"
```

---

### Task 10: Shop Page

**Files:**
- Create: `src/components/shop/ProductFilter.jsx`
- Modify: `src/pages/Shop.jsx`

- [ ] **Step 1: Create `src/components/shop/ProductFilter.jsx`**

```jsx
export default function ProductFilter({ filters, onChange }) {
  const categories = [
    { value: '', label: 'Tất cả' },
    { value: 'food', label: 'Thức ăn' },
    { value: 'accessories', label: 'Phụ kiện' },
    { value: 'grooming', label: 'Grooming' },
    { value: 'medicine', label: 'Thuốc' },
  ]
  const pets = [
    { value: '', label: 'Tất cả loài' },
    { value: 'dog', label: '🐶 Chó' },
    { value: 'cat', label: '🐱 Mèo' },
    { value: 'other', label: '🐾 Khác' },
  ]
  const sorts = [
    { value: 'newest', label: 'Mới nhất' },
    { value: 'popular', label: 'Bán chạy' },
    { value: 'price-asc', label: 'Giá thấp → cao' },
    { value: 'price-desc', label: 'Giá cao → thấp' },
  ]

  return (
    <aside className="w-full md:w-56 flex-shrink-0">
      <div className="bg-surface rounded-2xl p-5 border border-white/5 sticky top-20">
        <h3 className="font-heading font-semibold text-foreground mb-4">Bộ lọc</h3>

        <div className="mb-5">
          <p className="font-mono text-xs text-muted uppercase tracking-wider mb-2">Danh mục</p>
          {categories.map((c) => (
            <label key={c.value} className="flex items-center gap-2 py-1 cursor-pointer">
              <input
                type="radio" name="category" value={c.value}
                checked={filters.category === c.value}
                onChange={() => onChange({ ...filters, category: c.value })}
                className="accent-[#7CF5A2]"
              />
              <span className="text-sm text-muted hover:text-foreground">{c.label}</span>
            </label>
          ))}
        </div>

        <div className="mb-5">
          <p className="font-mono text-xs text-muted uppercase tracking-wider mb-2">Loài</p>
          {pets.map((p) => (
            <label key={p.value} className="flex items-center gap-2 py-1 cursor-pointer">
              <input
                type="radio" name="pet" value={p.value}
                checked={filters.pet === p.value}
                onChange={() => onChange({ ...filters, pet: p.value })}
                className="accent-[#7CF5A2]"
              />
              <span className="text-sm text-muted hover:text-foreground">{p.label}</span>
            </label>
          ))}
        </div>

        <div>
          <p className="font-mono text-xs text-muted uppercase tracking-wider mb-2">Sắp xếp</p>
          <select
            value={filters.sort}
            onChange={(e) => onChange({ ...filters, sort: e.target.value })}
            className="w-full bg-bg border border-white/10 text-foreground text-sm rounded-lg px-3 py-2"
          >
            {sorts.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>
    </aside>
  )
}
```

- [ ] **Step 2: Update `src/pages/Shop.jsx`**

```jsx
import { useState, useMemo } from 'react'
import products from '../data/products.json'
import ProductCard from '../components/shop/ProductCard'
import ProductFilter from '../components/shop/ProductFilter'
import SectionTitle from '../components/ui/SectionTitle'

export default function Shop() {
  const [filters, setFilters] = useState({ category: '', pet: '', sort: 'newest' })

  const filtered = useMemo(() => {
    let list = [...products]
    if (filters.category) list = list.filter((p) => p.category === filters.category)
    if (filters.pet) list = list.filter((p) => p.pet === filters.pet || p.pet === 'both')
    if (filters.sort === 'price-asc') list.sort((a, b) => a.price - b.price)
    else if (filters.sort === 'price-desc') list.sort((a, b) => b.price - a.price)
    else if (filters.sort === 'popular') list.sort((a, b) => b.reviews - a.reviews)
    return list
  }, [filters])

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <SectionTitle label="Shop" title="Tất cả sản phẩm" subtitle={`${filtered.length} sản phẩm`} />
      <div className="flex flex-col md:flex-row gap-8">
        <ProductFilter filters={filters} onChange={setFilters} />
        {filtered.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-muted py-20">
            Không tìm thấy sản phẩm phù hợp.
          </div>
        ) : (
          <div className="flex-1 grid grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "feat: shop page with filter sidebar and product grid"
```

---

### Task 11: Product Detail Page

**Files:**
- Modify: `src/pages/ProductDetail.jsx`

- [ ] **Step 1: Update `src/pages/ProductDetail.jsx`**

```jsx
import { useParams, Link } from 'react-router-dom'
import products from '../data/products.json'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import ProductCard from '../components/shop/ProductCard'
import { useCartStore } from '../store/cartStore'

function formatPrice(p) { return p.toLocaleString('vi-VN') + 'đ' }

export default function ProductDetail() {
  const { productId } = useParams()
  const product = products.find((p) => p.id === productId)
  const related = products.filter((p) => p.id !== productId && p.category === product?.category).slice(0, 4)
  const addItem = useCartStore((s) => s.addItem)
  const toggleCart = useCartStore((s) => s.toggleCart)

  if (!product) return (
    <div className="min-h-screen flex items-center justify-center text-muted">
      <div className="text-center">
        <p className="text-4xl mb-4">🔍</p>
        <p>Không tìm thấy sản phẩm.</p>
        <Link to="/shop" className="text-accent hover:underline text-sm mt-2 block">← Quay lại shop</Link>
      </div>
    </div>
  )

  const handleAdd = () => { addItem(product); toggleCart() }

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <Link to="/shop" className="text-muted hover:text-accent text-sm mb-8 block">← Quay lại shop</Link>

      <div className="grid md:grid-cols-2 gap-12 mb-20">
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-surface">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          {product.badge && (
            <div className="absolute top-4 left-4">
              <Badge variant={product.badge === 'Giảm giá' ? 'danger' : 'accent'}>{product.badge}</Badge>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center">
          <span className="font-mono text-muted text-xs uppercase tracking-widest mb-3">{product.category}</span>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">{product.name}</h1>
          <div className="flex items-center gap-2 mb-6">
            <span className="text-accent text-2xl font-mono font-semibold">{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <span className="text-muted line-through">{formatPrice(product.originalPrice)}</span>
            )}
          </div>
          <p className="text-muted leading-relaxed mb-6">{product.description}</p>
          <div className="text-muted text-sm mb-8">⭐ {product.rating} · {product.reviews} đánh giá</div>

          {product.inStock ? (
            <Button size="lg" onClick={handleAdd}>Thêm vào giỏ hàng</Button>
          ) : (
            <Button size="lg" variant="outline" disabled className="opacity-40 cursor-not-allowed">Hết hàng</Button>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-6">Sản phẩm liên quan</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add .
git commit -m "feat: product detail page with related products"
```

---

### Task 12: Services Page

**Files:**
- Modify: `src/pages/Services.jsx`

- [ ] **Step 1: Update `src/pages/Services.jsx`**

```jsx
import { Link } from 'react-router-dom'
import services from '../data/services.json'
import SectionTitle from '../components/ui/SectionTitle'
import Button from '../components/ui/Button'

export default function Services() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <SectionTitle
        label="Dịch vụ"
        title="Chăm sóc toàn diện cho thú cưng"
        subtitle="Đội ngũ chuyên nghiệp, không gian hiện đại, giám sát 24/7."
        center
      />

      <div className="flex flex-col gap-12">
        {services.map((s, i) => (
          <div key={s.id} className={`grid md:grid-cols-2 gap-10 items-center ${i % 2 === 1 ? 'md:flex-row-reverse' : ''}`}>
            <div className={`${i % 2 === 1 ? 'md:order-2' : ''}`}>
              <div className="text-6xl mb-4">{s.icon}</div>
              <h2 className="font-heading text-3xl font-bold text-foreground mb-2">{s.name}</h2>
              <p className="font-mono text-accent text-sm mb-4">{s.tagline}</p>
              <p className="text-muted leading-relaxed mb-6">{s.description}</p>
              <ul className="grid grid-cols-2 gap-2 mb-6">
                {s.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-muted">
                    <span className="text-accent">✓</span> {f}
                  </li>
                ))}
              </ul>
              <div className="flex items-center gap-4">
                <span className="font-mono text-accent">{s.price}</span>
                <span className="text-muted text-sm">·</span>
                <span className="text-muted text-sm">{s.duration}</span>
              </div>
              <div className="mt-6">
                <Link to="/booking"><Button>Đặt lịch {s.name}</Button></Link>
              </div>
            </div>
            <div className={`bg-surface rounded-2xl border border-white/5 aspect-video flex items-center justify-center text-8xl ${i % 2 === 1 ? 'md:order-1' : ''}`}>
              {s.icon}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add .
git commit -m "feat: services page"
```

---

### Task 13: Booking Page (Multi-step Form)

**Files:**
- Create: `src/components/booking/BookingForm.jsx`
- Modify: `src/pages/Booking.jsx`

- [ ] **Step 1: Create `src/components/booking/BookingForm.jsx`**

```jsx
import { useState } from 'react'
import Button from '../ui/Button'
import services from '../../data/services.json'

const STEPS = ['Dịch vụ', 'Thú cưng', 'Ngày & Giờ', 'Ghi chú', 'Xác nhận']
const TIME_SLOTS = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00']

const defaultForm = {
  service: '',
  petName: '',
  petSpecies: '',
  petWeight: '',
  date: '',
  time: '',
  notes: '',
}

export default function BookingForm() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(defaultForm)
  const [submitted, setSubmitted] = useState(false)

  const update = (field, val) => setForm((f) => ({ ...f, [field]: val }))

  const canNext = () => {
    if (step === 0) return !!form.service
    if (step === 1) return !!form.petName && !!form.petSpecies
    if (step === 2) return !!form.date && !!form.time
    return true
  }

  const handleSubmit = () => {
    setSubmitted(true)
  }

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
      {/* Progress */}
      <div className="flex items-center gap-2 mb-10">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-sm font-bold transition-all ${i < step ? 'bg-accent text-bg' : i === step ? 'bg-accent/20 text-accent border border-accent' : 'bg-surface text-muted border border-white/10'}`}>
              {i < step ? '✓' : i + 1}
            </div>
            <span className={`text-xs hidden sm:block ${i === step ? 'text-accent' : 'text-muted'}`}>{s}</span>
            {i < STEPS.length - 1 && <div className={`flex-1 h-px ${i < step ? 'bg-accent' : 'bg-white/10'}`} />}
          </div>
        ))}
      </div>

      <div className="bg-surface rounded-2xl border border-white/5 p-8">
        {/* Step 0: Service */}
        {step === 0 && (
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

        {/* Step 1: Pet */}
        {step === 1 && (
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

        {/* Step 2: Date & Time */}
        {step === 2 && (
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

        {/* Step 3: Notes */}
        {step === 3 && (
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

        {/* Step 4: Confirm */}
        {step === 4 && (
          <div>
            <h3 className="font-heading text-2xl font-bold text-foreground mb-6">Xác nhận thông tin</h3>
            <div className="flex flex-col gap-3">
              {[
                ['Dịch vụ', services.find((s) => s.id === form.service)?.name],
                ['Thú cưng', `${form.petName} (${form.petSpecies})${form.petWeight ? ` · ${form.petWeight}kg` : ''}`],
                ['Ngày giờ', `${form.date} · ${form.time}`],
                ['Ghi chú', form.notes || '—'],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between py-3 border-b border-white/5">
                  <span className="text-muted text-sm">{label}</span>
                  <span className="text-foreground text-sm font-medium">{val}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button variant="ghost" onClick={() => setStep((s) => s - 1)} className={step === 0 ? 'invisible' : ''}>
            ← Quay lại
          </Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)} className={!canNext() ? 'opacity-40 cursor-not-allowed' : ''} disabled={!canNext()}>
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

- [ ] **Step 2: Update `src/pages/Booking.jsx`**

```jsx
import SectionTitle from '../components/ui/SectionTitle'
import BookingForm from '../components/booking/BookingForm'

export default function Booking() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <SectionTitle label="Đặt lịch" title="Đặt lịch dịch vụ" subtitle="Chọn dịch vụ, thời gian phù hợp — chúng tôi lo phần còn lại." center />
      <BookingForm />
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "feat: booking page with 5-step form"
```

---

### Task 14: Camera Monitor Page

**Files:**
- Create: `src/components/monitor/CameraCanvas.jsx`
- Create: `src/components/monitor/PetStatusSidebar.jsx`
- Modify: `src/pages/Monitor.jsx`

- [ ] **Step 1: Create `src/components/monitor/CameraCanvas.jsx`**

```jsx
import { useEffect, useRef, useState } from 'react'

const PETS = [
  { name: 'Mochi', emoji: '🐱', color: '#7CF5A2', x: 100, y: 100, status: 'Đang tắm' },
  { name: 'Buddy', emoji: '🐶', color: '#FF6B6B', x: 300, y: 150, status: 'Nghỉ ngơi' },
]

export default function CameraCanvas({ room }) {
  const canvasRef = useRef(null)
  const petsRef = useRef(PETS.map((p) => ({ ...p, vx: (Math.random() - 0.5) * 1.5, vy: (Math.random() - 0.5) * 1.5 })))
  const animRef = useRef(null)
  const [time, setTime] = useState('')

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date().toLocaleTimeString('vi-VN'))
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height

    const draw = () => {
      ctx.clearRect(0, 0, W, H)

      // Room background
      ctx.fillStyle = '#0D0D14'
      ctx.fillRect(0, 0, W, H)

      // Grid lines
      ctx.strokeStyle = 'rgba(124,245,162,0.05)'
      ctx.lineWidth = 1
      for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke() }
      for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }

      // Room label
      ctx.fillStyle = 'rgba(124,245,162,0.5)'
      ctx.font = '11px JetBrains Mono, monospace'
      ctx.fillText(room, 10, H - 10)

      // Move pets
      petsRef.current.forEach((pet) => {
        pet.x += pet.vx
        pet.y += pet.vy
        if (pet.x < 30 || pet.x > W - 30) pet.vx *= -1
        if (pet.y < 30 || pet.y > H - 30) pet.vy *= -1

        // Shadow glow
        ctx.shadowColor = pet.color
        ctx.shadowBlur = 20

        // Draw emoji
        ctx.font = '32px serif'
        ctx.fillText(pet.emoji, pet.x - 16, pet.y + 12)

        ctx.shadowBlur = 0

        // Name tag
        ctx.fillStyle = 'rgba(19,19,26,0.8)'
        ctx.fillRect(pet.x - 20, pet.y + 16, 56, 16)
        ctx.fillStyle = pet.color
        ctx.font = '10px JetBrains Mono, monospace'
        ctx.fillText(pet.name, pet.x - 16, pet.y + 27)
      })

      animRef.current = requestAnimationFrame(draw)
    }

    animRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animRef.current)
  }, [room])

  return (
    <div className="relative bg-bg rounded-2xl overflow-hidden border border-accent/20">
      <canvas ref={canvasRef} width={640} height={360} className="w-full" />
      {/* HUD overlay */}
      <div className="absolute top-3 left-3 flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-danger animate-pulse" />
        <span className="font-mono text-xs text-danger font-bold">LIVE</span>
      </div>
      <div className="absolute top-3 right-3 font-mono text-xs text-muted">{time}</div>
      <div className="absolute bottom-3 left-3 flex items-center gap-3">
        <span className="font-mono text-xs bg-surface/80 text-muted px-2 py-1 rounded">{room}</span>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `src/components/monitor/PetStatusSidebar.jsx`**

```jsx
const STATUS_EMOJI = { 'Đang tắm': '🚿', 'Nghỉ ngơi': '😴', 'Đang sấy': '💨', 'Ăn uống': '🍽️', 'Vui chơi': '⚽' }

const pets = [
  { name: 'Mochi', species: 'Mèo Anh lông ngắn', status: 'Đang tắm', progress: 65, staff: 'Minh', color: '#7CF5A2' },
  { name: 'Buddy', species: 'Chó Golden', status: 'Nghỉ ngơi', progress: 100, staff: '—', color: '#FF6B6B' },
]

export default function PetStatusSidebar() {
  return (
    <div className="w-full md:w-72 flex-shrink-0">
      <div className="bg-surface rounded-2xl border border-white/5 p-5">
        <h3 className="font-heading font-semibold text-foreground mb-4">Thú cưng tại store</h3>
        <div className="flex flex-col gap-4">
          {pets.map((pet) => (
            <div key={pet.name} className="bg-bg rounded-xl p-4 border border-white/5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl" style={{ background: pet.color + '22' }}>
                  {STATUS_EMOJI[pet.status] || '🐾'}
                </div>
                <div>
                  <div className="font-medium text-sm text-foreground">{pet.name}</div>
                  <div className="text-muted text-xs">{pet.species}</div>
                </div>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs" style={{ color: pet.color }}>{pet.status}</span>
                <span className="font-mono text-xs text-muted">{pet.progress}%</span>
              </div>
              <div className="w-full bg-bg rounded-full h-1.5 mb-2">
                <div className="h-1.5 rounded-full transition-all" style={{ width: `${pet.progress}%`, background: pet.color }} />
              </div>
              {pet.staff !== '—' && <p className="text-muted text-xs">Nhân viên: {pet.staff}</p>}
            </div>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-white/5">
          <h4 className="font-mono text-xs text-muted uppercase tracking-wider mb-3">Thông báo</h4>
          <div className="flex flex-col gap-2">
            {[
              { msg: 'Mochi đã tắm xong, đang sấy lông!', time: '5 phút trước', color: '#7CF5A2' },
              { msg: 'Buddy đã ăn bữa trưa xong.', time: '1 giờ trước', color: '#FF6B6B' },
            ].map((n, i) => (
              <div key={i} className="text-xs p-2 rounded-lg bg-surface border border-white/5">
                <p style={{ color: n.color }}>{n.msg}</p>
                <p className="text-muted mt-0.5">{n.time}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Update `src/pages/Monitor.jsx`**

```jsx
import { useState } from 'react'
import CameraCanvas from '../components/monitor/CameraCanvas'
import PetStatusSidebar from '../components/monitor/PetStatusSidebar'
import SectionTitle from '../components/ui/SectionTitle'
import Button from '../components/ui/Button'

const ROOMS = ['Grooming Room', 'Pet Hotel', 'Waiting Area']

export default function Monitor() {
  const [mode, setMode] = useState('simulation')

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex items-end justify-between mb-10">
        <SectionTitle label="Camera" title="Giám sát thú cưng" subtitle="Theo dõi thú cưng trực tiếp tại cửa hàng." />
        <div className="flex gap-2">
          <Button size="sm" variant={mode === 'simulation' ? 'primary' : 'outline'} onClick={() => setMode('simulation')}>
            Simulation
          </Button>
          <Button size="sm" variant={mode === 'live' ? 'primary' : 'outline'} onClick={() => setMode('live')}>
            Live Camera
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 flex flex-col gap-5">
          {mode === 'simulation' ? (
            ROOMS.map((room) => <CameraCanvas key={room} room={room} />)
          ) : (
            <div className="bg-surface rounded-2xl border border-white/10 p-12 text-center">
              <div className="text-5xl mb-4">📷</div>
              <h3 className="font-heading text-xl font-bold text-foreground mb-2">Kết nối camera IMOU</h3>
              <p className="text-muted text-sm max-w-md mx-auto">
                Tính năng live camera yêu cầu đăng nhập và kết nối tài khoản IMOU. Hiện đang ở chế độ demo.
              </p>
              <div className="mt-6">
                <Button variant="outline">Kết nối IMOU →</Button>
              </div>
            </div>
          )}
        </div>
        <PetStatusSidebar />
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: camera monitor page with canvas simulation and pet status sidebar"
```

---

### Task 15: My Pets Dashboard

**Files:**
- Modify: `src/pages/MyPets.jsx`

- [ ] **Step 1: Update `src/pages/MyPets.jsx`**

```jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import pets from '../data/pets.json'
import SectionTitle from '../components/ui/SectionTitle'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'

const statusBadge = (s) => s === 'done' ? 'muted' : 'accent'
const statusLabel = (s) => s === 'done' ? '✅ Hoàn thành' : '🟡 Đang diễn ra'

export default function MyPets() {
  const [selected, setSelected] = useState(pets[0].id)
  const pet = pets.find((p) => p.id === selected)

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex items-end justify-between mb-10">
        <SectionTitle label="Thú cưng" title="Hồ sơ thú cưng" />
        <Link to="/booking"><Button>+ Đặt lịch mới</Button></Link>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Pet selector */}
        <div className="w-full md:w-56 flex-shrink-0">
          <div className="bg-surface rounded-2xl border border-white/5 p-4 flex flex-col gap-2">
            {pets.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelected(p.id)}
                className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all ${selected === p.id ? 'bg-accent/10 border border-accent/30' : 'hover:bg-bg border border-transparent'}`}
              >
                <img src={p.avatar} alt={p.name} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <div className="font-medium text-sm text-foreground">{p.name}</div>
                  <div className="text-muted text-xs">{p.species.split(' ').slice(0, 2).join(' ')}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Pet profile */}
        {pet && (
          <div className="flex-1 flex flex-col gap-6">
            <div className="bg-surface rounded-2xl border border-white/5 p-6 flex flex-col sm:flex-row gap-6">
              <img src={pet.avatar} alt={pet.name} className="w-24 h-24 rounded-2xl object-cover" />
              <div className="flex-1">
                <h2 className="font-heading text-3xl font-bold text-foreground mb-1">{pet.name}</h2>
                <p className="text-muted text-sm mb-3">{pet.species}</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[['Tuổi', pet.age], ['Cân nặng', pet.weight], ['Ghi chú', pet.notes], ['Vaccine', pet.vaccineDate]].map(([k, v]) => (
                    <div key={k}>
                      <div className="font-mono text-xs text-muted uppercase">{k}</div>
                      <div className="text-foreground text-sm mt-0.5">{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Service history */}
            <div className="bg-surface rounded-2xl border border-white/5 p-6">
              <h3 className="font-heading text-lg font-bold text-foreground mb-4">Lịch sử dịch vụ</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-muted font-mono text-xs uppercase">
                      <th className="text-left pb-3">Ngày</th>
                      <th className="text-left pb-3">Dịch vụ</th>
                      <th className="text-left pb-3">Nhân viên</th>
                      <th className="text-left pb-3">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pet.services.map((s, i) => (
                      <tr key={i} className="border-t border-white/5">
                        <td className="py-3 text-muted">{s.date}</td>
                        <td className="py-3 text-foreground">{s.service}</td>
                        <td className="py-3 text-muted">{s.staff}</td>
                        <td className="py-3"><Badge variant={statusBadge(s.status)}>{statusLabel(s.status)}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Upcoming */}
            <div className="bg-accent/5 border border-accent/20 rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-foreground mb-2">⏰ Nhắc nhở</h3>
              <p className="text-muted text-sm">Tiêm vaccine tiếp theo: <span className="text-accent font-mono">{pet.vaccineDate}</span></p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add .
git commit -m "feat: my pets dashboard with service history"
```

---

### Task 16: About & Contact Pages

**Files:**
- Modify: `src/pages/About.jsx`
- Modify: `src/pages/Contact.jsx`

- [ ] **Step 1: Update `src/pages/About.jsx`**

```jsx
import SectionTitle from '../components/ui/SectionTitle'

const TEAM = [
  { name: 'Minh Groomer', role: 'Trưởng nhóm Grooming', emoji: '✂️' },
  { name: 'Dr. Lan', role: 'Bác sĩ Thú y', emoji: '🩺' },
  { name: 'Tuấn Manager', role: 'Quản lý Cửa hàng', emoji: '📋' },
]

export default function About() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <SectionTitle label="Về chúng tôi" title="Câu chuyện PetNest" center />
      <div className="max-w-3xl mx-auto text-center mb-20">
        <p className="text-muted leading-relaxed text-lg">
          PetNest ra đời từ tình yêu với động vật và mong muốn mang đến dịch vụ chăm sóc thú cưng chất lượng cao nhất tại TP.HCM. Với hơn 5 năm kinh nghiệm, chúng tôi đã chăm sóc hơn 500 thú cưng và xây dựng được cộng đồng pet parent gắn bó.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-20">
        {[['2019', 'Năm thành lập'], ['500+', 'Thú cưng đã chăm sóc'], ['4.9★', 'Điểm đánh giá trung bình']].map(([num, label]) => (
          <div key={label} className="bg-surface border border-white/5 rounded-2xl p-8 text-center">
            <div className="font-heading text-5xl font-black text-accent mb-2">{num}</div>
            <div className="text-muted">{label}</div>
          </div>
        ))}
      </div>

      <SectionTitle label="Đội ngũ" title="Những người chăm sóc thú cưng của bạn" center />
      <div className="grid md:grid-cols-3 gap-6">
        {TEAM.map((m) => (
          <div key={m.name} className="bg-surface border border-white/5 rounded-2xl p-8 text-center hover:border-accent/40 transition-all">
            <div className="text-6xl mb-4">{m.emoji}</div>
            <h3 className="font-heading text-xl font-bold text-foreground mb-1">{m.name}</h3>
            <p className="text-muted text-sm">{m.role}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Update `src/pages/Contact.jsx`**

```jsx
import { useState } from 'react'
import SectionTitle from '../components/ui/SectionTitle'
import Button from '../components/ui/Button'

export default function Contact() {
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })

  const update = (f, v) => setForm((p) => ({ ...p, [f]: v }))

  if (sent) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-5xl mb-4">✉️</div>
        <h2 className="font-heading text-2xl font-bold text-foreground mb-2">Gửi thành công!</h2>
        <p className="text-muted">Chúng tôi sẽ phản hồi trong vòng 24 giờ.</p>
      </div>
    </div>
  )

  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <SectionTitle label="Liên hệ" title="Chúng tôi luôn sẵn sàng lắng nghe" center />
      <div className="grid md:grid-cols-2 gap-12">
        <div>
          {[['📍', 'Địa chỉ', '123 Đường Nguyễn Huệ, Q1, TP.HCM'],
            ['📞', 'Điện thoại', '0901 234 567'],
            ['✉️', 'Email', 'hello@petnest.vn'],
            ['🕐', 'Giờ mở cửa', 'Thứ 2 – Chủ nhật: 8:00 – 20:00']
          ].map(([icon, label, val]) => (
            <div key={label} className="flex gap-4 mb-6">
              <span className="text-2xl">{icon}</span>
              <div>
                <div className="font-mono text-xs text-muted uppercase">{label}</div>
                <div className="text-foreground">{val}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-surface rounded-2xl border border-white/5 p-8">
          <div className="flex flex-col gap-4">
            {[['name', 'Họ tên', 'text'], ['email', 'Email', 'email'], ['phone', 'Số điện thoại', 'tel']].map(([field, label, type]) => (
              <div key={field}>
                <label className="text-muted text-sm mb-1 block">{label}</label>
                <input type={type} value={form[field]} onChange={(e) => update(field, e.target.value)}
                  className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent" />
              </div>
            ))}
            <div>
              <label className="text-muted text-sm mb-1 block">Tin nhắn</label>
              <textarea rows={4} value={form.message} onChange={(e) => update('message', e.target.value)}
                className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent resize-none" />
            </div>
            <Button onClick={() => setSent(true)}>Gửi tin nhắn</Button>
          </div>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "feat: about and contact pages"
```

---

### Task 17: Run & Verify

- [ ] **Step 1: Run all tests**

```bash
npx vitest run
```
Expected: all tests pass.

- [ ] **Step 2: Start dev server**

```bash
npm run dev
```
Open http://localhost:5173 and verify:
- [ ] Landing page renders with hero, services, camera teaser, shop highlights, testimonials
- [ ] Navbar links navigate to all pages
- [ ] Shop page shows products, filter works
- [ ] Product detail shows correctly, add to cart opens drawer
- [ ] Cart drawer shows items, quantity controls work
- [ ] Booking multi-step form completes and shows success
- [ ] Monitor page shows canvas animation with LIVE indicator
- [ ] My Pets dashboard shows pet profiles and history
- [ ] About and Contact pages render
- [ ] Mobile hamburger menu works
- [ ] No console errors

- [ ] **Step 3: Final commit**

```bash
git add .
git commit -m "chore: final polish and verification"
```
