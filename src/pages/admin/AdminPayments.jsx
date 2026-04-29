import { useState } from 'react'
import { MOCK_PAYMENTS, MOCK_REFUND_REQUESTS } from '../../data/mockPayments'
import StatCard from '../../components/admin/StatCard'
import DataTable from '../../components/admin/DataTable'

const METHOD_LABELS = { cod: 'COD', transfer: 'Chuyển khoản', momo: 'MoMo' }
const STATUS_COLORS = { paid: 'text-green-400', pending: 'text-yellow-400', refunded: 'text-red-400' }
const STATUS_LABELS = { paid: 'Đã thanh toán', pending: 'Chờ thanh toán', refunded: 'Đã hoàn tiền' }

export default function AdminPayments() {
  const [filterMethod, setFilterMethod] = useState('all')

  const filtered = filterMethod === 'all' ? MOCK_PAYMENTS : MOCK_PAYMENTS.filter((p) => p.method === filterMethod)

  const codTotal = MOCK_PAYMENTS.filter((p) => p.method === 'cod' && p.status === 'paid').reduce((s, p) => s + p.amount, 0)
  const transferTotal = MOCK_PAYMENTS.filter((p) => p.method === 'transfer' && p.status === 'paid').reduce((s, p) => s + p.amount, 0)
  const momoTotal = MOCK_PAYMENTS.filter((p) => p.method === 'momo' && p.status === 'paid').reduce((s, p) => s + p.amount, 0)

  const columns = [
    { key: 'id', label: 'Mã GD' },
    { key: 'customerName', label: 'Khách hàng' },
    { key: 'method', label: 'Phương thức', render: (v) => METHOD_LABELS[v] },
    { key: 'amount', label: 'Số tiền', render: (v) => v.toLocaleString('vi-VN') + '₫' },
    { key: 'date', label: 'Ngày' },
    { key: 'status', label: 'Trạng thái', render: (v) => <span className={STATUS_COLORS[v]}>{STATUS_LABELS[v]}</span> },
  ]

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-foreground mb-6">Thanh toán</h1>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard label="COD" value={codTotal.toLocaleString('vi-VN') + '₫'} sub="Tiền mặt khi nhận" />
        <StatCard label="Chuyển khoản" value={transferTotal.toLocaleString('vi-VN') + '₫'} color="text-blue-400" />
        <StatCard label="MoMo" value={momoTotal.toLocaleString('vi-VN') + '₫'} color="text-pink-400" />
      </div>

      <div className="flex gap-2 mb-4">
        {['all', 'cod', 'transfer', 'momo'].map((m) => (
          <button key={m} onClick={() => setFilterMethod(m)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${filterMethod === m ? 'bg-accent text-bg border-accent' : 'border-surface text-muted'}`}>
            {m === 'all' ? 'Tất cả' : METHOD_LABELS[m]}
          </button>
        ))}
      </div>

      <div className="bg-surface border border-surface rounded-xl overflow-hidden mb-6">
        <DataTable columns={columns} rows={filtered} />
      </div>

      {MOCK_REFUND_REQUESTS.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">Yêu cầu hoàn tiền</h2>
          <div className="bg-surface border border-surface rounded-xl overflow-hidden">
            <DataTable
              columns={[
                { key: 'id', label: 'Mã' },
                { key: 'customerName', label: 'Khách hàng' },
                { key: 'amount', label: 'Số tiền', render: (v) => v.toLocaleString('vi-VN') + '₫' },
                { key: 'reason', label: 'Lý do' },
                { key: 'status', label: 'Trạng thái', render: (v) => <span className="text-green-400">{v === 'approved' ? 'Đã chấp nhận' : 'Từ chối'}</span> },
              ]}
              rows={MOCK_REFUND_REQUESTS}
            />
          </div>
        </div>
      )}
    </div>
  )
}
