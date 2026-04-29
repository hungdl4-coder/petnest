import { useState } from 'react'
import { useCartStore } from '../../store/cartStore'
import { useAuthStore, getMemberTier } from '../../store/authStore'
import Button from '../ui/Button'

function formatPrice(p) {
  return p.toLocaleString('vi-VN') + 'đ'
}

export default function CartDrawer() {
  const { items, isOpen, toggleCart, removeItem, updateQuantity, total, clearCart } = useCartStore()
  const user = useAuthStore((s) => s.user)
  const [showGuestForm, setShowGuestForm] = useState(false)
  const [guestName, setGuestName] = useState('')
  const [guestPhone, setGuestPhone] = useState('')
  const [orderPlaced, setOrderPlaced] = useState(false)

  const tier = user ? getMemberTier(user.id) : null
  const discount = tier ? tier.discount : 0
  const subtotal = total()
  const discountAmount = Math.round(subtotal * discount)
  const finalTotal = subtotal - discountAmount

  function placeOrder({ guest, guestName: name, guestPhone: phone }) {
    const order = {
      id: `ORD-${Date.now()}`,
      guest,
      guestName: guest ? name : undefined,
      guestPhone: guest ? phone : undefined,
      customerId: guest ? undefined : user.id,
      customerName: guest ? name : user.name,
      type: 'shop',
      items: items.map((i) => ({ name: i.name, qty: i.quantity, price: i.price })),
      subtotal,
      discount: discountAmount,
      total: finalTotal,
      status: 'pending',
      paymentMethod: 'COD',
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    }
    const stored = localStorage.getItem('petnest-orders')
    const existing = stored ? JSON.parse(stored) : []
    localStorage.setItem('petnest-orders', JSON.stringify([...existing, order]))
    clearCart()
    setShowGuestForm(false)
    setOrderPlaced(true)
  }

  function handleCheckout() {
    if (!user) {
      setShowGuestForm(true)
    } else {
      placeOrder({ guest: false })
    }
  }

  function handleGuestSubmit(e) {
    e.preventDefault()
    if (!guestName.trim() || !guestPhone.trim()) return
    placeOrder({ guest: true, guestName, guestPhone })
  }

  function handleClose() {
    toggleCart()
    setShowGuestForm(false)
    setOrderPlaced(false)
  }

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/60 z-40" onClick={handleClose} />}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-surface z-50 flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <h2 className="font-heading text-xl font-bold">Giỏ hàng</h2>
          <button onClick={handleClose} className="text-muted hover:text-foreground">✕</button>
        </div>

        {orderPlaced ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center px-6">
              <div className="text-5xl mb-4">✅</div>
              <h3 className="font-heading text-xl font-bold text-foreground mb-2">Đặt hàng thành công!</h3>
              <p className="text-muted text-sm mb-6">Chúng tôi sẽ liên hệ xác nhận và giao hàng sớm nhất.</p>
              <Button onClick={() => { setOrderPlaced(false); toggleCart() }}>Tiếp tục mua sắm</Button>
            </div>
          </div>
        ) : showGuestForm ? (
          <div className="flex-1 flex flex-col justify-center px-6">
            <h3 className="font-heading text-xl font-bold text-foreground mb-2">Thông tin nhận hàng</h3>
            <p className="text-muted text-sm mb-6">Không cần đăng nhập. Chúng tôi sẽ liên hệ xác nhận qua SĐT.</p>
            <form onSubmit={handleGuestSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-muted text-sm mb-1 block">Họ và tên *</label>
                <input
                  type="text"
                  placeholder="VD: Nguyễn Thị Mai"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  required
                  className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
                />
              </div>
              <div>
                <label className="text-muted text-sm mb-1 block">Số điện thoại *</label>
                <input
                  type="tel"
                  placeholder="VD: 0909 123 456"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  required
                  className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
                />
              </div>
              <div className="flex gap-3 mt-2">
                <Button type="button" variant="ghost" onClick={() => setShowGuestForm(false)} className="flex-1">← Quay lại</Button>
                <Button type="submit" className="flex-1">Xác nhận đặt hàng</Button>
              </div>
            </form>
          </div>
        ) : items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-muted">
            <div className="text-center">
              <div className="text-5xl mb-4">🛒</div>
              <p>Giỏ hàng trống</p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 bg-bg rounded-xl p-3">
                  <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                    <p className="text-accent font-mono text-sm mt-1">{formatPrice(item.price)}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-6 h-6 rounded-full border border-muted text-muted hover:border-accent hover:text-accent text-sm">−</button>
                      <span className="font-mono text-sm w-6 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-6 h-6 rounded-full border border-muted text-muted hover:border-accent hover:text-accent text-sm">+</button>
                    </div>
                  </div>
                  <button onClick={() => removeItem(item.id)} className="text-muted hover:text-danger text-sm self-start">✕</button>
                </div>
              ))}
            </div>

            <div className="px-6 py-5 border-t border-white/10">
              {discount > 0 && (
                <div className="mb-3 space-y-1">
                  <div className="flex justify-between text-sm text-muted">
                    <span>Tạm tính</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-yellow-300">
                    <span>{tier.emoji} Giảm hạng {tier.label} ({tier.discount * 100}%)</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                </div>
              )}
              <div className="flex justify-between text-foreground font-heading text-lg font-bold mb-4">
                <span>Tổng cộng</span>
                <span className="text-accent">{formatPrice(finalTotal)}</span>
              </div>
              <Button className="w-full" size="lg" onClick={handleCheckout}>
                {user ? 'Thanh toán (COD)' : 'Đặt hàng (không cần đăng nhập)'}
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
