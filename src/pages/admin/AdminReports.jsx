import BarChart from '../../components/admin/BarChart'
import PieChart from '../../components/admin/PieChart'
import { TOP_PRODUCTS, TOP_CUSTOMERS, REVENUE_BY_CATEGORY, ORDER_STATUS_RATIO } from '../../data/mockReports'

function exportCSV(filename, rows, headers) {
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => r[h] ?? '').join(','))].join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function AdminReports() {
  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-foreground mb-6">Báo cáo</h1>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-surface border border-surface rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">Top sản phẩm bán chạy</h2>
            <button onClick={() => exportCSV('top-products.csv', TOP_PRODUCTS, ['name', 'sold', 'revenue'])} className="text-xs text-accent hover:underline">Xuất CSV</button>
          </div>
          <BarChart data={TOP_PRODUCTS} valueKey="sold" labelKey="name" />
        </div>

        <div className="bg-surface border border-surface rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">Doanh thu theo danh mục</h2>
            <button onClick={() => exportCSV('revenue-by-category.csv', REVENUE_BY_CATEGORY, ['category', 'revenue'])} className="text-xs text-accent hover:underline">Xuất CSV</button>
          </div>
          <PieChart data={REVENUE_BY_CATEGORY.map((d) => ({ label: d.category, value: d.revenue, color: d.color }))} />
        </div>

        <div className="bg-surface border border-surface rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">Khách hàng VIP</h2>
            <button onClick={() => exportCSV('top-customers.csv', TOP_CUSTOMERS, ['name', 'email', 'totalSpent', 'orderCount'])} className="text-xs text-accent hover:underline">Xuất CSV</button>
          </div>
          <div className="space-y-3">
            {TOP_CUSTOMERS.map((c, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-accent/20 text-accent text-xs font-bold flex items-center justify-center">{i + 1}</div>
                  <div>
                    <p className="text-sm text-foreground">{c.name}</p>
                    <p className="text-xs text-muted">{c.orderCount} đơn hàng</p>
                  </div>
                </div>
                <p className="text-sm text-accent font-medium">{c.totalSpent.toLocaleString('vi-VN')}₫</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface border border-surface rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">Tỷ lệ đơn hàng</h2>
          <PieChart data={[
            { label: 'Hoàn thành', value: ORDER_STATUS_RATIO.completed, color: '#7CF5A2' },
            { label: 'Đang xử lý', value: ORDER_STATUS_RATIO.processing, color: '#4A9EFF' },
            { label: 'Đã hủy', value: ORDER_STATUS_RATIO.cancelled, color: '#FF6B6B' },
          ]} />
        </div>
      </div>
    </div>
  )
}
