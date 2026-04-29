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
