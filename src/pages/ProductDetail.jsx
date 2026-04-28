import { useParams, Link } from 'react-router-dom'
import products from '../data/products.json'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import ProductCard from '../components/shop/ProductCard'
import { useCartStore } from '../store/cartStore'

function formatPrice(p) { return p.toLocaleString('vi-VN') + 'đ' }

export default function ProductDetail() {
  const { productId } = useParams()
  const product = products.find((p) => p.id === productId)
  const related = products.filter((p) => p.id !== productId && p.category === product?.category).slice(0, 4)
  const addItem = useCartStore((s) => s.addItem)
  const toggleCart = useCartStore((s) => s.toggleCart)

  if (!product) return (
    <div className="min-h-screen flex items-center justify-center text-muted">
      <div className="text-center">
        <p className="text-4xl mb-4">🔍</p>
        <p>Không tìm thấy sản phẩm.</p>
        <Link to="/shop" className="text-accent hover:underline text-sm mt-2 block">← Quay lại shop</Link>
      </div>
    </div>
  )

  const handleAdd = () => { addItem(product); toggleCart() }

  const badgeVariant = (b) => {
    if (b === 'Giảm giá') return 'danger'
    if (b === 'Mới') return 'accent'
    return 'muted'
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <Link to="/shop" className="text-muted hover:text-accent text-sm mb-8 block">← Quay lại shop</Link>

      <div className="grid md:grid-cols-2 gap-12 mb-20">
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-surface">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          {product.badge && (
            <div className="absolute top-4 left-4">
              <Badge variant={badgeVariant(product.badge)}>{product.badge}</Badge>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center">
          <span className="font-mono text-muted text-xs uppercase tracking-widest mb-3">{product.category}</span>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">{product.name}</h1>
          <div className="flex items-center gap-2 mb-6">
            <span className="text-accent text-2xl font-mono font-semibold">{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <span className="text-muted line-through">{formatPrice(product.originalPrice)}</span>
            )}
          </div>
          <p className="text-muted leading-relaxed mb-6">{product.description}</p>
          <div className="text-muted text-sm mb-8">⭐ {product.rating} · {product.reviews} đánh giá</div>

          {product.inStock ? (
            <Button size="lg" onClick={handleAdd}>Thêm vào giỏ hàng</Button>
          ) : (
            <Button size="lg" variant="outline" disabled className="opacity-40 cursor-not-allowed">Hết hàng</Button>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-6">Sản phẩm liên quan</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  )
}
