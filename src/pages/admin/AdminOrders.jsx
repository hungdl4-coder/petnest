import { useState } from 'react'
import { MOCK_ORDERS } from '../../data/mockOrders'
import DataTable from '../../components/admin/DataTable'

const STATUS_COLORS = {
  pending: 'text-yellow-400',
  processing: 'text-blue-400',
  completed: 'text-green-400',
  cancelled: 'text-red-400',
}
const STATUS_LABELS = {
  pending: 'Chờ xử lý',
  processing: 'Đang thực hiện',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
}
const NEXT_STATUS = {
  pending: 'processing',
  processing: 'completed',
}

function useAllOrders() {
  const stored = localStorage.getItem('petnest-orders')
  const lsOrders = stored ? JSON.parse(stored) : []
  return [...MOCK_ORDERS, ...lsOrders].sort((a, b) =>
    new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)
  )
}

export default function AdminOrders() {
  const allOrders = useAllOrders()
  const [orders, setOrders] = useState(allOrders)
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType] = useState('all')

  const filtered = orders.filter(
    (o) =>
      (filterStatus === 'all' || o.status === filterStatus) &&
      (filterType === 'all' || o.type === filterType)
  )

  function advanceStatus(order) {
    const next = NEXT_STATUS[order.status]
    if (!next) return
    setOrders(orders.map((o) => (o.id === order.id ? { ...o, status: next } : o)))
  }

  const columns = [
    { key: 'id', label: 'Mã đơn' },
    { key: 'customerName', label: 'Khách hàng' },
    { key: 'type', label: 'Loại', render: (v) => v === 'shop' ? 'Shop' : 'Dịch vụ' },
    { key: 'total', label: 'Tổng tiền', render: (v) => v.toLocaleString('vi-VN') + '₫' },
    {
      key: 'status', label: 'Trạng thái',
      render: (v) => <span className={STATUS_COLORS[v]}>{STATUS_LABELS[v]}</span>,
    },
    { key: 'date', label: 'Ngày' },
    {
      key: '_action', label: '',
      render: (_, row) =>
        NEXT_STATUS[row.status] ? (
          <button
            onClick={(e) => { e.stopPropagation(); advanceStatus(row) }}
            className="text-xs bg-accent/10 text-accent px-2 py-1 rounded hover:bg-accent/20 transition-colors"
          >
            → {STATUS_LABELS[NEXT_STATUS[row.status]]}
          </button>
        ) : null,
    },
  ]

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-foreground mb-6">Hóa đơn</h1>

      <div className="flex gap-3 mb-4 flex-wrap">
        {['all', 'pending', 'processing', 'completed', 'cancelled'].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${filterStatus === s ? 'bg-accent text-bg border-accent' : 'border-surface text-muted hover:text-foreground'}`}
          >
            {s === 'all' ? 'Tất cả' : STATUS_LABELS[s]}
          </button>
        ))}
        <div className="ml-auto flex gap-1">
          {['all', 'shop', 'service'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${filterType === t ? 'bg-accent text-bg border-accent' : 'border-surface text-muted hover:text-foreground'}`}
            >
              {t === 'all' ? 'Tất cả' : t === 'shop' ? 'Shop' : 'Dịch vụ'}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-surface border border-surface rounded-xl overflow-hidden">
        <DataTable columns={columns} rows={filtered} />
      </div>
    </div>
  )
}
