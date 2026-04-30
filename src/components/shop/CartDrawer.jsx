import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useCartStore } from '../../store/cartStore'
import { useAuthStore, getMemberTier } from '../../store/authStore'
import Button from '../ui/Button'

function formatPrice(p) {
  return p.toLocaleString('vi-VN') + 'đ'
}

export default function CartDrawer() {
  const { t, i18n } = useTranslation()
  const { items, isOpen, toggleCart, removeItem, updateQuantity, total, clearCart } = useCartStore()
  const user = useAuthStore((s) => s.user)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [orderPlaced, setOrderPlaced] = useState(false)

  const tier = user ? getMemberTier(user.id) : null
  const discount = tier ? tier.discount : 0
  const subtotal = total()
  const discountAmount = Math.round(subtotal * discount)
  const finalTotal = subtotal - discountAmount

  function handleCheckout() {
    setName(user ? user.name : '')
    setPhone('')
    setAddress('')
    setShowForm(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim() || !phone.trim() || !address.trim()) return
    const order = {
      id: `ORD-${Date.now()}`,
      guest: !user,
      customerName: name,
      guestPhone: phone,
      guestAddress: address,
      customerId: user ? user.id : undefined,
      type: 'shop',
      items: items.map((i) => ({
        name: i18n.language === 'en' && i.name_en ? i.name_en : i.name,
        qty: i.quantity,
        price: i.price,
      })),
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
    setShowForm(false)
    setOrderPlaced(true)
  }

  function handleClose() {
    toggleCart()
    setShowForm(false)
    setOrderPlaced(false)
  }

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/60 z-40" onClick={handleClose} />}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-surface z-50 flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h2 className="font-heading text-xl font-bold">{t('cart.title')}</h2>
          <button onClick={handleClose} className="text-muted hover:text-foreground">✕</button>
        </div>

        {orderPlaced ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center px-6">
              <div className="text-5xl mb-4">✅</div>
              <h3 className="font-heading text-xl font-bold text-foreground mb-2">{t('cart.success')}</h3>
              <p className="text-muted text-sm mb-6">{t('cart.successDesc')}</p>
              <div className="flex flex-col gap-3">
                <Link to="/orders" onClick={handleClose}>
                  <Button variant="outline" className="w-full">{t('cart.viewOrders')}</Button>
                </Link>
                <Button onClick={() => { setOrderPlaced(false); toggleCart() }}>{t('cart.continueShopping')}</Button>
              </div>
            </div>
          </div>

        ) : showForm ? (
          <div className="flex-1 overflow-y-auto px-6 py-6">
            <h3 className="font-heading text-xl font-bold text-foreground mb-2">{t('cart.deliveryTitle')}</h3>
            <p className="text-muted text-sm mb-6">{t('cart.deliveryDesc')}</p>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-muted text-sm mb-1 block">{t('cart.name')}</label>
                <input
                  type="text"
                  placeholder={t('cart.namePlaceholder')}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
                />
              </div>
              <div>
                <label className="text-muted text-sm mb-1 block">{t('cart.phone')}</label>
                <input
                  type="tel"
                  placeholder={t('cart.phonePlaceholder')}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
                />
              </div>
              <div>
                <label className="text-muted text-sm mb-1 block">{t('cart.address')}</label>
                <input
                  type="text"
                  placeholder={t('cart.addressPlaceholder')}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
                />
              </div>

              {discount > 0 && (
                <div className="bg-bg rounded-xl p-4 border border-border text-sm">
                  <div className="flex justify-between text-muted mb-1">
                    <span>{t('cart.subtotal')}</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-yellow-300">
                    <span>{t('cart.discount', { emoji: tier.emoji, label: tier.label, pct: tier.discount * 100 })}</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                  <div className="flex justify-between text-foreground font-bold mt-2 pt-2 border-t border-border">
                    <span>{t('cart.total')}</span>
                    <span className="text-accent">{formatPrice(finalTotal)}</span>
                  </div>
                </div>
              )}

              <div className="flex gap-3 mt-2">
                <Button type="button" variant="ghost" onClick={() => setShowForm(false)} className="flex-1">{t('common.back')}</Button>
                <Button type="submit" className="flex-1">{t('cart.confirmOrder')}</Button>
              </div>
            </form>
          </div>

        ) : items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-muted">
            <div className="text-center">
              <div className="text-5xl mb-4">🛒</div>
              <p>{t('cart.empty')}</p>
            </div>
          </div>

        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 bg-bg rounded-xl p-3">
                  <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {i18n.language === 'en' && item.name_en ? item.name_en : item.name}
                    </p>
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

            <div className="px-6 py-5 border-t border-border">
              {discount > 0 && (
                <div className="mb-3 space-y-1">
                  <div className="flex justify-between text-sm text-muted">
                    <span>{t('cart.subtotal')}</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-yellow-300">
                    <span>{t('cart.discount', { emoji: tier.emoji, label: tier.label, pct: tier.discount * 100 })}</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                </div>
              )}
              <div className="flex justify-between text-foreground font-heading text-lg font-bold mb-4">
                <span>{t('cart.total')}</span>
                <span className="text-accent">{formatPrice(finalTotal)}</span>
              </div>
              <Button className="w-full" size="lg" onClick={handleCheckout}>
                {t('cart.checkout')}
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
