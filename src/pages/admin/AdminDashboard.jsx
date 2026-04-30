import StatCard from '../../components/admin/StatCard'
import BarChart from '../../components/admin/BarChart'
import { MOCK_ORDERS } from '../../data/mockOrders'
import { MOCK_BOOKINGS } from '../../data/mockBookings'
import { MOCK_USERS } from '../../data/mockUsers'
import { WEEKLY_REVENUE } from '../../data/mockReports'

const SERVICE_ICONS = {
  'Grooming': '✂️',
  'Tắm & Sấy': '🛁',
  'Khách sạn thú cưng': '🏨',
  'Khám sức khỏe': '🩺',
  'Huấn luyện': '🎯',
}

function getServiceIcon(service) {
  for (const [key, icon] of Object.entries(SERVICE_ICONS)) {
    if (service?.includes(key)) return icon
  }
  return '🐾'
}

const STATUS_DOT = {
  pending:    'bg-yellow-400',
  confirmed:  'bg-blue-400',
  completed:  'bg-green-400',
  cancelled:  'bg-red-400',
}

export default function AdminDashboard() {
  const today = new Date().toISOString().split('T')[0]
  const monthRevenue = MOCK_ORDERS
    .filter((o) => o.status === 'completed')
    .reduce((s, o) => s + o.total, 0)
  const pendingCount = MOCK_ORDERS.filter((o) => o.status === 'pending').length
  const todayBookings = MOCK_BOOKINGS.filter((b) => b.date === today)
  const customers = MOCK_USERS.filter((u) => u.role === 'customer')

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold text-foreground">Dashboard</h1>
        <span className="text-xs text-muted font-mono">{new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon="💰"
          label="Doanh thu tháng này"
          value={monthRevenue.toLocaleString('vi-VN') + '₫'}
          sub="Đơn đã hoàn thành"
          color="text-accent"
          bg="bg-accent/10"
        />
        <StatCard
          icon="📦"
          label="Tổng đơn hàng"
          value={MOCK_ORDERS.length}
          sub={`${pendingCount} đơn chờ xử lý`}
          color="text-blue-500"
          bg="bg-blue-500/10"
        />
        <StatCard
          icon="👥"
          label="Khách hàng"
          value={customers.length}
          sub="Thành viên đã đăng ký"
          color="text-purple-500"
          bg="bg-purple-500/10"
        />
        <StatCard
          icon="📅"
          label="Lịch hẹn hôm nay"
          value={todayBookings.length}
          sub={todayBookings.length === 0 ? 'Không có lịch hẹn' : 'Lịch hẹn đang chờ'}
          color="text-orange-500"
          bg="bg-orange-500/10"
        />
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Bar Chart */}
        <div className="col-span-2 bg-surface border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">📈 Doanh thu 7 ngày gần đây</h2>
            <span className="text-xs text-muted font-mono">đơn vị: nghìn ₫</span>
          </div>
          <BarChart data={WEEKLY_REVENUE} valueKey="revenue" labelKey="day" color="#FF7B5A" />
        </div>

        {/* Today's Bookings */}
        <div className="bg-surface border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">📅 Lịch hẹn hôm nay</h2>
            {todayBookings.length > 0 && (
              <span className="text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full font-mono">
                {todayBookings.length}
              </span>
            )}
          </div>

          {todayBookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <span className="text-3xl mb-2">🌟</span>
              <p className="text-muted text-sm">Không có lịch hẹn hôm nay</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayBookings.slice(0, 6).map((b) => (
                <div key={b.id} className="flex items-start gap-3 bg-bg rounded-lg px-3 py-2.5">
                  <div className="text-lg mt-0.5">{getServiceIcon(b.service)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground text-xs font-medium truncate">{b.customerName}</p>
                    <p className="text-muted text-xs truncate">{b.petName} · {b.service}</p>
                    <p className="text-accent text-xs font-mono mt-0.5">{b.time}</p>
                  </div>
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${STATUS_DOT[b.status] ?? 'bg-muted'}`} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick stats row */}
      <div className="grid grid-cols-3 gap-4 mt-6">
        <div className="bg-surface border border-border rounded-xl p-4 flex items-center gap-3">
          <span className="text-2xl">✅</span>
          <div>
            <p className="text-xs text-muted">Đơn hoàn thành</p>
            <p className="text-lg font-bold text-green-500">
              {MOCK_ORDERS.filter((o) => o.status === 'completed').length}
            </p>
          </div>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4 flex items-center gap-3">
          <span className="text-2xl">⏳</span>
          <div>
            <p className="text-xs text-muted">Đang xử lý</p>
            <p className="text-lg font-bold text-blue-500">
              {MOCK_ORDERS.filter((o) => o.status === 'processing').length}
            </p>
          </div>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4 flex items-center gap-3">
          <span className="text-2xl">❌</span>
          <div>
            <p className="text-xs text-muted">Đã hủy</p>
            <p className="text-lg font-bold text-red-500">
              {MOCK_ORDERS.filter((o) => o.status === 'cancelled').length}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
