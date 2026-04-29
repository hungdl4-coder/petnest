export const MOCK_ORDERS = [
  // 2024 orders (historical)
  { id: 'ORD-001', customerId: 2, customerName: 'Nguyễn Văn A', type: 'shop', total: 450000, status: 'completed', date: '2024-04-01', items: [{ name: 'Thức ăn Royal Canin', qty: 2, price: 225000 }] },
  { id: 'ORD-002', customerId: 3, customerName: 'Trần Thị B', type: 'service', total: 250000, status: 'completed', date: '2024-04-03', items: [{ name: 'Tắm & Grooming', qty: 1, price: 250000 }] },
  { id: 'ORD-003', customerId: 4, customerName: 'Lê Minh C', type: 'shop', total: 320000, status: 'processing', date: '2024-04-10', items: [{ name: 'Vòng cổ da bò', qty: 1, price: 320000 }] },
  { id: 'ORD-004', customerId: 2, customerName: 'Nguyễn Văn A', type: 'service', total: 180000, status: 'pending', date: '2024-04-15', items: [{ name: 'Khám sức khỏe', qty: 1, price: 180000 }] },
  { id: 'ORD-005', customerId: 5, customerName: 'Phạm Thị D', type: 'shop', total: 95000, status: 'completed', date: '2024-04-18', items: [{ name: 'Đồ chơi mèo', qty: 1, price: 95000 }] },
  { id: 'ORD-006', customerId: 6, customerName: 'Hoàng Văn E', type: 'shop', total: 680000, status: 'completed', date: '2024-04-20', items: [{ name: 'Lồng vận chuyển', qty: 1, price: 680000 }] },
  { id: 'ORD-007', customerId: 4, customerName: 'Lê Minh C', type: 'service', total: 350000, status: 'cancelled', date: '2024-04-22', items: [{ name: 'Khách sạn thú cưng 1 đêm', qty: 1, price: 350000 }] },
  { id: 'ORD-008', customerId: 3, customerName: 'Trần Thị B', type: 'shop', total: 225000, status: 'pending', date: '2024-04-25', items: [{ name: 'Thức ăn Royal Canin', qty: 1, price: 225000 }] },
  { id: 'ORD-009', customerId: 2, customerName: 'Nguyễn Văn A', type: 'shop', total: 750000, status: 'processing', date: '2024-04-26', items: [{ name: 'Máng ăn tự động', qty: 1, price: 750000 }] },
  { id: 'ORD-010', customerId: 6, customerName: 'Hoàng Văn E', type: 'service', total: 250000, status: 'completed', date: '2024-04-27', items: [{ name: 'Tắm & Grooming', qty: 1, price: 250000 }] },
  { id: 'ORD-011', customerId: 4, customerName: 'Lê Minh C', type: 'shop', total: 420000, status: 'completed', date: '2024-04-27', items: [{ name: 'Thức ăn hạt cao cấp', qty: 2, price: 210000 }] },
  { id: 'ORD-012', customerId: 5, customerName: 'Phạm Thị D', type: 'service', total: 180000, status: 'completed', date: '2024-04-28', items: [{ name: 'Khám sức khỏe', qty: 1, price: 180000 }] },
  // 2025–2026 orders — within 365-day window for tier calculation
  { id: 'ORD-013', customerId: 2, customerName: 'Nguyễn Văn A', type: 'shop', total: 890000, status: 'completed', date: '2025-06-10', items: [{ name: "Thức ăn hạt Hill's Science Diet", qty: 2, price: 445000 }] },
  { id: 'ORD-014', customerId: 2, customerName: 'Nguyễn Văn A', type: 'service', total: 350000, status: 'completed', date: '2025-07-22', items: [{ name: 'Tắm & Grooming', qty: 1, price: 350000 }] },
  { id: 'ORD-015', customerId: 3, customerName: 'Trần Thị B', type: 'shop', total: 1200000, status: 'completed', date: '2025-08-05', items: [{ name: 'Chuồng chó cao cấp', qty: 1, price: 1200000 }] },
  { id: 'ORD-016', customerId: 2, customerName: 'Nguyễn Văn A', type: 'shop', total: 650000, status: 'completed', date: '2025-09-14', items: [{ name: 'Máy lọc không khí thú cưng', qty: 1, price: 650000 }] },
  { id: 'ORD-017', customerId: 4, customerName: 'Lê Minh C', type: 'service', total: 500000, status: 'completed', date: '2025-09-20', items: [{ name: 'Tiêm phòng tổng hợp', qty: 1, price: 500000 }] },
  { id: 'ORD-018', customerId: 2, customerName: 'Nguyễn Văn A', type: 'service', total: 180000, status: 'completed', date: '2025-10-08', items: [{ name: 'Khám sức khỏe định kỳ', qty: 1, price: 180000 }] },
  { id: 'ORD-019', customerId: 5, customerName: 'Phạm Thị D', type: 'shop', total: 320000, status: 'completed', date: '2025-11-01', items: [{ name: 'Bộ đồ chơi cho mèo', qty: 1, price: 320000 }] },
  { id: 'ORD-020', customerId: 2, customerName: 'Nguyễn Văn A', type: 'shop', total: 1450000, status: 'completed', date: '2025-12-15', items: [{ name: 'Máng ăn tự động thông minh', qty: 1, price: 1450000 }] },
  { id: 'ORD-021', customerId: 6, customerName: 'Hoàng Văn E', type: 'service', total: 700000, status: 'completed', date: '2026-01-10', items: [{ name: 'Khách sạn thú cưng 2 đêm', qty: 1, price: 700000 }] },
  { id: 'ORD-022', customerId: 2, customerName: 'Nguyễn Văn A', type: 'shop', total: 980000, status: 'completed', date: '2026-02-20', items: [{ name: 'Thức ăn ướt Whiskas thùng', qty: 4, price: 245000 }] },
  { id: 'ORD-023', customerId: 3, customerName: 'Trần Thị B', type: 'service', total: 350000, status: 'completed', date: '2026-03-05', items: [{ name: 'Tắm & Grooming', qty: 1, price: 350000 }] },
  { id: 'ORD-024', customerId: 2, customerName: 'Nguyễn Văn A', type: 'service', total: 250000, status: 'completed', date: '2026-04-01', items: [{ name: 'Tắm & Grooming tháng 4', qty: 1, price: 250000 }] },
]

// Expose for getMemberTier in authStore (avoids circular imports)
if (typeof window !== 'undefined') {
  window.__MOCK_ORDERS__ = MOCK_ORDERS
}
