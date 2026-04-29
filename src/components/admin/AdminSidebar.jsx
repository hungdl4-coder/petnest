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
