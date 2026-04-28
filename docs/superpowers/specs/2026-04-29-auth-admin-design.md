# PetNest — Auth & Admin Panel Design Spec

## Decisions Made

| Topic | Decision |
|-------|----------|
| Admin layout | Sidebar cố định (trái), tách biệt hoàn toàn với website |
| Login | Trang riêng `/login`, có cả `/register` |
| Admin access | Cùng form `/login`, role-based redirect (admin → `/admin`, user → `/`) |
| Backend | Không có — mock auth với localStorage |

---

## 1. Architecture

### Auth Store (Zustand + persist)

```
useAuthStore
  user: { id, name, email, role: 'admin' | 'customer' } | null
  login(email, password) → boolean
  logout()
  register(name, email, password) → boolean
  isAdmin() → boolean
```

Mock users cố định:
- `admin@petnest.vn` / `admin123` → role: admin
- `user@petnest.vn` / `user123` → role: customer

Đăng ký mới → lưu vào localStorage dưới key `petnest-users`, role mặc định: customer.

### Protected Routes

Component `ProtectedRoute`:
- Nếu chưa login → redirect `/login`
- Nếu role không đúng → redirect `/`

Routes được bảo vệ:
- `/my-pets`, `/booking` → yêu cầu login (bất kỳ role)
- `/admin/*` → yêu cầu role: admin

### Admin Layout

Tách hoàn toàn khỏi `Layout` (Navbar + Footer của website).
`AdminLayout`: sidebar trái + main content phải.

---

## 2. Customer Side

### Pages mới
- `src/pages/Login.jsx` — form email + password, link đến /register
- `src/pages/Register.jsx` — form tên + email + password + xác nhận password

### Navbar thay đổi
- Chưa login: hiện nút **"Đăng nhập"** link đến `/login`
- Đã login: hiện **avatar + tên** + dropdown "Đăng xuất"
- Admin đang login: hiện thêm link **"Admin Panel"**

### Protected Routes
`/my-pets` và `/booking` wrapped trong `<ProtectedRoute>`.

### Feedback (Contact page)
- Nếu đã login: form Contact hiện thêm phần "Gửi đánh giá" với rating stars + nội dung → lưu vào localStorage `petnest-feedbacks`
- Nếu chưa login: hiện nút "Đăng nhập để gửi đánh giá"

---

## 3. Admin Panel

### Layout
```
/admin/*
  AdminLayout
    AdminSidebar (fixed left, 220px)
    <Outlet /> (main content)
```

Sidebar menu (theo thứ tự):
1. 📊 Dashboard → `/admin`
2. 👥 Khách hàng → `/admin/customers`
3. 🧾 Hóa đơn → `/admin/orders`
4. 📅 Lịch đặt → `/admin/bookings`
5. 🐾 Thú cưng → `/admin/pets`
6. 🛒 Sản phẩm → `/admin/products`
7. 💳 Thanh toán → `/admin/payments`
8. 📈 Báo cáo → `/admin/reports`
9. 💬 Feedback → `/admin/feedback`

---

## 4. Admin Pages — Chi tiết

### 4.1 Dashboard (`/admin`)

**Stats cards (4 cột):**
- Tổng doanh thu tháng này
- Số đơn hàng
- Số khách hàng
- Số lịch đặt hôm nay

**Biểu đồ doanh thu 7 ngày:** CSS bar chart (không dùng thư viện ngoài)

**Bảng lịch đặt hôm nay:** top 5 booking gần nhất

### 4.2 Khách hàng (`/admin/customers`)

**Danh sách:** table với columns: Tên, Email, Ngày đăng ký, Số thú cưng, Số đơn
**Tìm kiếm:** input filter theo tên/email
**Click xem chi tiết:** modal hoặc panel bên phải hiện thông tin + danh sách thú cưng + lịch sử dịch vụ

### 4.3 Hóa đơn (`/admin/orders`)

**Danh sách:** table với columns: Mã đơn, Khách hàng, Loại (shop/service), Tổng tiền, Trạng thái, Ngày
**Trạng thái:** Chờ xử lý → Đang thực hiện → Hoàn thành | Đã hủy
**Filter:** theo trạng thái, theo ngày (date picker), theo loại
**Action:** click đổi trạng thái inline

### 4.4 Lịch đặt (`/admin/bookings`)

**Calendar view:** lưới 7 ngày hiện tại, mỗi ô hiện số booking
**List view:** danh sách có thể toggle
**Columns:** Khách, Thú cưng, Dịch vụ, Ngày giờ, Ghi chú, Trạng thái
**Action:** Xác nhận / Hoàn thành / Hủy

