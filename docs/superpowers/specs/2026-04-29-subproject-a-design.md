# PetNest — Sub-project A Design Spec
## Font Fix + Guest Checkout + Membership Tiers

---

## 1. Font Fix

**Problem:** `DM Sans` lacks full Vietnamese diacritic support. `Cabinet Grotesk` is referenced in `tailwind.config.js` but never loaded in `index.html`.

**Solution:** Replace both with **Be Vietnam Pro** (Google Fonts — full Vietnamese support).

### Changes

**`index.html`** — replace existing Google Fonts `<link>` with:
```html
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
```

**`tailwind.config.js`** — update `fontFamily`:
```js
fontFamily: {
  heading: ['"Be Vietnam Pro"', 'sans-serif'],
  sans:    ['"Be Vietnam Pro"', 'sans-serif'],
  mono:    ['"JetBrains Mono"', 'monospace'],
},
```

No other files need changes — all components already use `font-heading`, `font-sans`, or inherit body font.

---

## 2. Guest Checkout (Khách vãng lai)

**Goal:** Users can book services and buy products without logging in.

### 2.1 Booking Page (`src/pages/Booking.jsx`)

- Remove `<ProtectedRoute>` wrapper from `/booking` route in `App.jsx`
- When user is not logged in, show 2 extra fields above the booking form:
  - `Họ và tên *` (text input)
  - `Số điện thoại *` (tel input)
- On submit, save to localStorage key `petnest-bookings` (array):
  ```js
  {
    id: Date.now(),
    guest: true,
    guestName: 'Trần Thị B',
    guestPhone: '0909123456',
    service: '...',
    pet: '...',
    date: '...',
    time: '...',
    note: '...',
    status: 'pending',
    createdAt: ISO string,
  }
  ```
- If user IS logged in, save with `{ guest: false, userId, userName }` instead.

### 2.2 Cart Checkout (`src/pages/Cart.jsx` or checkout modal)

- Remove `<ProtectedRoute>` wrapper from cart/checkout flow in `App.jsx`
- When user is not logged in and clicks "Đặt hàng" (place order), show a small inline form collecting:
  - `Họ và tên *`
  - `Số điện thoại *`
- On confirm, save order to localStorage key `petnest-orders` with:
  ```js
  {
    id: `ORD-${Date.now()}`,
    guest: true,
    guestName: '...',
    guestPhone: '...',
    items: [...cartItems],
    total: number,
    status: 'pending',
    type: 'shop',
    paymentMethod: 'COD',
    createdAt: ISO string,
  }
  ```

### 2.3 Admin Panel

- `AdminBookings.jsx` and `AdminOrders.jsx` already read from mock data arrays. After this change, they also read from localStorage `petnest-bookings` / `petnest-orders` and merge with mock data.
- Display guest orders/bookings with label "Khách vãng lai" in the customer column.

---

## 3. Membership Tiers (Hạng thành viên)

### 3.1 Tier Definition

| Hạng | Ngưỡng chi tiêu/năm | Giảm giá |
|------|---------------------|---------|
| Không có | < 3.000.000 đ | 0% |
| 🥈 Bạc | ≥ 3.000.000 đ | 5% |
| 🥇 Vàng | ≥ 8.000.000 đ | 10% |
| 💎 Kim cương | ≥ 15.000.000 đ | 15% |

Annual spending = sum of all orders with `status !== 'cancelled'` within the last 365 days.

### 3.2 Auth Store Changes (`src/store/authStore.js`)

Add a getter function (not stored state — computed on-demand):

```js
getMemberTier: (userId) => {
  // reads petnest-orders from localStorage
  // filters by userId + createdAt within 365 days + status !== 'cancelled'
  // sums totals
  // returns { tier: 'none'|'silver'|'gold'|'diamond', label: '', discount: 0, spending: number }
}
```

Also expose via hook: `useAuthStore(s => s.getMemberTier)`.

### 3.3 Badge Display

**Navbar dropdown** (when logged in): show tier badge next to user name.
- No tier → nothing shown
- Bạc → `<span class="badge-silver">🥈 Bạc</span>`
- Vàng → `<span class="badge-gold">🥇 Vàng</span>`
- Kim cương → `<span class="badge-diamond">💎 Kim cương</span>`

**Profile page** (`src/pages/Profile.jsx` if exists, else add a simple `/profile` page):
- Show current tier, annual spending progress bar toward next tier.
- Example: "Bạc — Bạn đã chi 4.200.000đ / cần 8.000.000đ để lên Vàng"

### 3.4 Discount at Checkout

In the cart checkout flow (logged-in user only — guests don't get membership discounts):
- Read `getMemberTier(user.id)` 
- If discount > 0, show line: `Giảm giá hạng [Vàng]: -10%` before total
- Apply discount to final total

### 3.5 Mock Data for Demo

Add enough order history to `mockOrders.js` so that:
- `user@petnest.vn` (id: 2) has ≥ 3M VND in last 365 days → Bạc tier visible immediately after login

---

## 4. File Changes Summary

| File | Action | Purpose |
|------|--------|---------|
| `index.html` | Modify | Load Be Vietnam Pro font |
| `tailwind.config.js` | Modify | Update fontFamily config |
| `src/App.jsx` | Modify | Remove ProtectedRoute from /booking + cart |
| `src/pages/Booking.jsx` | Modify | Add guest name/phone fields |
| `src/pages/Cart.jsx` | Modify | Add guest info step + membership discount |
| `src/store/authStore.js` | Modify | Add getMemberTier getter |
| `src/components/layout/Navbar.jsx` | Modify | Show tier badge in dropdown |
| `src/pages/Profile.jsx` | Create | Membership tier details + progress |
| `src/pages/admin/AdminBookings.jsx` | Modify | Merge localStorage bookings with mock |
| `src/pages/admin/AdminOrders.jsx` | Modify | Merge localStorage orders with mock |
| `src/data/mockOrders.js` | Modify | Add orders for user@petnest.vn to show Bạc tier |

---

## 5. Out of Scope

- Real payment processing
- Server-side session
- Push notifications for tier upgrade
- Retroactive discount on past orders
- i18n (Sub-project B)
