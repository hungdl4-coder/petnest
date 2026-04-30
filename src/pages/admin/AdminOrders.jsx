import { useState } from 'react'
import { MOCK_ORDERS } from '../../data/mockOrders'

const STATUS_STYLES = {
  pending:    { text: 'Chờ xử lý',      dot: 'bg-yellow-400', badge: 'bg-yellow-400/10 text-yellow-600' },
  processing: { text: 'Đang thực hiện', dot: 'bg-blue-400',   badge: 'bg-blue-400/10 text-blue-600' },
  completed:  { text: 'Hoàn thành',     dot: 'bg-green-400',  badge: 'bg-green-400/10 text-green-600' },
  cancelled:  { text: 'Đã hủy',         dot: 'bg-red-400',    badge: 'bg-red-400/10 text-red-500' },
}

const NEXT_STATUS = { pending: 'processing', processing: 'completed' }

const TYPE_CONFIG = {
  shop:    { icon: '🛍️', label: 'Shop',     style: 'bg-accent/10 text-accent' },
  service: { icon: '✂️', label: 'Dịch vụ',  style: 'bg-purple-500/10 text-purple-600' },
}

function useAllOrders() {
  const stored = localStorage.getItem('petnest-orders')
  const lsOrders = stored ? JSON.parse(stored) : []
  return [...MOCK_ORDERS, ...lsOrders].sort(
    (a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)
  )
}

function CustomerAvatar({ name }) {
  const initials = (name ?? '?').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  const colors = ['bg-accent/20 text-accent', 'bg-blue-500/20 text-blue-500', 'bg-purple-500/20 text-purple-500', 'bg-green-500/20 text-green-600']
  const cls = colors[(name?.charCodeAt(0) ?? 0) % colors.length]
  return (
    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${cls}`}>
      {initials}
    </div>
  )
}

export default function AdminOrders() {
  const allOrders = useAllOrders()
  const [orders, setOrders]         = useState(allOrders)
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

  const statusCounts = Object.fromEntries(
    Object.keys(STATUS_STYLES).map((s) => [s, orders.filter((o) => o.status === s).length])
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold text-foreground">📦 Hóa đơn</h1>
        <span className="text-xs text-muted font-mono">{filtered.length} / {orders.length} đơn</span>
      </div>

      {/* Status filter */}
      <div className="flex gap-2 mb-3 flex-wrap">
        <button
          onClick={() => setFilterStatus('all')}
          className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${filterStatus === 'all' ? 'bg-accent text-bg border-accent' : 'border-border text-muted hover:text-foreground'}`}
        >
          Tất cả ({orders.length})
        </button>
        {Object.entries(STATUS_STYLES).map(([s, cfg]) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors flex items-center gap-1.5 ${
              filterStatus === s ? 'bg-accent text-bg border-accent' : 'border-border text-muted hover:text-foreground'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
            {cfg.text} ({statusCounts[s] ?? 0})
          </button>
        ))}

        {/* Type filter */}
        <div className="ml-auto flex gap-1">
          {[['all', 'Tất cả', ''], ['shop', '🛍️ Shop', ''], ['service', '✂️ Dịch vụ', '']].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilterType(val)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${filterType === val ? 'bg-accent text-bg border-accent' : 'border-border text-muted hover:text-foreground'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-bg/50">
              {['Mã đơn', 'Khách hàng', 'Loại', 'Tổng tiền', 'Trạng thái', 'Ngày', ''].map((h) => (
                <th key={h} className="text-left text-xs text-muted font-medium px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => {
              const status = STATUS_STYLES[o.status] ?? STATUS_STYLES.pending
              const type   = TYPE_CONFIG[o.type]   ?? { icon: '📋', label: o.type, style: 'bg-muted/10 text-muted' }
              return (
                <tr key={o.id} className="border-b border-border/50 hover:bg-bg/40 transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-muted">{o.id}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <CustomerAvatar name={o.customerName} />
                      <span className="text-foreground text-sm font-medium">{o.customerName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${type.style}`}>
                      {type.icon} {type.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-accent font-mono font-semibold text-sm">
                      {(o.total ?? 0).toLocaleString('vi-VN')}₫
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${status.badge}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                      {status.text}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted text-xs font-mono">{o.date ?? o.createdAt?.split('T')[0]}</td>
                  <td className="px-4 py-3">
                    {NEXT_STATUS[o.status] && (
                      <button
                        onClick={() => advanceStatus(o)}
                        className="text-xs bg-accent/10 text-accent px-2.5 py-1 rounded-full hover:bg-accent/20 transition-colors whitespace-nowrap"
                      >
                        → {STATUS_STYLES[NEXT_STATUS[o.status]].text}
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted text-sm">
                  <p className="text-3xl mb-2">📭</p>
                  Không có đơn hàng nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
