# 🐾 PawStudio — Brainstorm & Kế Hoạch Website Quản Lý Thú Cưng

> Inspired by: Azurio Template (dark, vibrant, minimal, smooth animations)  
> Stack gợi ý: HTML/CSS/JS (hoặc React + Vite) • Tailwind CSS • GSAP / Framer Motion

---

## 1. 🎯 Tổng Quan Dự Án

### Tên thương hiệu gợi ý
- **PawStudio** — ngắn gọn, sang, dễ nhớ
- **PetNest** — ấm áp, gần gũi
- **FurZone** — trẻ trung, năng động

### Định vị
Website dành cho **cửa hàng thú cưng cao cấp** tích hợp 3 dịch vụ cốt lõi:
1. Bán sản phẩm thú cưng (shop)
2. Quản lý dịch vụ tại store (grooming, hotel, thú y)
3. Giám sát thú cưng qua camera IMOU trực tiếp

---

## 2. 🗺️ Kiến Trúc Website (Sitemap)

```
/                        → Landing Page (Hero + Services + Highlights)
/shop                    → Cửa hàng sản phẩm
  /shop/[category]       → Danh mục: thức ăn, phụ kiện, thuốc...
  /shop/[product-id]     → Trang chi tiết sản phẩm
/services                → Giới thiệu dịch vụ grooming / hotel / thú y
/booking                 → Đặt lịch dịch vụ
/monitor                 → 📷 Trang Camera giám sát thú cưng
/my-pets                 → Dashboard cá nhân hóa — quản lý hồ sơ thú cưng
/about                   → Về cửa hàng
/contact                 → Liên hệ
```

---

## 3. 🎨 Thiết Kế & Phong Cách (Theo Azurio Style)

### Màu sắc
| Role | Màu | Ghi chú |
|------|-----|---------|
| Background | `#0A0A0F` | Đen sâu |
| Surface | `#13131A` | Card nền |
| Primary Accent | `#7CF5A2` | Xanh mint neon (thú vị, tươi) |
| Secondary Accent | `#FF6B6B` | Cam đỏ (alert, CTA phụ) |
| Text | `#F0F0F0` | Trắng mềm |
| Muted | `#555566` | Text phụ |

### Typography
- **Heading**: `Clash Display` hoặc `Cabinet Grotesk` — hiện đại, cá tính
- **Body**: `DM Sans` hoặc `Plus Jakarta Sans` — đọc dễ, clean
- **Accent / Label**: `JetBrains Mono` — dùng cho tag, badge, camera feed label

### Motion & Animation
- Page entrance: staggered fade-up (GSAP hoặc CSS animation-delay)
- Hover cards: subtle lift + glow border
- Scroll-triggered reveals trên section
- Camera feed: CSS pulse animation giả lập "LIVE" indicator
- CTA button: magnetic hover effect (nâng cao)

---

## 4. 📄 Chi Tiết Từng Trang

### 4.1 Landing Page (`/`)

**Hero Section**
- Headline lớn kiểu split-text animation
- Subtext giới thiệu store
- CTA: "Khám phá dịch vụ" + "Xem camera live"
- Background: video loop hoặc gradient mesh animated
- Floating pet avatar cards (decorative)

**Services Highlight (3 cột)**
```
🛁 Grooming     🏨 Pet Hotel     🩺 Thú Y
```
- Mỗi cột: icon neon + tên + mô tả ngắn + link "Đặt lịch"

**Camera Preview Teaser**
- Mockup camera feed giả lập với label "LIVE"
- CTA: "Xem thú cưng của bạn ngay" → link tới `/monitor`

**Shop Highlights**
- 4-6 sản phẩm nổi bật dạng grid card
- Badge: "Mới", "Bán chạy", "Giảm giá"

**Testimonials / Reviews**
- Horizontal scroll hoặc marquee loop

**Footer**
- Logo + tagline
- Links điều hướng
- Social: Facebook, Zalo, Instagram
- Hotline + địa chỉ store

---

### 4.2 Trang Shop (`/shop`)

**Bố cục**
- Sidebar: filter theo danh mục, giá, loại thú (chó/mèo/khác)
- Grid sản phẩm: 3 cột desktop / 2 cột tablet / 1 cột mobile
- Sort: Mới nhất / Bán chạy / Giá thấp-cao

**Product Card**
```
[Ảnh sản phẩm]
[Badge: Mới / Sale]
Tên sản phẩm
Giá: 150,000đ  ~200,000đ~
★★★★☆  (42 đánh giá)
[+ Thêm vào giỏ]
```

**Trang Chi Tiết Sản Phẩm**
- Ảnh gallery (zoom on hover)
- Mô tả + thành phần
- Chọn size/màu (nếu có)
- Số lượng + Add to Cart
- Related products
- Reviews section với avatar

**Giỏ Hàng & Checkout**
- Slide-in cart drawer (không reload trang)
- Tóm tắt đơn hàng
- Form checkout: tên, SĐT, địa chỉ giao hàng
- Phương thức thanh toán: COD, chuyển khoản, MOMO (mock)

---

### 4.3 Trang Camera Giám Sát (`/monitor`) ⭐ Tính năng độc đáo

> Đây là điểm khác biệt lớn nhất của website. Tích hợp camera IMOU để chủ thú cưng xem thú cưng đang được chăm sóc tại store.

**Layout**
```
┌──────────────────────────────────┐
│  🔴 LIVE  │  PawStudio Camera    │
│  Cam 1: Grooming Room            │
│  [Video Feed / Simulation]       │
│                                  │
│  Cam 2: Pet Hotel                │
│  [Video Feed / Simulation]       │
└──────────────────────────────────┘

Sidebar:
- Danh sách thú cưng đang ở store
- Status: Đang grooming / Nghỉ ngơi / Ăn...
- Thông báo realtime
```

