import { Link } from 'react-router-dom'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { useCartStore } from '../../store/cartStore'

function formatPrice(p) {
  return p.toLocaleString('vi-VN') + 'đ'
}

const badgeVariant = (b) => {
  if (b === 'Giảm giá') return 'danger'
  if (b === 'Mới') return 'accent'
  return 'muted'
}

export default function ProductCard({ product }) {
  const addItem = useCartStore((s) => s.addItem)
  const toggleCart = useCartStore((s) => s.toggleCart)

  const handleAdd = (e) => {
    e.preventDefault()
    addItem(product)
    toggleCart()
  }

  return (
    <Link to={`/shop/${product.id}`} className="group bg-surface rounded-2xl overflow-hidden border border-white/5 hover:border-accent/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(124,245,162,0.1)] block">
      <div className="relative overflow-hidden aspect-square">
        <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        {product.badge && (
          <div className="absolute top-3 left-3">
            <Badge variant={badgeVariant(product.badge)}>{product.badge}</Badge>
          </div>
        )}
        {!product.inStock && (
          <div className="absolute inset-0 bg-bg/70 flex items-center justify-center">
            <span className="font-mono text-muted text-sm">Hết hàng</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-medium text-foreground text-sm leading-snug mb-2 line-clamp-2">{product.name}</h3>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-accent font-mono font-semibold">{formatPrice(product.price)}</span>
          {product.originalPrice && (
            <span className="text-muted text-xs line-through">{formatPrice(product.originalPrice)}</span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted text-xs">⭐ {product.rating} ({product.reviews})</span>
          {product.inStock && (
            <Button size="sm" onClick={handleAdd}>+ Thêm</Button>
          )}
        </div>
      </div>
    </Link>
  )
}