### 4.5 Thú cưng (`/admin/pets`)

**Danh sách:** table — Tên, Loài, Giống, Tuổi, Chủ sở hữu, Trạng thái vaccine
**Badge cảnh báo:** nếu vaccine sắp hết hạn (< 30 ngày)
**Click xem hồ sơ:** panel chi tiết với:
- Thông tin cơ bản (tên, loài, giống, tuổi, cân nặng hiện tại)
- Lịch sử cân nặng (timeline)
- Lịch sử tiêm phòng (ngày, loại vaccine, bác sĩ)
- Lịch sử khám bệnh (ngày, triệu chứng, kết quả, đơn thuốc)

### 4.6 Sản phẩm (`/admin/products`)

**Danh sách:** grid cards hoặc table — Ảnh, Tên, Giá, Danh mục, Tồn kho, Hiển thị
**Toggle hiển thị:** bật/tắt sản phẩm (ẩn khỏi shop)
**Thêm sản phẩm:** form modal — Tên, Giá, Giá gốc, Danh mục, Loài, Mô tả, Badge
**Sửa / Xóa:** inline actions
**Lưu trữ:** localStorage key `petnest-products` (override products.json)
**Hook `useProducts()`:** tạo hook dùng chung cho Shop + Admin — đọc từ localStorage trước, fallback về products.json. Shop.jsx và ProductDetail.jsx sẽ dùng hook này thay vì import JSON trực tiếp.

### 4.7 Thanh toán (`/admin/payments`)

**Summary cards:** Tổng thu COD / Chuyển khoản / MoMo
**Bảng giao dịch:** Mã GD, Khách, Phương thức, Số tiền, Ngày, Trạng thái
**Filter:** theo phương thức thanh toán, theo khoảng ngày
**Refund section:** danh sách yêu cầu hoàn tiền + action Chấp nhận/Từ chối

### 4.8 Báo cáo (`/admin/reports`)

**4 report sections:**
1. **Top sản phẩm bán chạy** — bar chart CSS, top 5 theo số lượng
2. **Khách hàng VIP** — top 5 theo tổng chi tiêu
3. **Doanh thu theo danh mục** — pie chart CSS (thuần)
4. **Tỷ lệ đơn hàng** — stacked bar: hoàn thành / hủy / đang xử lý
**Export:** nút "Xuất CSV" (mock — tạo file .csv từ data)

### 4.9 Feedback (`/admin/feedback`)

**Danh sách:** Avatar, Tên khách, Rating (sao), Nội dung, Ngày, Trạng thái đã đọc
**Filter:** theo rating, chưa đọc
**Action:** đánh dấu đã đọc / xóa

---

## 5. Mock Data Files

```
src/data/
  mockUsers.js       — MOCK_USERS array (admin + 5 customers)
  mockOrders.js      — 20 đơn hàng mock
  mockBookings.js    — 15 lịch đặt mock
  mockPayments.js    — 25 giao dịch mock
  mockPetsAdmin.js   — pets với đầy đủ health history
  mockFeedbacks.js   — feedbacks đã có sẵn
  mockReports.js     — pre-computed report data
```

---

## 6. File Structure

```
src/
  store/
    authStore.js           — Zustand auth (login/logout/register)
  components/
    auth/
      ProtectedRoute.jsx   — HOC bảo vệ route
    admin/
      AdminLayout.jsx      — sidebar + outlet
      AdminSidebar.jsx     — menu navigation
      StatCard.jsx         — card thống kê tái sử dụng
      DataTable.jsx        — table component tái sử dụng
      BarChart.jsx         — CSS bar chart
      PieChart.jsx         — CSS pie chart
  pages/
    Login.jsx
    Register.jsx
    admin/
      AdminDashboard.jsx
      AdminCustomers.jsx
      AdminOrders.jsx
      AdminBookings.jsx
      AdminPets.jsx
      AdminProducts.jsx
      AdminPayments.jsx
      AdminReports.jsx
      AdminFeedback.jsx
```

---

## 7. Routing Update (App.jsx)

```jsx
// Public
<Route path="/login" element={<Login />} />
<Route path="/register" element={<Register />} />

// Protected - any logged in user
<Route path="/my-pets" element={<ProtectedRoute><MyPets /></ProtectedRoute>} />
<Route path="/booking" element={<ProtectedRoute><Booking /></ProtectedRoute>} />

// Admin only
<Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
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
```
