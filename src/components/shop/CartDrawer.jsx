import { useCartStore } from '../../store/cartStore'
import Button from '../ui/Button'

function formatPrice(p) {
  return p.toLocaleString('vi-VN') + 'đ'
}

export default function CartDrawer() {
  const { items, isOpen, toggleCart, removeItem, updateQuantity, total } = useCartStore()

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/60 z-40" onClick={toggleCart} />}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-surface z-50 flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <h2 className="font-heading text-xl font-bold">Giỏ hàng</h2>
          <button onClick={toggleCart} className="text-muted hover:text-foreground">✕</button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-muted">
            <div className="text-center">
              <div className="text-5xl mb-4">🛒</div>
              <p>Giỏ hàng trống</p>
            </div>
          </div>
        ) : (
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
        )}

        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-white/10">
            <div className="flex justify-between text-foreground font-heading text-lg font-bold mb-4">
              <span>Tổng cộng</span>
              <span className="text-accent">{formatPrice(total())}</span>
            </div>
            <Button className="w-full" size="lg">Thanh toán (COD)</Button>
          </div>
        )}
      </div>
    </>
  )
}