**Simulation Mode (dành cho demo / dev)**
- Dùng canvas hoặc CSS animation để mô phỏng:
  - Pet avatar di chuyển trong "phòng"
  - Nhân viên thực hiện grooming (animated sprite)
  - Đồng hồ đếm thời gian dịch vụ
  - Status bar: "Đang tắm", "Đang sấy", "Hoàn thành 80%"
- Toggle: `[Simulation Mode] / [Live Camera]`

**Tích hợp IMOU thực tế (hướng phát triển)**
- IMOU cung cấp RTSP stream hoặc SDK
- Dùng `HLS.js` hoặc `WebRTC` để nhúng vào web
- Hoặc dùng iframe embed từ IMOU Life app
- Xác thực: chủ thú cưng đăng nhập → chỉ thấy camera phòng của pet mình

---

### 4.4 Trang My Pets Dashboard (`/my-pets`)

**Hồ Sơ Thú Cưng**
```
[Avatar thú cưng]
Tên: Mochi
Loại: Mèo Anh lông ngắn
Tuổi: 2 tuổi
Cân nặng: 4.2kg
Ghi chú sức khỏe: Dị ứng hải sản
```

**Lịch Sử Dịch Vụ**
| Ngày | Dịch vụ | Nhân viên | Trạng thái |
|------|---------|-----------|------------|
| 20/04 | Grooming | Minh | ✅ Hoàn thành |
| 25/04 | Hotel (2 đêm) | — | 🟡 Đang diễn ra |

**Lịch Đặt Tiếp Theo**
- Calendar view nhỏ
- Nút "Đặt lịch mới"

**Thông Báo**
- "Mochi đã tắm xong, đang sấy lông!"
- "Nhắc nhở: Tiêm vaccine vào 05/05"

---

### 4.5 Trang Đặt Lịch (`/booking`)

**Flow đặt lịch (multi-step form)**
```
Bước 1: Chọn dịch vụ
  → Grooming / Hotel / Thú Y / Tắm & Cắt tỉa

Bước 2: Chọn thú cưng
  → Dropdown hồ sơ đã lưu HOẶC nhập mới

Bước 3: Chọn ngày & giờ
  → Calendar + time slots available

Bước 4: Ghi chú đặc biệt
  → Textarea: yêu cầu riêng, dị ứng...

Bước 5: Xác nhận
  → Tóm tắt + nút "Xác nhận đặt lịch"
  → Gửi SMS/Email xác nhận (mock)
```

---

## 5. 🔧 Tech Stack Gợi Ý

### Cho Junior Developer (bắt đầu dễ)

| Layer | Công nghệ | Lý do |
|-------|-----------|-------|
| Frontend | **HTML + CSS + Vanilla JS** | Dễ kiểm soát, không cần build |
| Hoặc | **React + Vite** | Component-based, dễ scale |
| Styling | **Tailwind CSS** | Nhanh, nhất quán |
| Animation | **GSAP (free tier)** | Mạnh, nhiều tutorial |
| State | **Zustand** (nếu React) | Đơn giản hơn Redux |
| Mock Backend | **JSON Server** hoặc **Firebase** | Không cần viết backend |
| Camera Sim | **HTML Canvas API** | Mô phỏng pet movement |
| Real Camera | **HLS.js** + IMOU RTSP | Production-ready |

### Lộ trình học kèm theo
1. HTML/CSS cơ bản → làm Landing Page
2. JS DOM → interactivity (cart, modal)
3. Fetch API / JSON → giả lập data sản phẩm
4. Canvas API → camera simulation
5. React (tùy chọn) → refactor components

---

## 6. 🗓️ Lộ Trình Phát Triển (Milestone)

### Phase 1 — MVP (2-3 tuần)
- [ ] Landing page hoàn chỉnh với animations
- [ ] Trang shop với filter + product card
- [ ] Camera simulation cơ bản
- [ ] Responsive mobile

### Phase 2 — Core Features (2-3 tuần)
- [ ] Trang chi tiết sản phẩm
- [ ] Giỏ hàng (localStorage)
- [ ] Trang đặt lịch multi-step
- [ ] My Pets dashboard (mock data)

### Phase 3 — Polish & Integration (2-3 tuần)
- [ ] Kết nối IMOU API (hoặc iframe)
- [ ] Authentication (đăng nhập chủ thú cưng)
- [ ] Thông báo realtime (Firebase / WebSocket)
- [ ] SEO + Performance optimization

---

## 7. 💡 Điểm Khác Biệt & USP

| Tính năng | Ý nghĩa |
|-----------|---------|
| 📷 Camera realtime | Chủ thú cưng yên tâm khi gửi pet |
| 🐾 Hồ sơ thú cưng | Lưu lịch sử sức khỏe, dị ứng |
| 🛒 Shop tích hợp | One-stop shop — mua đồ + đặt dịch vụ cùng lúc |
| 📅 Đặt lịch online | Không cần gọi điện |
| 🔔 Thông báo tiến độ | "Mochi đang được tắm" |
| 🌙 Dark UI hiện đại | Khác hoàn toàn web thú cưng truyền thống |

---

## 8. 🚀 Gợi Ý Bắt Đầu (Action Items)

1. **Chọn tên + màu sắc** → brand identity trước
2. **Làm Landing Page** trước — đây là showcase chính
3. **Camera Simulation** → dùng Canvas vẽ "phòng" + pet di chuyển ngẫu nhiên
4. **JSON data mock** → tạo file `products.json`, `pets.json` để dùng ngay
5. **Deploy sớm** → Vercel / Netlify, show cho mọi người xem tiến độ

---

*Tạo bởi Claude · PawStudio Brainstorm v1.0*
