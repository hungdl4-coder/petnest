import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import products from '../data/products.json'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import ProductCard from '../components/shop/ProductCard'
import { useCartStore } from '../store/cartStore'

function formatPrice(p) { return p.toLocaleString('vi-VN') + 'đ' }

export default function ProductDetail() {
  const { productId } = useParams()
  const { t, i18n } = useTranslation()
  const product = products.find((p) => p.id === productId)
  const related = products.filter((p) => p.id !== productId && p.category === product?.category).slice(0, 4)
  const addItem = useCartStore((s) => s.addItem)
  const toggleCart = useCartStore((s) => s.toggleCart)

  if (!product) return (
    <div className="min-h-screen flex items-center justify-center text-muted">
      <div className="text-center">
        <p className="text-4xl mb-4">🔍</p>
        <p>{t('product.notFound')}</p>
        <Link to="/shop" className="text-accent hover:underline text-sm mt-2 block">{t('common.back')} {t('nav.shop')}</Link>
      </div>
    </div>
  )

  const displayName = i18n.language === 'en' && product.name_en ? product.name_en : product.name
  const displayDesc = i18n.language === 'en' && product.description_en ? product.description_en : product.description

  const handleAdd = () => { addItem(product); toggleCart() }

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
    <div className="max-w-7xl mx-auto px-6 py-16">
      <Link to="/shop" className="text-muted hover:text-accent text-sm mb-8 block">{t('product.backToShop')}</Link>

      <div className="grid md:grid-cols-2 gap-12 mb-20">
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-surface">
          <img src={product.image} alt={displayName} className="w-full h-full object-cover" />
          {product.badge && (
            <div className="absolute top-4 left-4">
              <Badge variant={badgeVariant(product.badge)}>{badgeLabel(product.badge)}</Badge>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center">
          <span className="font-mono text-muted text-xs uppercase tracking-widest mb-3">{t(`shop.filter.${product.category}`, { defaultValue: product.category })}</span>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">{displayName}</h1>
          <div className="flex items-center gap-2 mb-6">
            <span className="text-accent text-2xl font-mono font-semibold">{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <span className="text-muted line-through">{formatPrice(product.originalPrice)}</span>
            )}
          </div>
          <p className="text-muted leading-relaxed mb-6">{displayDesc}</p>
          <div className="text-muted text-sm mb-8">⭐ {product.rating} · {product.reviews} {t('product.reviews')}</div>

          {product.inStock ? (
            <Button size="lg" onClick={handleAdd}>{t('product.addToCart')}</Button>
          ) : (
            <Button size="lg" variant="outline" disabled className="opacity-40 cursor-not-allowed">{t('product.outOfStock')}</Button>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-6">{t('product.related')}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  )
}
