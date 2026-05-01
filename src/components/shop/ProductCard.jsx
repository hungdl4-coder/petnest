import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { useCartStore } from '../../store/cartStore'

function formatPrice(p) {
  return p.toLocaleString('vi-VN') + 'đ'
}

export default function ProductCard({ product }) {
  const { t, i18n } = useTranslation()
  const addItem = useCartStore((s) => s.addItem)
  const toggleCart = useCartStore((s) => s.toggleCart)
  const displayName = i18n.language === 'en' && product.name_en ? product.name_en : product.name

  const handleAdd = (e) => {
    e.preventDefault()
    addItem(product)
    toggleCart()
  }

  const badgeVariant = (b) => {
    if (b === 'Giảm giá') return 'danger'
    if (b === 'Mới') return 'accent'
    return 'muted'
  }

  const badgeLabel = (b) => {
    if (b === 'Giảm giá') return t('product.discount')
    if (b === 'Mới') return t('product.new')
    if (b === 'Bán chạy') return t('product.bestseller')
    return b
  }

  return (
    <Link to={`/shop/${product.id}`} className="group bg-surface rounded-2xl overflow-hidden border border-border hover:border-accent/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(124,245,162,0.1)] block">
      <div className="relative overflow-hidden aspect-square">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => { e.target.src = `https://placehold.co/400x400/FFF0EC/FF7B5A?text=${encodeURIComponent(product.name[0])}` }}
        />
        {product.badge && (
          <div className="absolute top-3 left-3">
            <Badge variant={badgeVariant(product.badge)}>{badgeLabel(product.badge)}</Badge>
          </div>
        )}
        {!product.inStock && (
          <div className="absolute inset-0 bg-bg/70 flex items-center justify-center">
            <span className="font-mono text-muted text-sm">{t('product.outOfStock')}</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-medium text-foreground text-sm leading-snug mb-2 line-clamp-2">{displayName}</h3>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-accent font-mono font-semibold">{formatPrice(product.price)}</span>
          {product.originalPrice && (
            <span className="text-muted text-xs line-through">{formatPrice(product.originalPrice)}</span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted text-xs">⭐ {product.rating} ({product.reviews})</span>
          {product.inStock && (
            <Button size="sm" onClick={handleAdd}>{t('product.add')}</Button>
          )}
        </div>
      </div>
    </Link>
  )
}
