import { useState } from 'react'
import { MOCK_BOOKINGS } from '../../data/mockBookings'
import DataTable from '../../components/admin/DataTable'

const STATUS_COLORS = { pending: 'text-yellow-400', confirmed: 'text-blue-400', completed: 'text-green-400', cancelled: 'text-red-400' }
const STATUS_LABELS = { pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận', completed: 'Hoàn thành', cancelled: 'Đã hủy' }

function useAllBookings() {
  const stored = localStorage.getItem('petnest-bookings')
  const lsBookings = stored ? JSON.parse(stored) : []
  return [...MOCK_BOOKINGS, ...lsBookings].sort((a, b) =>
    new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)
  )
}

export default function AdminBookings() {
  const allBookings = useAllBookings()
  const [bookings, setBookings] = useState(allBookings)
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
