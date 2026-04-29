export const MOCK_PAYMENTS = [
  { id: 'PAY-001', orderId: 'ORD-001', customerName: 'Nguyễn Văn A', method: 'cod', amount: 450000, date: '2024-04-01', status: 'paid' },
  { id: 'PAY-002', orderId: 'ORD-002', customerName: 'Trần Thị B', method: 'transfer', amount: 250000, date: '2024-04-03', status: 'paid' },
  { id: 'PAY-003', orderId: 'ORD-003', customerName: 'Lê Minh C', method: 'momo', amount: 320000, date: '2024-04-10', status: 'pending' },
  { id: 'PAY-004', orderId: 'ORD-004', customerName: 'Nguyễn Văn A', method: 'transfer', amount: 180000, date: '2024-04-15', status: 'pending' },
  { id: 'PAY-005', orderId: 'ORD-005', customerName: 'Phạm Thị D', method: 'cod', amount: 95000, date: '2024-04-18', status: 'paid' },
  { id: 'PAY-006', orderId: 'ORD-006', customerName: 'Hoàng Văn E', method: 'momo', amount: 680000, date: '2024-04-20', status: 'paid' },
  { id: 'PAY-007', orderId: 'ORD-007', customerName: 'Lê Minh C', method: 'transfer', amount: 350000, date: '2024-04-22', status: 'refunded' },
  { id: 'PAY-008', orderId: 'ORD-008', customerName: 'Trần Thị B', method: 'cod', amount: 225000, date: '2024-04-25', status: 'pending' },
  { id: 'PAY-009', orderId: 'ORD-009', customerName: 'Nguyễn Văn A', method: 'momo', amount: 750000, date: '2024-04-26', status: 'paid' },
  { id: 'PAY-010', orderId: 'ORD-010', customerName: 'Hoàng Văn E', method: 'transfer', amount: 250000, date: '2024-04-27', status: 'paid' },
  { id: 'PAY-011', orderId: 'ORD-011', customerName: 'Lê Minh C', method: 'cod', amount: 420000, date: '2024-04-27', status: 'paid' },
  { id: 'PAY-012', orderId: 'ORD-012', customerName: 'Phạm Thị D', method: 'momo', amount: 180000, date: '2024-04-28', status: 'paid' },
]

export const MOCK_REFUND_REQUESTS = [
  { id: 'REF-001', paymentId: 'PAY-007', customerName: 'Lê Minh C', amount: 350000, reason: 'Dịch vụ bị hủy do thời tiết', status: 'approved' },
]
